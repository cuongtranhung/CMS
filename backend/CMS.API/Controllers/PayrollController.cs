using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using CMS.Infrastructure.Data;
using CMS.Core.Entities;
using CMS.Core.Enums;
using CMS.API.DTOs;

namespace CMS.API.Controllers;

[Route("api/v1/[controller]")]
[ApiController]
public class PayrollController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public PayrollController(ApplicationDbContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Get payroll summary (all staff, month)
    /// </summary>
    [HttpGet]
    public async Task<IActionResult> GetPayrollSummary(
        [FromQuery] int? year,
        [FromQuery] int? month,
        [FromQuery] string? status,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        try
        {
            await Task.CompletedTask;
            
            var query = _context.Payrolls
                .Include(p => p.Staff)
                .Where(p => p.DeletedAt == null);

            // Apply filters
            if (year.HasValue)
                query = query.Where(p => p.Year == year.Value);

            if (month.HasValue)
                query = query.Where(p => p.Month == month.Value);

            if (!string.IsNullOrEmpty(status))
                query = query.Where(p => p.Status == status);

            var total = await query.CountAsync();

            var payrolls = await query
                .OrderByDescending(p => p.Year)
                .ThenByDescending(p => p.Month)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(p => new PayrollDto
                {
                    Id = p.Id,
                    TenantId = p.TenantId,
                    StaffId = p.StaffId,
                    Year = p.Year,
                    Month = p.Month,
                    BaseSalary = p.BaseSalary,
                    Commission = p.Commission,
                    Bonus = p.Bonus,
                    Deductions = p.Deductions,
                    TotalSalary = p.TotalSalary,
                    TotalWorkingDays = p.TotalWorkingDays,
                    ActualWorkingDays = p.ActualWorkingDays,
                    AbsentDays = p.AbsentDays,
                    LateDays = p.LateDays,
                    KPIScore = p.KPIScore,
                    TotalBookings = p.TotalBookings,
                    TotalRevenue = p.TotalRevenue,
                    CustomerRating = p.CustomerRating,
                    Status = p.Status,
                    PaidAt = p.PaidAt,
                    StaffName = p.Staff != null ? p.Staff.FullName : null,
                    Notes = p.Notes,
                    CreatedAt = p.CreatedAt
                })
                .ToListAsync();

            return Ok(new
            {
                data = payrolls,
                pagination = new
                {
                    page,
                    pageSize,
                    total,
                    totalPages = (int)Math.Ceiling(total / (double)pageSize)
                }
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Đã xảy ra lỗi khi lấy danh sách bảng lương", error = ex.Message });
        }
    }

    /// <summary>
    /// Get staff payroll detail
    /// </summary>
    [HttpGet("{staffId}")]
    public async Task<IActionResult> GetStaffPayroll(
        Guid staffId,
        [FromQuery] int? year,
        [FromQuery] int? month)
    {
        try
        {
            await Task.CompletedTask;
            
            var targetYear = year ?? DateTime.Now.Year;
            var targetMonth = month ?? DateTime.Now.Month;

            var payroll = await _context.Payrolls
                .Include(p => p.Staff)
                .Where(p =>
                    p.StaffId == staffId &&
                    p.Year == targetYear &&
                    p.Month == targetMonth &&
                    p.DeletedAt == null)
                .Select(p => new PayrollDto
                {
                    Id = p.Id,
                    TenantId = p.TenantId,
                    StaffId = p.StaffId,
                    Year = p.Year,
                    Month = p.Month,
                    BaseSalary = p.BaseSalary,
                    Commission = p.Commission,
                    Bonus = p.Bonus,
                    Deductions = p.Deductions,
                    TotalSalary = p.TotalSalary,
                    TotalWorkingDays = p.TotalWorkingDays,
                    ActualWorkingDays = p.ActualWorkingDays,
                    AbsentDays = p.AbsentDays,
                    LateDays = p.LateDays,
                    KPIScore = p.KPIScore,
                    TotalBookings = p.TotalBookings,
                    TotalRevenue = p.TotalRevenue,
                    CustomerRating = p.CustomerRating,
                    Status = p.Status,
                    PaidAt = p.PaidAt,
                    StaffName = p.Staff != null ? p.Staff.FullName : null,
                    Notes = p.Notes,
                    CreatedAt = p.CreatedAt
                })
                .FirstOrDefaultAsync();

            if (payroll == null)
                return NotFound(new { message = "Không tìm thấy bảng lương" });

            return Ok(new { data = payroll });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Đã xảy ra lỗi khi lấy bảng lương", error = ex.Message });
        }
    }

    /// <summary>
    /// Generate payroll for month
    /// </summary>
    [HttpPost("generate")]
    public async Task<IActionResult> GeneratePayroll([FromBody] GeneratePayrollRequest request)
    {
        try
        {
            await Task.CompletedTask;
            
            var startDate = new DateTime(request.Year, request.Month, 1);
            var endDate = startDate.AddMonths(1);

            // Get staff to generate payroll for
            var staffQuery = _context.Staff
                .Where(s => s.Status == "active" && s.DeletedAt == null);

            if (request.StaffIds != null && request.StaffIds.Any())
                staffQuery = staffQuery.Where(s => request.StaffIds.Contains(s.Id));

            var staffList = await staffQuery.ToListAsync();

            var generatedCount = 0;
            var errors = new List<object>();

            foreach (var staff in staffList)
            {
                try
                {
                    await Task.CompletedTask;
                    // Check if payroll already exists
                    var existingPayroll = await _context.Payrolls
                        .FirstOrDefaultAsync(p =>
                            p.StaffId == staff.Id &&
                            p.Year == request.Year &&
                            p.Month == request.Month &&
                            p.DeletedAt == null);

                    if (existingPayroll != null)
                    {
                        errors.Add(new { staffId = staff.Id, staffName = staff.FullName, reason = "Bảng lương đã tồn tại" });
                        continue;
                    }

                    // Get attendance data
                    var attendances = await _context.Attendances
                        .Where(a =>
                            a.StaffId == staff.Id &&
                            a.AttendanceDate >= startDate &&
                            a.AttendanceDate < endDate &&
                            a.DeletedAt == null)
                        .ToListAsync();

                    // Get shifts
                    var shifts = await _context.Shifts
                        .Where(s =>
                            s.StaffId == staff.Id &&
                            s.ShiftDate >= startDate &&
                            s.ShiftDate < endDate &&
                            s.DeletedAt == null)
                        .CountAsync();

                    var actualWorkingDays = attendances.Count(a =>
                        a.Status == AttendanceStatus.Present ||
                        a.Status == AttendanceStatus.Late ||
                        a.Status == AttendanceStatus.EarlyDeparture);

                    var absentDays = attendances.Count(a => a.Status == AttendanceStatus.Absent);
                    var lateDays = attendances.Count(a => a.Status == AttendanceStatus.Late);

                    // Calculate commission (2% of revenue)
                    // Note: This would require tracking which staff handled which bookings
                    var commission = 0m;

                    // Calculate base salary (pro-rated by working days)
                    var baseSalary = staff.BaseSalary;
                    if (shifts > 0)
                    {
                        baseSalary = staff.BaseSalary * actualWorkingDays / shifts;
                    }

                    // Calculate KPI score
                    var attendanceRate = shifts > 0 ? (decimal)actualWorkingDays / shifts : 0;
                    var punctualityRate = shifts > 0 ? (decimal)(actualWorkingDays - lateDays) / shifts : 0;
                    var kpiScore = (attendanceRate * 40) + (punctualityRate * 40) + ((staff.PerformanceRating ?? 0) * 4);

                    // Calculate total
                    var totalSalary = baseSalary + commission;

                    var payroll = new Payroll
                    {
                        Id = Guid.NewGuid(),
                        TenantId = Guid.Parse("11111111-1111-1111-1111-111111111111"),
                        StaffId = staff.Id,
                        Year = request.Year,
                        Month = request.Month,
                        BaseSalary = baseSalary,
                        Commission = commission,
                        Bonus = 0,
                        Deductions = 0,
                        TotalSalary = totalSalary,
                        TotalWorkingDays = shifts,
                        ActualWorkingDays = actualWorkingDays,
                        AbsentDays = absentDays,
                        LateDays = lateDays,
                        KPIScore = kpiScore,
                        TotalBookings = 0,
                        TotalRevenue = 0,
                        CustomerRating = staff.PerformanceRating,
                        Status = "pending",
                        CreatedAt = DateTime.UtcNow,
                        UpdatedAt = DateTime.UtcNow
                    };

                    _context.Payrolls.Add(payroll);
                    generatedCount++;
                }
                catch (Exception ex)
                {
                    errors.Add(new { staffId = staff.Id, staffName = staff.FullName, reason = ex.Message });
                }
            }

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = $"Tạo {generatedCount}/{staffList.Count} bảng lương thành công",
                generatedCount,
                totalCount = staffList.Count,
                errors
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Đã xảy ra lỗi khi tạo bảng lương", error = ex.Message });
        }
    }

    /// <summary>
    /// Get KPI scorecard (bookings, revenue, punctuality, rating)
    /// </summary>
    [HttpGet("staff/{id}/kpi")]
    public async Task<IActionResult> GetStaffKPI(
        Guid id,
        [FromQuery] int? year,
        [FromQuery] int? month)
    {
        try
        {
            await Task.CompletedTask;
            
            var staff = await _context.Staff
                .FirstOrDefaultAsync(s => s.Id == id && s.DeletedAt == null);

            if (staff == null)
                return NotFound(new { message = "Không tìm thấy nhân viên" });

            var targetYear = year ?? DateTime.Now.Year;
            var targetMonth = month ?? DateTime.Now.Month;

            var startDate = new DateTime(targetYear, targetMonth, 1);
            var endDate = startDate.AddMonths(1);

            // Get attendance data
            var attendances = await _context.Attendances
                .Where(a =>
                    a.StaffId == id &&
                    a.AttendanceDate >= startDate &&
                    a.AttendanceDate < endDate &&
                    a.DeletedAt == null)
                .ToListAsync();

            var shifts = await _context.Shifts
                .Where(s =>
                    s.StaffId == id &&
                    s.ShiftDate >= startDate &&
                    s.ShiftDate < endDate &&
                    s.DeletedAt == null)
                .CountAsync();

            var actualWorkingDays = attendances.Count(a =>
                a.Status == AttendanceStatus.Present ||
                a.Status == AttendanceStatus.Late ||
                a.Status == AttendanceStatus.EarlyDeparture);

            var lateDays = attendances.Count(a => a.Status == AttendanceStatus.Late);

            var attendanceRate = shifts > 0 ? (decimal)actualWorkingDays / shifts * 100 : 0;
            var punctualityRate = shifts > 0 ? (decimal)(actualWorkingDays - lateDays) / shifts * 100 : 0;

            // Booking metrics (would need BookingStaff junction table)
            var totalBookings = 0;
            var completedBookings = 0;
            var cancelledBookings = 0;
            var bookingCompletionRate = 0m;

            // Revenue metrics
            var totalRevenue = 0m;
            var commission = totalRevenue * staff.CommissionRate;

            // Calculate KPI score (target 95%)
            var kpiScore = (attendanceRate * 0.4m) + (punctualityRate * 0.4m) + ((staff.PerformanceRating ?? 0) * 20);

            var kpi = new KPIDto
            {
                StaffId = staff.Id,
                StaffName = staff.FullName,
                Role = staff.Role.ToString(),
                KPIScore = kpiScore,
                TotalBookings = totalBookings,
                CompletedBookings = completedBookings,
                CancelledBookings = cancelledBookings,
                BookingCompletionRate = bookingCompletionRate,
                TotalRevenue = totalRevenue,
                Commission = commission,
                AttendanceRate = attendanceRate,
                PunctualityRate = punctualityRate,
                CustomerRating = staff.PerformanceRating,
                TotalReviews = 0
            };

            return Ok(new { data = kpi });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Đã xảy ra lỗi khi lấy KPI nhân viên", error = ex.Message });
        }
    }

    /// <summary>
    /// Get commission calculation (2% sales)
    /// </summary>
    [HttpGet("staff/{id}/commission")]
    public async Task<IActionResult> GetStaffCommission(
        Guid id,
        [FromQuery] int? year,
        [FromQuery] int? month)
    {
        try
        {
            await Task.CompletedTask;
            
            var staff = await _context.Staff
                .FirstOrDefaultAsync(s => s.Id == id && s.DeletedAt == null);

            if (staff == null)
                return NotFound(new { message = "Không tìm thấy nhân viên" });

            var targetYear = year ?? DateTime.Now.Year;
            var targetMonth = month ?? DateTime.Now.Month;

            // Get payroll for commission adjustments
            var payroll = await _context.Payrolls
                .FirstOrDefaultAsync(p =>
                    p.StaffId == id &&
                    p.Year == targetYear &&
                    p.Month == targetMonth &&
                    p.DeletedAt == null);

            // Calculate revenue (would need BookingStaff junction table)
            var totalRevenue = 0m;
            var calculatedCommission = totalRevenue * staff.CommissionRate;
            var adjustments = 0m;

            if (payroll != null)
            {
                totalRevenue = payroll.TotalRevenue;
                calculatedCommission = totalRevenue * staff.CommissionRate;
                adjustments = payroll.Commission - calculatedCommission;
            }

            var commission = new CommissionDto
            {
                StaffId = staff.Id,
                StaffName = staff.FullName,
                CommissionRate = staff.CommissionRate,
                Year = targetYear,
                Month = targetMonth,
                TotalRevenue = totalRevenue,
                CalculatedCommission = calculatedCommission,
                Adjustments = adjustments,
                FinalCommission = calculatedCommission + adjustments,
                Notes = payroll?.Notes
            };

            return Ok(new { data = commission });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Đã xảy ra lỗi khi lấy hoa hồng nhân viên", error = ex.Message });
        }
    }

    /// <summary>
    /// Manual commission adjustment
    /// </summary>
    [HttpPost("staff/{id}/commission/adjust")]
    public async Task<IActionResult> AdjustCommission(
        Guid id,
        [FromQuery] int year,
        [FromQuery] int month,
        [FromBody] AdjustCommissionRequest request)
    {
        try
        {
            await Task.CompletedTask;
            
            var payroll = await _context.Payrolls
                .FirstOrDefaultAsync(p =>
                    p.StaffId == id &&
                    p.Year == year &&
                    p.Month == month &&
                    p.DeletedAt == null);

            if (payroll == null)
                return NotFound(new { message = "Không tìm thấy bảng lương" });

            // Adjust commission
            payroll.Commission += request.AdjustmentAmount;
            payroll.TotalSalary += request.AdjustmentAmount;
            payroll.Notes = string.IsNullOrEmpty(payroll.Notes)
                ? $"Điều chỉnh hoa hồng: {request.Reason}"
                : $"{payroll.Notes}\nĐiều chỉnh hoa hồng: {request.Reason}";
            payroll.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(new { message = "Điều chỉnh hoa hồng thành công" });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Đã xảy ra lỗi khi điều chỉnh hoa hồng", error = ex.Message });
        }
    }

    /// <summary>
    /// Get staff analytics (top performers, trends)
    /// </summary>
    [HttpGet("analytics")]
    public async Task<IActionResult> GetStaffAnalytics(
        [FromQuery] DateTime? fromDate,
        [FromQuery] DateTime? toDate)
    {
        try
        {
            await Task.CompletedTask;
            
            var from = fromDate ?? new DateTime(DateTime.Now.Year, DateTime.Now.Month, 1);
            var to = toDate ?? DateTime.Today.AddDays(1);

            // Total staff counts
            var totalStaff = await _context.Staff.CountAsync(s => s.DeletedAt == null);
            var activeStaff = await _context.Staff.CountAsync(s => s.Status == "active" && s.DeletedAt == null);
            var inactiveStaff = totalStaff - activeStaff;

            // Staff by role
            var staffByRole = await _context.Staff
                .Where(s => s.DeletedAt == null)
                .GroupBy(s => s.Role)
                .Select(g => new { role = g.Key.ToString(), count = g.Count() })
                .ToDictionaryAsync(x => x.role, x => x.count);

            // Top performers (by KPI score)
            var payrolls = await _context.Payrolls
                .Include(p => p.Staff)
                .Where(p =>
                    p.CreatedAt >= from &&
                    p.CreatedAt < to &&
                    p.DeletedAt == null)
                .ToListAsync();

            var topPerformers = payrolls
                .GroupBy(p => p.StaffId)
                .Select(g => new
                {
                    staffId = g.Key,
                    staff = g.First().Staff,
                    avgKPI = g.Average(p => p.KPIScore ?? 0),
                    totalRevenue = g.Sum(p => p.TotalRevenue),
                    avgRating = g.Average(p => p.CustomerRating ?? 0)
                })
                .OrderByDescending(x => x.avgKPI)
                .Take(10)
                .Select(x => new TopPerformerDto
                {
                    StaffId = x.staffId,
                    StaffName = x.staff?.FullName ?? "",
                    Role = x.staff?.Role.ToString() ?? "",
                    KPIScore = x.avgKPI,
                    TotalRevenue = x.totalRevenue,
                    CustomerRating = x.avgRating
                })
                .ToList();

            // Average metrics
            var avgAttendanceRate = payrolls.Count > 0
                ? payrolls.Average(p => p.TotalWorkingDays > 0 ? (decimal)p.ActualWorkingDays / p.TotalWorkingDays * 100 : 0)
                : 0;

            var avgPunctualityRate = payrolls.Count > 0
                ? payrolls.Average(p => p.TotalWorkingDays > 0 ? (decimal)(p.ActualWorkingDays - p.LateDays) / p.TotalWorkingDays * 100 : 0)
                : 0;

            var avgKPIScore = payrolls.Count > 0
                ? payrolls.Average(p => p.KPIScore ?? 0)
                : 0;

            var analytics = new StaffAnalyticsDto
            {
                TotalStaff = totalStaff,
                ActiveStaff = activeStaff,
                InactiveStaff = inactiveStaff,
                StaffByRole = staffByRole,
                TopPerformers = topPerformers,
                AverageAttendanceRate = avgAttendanceRate,
                AveragePunctualityRate = avgPunctualityRate,
                AverageKPIScore = avgKPIScore,
                FromDate = from,
                ToDate = to
            };

            return Ok(new { data = analytics });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Đã xảy ra lỗi khi lấy phân tích nhân viên", error = ex.Message });
        }
    }
}

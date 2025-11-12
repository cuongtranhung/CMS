using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using CMS.Infrastructure.Data;
using CMS.Core.Entities;
using CMS.Core.Enums;
using CMS.API.DTOs;

namespace CMS.API.Controllers;

[Route("api/v1/[controller]")]
[ApiController]
public class StaffController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public StaffController(ApplicationDbContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Get all staff with filters
    /// </summary>
    [HttpGet]
    public async Task<IActionResult> GetAllStaff(
        [FromQuery] StaffRole? role,
        [FromQuery] string? status,
        [FromQuery] Guid? venueId,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        try
        {
            await Task.CompletedTask;
            
            var query = _context.Staff
                .Where(s => s.DeletedAt == null);

            // Apply filters
            if (role.HasValue)
                query = query.Where(s => s.Role == role.Value);

            if (!string.IsNullOrEmpty(status))
                query = query.Where(s => s.Status == status);

            if (venueId.HasValue)
                query = query.Where(s => s.VenueId == venueId.Value);

            var total = await query.CountAsync();

            var staff = await query
                .OrderBy(s => s.EmployeeCode)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(s => new StaffDto
                {
                    Id = s.Id,
                    TenantId = s.TenantId,
                    UserId = s.UserId,
                    VenueId = s.VenueId,
                    EmployeeCode = s.EmployeeCode,
                    FirstName = s.FirstName,
                    LastName = s.LastName,
                    FullName = s.FullName,
                    Email = s.Email,
                    Phone = s.Phone,
                    Role = s.Role.ToString(),
                    Status = s.Status,
                    HireDate = s.HireDate,
                    TerminationDate = s.TerminationDate,
                    BaseSalary = s.BaseSalary,
                    CommissionRate = s.CommissionRate,
                    PaymentMethod = s.PaymentMethod,
                    DateOfBirth = s.DateOfBirth,
                    Gender = s.Gender,
                    Address = s.Address,
                    EmergencyContact = s.EmergencyContact,
                    EmergencyPhone = s.EmergencyPhone,
                    PerformanceRating = s.PerformanceRating,
                    LastReviewDate = s.LastReviewDate,
                    CreatedAt = s.CreatedAt,
                    UpdatedAt = s.UpdatedAt
                })
                .ToListAsync();

            return Ok(new
            {
                data = staff,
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
            return StatusCode(500, new { message = "Đã xảy ra lỗi khi lấy danh sách nhân viên", error = ex.Message });
        }
    }

    /// <summary>
    /// Get staff detail with permissions
    /// </summary>
    [HttpGet("{id}")]
    public async Task<IActionResult> GetStaffById(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            
            var staff = await _context.Staff
                .Where(s => s.Id == id && s.DeletedAt == null)
                .Select(s => new StaffDto
                {
                    Id = s.Id,
                    TenantId = s.TenantId,
                    UserId = s.UserId,
                    VenueId = s.VenueId,
                    EmployeeCode = s.EmployeeCode,
                    FirstName = s.FirstName,
                    LastName = s.LastName,
                    FullName = s.FullName,
                    Email = s.Email,
                    Phone = s.Phone,
                    Role = s.Role.ToString(),
                    Status = s.Status,
                    HireDate = s.HireDate,
                    TerminationDate = s.TerminationDate,
                    BaseSalary = s.BaseSalary,
                    CommissionRate = s.CommissionRate,
                    PaymentMethod = s.PaymentMethod,
                    DateOfBirth = s.DateOfBirth,
                    Gender = s.Gender,
                    Address = s.Address,
                    EmergencyContact = s.EmergencyContact,
                    EmergencyPhone = s.EmergencyPhone,
                    Permissions = s.Permissions,
                    PerformanceRating = s.PerformanceRating,
                    LastReviewDate = s.LastReviewDate,
                    CreatedAt = s.CreatedAt,
                    UpdatedAt = s.UpdatedAt
                })
                .FirstOrDefaultAsync();

            if (staff == null)
                return NotFound(new { message = "Không tìm thấy nhân viên" });

            return Ok(new { data = staff });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Đã xảy ra lỗi khi lấy thông tin nhân viên", error = ex.Message });
        }
    }

    /// <summary>
    /// Get staff by role
    /// </summary>
    [HttpGet("by-role/{role}")]
    public async Task<IActionResult> GetStaffByRole(StaffRole role)
    {
        try
        {
            await Task.CompletedTask;
            
            var staff = await _context.Staff
                .Where(s => s.Role == role && s.Status == "active" && s.DeletedAt == null)
                .Select(s => new StaffDto
                {
                    Id = s.Id,
                    EmployeeCode = s.EmployeeCode,
                    FullName = s.FullName,
                    Email = s.Email,
                    Phone = s.Phone,
                    Role = s.Role.ToString(),
                    Status = s.Status,
                    VenueId = s.VenueId
                })
                .ToListAsync();

            return Ok(new { data = staff });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Đã xảy ra lỗi khi lấy danh sách nhân viên", error = ex.Message });
        }
    }

    /// <summary>
    /// Create staff
    /// </summary>
    [HttpPost]
    public async Task<IActionResult> CreateStaff([FromBody] CreateStaffRequest request)
    {
        try
        {
            await Task.CompletedTask;
            
            // Check if employee code already exists
            var existingStaff = await _context.Staff
                .FirstOrDefaultAsync(s => s.EmployeeCode == request.EmployeeCode && s.DeletedAt == null);

            if (existingStaff != null)
                return Conflict(new { message = "Mã nhân viên đã tồn tại" });

            // Check if email already exists
            var emailExists = await _context.Staff
                .FirstOrDefaultAsync(s => s.Email == request.Email && s.DeletedAt == null);

            if (emailExists != null)
                return Conflict(new { message = "Email đã được sử dụng" });

            var staff = new Staff
            {
                Id = Guid.NewGuid(),
                TenantId = Guid.Parse("11111111-1111-1111-1111-111111111111"),
                VenueId = request.VenueId,
                EmployeeCode = request.EmployeeCode,
                FirstName = request.FirstName,
                LastName = request.LastName,
                Email = request.Email,
                Phone = request.Phone,
                Role = request.Role,
                Status = "active",
                HireDate = request.HireDate,
                BaseSalary = request.BaseSalary,
                CommissionRate = request.CommissionRate,
                PaymentMethod = request.PaymentMethod,
                DateOfBirth = request.DateOfBirth,
                Gender = request.Gender,
                Address = request.Address,
                EmergencyContact = request.EmergencyContact,
                EmergencyPhone = request.EmergencyPhone,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _context.Staff.Add(staff);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Tạo nhân viên thành công", staffId = staff.Id });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Đã xảy ra lỗi khi tạo nhân viên", error = ex.Message });
        }
    }

    /// <summary>
    /// Update staff
    /// </summary>
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateStaff(Guid id, [FromBody] UpdateStaffRequest request)
    {
        try
        {
            await Task.CompletedTask;
            
            var staff = await _context.Staff
                .FirstOrDefaultAsync(s => s.Id == id && s.DeletedAt == null);

            if (staff == null)
                return NotFound(new { message = "Không tìm thấy nhân viên" });

            // Update fields
            if (request.VenueId.HasValue)
                staff.VenueId = request.VenueId.Value;

            if (!string.IsNullOrEmpty(request.FirstName))
                staff.FirstName = request.FirstName;

            if (!string.IsNullOrEmpty(request.LastName))
                staff.LastName = request.LastName;

            if (!string.IsNullOrEmpty(request.Email))
            {
                // Check email uniqueness
                var emailExists = await _context.Staff
                    .AnyAsync(s => s.Email == request.Email && s.Id != id && s.DeletedAt == null);

                if (emailExists)
                    return Conflict(new { message = "Email đã được sử dụng" });

                staff.Email = request.Email;
            }

            if (!string.IsNullOrEmpty(request.Phone))
                staff.Phone = request.Phone;

            if (request.Role.HasValue)
                staff.Role = request.Role.Value;

            if (!string.IsNullOrEmpty(request.Status))
                staff.Status = request.Status;

            if (request.BaseSalary.HasValue)
                staff.BaseSalary = request.BaseSalary.Value;

            if (request.CommissionRate.HasValue)
                staff.CommissionRate = request.CommissionRate.Value;

            if (!string.IsNullOrEmpty(request.PaymentMethod))
                staff.PaymentMethod = request.PaymentMethod;

            if (request.DateOfBirth.HasValue)
                staff.DateOfBirth = request.DateOfBirth.Value;

            if (!string.IsNullOrEmpty(request.Gender))
                staff.Gender = request.Gender;

            if (!string.IsNullOrEmpty(request.Address))
                staff.Address = request.Address;

            if (!string.IsNullOrEmpty(request.EmergencyContact))
                staff.EmergencyContact = request.EmergencyContact;

            if (!string.IsNullOrEmpty(request.EmergencyPhone))
                staff.EmergencyPhone = request.EmergencyPhone;

            if (request.PerformanceRating.HasValue)
            {
                staff.PerformanceRating = request.PerformanceRating.Value;
                staff.LastReviewDate = DateTime.UtcNow;
            }

            staff.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(new { message = "Cập nhật nhân viên thành công" });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Đã xảy ra lỗi khi cập nhật nhân viên", error = ex.Message });
        }
    }

    /// <summary>
    /// Delete staff (soft delete)
    /// </summary>
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteStaff(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            
            var staff = await _context.Staff
                .FirstOrDefaultAsync(s => s.Id == id && s.DeletedAt == null);

            if (staff == null)
                return NotFound(new { message = "Không tìm thấy nhân viên" });

            // Check if staff has active shifts
            var hasActiveShifts = await _context.Shifts
                .AnyAsync(sh => sh.StaffId == id && sh.ShiftDate >= DateTime.Today && sh.DeletedAt == null);

            if (hasActiveShifts)
                return BadRequest(new { message = "Không thể xóa nhân viên có ca làm việc đang hoạt động" });

            // Soft delete
            staff.DeletedAt = DateTime.UtcNow;
            staff.UpdatedAt = DateTime.UtcNow;
            staff.Status = "inactive";

            await _context.SaveChangesAsync();

            return Ok(new { message = "Xóa nhân viên thành công" });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Đã xảy ra lỗi khi xóa nhân viên", error = ex.Message });
        }
    }

    /// <summary>
    /// Get staff performance metrics
    /// </summary>
    [HttpGet("{id}/performance")]
    public async Task<IActionResult> GetStaffPerformance(
        Guid id,
        [FromQuery] DateTime? fromDate,
        [FromQuery] DateTime? toDate)
    {
        try
        {
            await Task.CompletedTask;
            
            var staff = await _context.Staff
                .FirstOrDefaultAsync(s => s.Id == id && s.DeletedAt == null);

            if (staff == null)
                return NotFound(new { message = "Không tìm thấy nhân viên" });

            // Default to current month if no dates provided
            var from = fromDate ?? new DateTime(DateTime.Now.Year, DateTime.Now.Month, 1);
            var to = toDate ?? DateTime.Today.AddDays(1);

            // Get attendance metrics
            var attendances = await _context.Attendances
                .Where(a => a.StaffId == id && a.AttendanceDate >= from && a.AttendanceDate < to && a.DeletedAt == null)
                .ToListAsync();

            var totalDays = attendances.Count;
            var presentDays = attendances.Count(a => a.Status == AttendanceStatus.Present);
            var lateDays = attendances.Count(a => a.Status == AttendanceStatus.Late);

            var attendanceRate = totalDays > 0 ? (decimal)presentDays / totalDays * 100 : 0;
            var punctualityRate = totalDays > 0 ? (decimal)(totalDays - lateDays) / totalDays * 100 : 0;

            // Get booking metrics (assuming staff handles bookings)
            // Note: This would require a BookingStaff junction table in production
            var totalBookings = 0;
            var totalRevenue = 0m;
            var commission = 0m;

            // Calculate KPI score (target 95%)
            var kpiScore = (attendanceRate * 0.4m) + (punctualityRate * 0.4m) + (staff.PerformanceRating ?? 0) * 20;

            var performance = new StaffPerformanceDto
            {
                StaffId = staff.Id,
                StaffName = staff.FullName,
                Role = staff.Role.ToString(),
                KPIScore = kpiScore,
                TotalBookings = totalBookings,
                TotalRevenue = totalRevenue,
                Commission = commission,
                AttendanceRate = attendanceRate,
                PunctualityRate = punctualityRate,
                CustomerRating = staff.PerformanceRating,
                FromDate = from,
                ToDate = to
            };

            return Ok(new { data = performance });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Đã xảy ra lỗi khi lấy hiệu suất nhân viên", error = ex.Message });
        }
    }

    /// <summary>
    /// Update staff permissions
    /// </summary>
    [HttpPost("{id}/permissions")]
    public async Task<IActionResult> UpdatePermissions(Guid id, [FromBody] UpdatePermissionsRequest request)
    {
        try
        {
            await Task.CompletedTask;
            
            var staff = await _context.Staff
                .FirstOrDefaultAsync(s => s.Id == id && s.DeletedAt == null);

            if (staff == null)
                return NotFound(new { message = "Không tìm thấy nhân viên" });

            staff.Permissions = request.Permissions;
            staff.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(new { message = "Cập nhật quyền thành công" });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Đã xảy ra lỗi khi cập nhật quyền", error = ex.Message });
        }
    }
}

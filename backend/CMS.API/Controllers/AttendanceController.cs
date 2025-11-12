using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using CMS.Infrastructure.Data;
using CMS.Core.Entities;
using CMS.Core.Enums;
using CMS.API.DTOs;

namespace CMS.API.Controllers;

[Route("api/v1/[controller]")]
[ApiController]
public class AttendanceController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public AttendanceController(ApplicationDbContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Get attendance records with filters
    /// </summary>
    [HttpGet]
    public async Task<IActionResult> GetAttendanceRecords(
        [FromQuery] Guid? staffId,
        [FromQuery] DateTime? date,
        [FromQuery] AttendanceStatus? status,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        try
        {
            await Task.CompletedTask;
            
            var query = _context.Attendances
                .Include(a => a.Staff)
                .Include(a => a.Venue)
                .Where(a => a.DeletedAt == null);

            // Apply filters
            if (staffId.HasValue)
                query = query.Where(a => a.StaffId == staffId.Value);

            if (date.HasValue)
                query = query.Where(a => a.AttendanceDate.Date == date.Value.Date);

            if (status.HasValue)
                query = query.Where(a => a.Status == status.Value);

            var total = await query.CountAsync();

            var attendances = await query
                .OrderByDescending(a => a.AttendanceDate)
                .ThenByDescending(a => a.CheckInTime)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(a => new AttendanceDto
                {
                    Id = a.Id,
                    TenantId = a.TenantId,
                    StaffId = a.StaffId,
                    VenueId = a.VenueId,
                    ShiftId = a.ShiftId,
                    AttendanceDate = a.AttendanceDate,
                    CheckInTime = a.CheckInTime,
                    CheckOutTime = a.CheckOutTime,
                    Status = a.Status.ToString(),
                    StaffName = a.Staff != null ? a.Staff.FullName : null,
                    VenueName = a.Venue != null ? a.Venue.Name : null,
                    Notes = a.Notes,
                    CreatedAt = a.CreatedAt
                })
                .ToListAsync();

            return Ok(new
            {
                data = attendances,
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
            return StatusCode(500, new { message = "Đã xảy ra lỗi khi lấy danh sách điểm danh", error = ex.Message });
        }
    }

    /// <summary>
    /// Staff check-in with GPS location
    /// </summary>
    [HttpPost("checkin")]
    public async Task<IActionResult> CheckIn([FromBody] CheckInRequest request)
    {
        try
        {
            await Task.CompletedTask;
            
            // Check if staff exists
            var staff = await _context.Staff
                .FirstOrDefaultAsync(s => s.Id == request.StaffId && s.Status == "active" && s.DeletedAt == null);

            if (staff == null)
                return NotFound(new { message = "Không tìm thấy nhân viên" });

            // Check if already checked in today
            var existingAttendance = await _context.Attendances
                .FirstOrDefaultAsync(a =>
                    a.StaffId == request.StaffId &&
                    a.AttendanceDate.Date == DateTime.Today &&
                    a.DeletedAt == null);

            if (existingAttendance != null)
                return Conflict(new { message = "Nhân viên đã điểm danh hôm nay" });

            // Get shift if provided
            Shift? shift = null;
            if (request.ShiftId.HasValue)
            {
                shift = await _context.Shifts
                    .FirstOrDefaultAsync(s => s.Id == request.ShiftId.Value && s.DeletedAt == null);

                if (shift == null)
                    return NotFound(new { message = "Không tìm thấy ca làm việc" });
            }

            var now = DateTime.UtcNow;
            var localNow = DateTime.Now;  // Local time for status calculation

            // Determine status (late if after shift start time + 15 minutes grace period)
            var status = AttendanceStatus.Present;
            if (shift != null)
            {
                var shiftStartTime = shift.ShiftDate.Date + shift.StartTime;
                var graceTime = shiftStartTime.AddMinutes(15);

                if (localNow > graceTime)
                    status = AttendanceStatus.Late;
            }

            var attendance = new Attendance
            {
                Id = Guid.NewGuid(),
                TenantId = Guid.Parse("11111111-1111-1111-1111-111111111111"),
                StaffId = request.StaffId,
                VenueId = request.VenueId,
                ShiftId = request.ShiftId,
                AttendanceDate = DateTime.Today,
                CheckInTime = now,
                Status = status,
                CheckInLat = request.Latitude,
                CheckInLng = request.Longitude,
                CreatedAt = now,
                UpdatedAt = now
            };

            _context.Attendances.Add(attendance);

            // Update staff location
            if (request.Latitude.HasValue && request.Longitude.HasValue)
            {
                staff.LastLocationLat = request.Latitude.Value;
                staff.LastLocationLng = request.Longitude.Value;
                staff.UpdatedAt = now;
            }

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = status == AttendanceStatus.Late ? "Điểm danh thành công (Trễ)" : "Điểm danh thành công",
                attendanceId = attendance.Id,
                status = status.ToString()
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Đã xảy ra lỗi khi điểm danh", error = ex.Message });
        }
    }

    /// <summary>
    /// Staff check-out
    /// </summary>
    [HttpPost("checkout")]
    public async Task<IActionResult> CheckOut([FromBody] CheckOutRequest request)
    {
        try
        {
            await Task.CompletedTask;
            
            var attendance = await _context.Attendances
                .Include(a => a.Shift)
                .FirstOrDefaultAsync(a => a.Id == request.AttendanceId && a.DeletedAt == null);

            if (attendance == null)
                return NotFound(new { message = "Không tìm thấy bản ghi điểm danh" });

            if (attendance.CheckOutTime.HasValue)
                return BadRequest(new { message = "Đã checkout rồi" });

            var now = DateTime.UtcNow;
            var localNow = DateTime.Now;

            attendance.CheckOutTime = now;
            attendance.CheckOutLat = request.Latitude;
            attendance.CheckOutLng = request.Longitude;

            // Check if early departure
            if (attendance.Shift != null)
            {
                var shiftEndTime = attendance.Shift.ShiftDate.Date + attendance.Shift.EndTime;
                var graceTime = shiftEndTime.AddMinutes(-15);  // 15 minutes before shift end

                if (localNow < graceTime && attendance.Status != AttendanceStatus.Late)
                    attendance.Status = AttendanceStatus.EarlyDeparture;
            }

            attendance.UpdatedAt = now;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Checkout thành công",
                status = attendance.Status.ToString()
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Đã xảy ra lỗi khi checkout", error = ex.Message });
        }
    }

    /// <summary>
    /// Get monthly attendance summary (95% target)
    /// </summary>
    [HttpGet("summary/{staffId}")]
    public async Task<IActionResult> GetAttendanceSummary(
        Guid staffId,
        [FromQuery] int? year,
        [FromQuery] int? month)
    {
        try
        {
            await Task.CompletedTask;
            
            var staff = await _context.Staff
                .FirstOrDefaultAsync(s => s.Id == staffId && s.DeletedAt == null);

            if (staff == null)
                return NotFound(new { message = "Không tìm thấy nhân viên" });

            var targetYear = year ?? DateTime.Now.Year;
            var targetMonth = month ?? DateTime.Now.Month;

            var startDate = new DateTime(targetYear, targetMonth, 1);
            var endDate = startDate.AddMonths(1);

            var attendances = await _context.Attendances
                .Where(a =>
                    a.StaffId == staffId &&
                    a.AttendanceDate >= startDate &&
                    a.AttendanceDate < endDate &&
                    a.DeletedAt == null)
                .ToListAsync();

            // Get total working days (shifts assigned)
            var totalWorkingDays = await _context.Shifts
                .Where(s =>
                    s.StaffId == staffId &&
                    s.ShiftDate >= startDate &&
                    s.ShiftDate < endDate &&
                    s.DeletedAt == null)
                .CountAsync();

            var presentDays = attendances.Count(a => a.Status == AttendanceStatus.Present);
            var absentDays = attendances.Count(a => a.Status == AttendanceStatus.Absent);
            var lateDays = attendances.Count(a => a.Status == AttendanceStatus.Late);
            var earlyDepartureDays = attendances.Count(a => a.Status == AttendanceStatus.EarlyDeparture);

            // Calculate rates (target 95%)
            var attendanceRate = totalWorkingDays > 0
                ? (decimal)(presentDays + lateDays + earlyDepartureDays) / totalWorkingDays * 100
                : 0;

            var punctualityRate = totalWorkingDays > 0
                ? (decimal)presentDays / totalWorkingDays * 100
                : 0;

            var summary = new AttendanceSummaryDto
            {
                StaffId = staffId,
                StaffName = staff.FullName,
                Year = targetYear,
                Month = targetMonth,
                TotalWorkingDays = totalWorkingDays,
                PresentDays = presentDays,
                AbsentDays = absentDays,
                LateDays = lateDays,
                EarlyDepartureDays = earlyDepartureDays,
                AttendanceRate = attendanceRate,
                PunctualityRate = punctualityRate
            };

            return Ok(new { data = summary });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Đã xảy ra lỗi khi lấy tổng hợp điểm danh", error = ex.Message });
        }
    }

    /// <summary>
    /// Get today's attendance
    /// </summary>
    [HttpGet("today")]
    public async Task<IActionResult> GetTodayAttendance([FromQuery] Guid? venueId)
    {
        try
        {
            await Task.CompletedTask;
            
            var query = _context.Attendances
                .Include(a => a.Staff)
                .Include(a => a.Venue)
                .Where(a => a.AttendanceDate.Date == DateTime.Today && a.DeletedAt == null);

            if (venueId.HasValue)
                query = query.Where(a => a.VenueId == venueId.Value);

            var attendances = await query
                .OrderBy(a => a.CheckInTime)
                .Select(a => new AttendanceDto
                {
                    Id = a.Id,
                    TenantId = a.TenantId,
                    StaffId = a.StaffId,
                    VenueId = a.VenueId,
                    ShiftId = a.ShiftId,
                    AttendanceDate = a.AttendanceDate,
                    CheckInTime = a.CheckInTime,
                    CheckOutTime = a.CheckOutTime,
                    Status = a.Status.ToString(),
                    StaffName = a.Staff != null ? a.Staff.FullName : null,
                    VenueName = a.Venue != null ? a.Venue.Name : null,
                    Notes = a.Notes,
                    CreatedAt = a.CreatedAt
                })
                .ToListAsync();

            return Ok(new { data = attendances });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Đã xảy ra lỗi khi lấy điểm danh hôm nay", error = ex.Message });
        }
    }
}

using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using CMS.Infrastructure.Data;
using CMS.Core.Entities;
using CMS.Core.Enums;
using CMS.API.DTOs;

namespace CMS.API.Controllers;

[Route("api/v1/[controller]")]
[ApiController]
public class ShiftsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public ShiftsController(ApplicationDbContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Get all shifts (168 shifts/week)
    /// </summary>
    [HttpGet]
    public async Task<IActionResult> GetAllShifts(
        [FromQuery] Guid? venueId,
        [FromQuery] Guid? staffId,
        [FromQuery] DateTime? fromDate,
        [FromQuery] DateTime? toDate,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 50)
    {
        try
        {
            await Task.CompletedTask;
            
            var query = _context.Shifts
                .Include(s => s.Staff)
                .Include(s => s.Venue)
                .Where(s => s.DeletedAt == null);

            // Apply filters
            if (venueId.HasValue)
                query = query.Where(s => s.VenueId == venueId.Value);

            if (staffId.HasValue)
                query = query.Where(s => s.StaffId == staffId.Value);

            if (fromDate.HasValue)
                query = query.Where(s => s.ShiftDate >= fromDate.Value);

            if (toDate.HasValue)
                query = query.Where(s => s.ShiftDate <= toDate.Value);

            var total = await query.CountAsync();

            var shifts = await query
                .OrderBy(s => s.ShiftDate)
                .ThenBy(s => s.StartTime)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(s => new ShiftDto
                {
                    Id = s.Id,
                    TenantId = s.TenantId,
                    VenueId = s.VenueId,
                    StaffId = s.StaffId,
                    ShiftDate = s.ShiftDate,
                    ShiftType = s.ShiftType.ToString(),
                    StartTime = s.StartTime,
                    EndTime = s.EndTime,
                    StaffName = s.Staff != null ? s.Staff.FullName : null,
                    VenueName = s.Venue != null ? s.Venue.Name : null,
                    Notes = s.Notes,
                    CreatedAt = s.CreatedAt
                })
                .ToListAsync();

            return Ok(new
            {
                data = shifts,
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
            return StatusCode(500, new { message = "Đã xảy ra lỗi khi lấy danh sách ca làm việc", error = ex.Message });
        }
    }

    /// <summary>
    /// Get shift calendar view (weekly)
    /// </summary>
    [HttpGet("calendar")]
    public async Task<IActionResult> GetShiftCalendar([FromQuery] DateTime? date)
    {
        try
        {
            await Task.CompletedTask;
            
            var targetDate = date ?? DateTime.Today;

            // Get start of week (Monday)
            var startOfWeek = targetDate.AddDays(-(int)targetDate.DayOfWeek + (int)DayOfWeek.Monday);
            var endOfWeek = startOfWeek.AddDays(7);

            var shifts = await _context.Shifts
                .Include(s => s.Staff)
                .Include(s => s.Venue)
                .Where(s => s.ShiftDate >= startOfWeek && s.ShiftDate < endOfWeek && s.DeletedAt == null)
                .OrderBy(s => s.ShiftDate)
                .ThenBy(s => s.StartTime)
                .Select(s => new ShiftDto
                {
                    Id = s.Id,
                    TenantId = s.TenantId,
                    VenueId = s.VenueId,
                    StaffId = s.StaffId,
                    ShiftDate = s.ShiftDate,
                    ShiftType = s.ShiftType.ToString(),
                    StartTime = s.StartTime,
                    EndTime = s.EndTime,
                    StaffName = s.Staff != null ? s.Staff.FullName : null,
                    VenueName = s.Venue != null ? s.Venue.Name : null,
                    Notes = s.Notes,
                    CreatedAt = s.CreatedAt
                })
                .ToListAsync();

            return Ok(new
            {
                data = shifts,
                weekStart = startOfWeek,
                weekEnd = endOfWeek
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Đã xảy ra lỗi khi lấy lịch ca làm việc", error = ex.Message });
        }
    }

    /// <summary>
    /// Create shift (Morning/Afternoon/Evening)
    /// </summary>
    [HttpPost]
    public async Task<IActionResult> CreateShift([FromBody] CreateShiftRequest request)
    {
        try
        {
            await Task.CompletedTask;
            
            // Check if venue exists
            var venueExists = await _context.Venues
                .AnyAsync(v => v.Id == request.VenueId && v.DeletedAt == null);

            if (!venueExists)
                return NotFound(new { message = "Không tìm thấy cụm sân" });

            // Check if staff exists if assigned
            if (request.StaffId.HasValue)
            {
                var staffExists = await _context.Staff
                    .AnyAsync(s => s.Id == request.StaffId.Value && s.Status == "active" && s.DeletedAt == null);

                if (!staffExists)
                    return NotFound(new { message = "Không tìm thấy nhân viên" });

                // Check if staff already has a shift at this time
                var hasConflict = await _context.Shifts
                    .AnyAsync(s =>
                        s.StaffId == request.StaffId.Value &&
                        s.ShiftDate == request.ShiftDate &&
                        s.DeletedAt == null);

                if (hasConflict)
                    return Conflict(new { message = "Nhân viên đã có ca làm việc trong ngày này" });
            }

            var shift = new Shift
            {
                Id = Guid.NewGuid(),
                TenantId = Guid.Parse("11111111-1111-1111-1111-111111111111"),
                VenueId = request.VenueId,
                StaffId = request.StaffId,
                ShiftDate = request.ShiftDate,
                ShiftType = request.ShiftType,
                StartTime = request.StartTime,
                EndTime = request.EndTime,
                Notes = request.Notes,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _context.Shifts.Add(shift);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Tạo ca làm việc thành công", shiftId = shift.Id });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Đã xảy ra lỗi khi tạo ca làm việc", error = ex.Message });
        }
    }

    /// <summary>
    /// Update shift
    /// </summary>
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateShift(Guid id, [FromBody] UpdateShiftRequest request)
    {
        try
        {
            await Task.CompletedTask;
            
            var shift = await _context.Shifts
                .FirstOrDefaultAsync(s => s.Id == id && s.DeletedAt == null);

            if (shift == null)
                return NotFound(new { message = "Không tìm thấy ca làm việc" });

            // Update fields
            if (request.StaffId.HasValue)
            {
                // Check if staff exists
                var staffExists = await _context.Staff
                    .AnyAsync(s => s.Id == request.StaffId.Value && s.Status == "active" && s.DeletedAt == null);

                if (!staffExists)
                    return NotFound(new { message = "Không tìm thấy nhân viên" });

                // Check for conflicts
                var hasConflict = await _context.Shifts
                    .AnyAsync(s =>
                        s.StaffId == request.StaffId.Value &&
                        s.ShiftDate == (request.ShiftDate ?? shift.ShiftDate) &&
                        s.Id != id &&
                        s.DeletedAt == null);

                if (hasConflict)
                    return Conflict(new { message = "Nhân viên đã có ca làm việc trong ngày này" });

                shift.StaffId = request.StaffId.Value;
            }

            if (request.ShiftDate.HasValue)
                shift.ShiftDate = request.ShiftDate.Value;

            if (request.ShiftType.HasValue)
                shift.ShiftType = request.ShiftType.Value;

            if (request.StartTime.HasValue)
                shift.StartTime = request.StartTime.Value;

            if (request.EndTime.HasValue)
                shift.EndTime = request.EndTime.Value;

            if (request.Notes != null)
                shift.Notes = request.Notes;

            shift.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(new { message = "Cập nhật ca làm việc thành công" });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Đã xảy ra lỗi khi cập nhật ca làm việc", error = ex.Message });
        }
    }

    /// <summary>
    /// Delete shift
    /// </summary>
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteShift(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            
            var shift = await _context.Shifts
                .FirstOrDefaultAsync(s => s.Id == id && s.DeletedAt == null);

            if (shift == null)
                return NotFound(new { message = "Không tìm thấy ca làm việc" });

            // Check if shift has attendance records
            var hasAttendance = await _context.Attendances
                .AnyAsync(a => a.ShiftId == id && a.DeletedAt == null);

            if (hasAttendance)
                return BadRequest(new { message = "Không thể xóa ca làm việc đã có điểm danh" });

            // Soft delete
            shift.DeletedAt = DateTime.UtcNow;
            shift.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(new { message = "Xóa ca làm việc thành công" });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Đã xảy ra lỗi khi xóa ca làm việc", error = ex.Message });
        }
    }

    /// <summary>
    /// Assign staff to shift
    /// </summary>
    [HttpPost("{id}/assign")]
    public async Task<IActionResult> AssignStaffToShift(Guid id, [FromBody] AssignShiftRequest request)
    {
        try
        {
            await Task.CompletedTask;
            
            var shift = await _context.Shifts
                .FirstOrDefaultAsync(s => s.Id == id && s.DeletedAt == null);

            if (shift == null)
                return NotFound(new { message = "Không tìm thấy ca làm việc" });

            // Check if staff exists
            var staff = await _context.Staff
                .FirstOrDefaultAsync(s => s.Id == request.StaffId && s.Status == "active" && s.DeletedAt == null);

            if (staff == null)
                return NotFound(new { message = "Không tìm thấy nhân viên" });

            // Check for conflicts
            var hasConflict = await _context.Shifts
                .AnyAsync(s =>
                    s.StaffId == request.StaffId &&
                    s.ShiftDate == shift.ShiftDate &&
                    s.Id != id &&
                    s.DeletedAt == null);

            if (hasConflict)
                return Conflict(new { message = "Nhân viên đã có ca làm việc trong ngày này" });

            shift.StaffId = request.StaffId;
            shift.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(new { message = "Phân công ca làm việc thành công" });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Đã xảy ra lỗi khi phân công ca làm việc", error = ex.Message });
        }
    }

    /// <summary>
    /// Bulk assign shifts
    /// </summary>
    [HttpPost("bulk-assign")]
    public async Task<IActionResult> BulkAssignShifts([FromBody] BulkAssignShiftsRequest request)
    {
        try
        {
            await Task.CompletedTask;
            
            var successCount = 0;
            var failedAssignments = new List<object>();

            foreach (var assignment in request.Assignments)
            {
                var shift = await _context.Shifts
                    .FirstOrDefaultAsync(s => s.Id == assignment.ShiftId && s.DeletedAt == null);

                if (shift == null)
                {
                    failedAssignments.Add(new { shiftId = assignment.ShiftId, reason = "Không tìm thấy ca làm việc" });
                    continue;
                }

                // Check if staff exists
                var staffExists = await _context.Staff
                    .AnyAsync(s => s.Id == assignment.StaffId && s.Status == "active" && s.DeletedAt == null);

                if (!staffExists)
                {
                    failedAssignments.Add(new { shiftId = assignment.ShiftId, staffId = assignment.StaffId, reason = "Không tìm thấy nhân viên" });
                    continue;
                }

                // Check for conflicts
                var hasConflict = await _context.Shifts
                    .AnyAsync(s =>
                        s.StaffId == assignment.StaffId &&
                        s.ShiftDate == shift.ShiftDate &&
                        s.Id != assignment.ShiftId &&
                        s.DeletedAt == null);

                if (hasConflict)
                {
                    failedAssignments.Add(new { shiftId = assignment.ShiftId, staffId = assignment.StaffId, reason = "Nhân viên đã có ca làm việc trong ngày này" });
                    continue;
                }

                shift.StaffId = assignment.StaffId;
                shift.UpdatedAt = DateTime.UtcNow;
                successCount++;
            }

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = $"Phân công {successCount}/{request.Assignments.Count} ca làm việc thành công",
                successCount,
                totalCount = request.Assignments.Count,
                failed = failedAssignments
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Đã xảy ra lỗi khi phân công ca làm việc hàng loạt", error = ex.Message });
        }
    }
}

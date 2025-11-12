using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using CMS.Infrastructure.Data;
using CMS.Core.Entities;
using CMS.Core.Enums;
using CMS.API.DTOs;

namespace CMS.API.Controllers;

[Route("api/v1/[controller]")]
[ApiController]
public class TimeOffController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public TimeOffController(ApplicationDbContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Get time off requests
    /// </summary>
    [HttpGet]
    public async Task<IActionResult> GetTimeOffRequests(
        [FromQuery] Guid? staffId,
        [FromQuery] TimeOffStatus? status,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        try
        {
            await Task.CompletedTask;
            
            var query = _context.TimeOffs
                .Include(t => t.Staff)
                .Include(t => t.Approver)
                .Where(t => t.DeletedAt == null);

            // Apply filters
            if (staffId.HasValue)
                query = query.Where(t => t.StaffId == staffId.Value);

            if (status.HasValue)
                query = query.Where(t => t.Status == status.Value);

            var total = await query.CountAsync();

            var timeOffs = await query
                .OrderByDescending(t => t.CreatedAt)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(t => new TimeOffDto
                {
                    Id = t.Id,
                    TenantId = t.TenantId,
                    StaffId = t.StaffId,
                    Type = t.Type.ToString(),
                    Status = t.Status.ToString(),
                    StartDate = t.StartDate,
                    EndDate = t.EndDate,
                    TotalDays = t.TotalDays,
                    Reason = t.Reason,
                    ApprovedBy = t.ApprovedBy,
                    ApproverName = t.Approver != null ? t.Approver.FullName : null,
                    ApprovedAt = t.ApprovedAt,
                    RejectionReason = t.RejectionReason,
                    StaffName = t.Staff != null ? t.Staff.FullName : null,
                    CreatedAt = t.CreatedAt
                })
                .ToListAsync();

            return Ok(new
            {
                data = timeOffs,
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
            return StatusCode(500, new { message = "Đã xảy ra lỗi khi lấy danh sách đơn xin nghỉ", error = ex.Message });
        }
    }

    /// <summary>
    /// Create time off request
    /// </summary>
    [HttpPost]
    public async Task<IActionResult> CreateTimeOffRequest([FromBody] CreateTimeOffRequest request)
    {
        try
        {
            await Task.CompletedTask;
            
            // Check if staff exists
            var staff = await _context.Staff
                .FirstOrDefaultAsync(s => s.Id == request.StaffId && s.Status == "active" && s.DeletedAt == null);

            if (staff == null)
                return NotFound(new { message = "Không tìm thấy nhân viên" });

            // Validate dates
            if (request.EndDate < request.StartDate)
                return BadRequest(new { message = "Ngày kết thúc phải sau ngày bắt đầu" });

            // Calculate total days
            var totalDays = (int)(request.EndDate.Date - request.StartDate.Date).TotalDays + 1;

            // Check for overlapping time off requests
            var hasOverlap = await _context.TimeOffs
                .AnyAsync(t =>
                    t.StaffId == request.StaffId &&
                    t.Status != TimeOffStatus.Rejected &&
                    t.Status != TimeOffStatus.Cancelled &&
                    (
                        (request.StartDate >= t.StartDate && request.StartDate <= t.EndDate) ||
                        (request.EndDate >= t.StartDate && request.EndDate <= t.EndDate) ||
                        (request.StartDate <= t.StartDate && request.EndDate >= t.EndDate)
                    ) &&
                    t.DeletedAt == null);

            if (hasOverlap)
                return Conflict(new { message = "Đã có đơn xin nghỉ trong khoảng thời gian này" });

            var timeOff = new TimeOff
            {
                Id = Guid.NewGuid(),
                TenantId = Guid.Parse("11111111-1111-1111-1111-111111111111"),
                StaffId = request.StaffId,
                Type = request.Type,
                Status = TimeOffStatus.Pending,
                StartDate = request.StartDate,
                EndDate = request.EndDate,
                TotalDays = totalDays,
                Reason = request.Reason,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _context.TimeOffs.Add(timeOff);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Tạo đơn xin nghỉ thành công", timeOffId = timeOff.Id });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Đã xảy ra lỗi khi tạo đơn xin nghỉ", error = ex.Message });
        }
    }

    /// <summary>
    /// Approve time off request
    /// </summary>
    [HttpPost("{id}/approve")]
    public async Task<IActionResult> ApproveTimeOff(Guid id, [FromBody] ApproveTimeOffRequest request)
    {
        try
        {
            await Task.CompletedTask;
            
            var timeOff = await _context.TimeOffs
                .FirstOrDefaultAsync(t => t.Id == id && t.DeletedAt == null);

            if (timeOff == null)
                return NotFound(new { message = "Không tìm thấy đơn xin nghỉ" });

            if (timeOff.Status != TimeOffStatus.Pending)
                return BadRequest(new { message = "Chỉ có thể duyệt đơn đang chờ" });

            // Check if approver exists
            var approver = await _context.Staff
                .FirstOrDefaultAsync(s => s.Id == request.ApprovedBy && s.DeletedAt == null);

            if (approver == null)
                return NotFound(new { message = "Không tìm thấy người duyệt" });

            timeOff.Status = TimeOffStatus.Approved;
            timeOff.ApprovedBy = request.ApprovedBy;
            timeOff.ApprovedAt = DateTime.UtcNow;
            timeOff.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(new { message = "Duyệt đơn xin nghỉ thành công" });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Đã xảy ra lỗi khi duyệt đơn xin nghỉ", error = ex.Message });
        }
    }

    /// <summary>
    /// Reject time off request with reason
    /// </summary>
    [HttpPost("{id}/reject")]
    public async Task<IActionResult> RejectTimeOff(Guid id, [FromBody] RejectTimeOffRequest request)
    {
        try
        {
            await Task.CompletedTask;
            
            var timeOff = await _context.TimeOffs
                .FirstOrDefaultAsync(t => t.Id == id && t.DeletedAt == null);

            if (timeOff == null)
                return NotFound(new { message = "Không tìm thấy đơn xin nghỉ" });

            if (timeOff.Status != TimeOffStatus.Pending)
                return BadRequest(new { message = "Chỉ có thể từ chối đơn đang chờ" });

            // Check if rejector exists
            var rejector = await _context.Staff
                .FirstOrDefaultAsync(s => s.Id == request.RejectedBy && s.DeletedAt == null);

            if (rejector == null)
                return NotFound(new { message = "Không tìm thấy người từ chối" });

            if (string.IsNullOrWhiteSpace(request.Reason))
                return BadRequest(new { message = "Vui lòng nhập lý do từ chối" });

            timeOff.Status = TimeOffStatus.Rejected;
            timeOff.ApprovedBy = request.RejectedBy;
            timeOff.RejectionReason = request.Reason;
            timeOff.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(new { message = "Từ chối đơn xin nghỉ thành công" });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Đã xảy ra lỗi khi từ chối đơn xin nghỉ", error = ex.Message });
        }
    }
}

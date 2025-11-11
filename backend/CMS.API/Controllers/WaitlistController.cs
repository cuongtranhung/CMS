using Microsoft.AspNetCore.Mvc;
using CMS.Core.Entities;
using CMS.Core.Interfaces;
using CMS.Core.Enums;
using CMS.Application.DTOs;
using CMS.Application.DTOs.Common;

namespace CMS.API.Controllers;

[ApiController]
[Route("api/waitlist")]
public class WaitlistController : ControllerBase
{
    private readonly IWaitlistRepository _waitlistRepository;
    private readonly ICourtRepository _courtRepository;
    private readonly IBookingRepository _bookingRepository;
    private readonly ILogger<WaitlistController> _logger;

    public WaitlistController(
        IWaitlistRepository waitlistRepository,
        ICourtRepository courtRepository,
        IBookingRepository bookingRepository,
        ILogger<WaitlistController> logger)
    {
        _waitlistRepository = waitlistRepository;
        _courtRepository = courtRepository;
        _bookingRepository = bookingRepository;
        _logger = logger;
    }

    /// <summary>
    /// Lấy danh sách waitlist
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<ApiResponse<IEnumerable<WaitlistDto>>>> GetWaitlist([FromQuery] Guid? courtId, [FromQuery] Guid? userId)
    {
        try
        {
            IEnumerable<Waitlist> waitlistEntries;

            if (courtId.HasValue)
            {
                waitlistEntries = await _waitlistRepository.GetWaitlistByCourtIdAsync(courtId.Value);
            }
            else if (userId.HasValue)
            {
                waitlistEntries = await _waitlistRepository.GetWaitlistByUserIdAsync(userId.Value);
            }
            else
            {
                waitlistEntries = await _waitlistRepository.GetAllAsync();
            }

            var waitlistDtos = waitlistEntries.Select(MapToDto);

            return Ok(ApiResponse<IEnumerable<WaitlistDto>>.SuccessResponse(waitlistDtos));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting waitlist");
            return StatusCode(500, ApiResponse<IEnumerable<WaitlistDto>>.ErrorResponse("Có lỗi xảy ra khi lấy danh sách waitlist"));
        }
    }

    /// <summary>
    /// Thêm vào waitlist
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<ApiResponse<WaitlistDto>>> AddToWaitlist([FromBody] CreateWaitlistDto createDto)
    {
        try
        {
            var court = await _courtRepository.GetByIdAsync(createDto.CourtId);
            if (court == null)
            {
                return NotFound(ApiResponse<WaitlistDto>.ErrorResponse("Không tìm thấy sân"));
            }

            // Check if user already on waitlist for this court and date
            var existingEntry = await _waitlistRepository.GetActiveWaitlistEntryAsync(
                createDto.CourtId,
                createDto.UserId,
                createDto.PreferredDate
            );

            if (existingEntry != null)
            {
                return BadRequest(ApiResponse<WaitlistDto>.ErrorResponse("Khách hàng đã có trong danh sách chờ cho sân và ngày này"));
            }

            // Get next priority number
            var nextPriority = await _waitlistRepository.GetNextPriorityAsync(createDto.CourtId, createDto.PreferredDate);

            var waitlistEntry = new Waitlist
            {
                CourtId = createDto.CourtId,
                UserId = createDto.UserId,
                PreferredDate = createDto.PreferredDate,
                PreferredStartTime = createDto.PreferredStartTime,
                PreferredEndTime = createDto.PreferredEndTime,
                Status = WaitlistStatus.Active,
                Priority = nextPriority,
                Notes = createDto.Notes
            };

            var createdEntry = await _waitlistRepository.AddAsync(waitlistEntry);

            return CreatedAtAction(
                nameof(GetWaitlist),
                new { courtId = createdEntry.CourtId },
                ApiResponse<WaitlistDto>.SuccessResponse(MapToDto(createdEntry), "Thêm vào danh sách chờ thành công")
            );
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error adding to waitlist");
            return StatusCode(500, ApiResponse<WaitlistDto>.ErrorResponse("Có lỗi xảy ra khi thêm vào danh sách chờ"));
        }
    }

    /// <summary>
    /// Cập nhật thông tin waitlist
    /// </summary>
    [HttpPut("{id}")]
    public async Task<ActionResult<ApiResponse<WaitlistDto>>> UpdateWaitlist(Guid id, [FromBody] UpdateWaitlistDto updateDto)
    {
        try
        {
            var waitlistEntry = await _waitlistRepository.GetByIdAsync(id);
            if (waitlistEntry == null)
            {
                return NotFound(ApiResponse<WaitlistDto>.ErrorResponse("Không tìm thấy mục waitlist"));
            }

            if (waitlistEntry.Status == WaitlistStatus.Converted)
            {
                return BadRequest(ApiResponse<WaitlistDto>.ErrorResponse("Không thể cập nhật mục đã chuyển thành booking"));
            }

            waitlistEntry.PreferredDate = updateDto.PreferredDate;
            waitlistEntry.PreferredStartTime = updateDto.PreferredStartTime;
            waitlistEntry.PreferredEndTime = updateDto.PreferredEndTime;
            waitlistEntry.Status = updateDto.Status;
            waitlistEntry.Priority = updateDto.Priority;
            waitlistEntry.Notes = updateDto.Notes;

            await _waitlistRepository.UpdateAsync(waitlistEntry);

            return Ok(ApiResponse<WaitlistDto>.SuccessResponse(MapToDto(waitlistEntry), "Cập nhật waitlist thành công"));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating waitlist: {WaitlistId}", id);
            return StatusCode(500, ApiResponse<WaitlistDto>.ErrorResponse("Có lỗi xảy ra khi cập nhật waitlist"));
        }
    }

    /// <summary>
    /// Xóa khỏi waitlist (soft delete)
    /// </summary>
    [HttpDelete("{id}")]
    public async Task<ActionResult<ApiResponse<bool>>> RemoveFromWaitlist(Guid id)
    {
        try
        {
            var waitlistEntry = await _waitlistRepository.GetByIdAsync(id);
            if (waitlistEntry == null)
            {
                return NotFound(ApiResponse<bool>.ErrorResponse("Không tìm thấy mục waitlist"));
            }

            if (waitlistEntry.Status == WaitlistStatus.Converted)
            {
                return BadRequest(ApiResponse<bool>.ErrorResponse("Không thể xóa mục đã chuyển thành booking"));
            }

            await _waitlistRepository.DeleteAsync(id);

            return Ok(ApiResponse<bool>.SuccessResponse(true, "Xóa khỏi danh sách chờ thành công"));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error removing from waitlist: {WaitlistId}", id);
            return StatusCode(500, ApiResponse<bool>.ErrorResponse("Có lỗi xảy ra khi xóa khỏi danh sách chờ"));
        }
    }

    /// <summary>
    /// Gửi thông báo cho khách hàng trong waitlist
    /// </summary>
    [HttpPost("{id}/notify")]
    public async Task<ActionResult<ApiResponse<WaitlistDto>>> NotifyCustomer(Guid id, [FromBody] NotifyWaitlistDto notifyDto)
    {
        try
        {
            var waitlistEntry = await _waitlistRepository.GetByIdAsync(id);
            if (waitlistEntry == null)
            {
                return NotFound(ApiResponse<WaitlistDto>.ErrorResponse("Không tìm thấy mục waitlist"));
            }

            if (waitlistEntry.Status != WaitlistStatus.Active)
            {
                return BadRequest(ApiResponse<WaitlistDto>.ErrorResponse("Chỉ có thể gửi thông báo cho mục đang chờ"));
            }

            // TODO: Implement notification logic (SMS/Email/Push)
            // For now, just update the status and notification time

            waitlistEntry.Status = WaitlistStatus.Notified;
            waitlistEntry.NotifiedAt = DateTime.UtcNow;

            await _waitlistRepository.UpdateAsync(waitlistEntry);

            _logger.LogInformation("Notification sent to user {UserId} for waitlist {WaitlistId} via {Method}",
                waitlistEntry.UserId, id, notifyDto.NotificationMethod);

            return Ok(ApiResponse<WaitlistDto>.SuccessResponse(MapToDto(waitlistEntry), "Gửi thông báo thành công"));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error notifying customer: {WaitlistId}", id);
            return StatusCode(500, ApiResponse<WaitlistDto>.ErrorResponse("Có lỗi xảy ra khi gửi thông báo"));
        }
    }

    /// <summary>
    /// Chuyển waitlist thành booking
    /// </summary>
    [HttpPost("{id}/convert")]
    public async Task<ActionResult<ApiResponse<BookingDto>>> ConvertToBooking(Guid id, [FromBody] ConvertWaitlistDto convertDto)
    {
        try
        {
            var waitlistEntry = await _waitlistRepository.GetByIdAsync(id);
            if (waitlistEntry == null)
            {
                return NotFound(ApiResponse<BookingDto>.ErrorResponse("Không tìm thấy mục waitlist"));
            }

            if (waitlistEntry.Status == WaitlistStatus.Converted)
            {
                return BadRequest(ApiResponse<BookingDto>.ErrorResponse("Mục waitlist đã được chuyển thành booking"));
            }

            // Check for overlapping bookings
            var hasOverlap = await _bookingRepository.HasOverlappingBookingAsync(
                waitlistEntry.CourtId,
                convertDto.StartTime,
                convertDto.EndTime
            );

            if (hasOverlap)
            {
                return BadRequest(ApiResponse<BookingDto>.ErrorResponse("Sân đã được đặt trong khung giờ này"));
            }

            // Calculate price (simplified)
            var duration = (convertDto.EndTime - convertDto.StartTime).TotalHours;
            var totalAmount = (decimal)(duration * 100000); // 100,000 VND/hour

            // Create booking
            var booking = new Booking
            {
                CourtId = waitlistEntry.CourtId,
                UserId = waitlistEntry.UserId,
                StartTime = convertDto.StartTime,
                EndTime = convertDto.EndTime,
                Type = BookingType.Single,
                Status = BookingStatus.Confirmed,
                TotalAmount = totalAmount,
                PaidAmount = 0,
                RemainingAmount = totalAmount,
                NumberOfPlayers = 2, // Default
                Notes = convertDto.BookingNotes,
                IsRecurring = false
            };

            var createdBooking = await _bookingRepository.AddAsync(booking);

            // Update waitlist entry
            waitlistEntry.Status = WaitlistStatus.Converted;
            waitlistEntry.ConvertedToBookingAt = DateTime.UtcNow;
            waitlistEntry.BookingId = createdBooking.Id;

            await _waitlistRepository.UpdateAsync(waitlistEntry);

            // Update court status
            await _courtRepository.UpdateCourtStatusAsync(waitlistEntry.CourtId, CourtStatus.Reserved);

            var bookingDto = new BookingDto
            {
                Id = createdBooking.Id,
                CourtId = createdBooking.CourtId,
                UserId = createdBooking.UserId,
                StartTime = createdBooking.StartTime,
                EndTime = createdBooking.EndTime,
                Status = createdBooking.Status,
                Type = createdBooking.Type,
                TotalAmount = createdBooking.TotalAmount,
                PaidAmount = createdBooking.PaidAmount,
                RemainingAmount = createdBooking.RemainingAmount,
                Notes = createdBooking.Notes,
                NumberOfPlayers = createdBooking.NumberOfPlayers,
                IsRecurring = createdBooking.IsRecurring,
                CreatedAt = createdBooking.CreatedAt
            };

            return Ok(ApiResponse<BookingDto>.SuccessResponse(bookingDto, "Chuyển thành booking thành công"));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error converting waitlist to booking: {WaitlistId}", id);
            return StatusCode(500, ApiResponse<BookingDto>.ErrorResponse("Có lỗi xảy ra khi chuyển thành booking"));
        }
    }

    private static WaitlistDto MapToDto(Waitlist waitlist)
    {
        return new WaitlistDto
        {
            Id = waitlist.Id,
            CourtId = waitlist.CourtId,
            CourtName = waitlist.Court?.Name ?? string.Empty,
            UserId = waitlist.UserId,
            UserName = waitlist.User?.FullName ?? string.Empty,
            UserPhone = waitlist.User?.Phone ?? string.Empty,
            PreferredDate = waitlist.PreferredDate,
            PreferredStartTime = waitlist.PreferredStartTime,
            PreferredEndTime = waitlist.PreferredEndTime,
            Status = waitlist.Status,
            Priority = waitlist.Priority,
            Notes = waitlist.Notes,
            NotifiedAt = waitlist.NotifiedAt,
            ConvertedToBookingAt = waitlist.ConvertedToBookingAt,
            BookingId = waitlist.BookingId,
            CreatedAt = waitlist.CreatedAt
        };
    }
}

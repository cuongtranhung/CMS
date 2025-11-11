using Microsoft.AspNetCore.Mvc;
using CMS.Core.Entities;
using CMS.Core.Interfaces;
using CMS.Core.Enums;
using CMS.Application.DTOs;
using CMS.Application.DTOs.Common;

namespace CMS.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class BookingsController : ControllerBase
{
    private readonly IBookingRepository _bookingRepository;
    private readonly ICourtRepository _courtRepository;
    private readonly ILogger<BookingsController> _logger;

    public BookingsController(
        IBookingRepository bookingRepository,
        ICourtRepository courtRepository,
        ILogger<BookingsController> logger)
    {
        _bookingRepository = bookingRepository;
        _courtRepository = courtRepository;
        _logger = logger;
    }

    /// <summary>
    /// Lấy danh sách booking với bộ lọc
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<ApiResponse<IEnumerable<BookingDto>>>> GetBookings([FromQuery] BookingQueryDto query)
    {
        try
        {
            IEnumerable<Booking> bookings;

            if (query.UserId.HasValue)
            {
                bookings = await _bookingRepository.GetBookingsByUserAsync(query.UserId.Value);
            }
            else if (query.CourtId.HasValue && query.StartDate.HasValue && query.EndDate.HasValue)
            {
                bookings = await _bookingRepository.GetBookingsByCourtAsync(query.CourtId.Value, query.StartDate.Value, query.EndDate.Value);
            }
            else if (query.Status.HasValue)
            {
                bookings = await _bookingRepository.GetBookingsByStatusAsync(query.Status.Value);
            }
            else
            {
                bookings = await _bookingRepository.GetAllAsync();
            }

            var bookingDtos = bookings.Select(MapToDto);

            return Ok(ApiResponse<IEnumerable<BookingDto>>.SuccessResponse(bookingDtos));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting bookings");
            return StatusCode(500, ApiResponse<IEnumerable<BookingDto>>.ErrorResponse("Có lỗi xảy ra khi lấy danh sách booking"));
        }
    }

    /// <summary>
    /// Lấy booking sắp tới của user
    /// </summary>
    [HttpGet("upcoming/{userId}")]
    public async Task<ActionResult<ApiResponse<IEnumerable<BookingDto>>>> GetUpcomingBookings(Guid userId)
    {
        try
        {
            var bookings = await _bookingRepository.GetUpcomingBookingsAsync(userId);
            var bookingDtos = bookings.Select(MapToDto);

            return Ok(ApiResponse<IEnumerable<BookingDto>>.SuccessResponse(bookingDtos));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting upcoming bookings for user: {UserId}", userId);
            return StatusCode(500, ApiResponse<IEnumerable<BookingDto>>.ErrorResponse("Có lỗi xảy ra khi lấy danh sách booking"));
        }
    }

    /// <summary>
    /// Lấy thông tin chi tiết một booking
    /// </summary>
    [HttpGet("{id}")]
    public async Task<ActionResult<ApiResponse<BookingDto>>> GetBooking(Guid id)
    {
        try
        {
            var booking = await _bookingRepository.GetBookingWithDetailsAsync(id);

            if (booking == null)
            {
                return NotFound(ApiResponse<BookingDto>.ErrorResponse("Không tìm thấy booking"));
            }

            return Ok(ApiResponse<BookingDto>.SuccessResponse(MapToDto(booking)));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting booking: {BookingId}", id);
            return StatusCode(500, ApiResponse<BookingDto>.ErrorResponse("Có lỗi xảy ra khi lấy thông tin booking"));
        }
    }

    /// <summary>
    /// Tạo mới một booking
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<ApiResponse<BookingDto>>> CreateBooking([FromBody] CreateBookingDto createDto)
    {
        try
        {
            // Kiểm tra sân có tồn tại
            var court = await _courtRepository.GetByIdAsync(createDto.CourtId);
            if (court == null)
            {
                return NotFound(ApiResponse<BookingDto>.ErrorResponse("Không tìm thấy sân"));
            }

            // Kiểm tra sân có đang bảo trì không
            if (court.Status == CourtStatus.Maintenance)
            {
                return BadRequest(ApiResponse<BookingDto>.ErrorResponse("Sân đang trong trạng thái bảo trì"));
            }

            // Kiểm tra thời gian booking hợp lệ
            if (createDto.StartTime >= createDto.EndTime)
            {
                return BadRequest(ApiResponse<BookingDto>.ErrorResponse("Thời gian kết thúc phải sau thời gian bắt đầu"));
            }

            if (createDto.StartTime < DateTime.UtcNow)
            {
                return BadRequest(ApiResponse<BookingDto>.ErrorResponse("Không thể đặt sân trong quá khứ"));
            }

            // Kiểm tra trùng lịch
            var hasOverlap = await _bookingRepository.HasOverlappingBookingAsync(
                createDto.CourtId,
                createDto.StartTime,
                createDto.EndTime
            );

            if (hasOverlap)
            {
                return BadRequest(ApiResponse<BookingDto>.ErrorResponse("Sân đã được đặt trong khung giờ này"));
            }

            // Tính toán giá (đơn giản hóa - cần logic phức tạp hơn trong thực tế)
            var duration = (createDto.EndTime - createDto.StartTime).TotalHours;
            var totalAmount = (decimal)(duration * 100000); // 100,000 VND/giờ

            var booking = new Booking
            {
                CourtId = createDto.CourtId,
                UserId = createDto.UserId,
                StartTime = createDto.StartTime,
                EndTime = createDto.EndTime,
                Type = createDto.Type,
                Status = BookingStatus.Pending,
                TotalAmount = totalAmount,
                PaidAmount = 0,
                RemainingAmount = totalAmount,
                NumberOfPlayers = createDto.NumberOfPlayers,
                Notes = createDto.Notes,
                IsRecurring = createDto.IsRecurring,
                RecurrencePattern = createDto.RecurrencePattern
            };

            var createdBooking = await _bookingRepository.AddAsync(booking);

            // Cập nhật trạng thái sân
            await _courtRepository.UpdateCourtStatusAsync(createDto.CourtId, CourtStatus.Reserved);

            return CreatedAtAction(
                nameof(GetBooking),
                new { id = createdBooking.Id },
                ApiResponse<BookingDto>.SuccessResponse(MapToDto(createdBooking), "Tạo booking thành công")
            );
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating booking");
            return StatusCode(500, ApiResponse<BookingDto>.ErrorResponse("Có lỗi xảy ra khi tạo booking"));
        }
    }

    /// <summary>
    /// Cập nhật thông tin booking
    /// </summary>
    [HttpPut("{id}")]
    public async Task<ActionResult<ApiResponse<BookingDto>>> UpdateBooking(Guid id, [FromBody] UpdateBookingDto updateDto)
    {
        try
        {
            var booking = await _bookingRepository.GetByIdAsync(id);

            if (booking == null)
            {
                return NotFound(ApiResponse<BookingDto>.ErrorResponse("Không tìm thấy booking"));
            }

            if (booking.Status == BookingStatus.Completed || booking.Status == BookingStatus.Cancelled)
            {
                return BadRequest(ApiResponse<BookingDto>.ErrorResponse("Không thể cập nhật booking đã hoàn thành hoặc đã hủy"));
            }

            // Kiểm tra thời gian hợp lệ
            if (updateDto.StartTime >= updateDto.EndTime)
            {
                return BadRequest(ApiResponse<BookingDto>.ErrorResponse("Thời gian kết thúc phải sau thời gian bắt đầu"));
            }

            // Kiểm tra trùng lịch (ngoại trừ booking hiện tại)
            var hasOverlap = await _bookingRepository.HasOverlappingBookingAsync(
                booking.CourtId,
                updateDto.StartTime,
                updateDto.EndTime,
                id
            );

            if (hasOverlap)
            {
                return BadRequest(ApiResponse<BookingDto>.ErrorResponse("Sân đã được đặt trong khung giờ này"));
            }

            booking.StartTime = updateDto.StartTime;
            booking.EndTime = updateDto.EndTime;
            booking.NumberOfPlayers = updateDto.NumberOfPlayers;
            booking.Notes = updateDto.Notes;

            // Tính lại giá
            var duration = (updateDto.EndTime - updateDto.StartTime).TotalHours;
            booking.TotalAmount = (decimal)(duration * 100000);
            booking.RemainingAmount = booking.TotalAmount - booking.PaidAmount;

            await _bookingRepository.UpdateAsync(booking);

            return Ok(ApiResponse<BookingDto>.SuccessResponse(MapToDto(booking), "Cập nhật booking thành công"));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating booking: {BookingId}", id);
            return StatusCode(500, ApiResponse<BookingDto>.ErrorResponse("Có lỗi xảy ra khi cập nhật booking"));
        }
    }

    /// <summary>
    /// Xác nhận booking
    /// </summary>
    [HttpPost("{id}/confirm")]
    public async Task<ActionResult<ApiResponse<BookingDto>>> ConfirmBooking(Guid id)
    {
        try
        {
            var booking = await _bookingRepository.GetByIdAsync(id);

            if (booking == null)
            {
                return NotFound(ApiResponse<BookingDto>.ErrorResponse("Không tìm thấy booking"));
            }

            if (booking.Status != BookingStatus.Pending)
            {
                return BadRequest(ApiResponse<BookingDto>.ErrorResponse("Chỉ có thể xác nhận booking đang chờ"));
            }

            booking.Status = BookingStatus.Confirmed;
            await _bookingRepository.UpdateAsync(booking);

            return Ok(ApiResponse<BookingDto>.SuccessResponse(MapToDto(booking), "Xác nhận booking thành công"));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error confirming booking: {BookingId}", id);
            return StatusCode(500, ApiResponse<BookingDto>.ErrorResponse("Có lỗi xảy ra khi xác nhận booking"));
        }
    }

    /// <summary>
    /// Hủy booking
    /// </summary>
    [HttpPost("{id}/cancel")]
    public async Task<ActionResult<ApiResponse<BookingDto>>> CancelBooking(Guid id, [FromBody] CancelBookingDto cancelDto)
    {
        try
        {
            var booking = await _bookingRepository.GetByIdAsync(id);

            if (booking == null)
            {
                return NotFound(ApiResponse<BookingDto>.ErrorResponse("Không tìm thấy booking"));
            }

            if (booking.Status == BookingStatus.Completed || booking.Status == BookingStatus.Cancelled)
            {
                return BadRequest(ApiResponse<BookingDto>.ErrorResponse("Không thể hủy booking đã hoàn thành hoặc đã hủy"));
            }

            booking.Status = BookingStatus.Cancelled;
            booking.CancellationReason = cancelDto.Reason;
            booking.CancelledAt = DateTime.UtcNow;

            await _bookingRepository.UpdateAsync(booking);

            // Cập nhật trạng thái sân về Available
            await _courtRepository.UpdateCourtStatusAsync(booking.CourtId, CourtStatus.Available);

            return Ok(ApiResponse<BookingDto>.SuccessResponse(MapToDto(booking), "Hủy booking thành công"));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error cancelling booking: {BookingId}", id);
            return StatusCode(500, ApiResponse<BookingDto>.ErrorResponse("Có lỗi xảy ra khi hủy booking"));
        }
    }

    /// <summary>
    /// Hoàn thành booking
    /// </summary>
    [HttpPost("{id}/complete")]
    public async Task<ActionResult<ApiResponse<BookingDto>>> CompleteBooking(Guid id)
    {
        try
        {
            var booking = await _bookingRepository.GetByIdAsync(id);

            if (booking == null)
            {
                return NotFound(ApiResponse<BookingDto>.ErrorResponse("Không tìm thấy booking"));
            }

            if (booking.Status != BookingStatus.Confirmed)
            {
                return BadRequest(ApiResponse<BookingDto>.ErrorResponse("Chỉ có thể hoàn thành booking đã được xác nhận"));
            }

            booking.Status = BookingStatus.Completed;
            await _bookingRepository.UpdateAsync(booking);

            // Cập nhật trạng thái sân về Available
            await _courtRepository.UpdateCourtStatusAsync(booking.CourtId, CourtStatus.Available);

            return Ok(ApiResponse<BookingDto>.SuccessResponse(MapToDto(booking), "Hoàn thành booking thành công"));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error completing booking: {BookingId}", id);
            return StatusCode(500, ApiResponse<BookingDto>.ErrorResponse("Có lỗi xảy ra khi hoàn thành booking"));
        }
    }

    /// <summary>
    /// Lấy dữ liệu lịch theo ngày
    /// </summary>
    [HttpGet("calendar/day")]
    public async Task<ActionResult<ApiResponse<IEnumerable<BookingDto>>>> GetDayCalendar([FromQuery] BookingCalendarQueryDto query)
    {
        try
        {
            var startDate = query.Date.Date;
            var endDate = startDate.AddDays(1);

            IEnumerable<Booking> bookings;

            if (query.CourtId.HasValue)
            {
                bookings = await _bookingRepository.GetBookingsByCourtAsync(query.CourtId.Value, startDate, endDate);
            }
            else if (query.VenueId.HasValue)
            {
                bookings = await _bookingRepository.GetBookingsByVenueAsync(query.VenueId.Value, startDate, endDate);
            }
            else
            {
                return BadRequest(ApiResponse<IEnumerable<BookingDto>>.ErrorResponse("Vui lòng cung cấp CourtId hoặc VenueId"));
            }

            var bookingDtos = bookings.Select(MapToDto);

            return Ok(ApiResponse<IEnumerable<BookingDto>>.SuccessResponse(bookingDtos));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting day calendar");
            return StatusCode(500, ApiResponse<IEnumerable<BookingDto>>.ErrorResponse("Có lỗi xảy ra khi lấy dữ liệu lịch"));
        }
    }

    /// <summary>
    /// Lấy dữ liệu lịch theo tuần
    /// </summary>
    [HttpGet("calendar/week")]
    public async Task<ActionResult<ApiResponse<IEnumerable<BookingDto>>>> GetWeekCalendar([FromQuery] BookingCalendarQueryDto query)
    {
        try
        {
            var startDate = query.Date.Date.AddDays(-(int)query.Date.DayOfWeek);
            var endDate = startDate.AddDays(7);

            IEnumerable<Booking> bookings;

            if (query.CourtId.HasValue)
            {
                bookings = await _bookingRepository.GetBookingsByCourtAsync(query.CourtId.Value, startDate, endDate);
            }
            else if (query.VenueId.HasValue)
            {
                bookings = await _bookingRepository.GetBookingsByVenueAsync(query.VenueId.Value, startDate, endDate);
            }
            else
            {
                return BadRequest(ApiResponse<IEnumerable<BookingDto>>.ErrorResponse("Vui lòng cung cấp CourtId hoặc VenueId"));
            }

            var bookingDtos = bookings.Select(MapToDto);

            return Ok(ApiResponse<IEnumerable<BookingDto>>.SuccessResponse(bookingDtos));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting week calendar");
            return StatusCode(500, ApiResponse<IEnumerable<BookingDto>>.ErrorResponse("Có lỗi xảy ra khi lấy dữ liệu lịch"));
        }
    }

    /// <summary>
    /// Lấy dữ liệu lịch theo tháng
    /// </summary>
    [HttpGet("calendar/month")]
    public async Task<ActionResult<ApiResponse<IEnumerable<BookingDto>>>> GetMonthCalendar([FromQuery] BookingCalendarQueryDto query)
    {
        try
        {
            var startDate = new DateTime(query.Date.Year, query.Date.Month, 1);
            var endDate = startDate.AddMonths(1);

            IEnumerable<Booking> bookings;

            if (query.CourtId.HasValue)
            {
                bookings = await _bookingRepository.GetBookingsByCourtAsync(query.CourtId.Value, startDate, endDate);
            }
            else if (query.VenueId.HasValue)
            {
                bookings = await _bookingRepository.GetBookingsByVenueAsync(query.VenueId.Value, startDate, endDate);
            }
            else
            {
                return BadRequest(ApiResponse<IEnumerable<BookingDto>>.ErrorResponse("Vui lòng cung cấp CourtId hoặc VenueId"));
            }

            var bookingDtos = bookings.Select(MapToDto);

            return Ok(ApiResponse<IEnumerable<BookingDto>>.SuccessResponse(bookingDtos));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting month calendar");
            return StatusCode(500, ApiResponse<IEnumerable<BookingDto>>.ErrorResponse("Có lỗi xảy ra khi lấy dữ liệu lịch"));
        }
    }

    /// <summary>
    /// Tạo booking lặp lại
    /// </summary>
    [HttpPost("recurring")]
    public async Task<ActionResult<ApiResponse<IEnumerable<BookingDto>>>> CreateRecurringBooking([FromBody] CreateRecurringBookingDto createDto)
    {
        try
        {
            var court = await _courtRepository.GetByIdAsync(createDto.CourtId);
            if (court == null)
            {
                return NotFound(ApiResponse<IEnumerable<BookingDto>>.ErrorResponse("Không tìm thấy sân"));
            }

            var bookings = new List<Booking>();
            var currentDate = createDto.StartTime;
            var occurrenceCount = 0;

            while (occurrenceCount < createDto.Occurrences)
            {
                if (createDto.RecurrenceEndDate.HasValue && currentDate > createDto.RecurrenceEndDate.Value)
                {
                    break;
                }

                var startTime = new DateTime(currentDate.Year, currentDate.Month, currentDate.Day,
                    createDto.StartTime.Hour, createDto.StartTime.Minute, createDto.StartTime.Second);
                var endTime = new DateTime(currentDate.Year, currentDate.Month, currentDate.Day,
                    createDto.EndTime.Hour, createDto.EndTime.Minute, createDto.EndTime.Second);

                // Check for overlapping bookings
                var hasOverlap = await _bookingRepository.HasOverlappingBookingAsync(
                    createDto.CourtId, startTime, endTime);

                if (!hasOverlap)
                {
                    var duration = (endTime - startTime).TotalHours;
                    var totalAmount = (decimal)(duration * 100000);

                    var booking = new Booking
                    {
                        CourtId = createDto.CourtId,
                        UserId = createDto.UserId,
                        StartTime = startTime,
                        EndTime = endTime,
                        Type = BookingType.Recurring,
                        Status = BookingStatus.Confirmed,
                        TotalAmount = totalAmount,
                        PaidAmount = 0,
                        RemainingAmount = totalAmount,
                        NumberOfPlayers = createDto.NumberOfPlayers,
                        Notes = createDto.Notes,
                        IsRecurring = true,
                        RecurrencePattern = createDto.Pattern.ToString()
                    };

                    bookings.Add(await _bookingRepository.AddAsync(booking));
                    occurrenceCount++;
                }

                // Calculate next occurrence
                currentDate = createDto.Pattern switch
                {
                    RecurrencePattern.Daily => currentDate.AddDays(1),
                    RecurrencePattern.Weekly => currentDate.AddDays(7),
                    RecurrencePattern.BiWeekly => currentDate.AddDays(14),
                    RecurrencePattern.Monthly => currentDate.AddMonths(1),
                    _ => currentDate.AddDays(7)
                };
            }

            var bookingDtos = bookings.Select(MapToDto);

            return Ok(ApiResponse<IEnumerable<BookingDto>>.SuccessResponse(bookingDtos,
                $"Tạo {bookings.Count} booking lặp lại thành công"));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating recurring booking");
            return StatusCode(500, ApiResponse<IEnumerable<BookingDto>>.ErrorResponse("Có lỗi xảy ra khi tạo booking lặp lại"));
        }
    }

    /// <summary>
    /// Tạo booking nhóm
    /// </summary>
    [HttpPost("group")]
    public async Task<ActionResult<ApiResponse<BookingDto>>> CreateGroupBooking([FromBody] CreateGroupBookingDto createDto)
    {
        try
        {
            var court = await _courtRepository.GetByIdAsync(createDto.CourtId);
            if (court == null)
            {
                return NotFound(ApiResponse<BookingDto>.ErrorResponse("Không tìm thấy sân"));
            }

            // Validate time
            if (createDto.StartTime >= createDto.EndTime)
            {
                return BadRequest(ApiResponse<BookingDto>.ErrorResponse("Thời gian kết thúc phải sau thời gian bắt đầu"));
            }

            // Check for overlapping bookings
            var hasOverlap = await _bookingRepository.HasOverlappingBookingAsync(
                createDto.CourtId, createDto.StartTime, createDto.EndTime);

            if (hasOverlap)
            {
                return BadRequest(ApiResponse<BookingDto>.ErrorResponse("Sân đã được đặt trong khung giờ này"));
            }

            var duration = (createDto.EndTime - createDto.StartTime).TotalHours;
            var totalAmount = (decimal)(duration * 100000);

            var booking = new Booking
            {
                CourtId = createDto.CourtId,
                UserId = createDto.MainUserId,
                StartTime = createDto.StartTime,
                EndTime = createDto.EndTime,
                Type = BookingType.Group,
                Status = BookingStatus.Confirmed,
                TotalAmount = totalAmount,
                PaidAmount = 0,
                RemainingAmount = totalAmount,
                NumberOfPlayers = createDto.NumberOfPlayers,
                Notes = createDto.Notes,
                IsRecurring = false
            };

            var createdBooking = await _bookingRepository.AddAsync(booking);

            // Update court status
            await _courtRepository.UpdateCourtStatusAsync(createDto.CourtId, CourtStatus.Reserved);

            return Ok(ApiResponse<BookingDto>.SuccessResponse(MapToDto(createdBooking), "Tạo booking nhóm thành công"));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating group booking");
            return StatusCode(500, ApiResponse<BookingDto>.ErrorResponse("Có lỗi xảy ra khi tạo booking nhóm"));
        }
    }

    /// <summary>
    /// Check-in booking
    /// </summary>
    [HttpPost("{id}/checkin")]
    public async Task<ActionResult<ApiResponse<BookingDto>>> CheckIn(Guid id, [FromBody] CheckInDto checkInDto)
    {
        try
        {
            var booking = await _bookingRepository.GetByIdAsync(id);
            if (booking == null)
            {
                return NotFound(ApiResponse<BookingDto>.ErrorResponse("Không tìm thấy booking"));
            }

            if (booking.Status != BookingStatus.Confirmed)
            {
                return BadRequest(ApiResponse<BookingDto>.ErrorResponse("Chỉ có thể check-in booking đã xác nhận"));
            }

            booking.CheckInTime = DateTime.UtcNow;
            if (!string.IsNullOrEmpty(checkInDto.Notes))
            {
                booking.Notes = (booking.Notes ?? "") + "\nCheck-in: " + checkInDto.Notes;
            }

            await _bookingRepository.UpdateAsync(booking);

            // Update court status to Occupied
            await _courtRepository.UpdateCourtStatusAsync(booking.CourtId, CourtStatus.Occupied);

            return Ok(ApiResponse<BookingDto>.SuccessResponse(MapToDto(booking), "Check-in thành công"));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error checking in booking: {BookingId}", id);
            return StatusCode(500, ApiResponse<BookingDto>.ErrorResponse("Có lỗi xảy ra khi check-in"));
        }
    }

    /// <summary>
    /// Check-out booking
    /// </summary>
    [HttpPost("{id}/checkout")]
    public async Task<ActionResult<ApiResponse<BookingDto>>> CheckOut(Guid id, [FromBody] CheckOutDto checkOutDto)
    {
        try
        {
            var booking = await _bookingRepository.GetByIdAsync(id);
            if (booking == null)
            {
                return NotFound(ApiResponse<BookingDto>.ErrorResponse("Không tìm thấy booking"));
            }

            if (booking.Status != BookingStatus.Confirmed || !booking.CheckInTime.HasValue)
            {
                return BadRequest(ApiResponse<BookingDto>.ErrorResponse("Booking chưa check-in"));
            }

            booking.CheckOutTime = DateTime.UtcNow;
            booking.Status = BookingStatus.Completed;

            if (checkOutDto.ActualPlayers.HasValue)
            {
                booking.NumberOfPlayers = checkOutDto.ActualPlayers.Value;
            }

            if (!string.IsNullOrEmpty(checkOutDto.Notes))
            {
                booking.Notes = (booking.Notes ?? "") + "\nCheck-out: " + checkOutDto.Notes;
            }

            await _bookingRepository.UpdateAsync(booking);

            // Update court status to Available
            await _courtRepository.UpdateCourtStatusAsync(booking.CourtId, CourtStatus.Available);

            return Ok(ApiResponse<BookingDto>.SuccessResponse(MapToDto(booking), "Check-out thành công"));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error checking out booking: {BookingId}", id);
            return StatusCode(500, ApiResponse<BookingDto>.ErrorResponse("Có lỗi xảy ra khi check-out"));
        }
    }

    /// <summary>
    /// Đánh dấu no-show
    /// </summary>
    [HttpPost("{id}/no-show")]
    public async Task<ActionResult<ApiResponse<BookingDto>>> MarkNoShow(Guid id)
    {
        try
        {
            var booking = await _bookingRepository.GetByIdAsync(id);
            if (booking == null)
            {
                return NotFound(ApiResponse<BookingDto>.ErrorResponse("Không tìm thấy booking"));
            }

            if (booking.Status != BookingStatus.Confirmed)
            {
                return BadRequest(ApiResponse<BookingDto>.ErrorResponse("Chỉ có thể đánh dấu no-show cho booking đã xác nhận"));
            }

            booking.Status = BookingStatus.NoShow;
            await _bookingRepository.UpdateAsync(booking);

            // Update court status to Available
            await _courtRepository.UpdateCourtStatusAsync(booking.CourtId, CourtStatus.Available);

            return Ok(ApiResponse<BookingDto>.SuccessResponse(MapToDto(booking), "Đánh dấu no-show thành công"));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error marking no-show: {BookingId}", id);
            return StatusCode(500, ApiResponse<BookingDto>.ErrorResponse("Có lỗi xảy ra khi đánh dấu no-show"));
        }
    }

    /// <summary>
    /// Lấy danh sách booking xung đột
    /// </summary>
    [HttpGet("conflicts")]
    public async Task<ActionResult<ApiResponse<IEnumerable<BookingConflictDto>>>> GetConflicts([FromQuery] Guid? courtId)
    {
        try
        {
            var conflicts = await _bookingRepository.GetConflictingBookingsAsync(courtId);

            return Ok(ApiResponse<IEnumerable<BookingConflictDto>>.SuccessResponse(conflicts));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting booking conflicts");
            return StatusCode(500, ApiResponse<IEnumerable<BookingConflictDto>>.ErrorResponse("Có lỗi xảy ra khi lấy danh sách xung đột"));
        }
    }

    /// <summary>
    /// Giải quyết xung đột booking
    /// </summary>
    [HttpPost("conflicts/{id}/resolve")]
    public async Task<ActionResult<ApiResponse<bool>>> ResolveConflict(Guid id, [FromBody] ResolveConflictDto resolveDto)
    {
        try
        {
            var result = await _bookingRepository.ResolveConflictAsync(id, resolveDto);

            if (result)
            {
                return Ok(ApiResponse<bool>.SuccessResponse(true, "Giải quyết xung đột thành công"));
            }

            return BadRequest(ApiResponse<bool>.ErrorResponse("Không thể giải quyết xung đột"));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error resolving conflict: {ConflictId}", id);
            return StatusCode(500, ApiResponse<bool>.ErrorResponse("Có lỗi xảy ra khi giải quyết xung đột"));
        }
    }

    private static BookingDto MapToDto(Booking booking)
    {
        return new BookingDto
        {
            Id = booking.Id,
            CourtId = booking.CourtId,
            CourtName = booking.Court?.Name ?? string.Empty,
            VenueName = booking.Court?.Venue?.Name ?? string.Empty,
            UserId = booking.UserId,
            UserName = booking.User?.FullName ?? string.Empty,
            StartTime = booking.StartTime,
            EndTime = booking.EndTime,
            Status = booking.Status,
            Type = booking.Type,
            TotalAmount = booking.TotalAmount,
            PaidAmount = booking.PaidAmount,
            RemainingAmount = booking.RemainingAmount,
            Notes = booking.Notes,
            NumberOfPlayers = booking.NumberOfPlayers,
            IsRecurring = booking.IsRecurring,
            CreatedAt = booking.CreatedAt
        };
    }
}

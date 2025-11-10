using CMS.Core.Entities;
using CMS.Core.Enums;

namespace CMS.Core.Interfaces;

public interface IBookingRepository : IRepository<Booking>
{
    Task<IEnumerable<Booking>> GetBookingsByUserAsync(Guid userId);
    Task<IEnumerable<Booking>> GetBookingsByCourtAsync(Guid courtId, DateTime startDate, DateTime endDate);
    Task<IEnumerable<Booking>> GetUpcomingBookingsAsync(Guid userId);
    Task<bool> HasOverlappingBookingAsync(Guid courtId, DateTime startTime, DateTime endTime, Guid? excludeBookingId = null);
    Task<IEnumerable<Booking>> GetBookingsByStatusAsync(BookingStatus status);
    Task<Booking?> GetBookingWithDetailsAsync(Guid bookingId);
}

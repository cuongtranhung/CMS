using Microsoft.EntityFrameworkCore;
using CMS.Core.Entities;
using CMS.Core.Enums;
using CMS.Core.Interfaces;
using CMS.Infrastructure.Data;

namespace CMS.Infrastructure.Repositories;

public class BookingRepository : Repository<Booking>, IBookingRepository
{
    public BookingRepository(ApplicationDbContext context) : base(context)
    {
    }

    public async Task<IEnumerable<Booking>> GetBookingsByUserAsync(Guid userId)
    {
        return await _dbSet
            .Include(b => b.Court)
            .ThenInclude(c => c.Venue)
            .Where(b => b.UserId == userId)
            .OrderByDescending(b => b.BookingDate)
            .ThenByDescending(b => b.StartTime)
            .ToListAsync();
    }

    public async Task<IEnumerable<Booking>> GetBookingsByCourtAsync(Guid courtId, DateTime startDate, DateTime endDate)
    {
        var startDateOnly = DateOnly.FromDateTime(startDate);
        var endDateOnly = DateOnly.FromDateTime(endDate);

        return await _dbSet
            .Include(b => b.User)
            .Where(b => b.CourtId == courtId &&
                       b.BookingDate >= startDateOnly &&
                       b.BookingDate < endDateOnly)
            .OrderBy(b => b.BookingDate)
            .ThenBy(b => b.StartTime)
            .ToListAsync();
    }

    public async Task<IEnumerable<Booking>> GetUpcomingBookingsAsync(Guid userId)
    {
        var now = DateTime.UtcNow;
        var currentDate = DateOnly.FromDateTime(now);
        var currentTime = TimeOnly.FromDateTime(now);

        return await _dbSet
            .Include(b => b.Court)
            .ThenInclude(c => c.Venue)
            .Where(b => b.UserId == userId &&
                       (b.BookingDate > currentDate ||
                        (b.BookingDate == currentDate && b.StartTime > currentTime)) &&
                       b.Status == "confirmed")
            .OrderBy(b => b.BookingDate)
            .ThenBy(b => b.StartTime)
            .ToListAsync();
    }

    public async Task<bool> HasOverlappingBookingAsync(Guid courtId, DateTime startTime, DateTime endTime, Guid? excludeBookingId = null)
    {
        var bookingDate = DateOnly.FromDateTime(startTime);
        var startTimeOnly = TimeOnly.FromDateTime(startTime);
        var endTimeOnly = TimeOnly.FromDateTime(endTime);

        // Handle bookings that span across midnight
        if (endTime.Date > startTime.Date)
        {
            // For multi-day bookings, check if there's any booking on the same date
            var query = _dbSet.Where(b =>
                b.CourtId == courtId &&
                b.Status == "confirmed" &&
                b.BookingDate == bookingDate);

            if (excludeBookingId.HasValue)
            {
                query = query.Where(b => b.Id != excludeBookingId.Value);
            }

            return await query.AnyAsync();
        }

        // Normal same-day booking overlap check
        var overlappingQuery = _dbSet.Where(b =>
            b.CourtId == courtId &&
            b.Status == "confirmed" &&
            b.BookingDate == bookingDate &&
            // Check for time overlap: (start1 < end2 && end1 > start2)
            b.StartTime < endTimeOnly &&
            b.EndTime > startTimeOnly);

        if (excludeBookingId.HasValue)
        {
            overlappingQuery = overlappingQuery.Where(b => b.Id != excludeBookingId.Value);
        }

        return await overlappingQuery.AnyAsync();
    }

    public async Task<IEnumerable<Booking>> GetBookingsByStatusAsync(BookingStatus status)
    {
        string statusString = status.ToString().ToLower();
        return await _dbSet
            .Include(b => b.Court)
            .Include(b => b.User)
            .Where(b => b.Status == statusString)
            .OrderBy(b => b.BookingDate)
            .ThenBy(b => b.StartTime)
            .ToListAsync();
    }

    public async Task<Booking?> GetBookingWithDetailsAsync(Guid bookingId)
    {
        return await _dbSet
            .Include(b => b.Court)
            .ThenInclude(c => c.Venue)
            .Include(b => b.User)
            .Include(b => b.PaymentTransactions)
            .FirstOrDefaultAsync(b => b.Id == bookingId);
    }

    public async Task<IEnumerable<Booking>> GetBookingsByVenueAsync(Guid venueId, DateTime startDate, DateTime endDate)
    {
        var startDateOnly = DateOnly.FromDateTime(startDate);
        var endDateOnly = DateOnly.FromDateTime(endDate);

        return await _dbSet
            .Include(b => b.Court)
            .Where(b => b.Court.VenueId == venueId &&
                       b.BookingDate >= startDateOnly &&
                       b.BookingDate < endDateOnly)
            .OrderBy(b => b.BookingDate)
            .ThenBy(b => b.StartTime)
            .ToListAsync();
    }

    public async Task<IEnumerable<Booking>> GetConflictingBookingsAsync(Guid courtId, DateTime startTime, DateTime endTime)
    {
        var bookingDate = DateOnly.FromDateTime(startTime);
        var startTimeOnly = TimeOnly.FromDateTime(startTime);
        var endTimeOnly = TimeOnly.FromDateTime(endTime);

        // Handle bookings that span across midnight
        if (endTime.Date > startTime.Date)
        {
            // For multi-day bookings, get all bookings on the target date
            return await _dbSet
                .Where(b => b.CourtId == courtId &&
                           b.BookingDate == bookingDate)
                .ToListAsync();
        }

        // Normal same-day conflict check
        return await _dbSet
            .Where(b => b.CourtId == courtId &&
                       b.BookingDate == bookingDate &&
                       b.StartTime < endTimeOnly &&
                       b.EndTime > startTimeOnly)
            .ToListAsync();
    }

    public async Task ResolveConflictAsync(Guid bookingId, string resolution)
    {
        var booking = await GetByIdAsync(bookingId);
        if (booking != null)
        {
            // TODO: Implement conflict resolution logic
            booking.UpdatedAt = DateTime.UtcNow;
            await UpdateAsync(booking);
        }
    }
}

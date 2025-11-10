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
            .OrderByDescending(b => b.StartTime)
            .ToListAsync();
    }

    public async Task<IEnumerable<Booking>> GetBookingsByCourtAsync(Guid courtId, DateTime startDate, DateTime endDate)
    {
        return await _dbSet
            .Include(b => b.User)
            .Where(b => b.CourtId == courtId &&
                       b.StartTime >= startDate &&
                       b.StartTime < endDate)
            .OrderBy(b => b.StartTime)
            .ToListAsync();
    }

    public async Task<IEnumerable<Booking>> GetUpcomingBookingsAsync(Guid userId)
    {
        var now = DateTime.UtcNow;
        return await _dbSet
            .Include(b => b.Court)
            .ThenInclude(c => c.Venue)
            .Where(b => b.UserId == userId &&
                       b.StartTime > now &&
                       b.Status == BookingStatus.Confirmed)
            .OrderBy(b => b.StartTime)
            .ToListAsync();
    }

    public async Task<bool> HasOverlappingBookingAsync(Guid courtId, DateTime startTime, DateTime endTime, Guid? excludeBookingId = null)
    {
        var query = _dbSet.Where(b =>
            b.CourtId == courtId &&
            b.Status == BookingStatus.Confirmed &&
            ((b.StartTime >= startTime && b.StartTime < endTime) ||
             (b.EndTime > startTime && b.EndTime <= endTime) ||
             (b.StartTime <= startTime && b.EndTime >= endTime)));

        if (excludeBookingId.HasValue)
        {
            query = query.Where(b => b.Id != excludeBookingId.Value);
        }

        return await query.AnyAsync();
    }

    public async Task<IEnumerable<Booking>> GetBookingsByStatusAsync(BookingStatus status)
    {
        return await _dbSet
            .Include(b => b.Court)
            .Include(b => b.User)
            .Where(b => b.Status == status)
            .OrderBy(b => b.StartTime)
            .ToListAsync();
    }

    public async Task<Booking?> GetBookingWithDetailsAsync(Guid bookingId)
    {
        return await _dbSet
            .Include(b => b.Court)
            .ThenInclude(c => c.Venue)
            .Include(b => b.User)
            .Include(b => b.Payments)
            .FirstOrDefaultAsync(b => b.Id == bookingId);
    }
}

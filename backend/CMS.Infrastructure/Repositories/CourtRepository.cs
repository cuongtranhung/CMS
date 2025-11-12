using Microsoft.EntityFrameworkCore;
using CMS.Core.Entities;
using CMS.Core.Enums;
using CMS.Core.Interfaces;
using CMS.Infrastructure.Data;

namespace CMS.Infrastructure.Repositories;

public class CourtRepository : Repository<Court>, ICourtRepository
{
    public CourtRepository(ApplicationDbContext context) : base(context)
    {
    }

    public async Task<IEnumerable<Court>> GetCourtsByVenueAsync(Guid venueId)
    {
        return await _dbSet
            .Where(c => c.VenueId == venueId)
            .OrderBy(c => c.CourtNumber)
            .ToListAsync();
    }

    public async Task<IEnumerable<Court>> GetAvailableCourtsAsync(Guid venueId, DateTime startTime, DateTime endTime)
    {
        var bookingDate = DateOnly.FromDateTime(startTime);
        var startTimeOnly = TimeOnly.FromDateTime(startTime);
        var endTimeOnly = TimeOnly.FromDateTime(endTime);

        var bookedCourtIds = await _context.Bookings
            .Where(b => b.Court.VenueId == venueId &&
                       b.BookingDate == bookingDate &&
                       b.Status == "confirmed" &&
                       ((b.StartTime >= startTimeOnly && b.StartTime < endTimeOnly) ||
                        (b.EndTime > startTimeOnly && b.EndTime <= endTimeOnly) ||
                        (b.StartTime <= startTimeOnly && b.EndTime >= endTimeOnly)))
            .Select(b => b.CourtId)
            .Distinct()
            .ToListAsync();

        return await _dbSet
            .Where(c => c.VenueId == venueId &&
                       c.Status == "available" &&
                       !bookedCourtIds.Contains(c.Id))
            .ToListAsync();
    }

    public async Task<IEnumerable<Court>> GetCourtsByStatusAsync(CourtStatus status)
    {
        string statusString = status.ToString().ToLower();
        return await _dbSet
            .Include(c => c.Venue)
            .Where(c => c.Status == statusString)
            .ToListAsync();
    }

    public async Task UpdateCourtStatusAsync(Guid courtId, CourtStatus status)
    {
        var court = await GetByIdAsync(courtId);
        if (court != null)
        {
            court.Status = status.ToString().ToLower();
            await UpdateAsync(court);
        }
    }
}

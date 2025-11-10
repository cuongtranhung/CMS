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
        var bookedCourtIds = await _context.Bookings
            .Where(b => b.Court.VenueId == venueId &&
                       b.Status == BookingStatus.Confirmed &&
                       ((b.StartTime >= startTime && b.StartTime < endTime) ||
                        (b.EndTime > startTime && b.EndTime <= endTime) ||
                        (b.StartTime <= startTime && b.EndTime >= endTime)))
            .Select(b => b.CourtId)
            .Distinct()
            .ToListAsync();

        return await _dbSet
            .Where(c => c.VenueId == venueId &&
                       c.Status == CourtStatus.Available &&
                       !bookedCourtIds.Contains(c.Id))
            .ToListAsync();
    }

    public async Task<IEnumerable<Court>> GetCourtsByStatusAsync(CourtStatus status)
    {
        return await _dbSet
            .Include(c => c.Venue)
            .Where(c => c.Status == status)
            .ToListAsync();
    }

    public async Task UpdateCourtStatusAsync(Guid courtId, CourtStatus status)
    {
        var court = await GetByIdAsync(courtId);
        if (court != null)
        {
            court.Status = status;
            await UpdateAsync(court);
        }
    }
}

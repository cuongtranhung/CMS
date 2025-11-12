using Microsoft.EntityFrameworkCore;
using CMS.Core.Entities;
using CMS.Core.Interfaces;
using CMS.Infrastructure.Data;

namespace CMS.Infrastructure.Repositories;

public class VenueRepository : Repository<Venue>, IVenueRepository
{
    public VenueRepository(ApplicationDbContext context) : base(context)
    {
    }

    public async Task<IEnumerable<Venue>> GetVenuesByCityAsync(string city)
    {
        return await _dbSet
            .Where(v => v.City == city && v.Status == "active")
            .OrderBy(v => v.Name)
            .ToListAsync();
    }

    public async Task<IEnumerable<Venue>> GetActiveVenuesAsync()
    {
        return await _dbSet
            .Where(v => v.Status == "active")
            .OrderBy(v => v.Name)
            .ToListAsync();
    }

    public async Task<Venue?> GetVenueWithCourtsAsync(Guid venueId)
    {
        return await _dbSet
            .Include(v => v.Courts)
            .FirstOrDefaultAsync(v => v.Id == venueId);
    }
}

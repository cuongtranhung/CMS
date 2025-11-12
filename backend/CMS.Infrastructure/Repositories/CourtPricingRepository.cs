using CMS.Core.Entities;
using CMS.Core.Interfaces;
using CMS.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace CMS.Infrastructure.Repositories;

public class CourtPricingRepository : Repository<CourtPricing>, ICourtPricingRepository
{
    public CourtPricingRepository(ApplicationDbContext context) : base(context)
    {
    }

    public async Task<IEnumerable<CourtPricing>> GetByCourtIdAsync(Guid courtId)
    {
        return await _context.Set<CourtPricing>()
            .Where(p => p.CourtId == courtId)
            .ToListAsync();
    }
}

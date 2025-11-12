using CMS.Core.Entities;
using CMS.Core.Interfaces;
using CMS.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace CMS.Infrastructure.Repositories;

public class CourtMaintenanceRepository : Repository<CourtMaintenance>, ICourtMaintenanceRepository
{
    public CourtMaintenanceRepository(ApplicationDbContext context) : base(context)
    {
    }

    public async Task<IEnumerable<CourtMaintenance>> GetByCourtIdAsync(Guid courtId)
    {
        return await _context.Set<CourtMaintenance>()
            .Where(m => m.CourtId == courtId)
            .ToListAsync();
    }
}

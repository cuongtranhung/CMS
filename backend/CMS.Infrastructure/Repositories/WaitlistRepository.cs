using CMS.Core.Entities;
using CMS.Core.Interfaces;
using CMS.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace CMS.Infrastructure.Repositories;

public class WaitlistRepository : Repository<Waitlist>, IWaitlistRepository
{
    public WaitlistRepository(ApplicationDbContext context) : base(context)
    {
    }

    public async Task<IEnumerable<Waitlist>> GetByUserIdAsync(Guid userId)
    {
        return await _context.Set<Waitlist>()
            .Where(w => w.UserId == userId)
            .ToListAsync();
    }

    public async Task<IEnumerable<Waitlist>> GetByCourtIdAsync(Guid courtId)
    {
        return await _context.Set<Waitlist>()
            .Where(w => w.CourtId == courtId)
            .ToListAsync();
    }
}

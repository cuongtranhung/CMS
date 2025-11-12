using CMS.Core.Entities;

namespace CMS.Core.Interfaces;

public interface IWaitlistRepository : IRepository<Waitlist>
{
    Task<IEnumerable<Waitlist>> GetByUserIdAsync(Guid userId);
    Task<IEnumerable<Waitlist>> GetByCourtIdAsync(Guid courtId);
}

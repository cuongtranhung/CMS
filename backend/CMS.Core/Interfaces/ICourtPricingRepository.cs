using CMS.Core.Entities;

namespace CMS.Core.Interfaces;

public interface ICourtPricingRepository : IRepository<CourtPricing>
{
    Task<IEnumerable<CourtPricing>> GetByCourtIdAsync(Guid courtId);
}

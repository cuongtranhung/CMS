using CMS.Core.Entities;

namespace CMS.Core.Interfaces;

public interface ICourtMaintenanceRepository : IRepository<CourtMaintenance>
{
    Task<IEnumerable<CourtMaintenance>> GetByCourtIdAsync(Guid courtId);
}

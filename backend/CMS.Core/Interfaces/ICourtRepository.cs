using CMS.Core.Entities;
using CMS.Core.Enums;

namespace CMS.Core.Interfaces;

public interface ICourtRepository : IRepository<Court>
{
    Task<IEnumerable<Court>> GetCourtsByVenueAsync(Guid venueId);
    Task<IEnumerable<Court>> GetAvailableCourtsAsync(Guid venueId, DateTime startTime, DateTime endTime);
    Task<IEnumerable<Court>> GetCourtsByStatusAsync(CourtStatus status);
    Task UpdateCourtStatusAsync(Guid courtId, CourtStatus status);
}

using CMS.Core.Entities;

namespace CMS.Core.Interfaces;

public interface IVenueRepository : IRepository<Venue>
{
    Task<IEnumerable<Venue>> GetVenuesByCityAsync(string city);
    Task<IEnumerable<Venue>> GetActiveVenuesAsync();
    Task<Venue?> GetVenueWithCourtsAsync(Guid venueId);
}

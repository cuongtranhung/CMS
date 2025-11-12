namespace CMS.Core.Entities;

/// <summary>
/// Represents a tenant in the multi-tenant system
/// </summary>
public class Tenant : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string CompanyName { get; set; } = string.Empty;
    public string OwnerEmail { get; set; } = string.Empty;
    public string SubscriptionStatus { get; set; } = "trial";
    public int MaxVenues { get; set; } = 1;

    // Navigation properties
    public ICollection<Venue> Venues { get; set; } = new List<Venue>();
    public ICollection<User> Users { get; set; } = new List<User>();
}

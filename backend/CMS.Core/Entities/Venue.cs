namespace CMS.Core.Entities;

/// <summary>
/// Represents a sports court venue (Cụm sân)
/// </summary>
public class Venue : BaseEntity
{
    // Tenant identification
    public Guid TenantId { get; set; }

    // Basic information
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty; // URL-friendly identifier, unique per tenant
    public string? Description { get; set; }

    // Contact information
    public string Phone { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;

    // Address fields
    public string AddressLine1 { get; set; } = string.Empty;
    public string? Ward { get; set; } // Phường/Xã
    public string District { get; set; } = string.Empty; // Quận/Huyện
    public string City { get; set; } = string.Empty; // Hanoi or Ho Chi Minh City

    // Geographic coordinates
    public decimal? Latitude { get; set; }
    public decimal? Longitude { get; set; }

    // Operating hours (stored as JSON in database)
    public string? OpeningHours { get; set; }

    // Status and visibility
    public string Status { get; set; } = "active"; // active, inactive, maintenance
    public bool IsPubliclyListed { get; set; } = false;
    public Guid? PublicListingId { get; set; }

    // Reviews and ratings
    public decimal AvgRating { get; set; } = 0;
    public int TotalReviews { get; set; } = 0;

    // Media
    public string? PrimaryPhotoUrl { get; set; }

    // Navigation properties
    public ICollection<Court> Courts { get; set; } = new List<Court>();
}

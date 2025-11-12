using CMS.Core.Enums;

namespace CMS.Core.Entities;

/// <summary>
/// Represents an individual court within a venue
/// </summary>
public class Court : BaseEntity
{
    // Required database fields
    public Guid TenantId { get; set; }
    public Guid VenueId { get; set; }
    public string Name { get; set; } = string.Empty;
    public int DisplayOrder { get; set; }

    // Type fields (database uses strings, not enums)
    public string SportType { get; set; } = "pickleball"; // 'pickleball', 'tennis', 'badminton'
    public string? CourtSurface { get; set; } // Surface description
    public string Status { get; set; } = "available"; // 'available', 'occupied', 'maintenance', 'reserved'

    // Pricing fields
    public decimal? BasePricePeak { get; set; }
    public decimal? BasePriceOffPeak { get; set; }

    // Public booking fields
    public bool IsPubliclyBookable { get; set; } = true;
    public string? PublicDisplayName { get; set; }
    public string? PublicDescription { get; set; }

    // Optional/Legacy fields (can be stored in features JSON or removed)
    public string? CourtNumber { get; set; } // Consider using DisplayOrder instead
    public bool? HasLighting { get; set; } // Consider moving to Features JSON
    public bool? IsIndoor { get; set; } // Consider moving to Features JSON
    public int? MaxPlayers { get; set; } // Consider moving to Features JSON
    public string? Features { get; set; } // JSON string for additional features

    // Navigation properties
    public Venue Venue { get; set; } = null!;
    public ICollection<Booking> Bookings { get; set; } = new List<Booking>();
}

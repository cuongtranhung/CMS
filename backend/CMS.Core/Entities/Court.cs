using CMS.Core.Enums;

namespace CMS.Core.Entities;

/// <summary>
/// Represents an individual court within a venue
/// </summary>
public class Court : BaseEntity
{
    public Guid VenueId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string CourtNumber { get; set; } = string.Empty;
    public CourtType Type { get; set; } // Pickleball or Tennis
    public SurfaceType Surface { get; set; } // Indoor, Outdoor, etc.
    public CourtStatus Status { get; set; } // Available, Occupied, Maintenance
    public bool HasLighting { get; set; }
    public bool IsIndoor { get; set; }
    public int MaxPlayers { get; set; }
    public string? Features { get; set; } // JSON string for additional features

    // Navigation properties
    public Venue Venue { get; set; } = null!;
    public ICollection<Booking> Bookings { get; set; } = new List<Booking>();
}

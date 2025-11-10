namespace CMS.Core.Entities;

/// <summary>
/// Represents a sports court venue (Cụm sân)
/// </summary>
public class Venue : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string Address { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty; // Hanoi or Ho Chi Minh City
    public string District { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public double Latitude { get; set; }
    public double Longitude { get; set; }
    public string? Description { get; set; }
    public string? LogoUrl { get; set; }
    public TimeSpan OpeningTime { get; set; }
    public TimeSpan ClosingTime { get; set; }
    public bool IsActive { get; set; }

    // Navigation properties
    public ICollection<Court> Courts { get; set; } = new List<Court>();
}

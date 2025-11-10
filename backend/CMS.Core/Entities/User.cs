using CMS.Core.Enums;

namespace CMS.Core.Entities;

/// <summary>
/// Represents a user (customer, staff, or admin)
/// </summary>
public class User : BaseEntity
{
    public Guid TenantId { get; set; }
    public string Email { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public DateTime? DateOfBirth { get; set; }
    public string? Gender { get; set; }
    public decimal? SkillLevel { get; set; }
    public string Status { get; set; } = "active";

    // Computed property
    public string FullName => $"{FirstName} {LastName}";

    // Navigation properties
    public ICollection<Booking> Bookings { get; set; } = new List<Booking>();
    public ICollection<Membership> Memberships { get; set; } = new List<Membership>();
}

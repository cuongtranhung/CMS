namespace CMS.Core.Entities;

/// <summary>
/// Waitlist entry (placeholder - table not in database yet)
/// </summary>
public class Waitlist : BaseEntity
{
    public Guid UserId { get; set; }
    public Guid CourtId { get; set; }
    public DateTime RequestedDate { get; set; }
    public string Status { get; set; } = "pending";

    // Navigation
    public User User { get; set; } = null!;
    public Court Court { get; set; } = null!;
}

namespace CMS.Core.Entities;

/// <summary>
/// Court maintenance record (placeholder - table not in database yet)
/// </summary>
public class CourtMaintenance : BaseEntity
{
    public Guid CourtId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DateTime ScheduledDate { get; set; }
    public string Status { get; set; } = "scheduled";

    // Navigation
    public Court Court { get; set; } = null!;
}

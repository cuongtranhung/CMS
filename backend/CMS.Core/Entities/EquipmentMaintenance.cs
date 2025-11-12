namespace CMS.Core.Entities;

/// <summary>
/// Bảo trì thiết bị
/// </summary>
public class EquipmentMaintenance : BaseEntity
{
    public Guid EquipmentId { get; set; }
    public DateTime MaintenanceDate { get; set; }
    public string MaintenanceType { get; set; } = string.Empty; // Repair, Clean, Replace, Inspect
    public string Description { get; set; } = string.Empty;
    public decimal Cost { get; set; }
    public string? PerformedBy { get; set; }
    public DateTime? NextScheduledDate { get; set; }
    public string? Notes { get; set; }

    // Navigation properties
    public Equipment? Equipment { get; set; }
}

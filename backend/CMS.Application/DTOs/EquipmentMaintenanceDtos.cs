namespace CMS.Application.DTOs;

/// <summary>
/// DTO bảo trì thiết bị
/// </summary>
public class EquipmentMaintenanceDto
{
    public Guid Id { get; set; }
    public Guid EquipmentId { get; set; }
    public string EquipmentName { get; set; } = string.Empty;
    public DateTime MaintenanceDate { get; set; }
    public string MaintenanceType { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public decimal Cost { get; set; }
    public string? PerformedBy { get; set; }
    public DateTime? NextScheduledDate { get; set; }
    public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; }
}

/// <summary>
/// DTO tạo bảo trì
/// </summary>
public class CreateEquipmentMaintenanceDto
{
    public Guid EquipmentId { get; set; }
    public DateTime MaintenanceDate { get; set; }
    public string MaintenanceType { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public decimal Cost { get; set; }
    public string? PerformedBy { get; set; }
    public DateTime? NextScheduledDate { get; set; }
    public string? Notes { get; set; }
}

/// <summary>
/// DTO lịch bảo trì
/// </summary>
public class MaintenanceScheduleDto
{
    public Guid EquipmentId { get; set; }
    public string EquipmentName { get; set; } = string.Empty;
    public DateTime NextScheduledDate { get; set; }
    public string MaintenanceType { get; set; } = string.Empty;
    public DateTime? LastMaintenanceDate { get; set; }
    public int DaysUntilMaintenance { get; set; }
}

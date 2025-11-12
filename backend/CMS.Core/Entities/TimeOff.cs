using CMS.Core.Enums;

namespace CMS.Core.Entities;

/// <summary>
/// Represents staff time off requests
/// </summary>
public class TimeOff : BaseEntity
{
    public Guid TenantId { get; set; }
    public Guid StaffId { get; set; }

    public TimeOffType Type { get; set; }
    public TimeOffStatus Status { get; set; }

    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public int TotalDays { get; set; }

    public string Reason { get; set; } = string.Empty;

    public Guid? ApprovedBy { get; set; }
    public DateTime? ApprovedAt { get; set; }
    public string? RejectionReason { get; set; }

    // Navigation properties
    public Staff? Staff { get; set; }
    public Staff? Approver { get; set; }
}

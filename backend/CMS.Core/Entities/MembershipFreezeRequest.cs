using CMS.Core.Enums;

namespace CMS.Core.Entities;

/// <summary>
/// Represents a request to freeze a membership temporarily
/// Table name: MembershipFreezeRequests
/// </summary>
public class MembershipFreezeRequest : BaseEntity
{
    public Guid MembershipId { get; set; }
    public DateTime RequestedStartDate { get; set; }
    public DateTime RequestedEndDate { get; set; }
    public int FreezeDays { get; set; }
    public string Reason { get; set; } = string.Empty;
    public FreezeRequestStatus Status { get; set; }
    public Guid? ReviewedBy { get; set; }
    public DateTime? ReviewedAt { get; set; }
    public string? ReviewNotes { get; set; }
    public DateTime? ActualStartDate { get; set; }
    public DateTime? ActualEndDate { get; set; }

    // Navigation properties
    public Membership Membership { get; set; } = null!;
    public User? Reviewer { get; set; }
}

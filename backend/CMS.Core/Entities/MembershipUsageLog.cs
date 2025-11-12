using CMS.Core.Enums;

namespace CMS.Core.Entities;

/// <summary>
/// Represents a log of membership usage activities
/// Table name: MembershipUsageLogs
/// </summary>
public class MembershipUsageLog : BaseEntity
{
    public Guid MembershipId { get; set; }
    public UsageLogType Type { get; set; }
    public DateTime ActivityDate { get; set; }
    public string Description { get; set; } = string.Empty;
    public Guid? RelatedBookingId { get; set; }
    public Guid? RelatedUpgradeId { get; set; }
    public Guid? RelatedFreezeRequestId { get; set; }
    public decimal? DiscountApplied { get; set; }
    public decimal? SavingsAmount { get; set; }
    public int? PointsEarned { get; set; }
    public int? PointsRedeemed { get; set; }
    public string? Metadata { get; set; } // JSON for additional data

    // Navigation properties
    public Membership Membership { get; set; } = null!;
    public Booking? RelatedBooking { get; set; }
    public MembershipUpgrade? RelatedUpgrade { get; set; }
    public MembershipFreezeRequest? RelatedFreezeRequest { get; set; }
}

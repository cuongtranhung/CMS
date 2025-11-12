using CMS.Core.Enums;

namespace CMS.Core.Entities;

/// <summary>
/// Represents a membership upgrade or downgrade transaction
/// Table name: MembershipUpgrades
/// </summary>
public class MembershipUpgrade : BaseEntity
{
    public Guid MembershipId { get; set; }
    public Guid OldPlanId { get; set; }
    public Guid NewPlanId { get; set; }
    public UpgradeType Type { get; set; }
    public DateTime EffectiveDate { get; set; }
    public decimal OldPlanPrice { get; set; }
    public decimal NewPlanPrice { get; set; }
    public int DaysRemaining { get; set; }
    public decimal ProratedAmount { get; set; }
    public decimal AmountDue { get; set; }
    public decimal CreditAmount { get; set; }
    public bool IsPaid { get; set; }
    public Guid? PaymentId { get; set; }
    public string? Notes { get; set; }

    // Navigation properties
    public Membership Membership { get; set; } = null!;
    public MembershipPlan OldPlan { get; set; } = null!;
    public MembershipPlan NewPlan { get; set; } = null!;
    public Payment? Payment { get; set; }
}

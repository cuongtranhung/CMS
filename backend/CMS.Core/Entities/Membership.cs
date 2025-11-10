using CMS.Core.Enums;

namespace CMS.Core.Entities;

/// <summary>
/// Represents a user membership subscription
/// </summary>
public class Membership : BaseEntity
{
    public Guid UserId { get; set; }
    public Guid MembershipPlanId { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public MembershipStatus Status { get; set; }
    public int LoyaltyPoints { get; set; }
    public decimal TotalSpent { get; set; }
    public bool AutoRenew { get; set; }

    // Navigation properties
    public User User { get; set; } = null!;
    public MembershipPlan Plan { get; set; } = null!;
}

/// <summary>
/// Represents a membership plan template
/// </summary>
public class MembershipPlan : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public decimal MonthlyPrice { get; set; }
    public int DurationMonths { get; set; }
    public int DiscountPercentage { get; set; }
    public string? Benefits { get; set; } // JSON string
    public bool IsActive { get; set; }

    // Navigation properties
    public ICollection<Membership> Memberships { get; set; } = new List<Membership>();
}

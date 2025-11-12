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
    public int TotalFreezeDaysUsed { get; set; }  // Tổng số ngày đã đóng băng
    public DateTime? FreezeStartDate { get; set; }  // Ngày bắt đầu đóng băng
    public DateTime? FreezeEndDate { get; set; }  // Ngày kết thúc đóng băng
    public string? FreezeReason { get; set; }  // Lý do đóng băng
    public int GuestPassesUsed { get; set; }  // Số lượt mời khách đã sử dụng
    public int BookingsMade { get; set; }  // Số lượng booking đã tạo
    public decimal TotalSavings { get; set; }  // Tổng tiết kiệm từ membership

    // Navigation properties
    public User User { get; set; } = null!;
    public MembershipPlan Plan { get; set; } = null!;
    public ICollection<MembershipFreezeRequest> FreezeRequests { get; set; } = new List<MembershipFreezeRequest>();
    public ICollection<MembershipUpgrade> Upgrades { get; set; } = new List<MembershipUpgrade>();
    public ICollection<MembershipUsageLog> UsageLogs { get; set; } = new List<MembershipUsageLog>();
}

/// <summary>
/// Represents a membership plan template
/// </summary>
public class MembershipPlan : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public MembershipType Type { get; set; }
    public MembershipTier Tier { get; set; }
    public decimal Price { get; set; }
    public int DurationDays { get; set; }  // Số ngày có hiệu lực
    public int DiscountPercentage { get; set; }
    public int MaxGuestPasses { get; set; }  // Số lượt mời khách
    public int MaxFreezeDays { get; set; }  // Số ngày đóng băng tối đa
    public string? Benefits { get; set; } // JSON string
    public bool IsActive { get; set; }
    public int DisplayOrder { get; set; }  // Thứ tự hiển thị

    // Navigation properties
    public ICollection<Membership> Memberships { get; set; } = new List<Membership>();
}

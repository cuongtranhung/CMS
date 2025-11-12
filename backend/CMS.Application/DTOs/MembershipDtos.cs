using CMS.Core.Enums;

namespace CMS.Application.DTOs;

public class MembershipDto
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public string UserName { get; set; } = string.Empty;
    public string UserEmail { get; set; } = string.Empty;
    public Guid MembershipPlanId { get; set; }
    public string PlanName { get; set; } = string.Empty;
    public MembershipType PlanType { get; set; }
    public MembershipTier PlanTier { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public MembershipStatus Status { get; set; }
    public string StatusName { get; set; } = string.Empty;
    public int LoyaltyPoints { get; set; }
    public decimal TotalSpent { get; set; }
    public bool AutoRenew { get; set; }
    public int TotalFreezeDaysUsed { get; set; }
    public int RemainingFreezeDays { get; set; }
    public DateTime? FreezeStartDate { get; set; }
    public DateTime? FreezeEndDate { get; set; }
    public string? FreezeReason { get; set; }
    public int GuestPassesUsed { get; set; }
    public int RemainingGuestPasses { get; set; }
    public int BookingsMade { get; set; }
    public decimal TotalSavings { get; set; }
    public int DaysRemaining { get; set; }
    public bool IsExpiringSoon { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class CreateMembershipDto
{
    public Guid UserId { get; set; }
    public Guid MembershipPlanId { get; set; }
    public bool AutoRenew { get; set; } = false;
    public string? Notes { get; set; }
}

public class UpdateMembershipDto
{
    public bool AutoRenew { get; set; }
    public string? Notes { get; set; }
}

public class FreezeMembershipDto
{
    public int FreezeDays { get; set; }
    public string Reason { get; set; } = string.Empty;
}

public class UpgradeMembershipDto
{
    public Guid NewPlanId { get; set; }
    public bool ApplyProration { get; set; } = true;
}

public class DowngradeMembershipDto
{
    public Guid NewPlanId { get; set; }
    public bool ApplyProration { get; set; } = true;
}

public class CancelMembershipDto
{
    public string Reason { get; set; } = string.Empty;
    public bool RequestRefund { get; set; } = false;
}

public class MembershipQueryDto
{
    public Guid? UserId { get; set; }
    public Guid? PlanId { get; set; }
    public MembershipStatus? Status { get; set; }
    public MembershipType? Type { get; set; }
    public MembershipTier? Tier { get; set; }
    public bool? ExpiringSoon { get; set; }
    public int ExpiryDays { get; set; } = 30;
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public int PageNumber { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}

public class MembershipStatisticsDto
{
    public int TotalMemberships { get; set; }
    public int ActiveMemberships { get; set; }
    public int ExpiredMemberships { get; set; }
    public int FrozenMemberships { get; set; }
    public int CancelledMemberships { get; set; }
    public int ExpiringSoonCount { get; set; }
    public decimal TotalRevenue { get; set; }
    public decimal MonthlyRecurringRevenue { get; set; }
    public decimal AverageLifetimeValue { get; set; }
    public double ChurnRate { get; set; }
    public double RenewalRate { get; set; }
    public Dictionary<MembershipType, int> MembershipsByType { get; set; } = new();
    public Dictionary<MembershipTier, int> MembershipsByTier { get; set; } = new();
    public Dictionary<string, decimal> RevenueByMonth { get; set; } = new();
}

public class MembershipUsageStatsDto
{
    public Guid MembershipId { get; set; }
    public int TotalDays { get; set; }
    public int DaysUsed { get; set; }
    public int DaysRemaining { get; set; }
    public int FreezeDaysUsed { get; set; }
    public int BookingsMade { get; set; }
    public int GuestPassesUsed { get; set; }
    public decimal TotalSavings { get; set; }
    public decimal AverageSavingsPerBooking { get; set; }
    public double UsageRate { get; set; }
    public List<MembershipBookingDto> RecentBookings { get; set; } = new();
}

public class MembershipBookingDto
{
    public Guid BookingId { get; set; }
    public DateTime BookingDate { get; set; }
    public string CourtName { get; set; } = string.Empty;
    public decimal OriginalPrice { get; set; }
    public decimal MemberPrice { get; set; }
    public decimal Savings { get; set; }
}

public class ProratedCalculationDto
{
    public decimal CurrentPlanPrice { get; set; }
    public decimal NewPlanPrice { get; set; }
    public int DaysRemaining { get; set; }
    public int TotalDays { get; set; }
    public decimal UnusedAmount { get; set; }
    public decimal AmountDue { get; set; }
    public decimal CreditAmount { get; set; }
    public bool IsUpgrade { get; set; }
    public string Description { get; set; } = string.Empty;
}

// New DTOs for MembershipFreezeRequest
public class MembershipFreezeRequestDto
{
    public Guid Id { get; set; }
    public Guid MembershipId { get; set; }
    public DateTime RequestedStartDate { get; set; }
    public DateTime RequestedEndDate { get; set; }
    public int FreezeDays { get; set; }
    public string Reason { get; set; } = string.Empty;
    public FreezeRequestStatus Status { get; set; }
    public string StatusName { get; set; } = string.Empty;
    public Guid? ReviewedBy { get; set; }
    public string? ReviewerName { get; set; }
    public DateTime? ReviewedAt { get; set; }
    public string? ReviewNotes { get; set; }
    public DateTime? ActualStartDate { get; set; }
    public DateTime? ActualEndDate { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class CreateFreezeRequestDto
{
    public DateTime RequestedStartDate { get; set; }
    public DateTime RequestedEndDate { get; set; }
    public string Reason { get; set; } = string.Empty;
}

public class ReviewFreezeRequestDto
{
    public bool Approve { get; set; }
    public string? ReviewNotes { get; set; }
    public DateTime? ActualStartDate { get; set; }
    public DateTime? ActualEndDate { get; set; }
}

// New DTOs for MembershipUpgrade
public class MembershipUpgradeDto
{
    public Guid Id { get; set; }
    public Guid MembershipId { get; set; }
    public Guid OldPlanId { get; set; }
    public string OldPlanName { get; set; } = string.Empty;
    public Guid NewPlanId { get; set; }
    public string NewPlanName { get; set; } = string.Empty;
    public UpgradeType Type { get; set; }
    public string TypeName { get; set; } = string.Empty;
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
    public DateTime CreatedAt { get; set; }
}

// New DTOs for MembershipUsageLog
public class MembershipUsageLogDto
{
    public Guid Id { get; set; }
    public Guid MembershipId { get; set; }
    public UsageLogType Type { get; set; }
    public string TypeName { get; set; } = string.Empty;
    public DateTime ActivityDate { get; set; }
    public string Description { get; set; } = string.Empty;
    public Guid? RelatedBookingId { get; set; }
    public string? RelatedBookingCode { get; set; }
    public decimal? DiscountApplied { get; set; }
    public decimal? SavingsAmount { get; set; }
    public int? PointsEarned { get; set; }
    public int? PointsRedeemed { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class CreateUsageLogDto
{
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
    public string? Metadata { get; set; }
}

public class UsageLogQueryDto
{
    public Guid? MembershipId { get; set; }
    public UsageLogType? Type { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public int PageNumber { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}

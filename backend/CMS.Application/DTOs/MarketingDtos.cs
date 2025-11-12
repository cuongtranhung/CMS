namespace CMS.Application.DTOs;

#region Campaign DTOs

public class CampaignDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public CampaignStatus Status { get; set; }
    public CampaignChannel Channel { get; set; }
    public string TargetAudience { get; set; } = string.Empty;
    public int TargetSize { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public decimal Budget { get; set; }
    public decimal Spent { get; set; }
    public decimal Revenue { get; set; }
    public decimal Roas { get; set; } // Return on Ad Spend
    public int Impressions { get; set; }
    public int Clicks { get; set; }
    public int Conversions { get; set; }
    public decimal ConversionRate { get; set; }
    public decimal Ctr { get; set; } // Click-through rate
    public string? VoucherCode { get; set; }
    public string? Template { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public string CreatedBy { get; set; } = string.Empty;
}

public class CampaignStatisticsDto
{
    public Guid CampaignId { get; set; }
    public string CampaignName { get; set; } = string.Empty;
    public CampaignStatus Status { get; set; }

    // Performance metrics
    public decimal Roas { get; set; }
    public decimal Roi { get; set; }
    public decimal Budget { get; set; }
    public decimal Spent { get; set; }
    public decimal Revenue { get; set; }
    public decimal Profit { get; set; }

    // Engagement metrics
    public int Impressions { get; set; }
    public int Clicks { get; set; }
    public int Conversions { get; set; }
    public decimal Ctr { get; set; }
    public decimal ConversionRate { get; set; }
    public decimal CostPerClick { get; set; }
    public decimal CostPerConversion { get; set; }

    // Customer metrics
    public int TargetSize { get; set; }
    public int Reached { get; set; }
    public int NewCustomers { get; set; }
    public int ReturningCustomers { get; set; }
    public decimal AverageOrderValue { get; set; }

    // Timeline
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public int DurationDays { get; set; }
    public int DaysRemaining { get; set; }
}

public class CreateCampaignDto
{
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public CampaignChannel Channel { get; set; }
    public string TargetAudience { get; set; } = string.Empty; // Segment ID or criteria
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public decimal Budget { get; set; }
    public string? VoucherCode { get; set; }
    public string? Template { get; set; }
    public Dictionary<string, string>? Variables { get; set; } // For template personalization
}

public class UpdateCampaignDto
{
    public string? Name { get; set; }
    public string? Description { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public decimal? Budget { get; set; }
    public string? VoucherCode { get; set; }
    public string? Template { get; set; }
}

public class CampaignQueryDto
{
    public CampaignStatus? Status { get; set; }
    public CampaignChannel? Channel { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public string? Search { get; set; }
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}

#endregion

#region Voucher DTOs

public class VoucherDto
{
    public Guid Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public VoucherType Type { get; set; }
    public decimal DiscountValue { get; set; }
    public decimal? MaxDiscount { get; set; }
    public decimal? MinPurchase { get; set; }
    public int? MaxUsage { get; set; }
    public int UsageCount { get; set; }
    public int? MaxUsagePerCustomer { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime ExpiryDate { get; set; }
    public bool IsActive { get; set; }
    public string? ApplicableCourtTypes { get; set; }
    public string? ApplicableVenues { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}

public class VoucherValidationDto
{
    public bool IsValid { get; set; }
    public string Message { get; set; } = string.Empty;
    public VoucherDto? Voucher { get; set; }
    public decimal DiscountAmount { get; set; }
    public decimal FinalAmount { get; set; }
}

public class CreateVoucherDto
{
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public VoucherType Type { get; set; }
    public decimal DiscountValue { get; set; }
    public decimal? MaxDiscount { get; set; }
    public decimal? MinPurchase { get; set; }
    public int? MaxUsage { get; set; }
    public int? MaxUsagePerCustomer { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime ExpiryDate { get; set; }
    public string? ApplicableCourtTypes { get; set; }
    public string? ApplicableVenues { get; set; }
}

public class UpdateVoucherDto
{
    public string? Name { get; set; }
    public string? Description { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? ExpiryDate { get; set; }
    public int? MaxUsage { get; set; }
    public bool? IsActive { get; set; }
}

public class ValidateVoucherDto
{
    public string Code { get; set; } = string.Empty;
    public Guid CustomerId { get; set; }
    public decimal OrderAmount { get; set; }
    public string? CourtType { get; set; }
    public Guid? VenueId { get; set; }
}

#endregion

#region Marketing Automation DTOs

public class WorkflowDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public bool IsActive { get; set; }
    public TriggerEvent TriggerEvent { get; set; }
    public string TriggerConditions { get; set; } = string.Empty; // JSON conditions
    public List<WorkflowActionDto> Actions { get; set; } = new();
    public int ExecutionCount { get; set; }
    public int SuccessCount { get; set; }
    public int FailureCount { get; set; }
    public decimal SuccessRate { get; set; }
    public DateTime? LastExecutedAt { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}

public class WorkflowActionDto
{
    public Guid Id { get; set; }
    public string ActionType { get; set; } = string.Empty; // SendEmail, SendSMS, AddTag, UpdateSegment, etc.
    public int Sequence { get; set; }
    public int DelayMinutes { get; set; }
    public string Configuration { get; set; } = string.Empty; // JSON config
}

public class WorkflowPerformanceDto
{
    public Guid WorkflowId { get; set; }
    public string WorkflowName { get; set; } = string.Empty;
    public int TotalExecutions { get; set; }
    public int SuccessfulExecutions { get; set; }
    public int FailedExecutions { get; set; }
    public decimal SuccessRate { get; set; }
    public decimal AverageExecutionTime { get; set; }
    public List<WorkflowExecutionLog> RecentExecutions { get; set; } = new();
}

public class WorkflowExecutionLog
{
    public Guid Id { get; set; }
    public DateTime ExecutedAt { get; set; }
    public string Status { get; set; } = string.Empty;
    public string? ErrorMessage { get; set; }
    public int ExecutionTimeMs { get; set; }
}

public class CreateWorkflowDto
{
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public TriggerEvent TriggerEvent { get; set; }
    public string TriggerConditions { get; set; } = string.Empty;
    public List<CreateWorkflowActionDto> Actions { get; set; } = new();
}

public class CreateWorkflowActionDto
{
    public string ActionType { get; set; } = string.Empty;
    public int Sequence { get; set; }
    public int DelayMinutes { get; set; }
    public string Configuration { get; set; } = string.Empty;
}

public class UpdateWorkflowDto
{
    public string? Name { get; set; }
    public string? Description { get; set; }
    public string? TriggerConditions { get; set; }
    public List<CreateWorkflowActionDto>? Actions { get; set; }
}

#endregion

#region A/B Testing DTOs

public class ABTestDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty; // Draft, Running, Completed, Stopped
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public List<ABTestVariantDto> Variants { get; set; } = new();
    public int TotalParticipants { get; set; }
    public Guid? WinnerVariantId { get; set; }
    public decimal? ConfidenceLevel { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}

public class ABTestVariantDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public int TrafficPercentage { get; set; }
    public int Participants { get; set; }
    public int Conversions { get; set; }
    public decimal ConversionRate { get; set; }
    public decimal Revenue { get; set; }
}

public class ABTestResultsDto
{
    public Guid TestId { get; set; }
    public string TestName { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public int TotalParticipants { get; set; }
    public List<ABTestVariantDto> Variants { get; set; } = new();
    public ABTestVariantDto? WinnerVariant { get; set; }
    public decimal ConfidenceLevel { get; set; }
    public string StatisticalSignificance { get; set; } = string.Empty;
    public string Recommendation { get; set; } = string.Empty;
}

public class CreateABTestDto
{
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public List<CreateABTestVariantDto> Variants { get; set; } = new();
}

public class CreateABTestVariantDto
{
    public string Name { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public int TrafficPercentage { get; set; }
}

#endregion

#region Marketing Analytics DTOs

public class MarketingDashboardDto
{
    public decimal TotalRoas { get; set; }
    public decimal TotalRoi { get; set; }
    public decimal TotalSpent { get; set; }
    public decimal TotalRevenue { get; set; }
    public int ActiveCampaigns { get; set; }
    public int TotalCampaigns { get; set; }
    public int TotalConversions { get; set; }
    public decimal AverageConversionRate { get; set; }
    public List<ChannelPerformanceDto> TopChannels { get; set; } = new();
    public List<CampaignDto> RecentCampaigns { get; set; } = new();
}

public class RoiMetricsDto
{
    public decimal Cac { get; set; } // Customer Acquisition Cost
    public decimal Ltv { get; set; } // Lifetime Value
    public decimal LtvCacRatio { get; set; }
    public decimal Roi { get; set; }
    public decimal TotalMarketingSpend { get; set; }
    public decimal TotalRevenue { get; set; }
    public int NewCustomersAcquired { get; set; }
    public decimal AverageOrderValue { get; set; }
}

public class ConversionFunnelDto
{
    public List<FunnelStageDto> Stages { get; set; } = new();
    public decimal OverallConversionRate { get; set; }
    public int TotalDropoffs { get; set; }
    public FunnelStageDto? HighestDropoffStage { get; set; }
}

public class FunnelStageDto
{
    public string StageName { get; set; } = string.Empty;
    public int Count { get; set; }
    public decimal PercentageOfTotal { get; set; }
    public decimal DropoffRate { get; set; }
}

public class ChannelPerformanceDto
{
    public CampaignChannel Channel { get; set; }
    public string ChannelName { get; set; } = string.Empty;
    public decimal Roas { get; set; }
    public decimal Spent { get; set; }
    public decimal Revenue { get; set; }
    public int Campaigns { get; set; }
    public int Conversions { get; set; }
    public decimal ConversionRate { get; set; }
}

public class EmailCampaignDto
{
    public string Subject { get; set; } = string.Empty;
    public string Template { get; set; } = string.Empty;
    public List<string> Recipients { get; set; } = new();
    public Dictionary<string, string>? Personalization { get; set; }
    public DateTime? ScheduledTime { get; set; }
}

public class SMSCampaignDto
{
    public string Message { get; set; } = string.Empty;
    public List<string> Recipients { get; set; } = new();
    public string? ShortUrl { get; set; }
    public DateTime? ScheduledTime { get; set; }
}

public class ReferralStatsDto
{
    public int TotalReferrers { get; set; }
    public int TotalReferrals { get; set; }
    public int SuccessfulReferrals { get; set; }
    public decimal ConversionRate { get; set; }
    public decimal TotalRewardsPaid { get; set; }
    public decimal RevenueFromReferrals { get; set; }
    public decimal Roi { get; set; }
    public List<TopReferrerDto> TopReferrers { get; set; } = new();
}

public class TopReferrerDto
{
    public Guid CustomerId { get; set; }
    public string CustomerName { get; set; } = string.Empty;
    public int ReferralCount { get; set; }
    public int SuccessfulReferrals { get; set; }
    public decimal TotalRewards { get; set; }
}

public class CreateReferralDto
{
    public Guid ReferrerId { get; set; }
    public string ReferredEmail { get; set; } = string.Empty;
    public string ReferredPhone { get; set; } = string.Empty;
    public string? ReferredName { get; set; }
}

#endregion

#region Enums

public enum CampaignStatus
{
    Draft,
    Scheduled,
    Active,
    Paused,
    Completed,
    Cancelled
}

public enum CampaignChannel
{
    Email,
    SMS,
    Push,
    Social,
    Display,
    Search
}

public enum VoucherType
{
    Percentage,
    Fixed,
    FreeHours
}

public enum TriggerEvent
{
    NewUser,
    FirstBooking,
    Payment,
    Birthday,
    MembershipExpiring,
    Inactive30Days,
    Inactive60Days,
    HighValueCustomer,
    LoyaltyTierUpgrade,
    BookingCancelled
}

#endregion

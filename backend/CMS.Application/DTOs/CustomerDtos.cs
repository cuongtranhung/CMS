namespace CMS.Application.DTOs;

/// <summary>
/// Customer DTO with RFM metrics
/// </summary>
public class CustomerDto
{
    public Guid Id { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public DateTime? DateOfBirth { get; set; }
    public string? Gender { get; set; }
    public decimal? SkillLevel { get; set; }
    public string Status { get; set; } = "active";

    // RFM Metrics
    public string RfmSegment { get; set; } = "New";
    public int RecencyScore { get; set; }
    public int FrequencyScore { get; set; }
    public int MonetaryScore { get; set; }

    // CRM Metrics
    public string LoyaltyTier { get; set; } = "Bronze";
    public int LoyaltyPoints { get; set; }
    public decimal TotalSpent { get; set; }
    public int TotalBookings { get; set; }
    public DateTime? LastVisit { get; set; }
    public DateTime? FirstVisit { get; set; }
    public int DaysSinceLastVisit { get; set; }

    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

/// <summary>
/// Customer 360° profile view
/// </summary>
public class CustomerProfile360Dto
{
    // Basic Info
    public Guid Id { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public DateTime? DateOfBirth { get; set; }
    public string? Gender { get; set; }
    public decimal? SkillLevel { get; set; }
    public string Status { get; set; } = "active";

    // RFM Segmentation
    public RfmSegmentInfo RfmInfo { get; set; } = new();

    // Loyalty Info
    public LoyaltyInfo Loyalty { get; set; } = new();

    // Booking Summary
    public BookingSummary BookingStats { get; set; } = new();

    // Payment Summary
    public PaymentSummary PaymentStats { get; set; } = new();

    // Recent Activity Timeline
    public List<ActivityTimelineItem> Timeline { get; set; } = new();

    // Membership Info
    public MembershipInfo? CurrentMembership { get; set; }

    // Support History
    public SupportSummary SupportStats { get; set; } = new();
}

public class RfmSegmentInfo
{
    public string Segment { get; set; } = "New";
    public string SegmentDescription { get; set; } = string.Empty;
    public int RecencyScore { get; set; }
    public int FrequencyScore { get; set; }
    public int MonetaryScore { get; set; }
    public DateTime? LastPurchaseDate { get; set; }
    public int DaysSinceLastPurchase { get; set; }
    public int TotalTransactions { get; set; }
    public decimal TotalSpent { get; set; }
}

public class LoyaltyInfo
{
    public string Tier { get; set; } = "Bronze";
    public int Points { get; set; }
    public int PointsToNextTier { get; set; }
    public decimal LifetimeValue { get; set; }
    public DateTime? MemberSince { get; set; }
}

public class BookingSummary
{
    public int TotalBookings { get; set; }
    public int CompletedBookings { get; set; }
    public int CancelledBookings { get; set; }
    public int NoShowCount { get; set; }
    public decimal AverageBookingValue { get; set; }
    public string FavoriteCourtType { get; set; } = string.Empty;
    public string PreferredTimeSlot { get; set; } = string.Empty;
}

public class PaymentSummary
{
    public decimal TotalPaid { get; set; }
    public decimal OutstandingDebt { get; set; }
    public decimal AverageTransactionValue { get; set; }
    public string PreferredPaymentMethod { get; set; } = string.Empty;
    public int OnTimePaymentRate { get; set; }
}

public class ActivityTimelineItem
{
    public Guid Id { get; set; }
    public string Type { get; set; } = string.Empty; // "booking", "payment", "support", "membership"
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DateTime Timestamp { get; set; }
    public string Icon { get; set; } = string.Empty;
    public string Color { get; set; } = string.Empty;
}

public class MembershipInfo
{
    public Guid Id { get; set; }
    public string PlanName { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public DateTime StartDate { get; set; }
    public DateTime ExpiryDate { get; set; }
    public int DaysRemaining { get; set; }
    public bool AutoRenew { get; set; }
}

public class SupportSummary
{
    public int TotalTickets { get; set; }
    public int OpenTickets { get; set; }
    public int ResolvedTickets { get; set; }
    public decimal AverageCsat { get; set; }
    public DateTime? LastContactDate { get; set; }
}

/// <summary>
/// Create customer request
/// </summary>
public class CreateCustomerDto
{
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public DateTime? DateOfBirth { get; set; }
    public string? Gender { get; set; }
    public decimal? SkillLevel { get; set; }
    public string? Notes { get; set; }
}

/// <summary>
/// Update customer request
/// </summary>
public class UpdateCustomerDto
{
    public string? FirstName { get; set; }
    public string? LastName { get; set; }
    public string? Email { get; set; }
    public string? Phone { get; set; }
    public DateTime? DateOfBirth { get; set; }
    public string? Gender { get; set; }
    public decimal? SkillLevel { get; set; }
    public string? Status { get; set; }
    public string? Notes { get; set; }
}

/// <summary>
/// Customer query filters
/// </summary>
public class CustomerQueryDto
{
    public string? RfmSegment { get; set; }
    public string? LoyaltyTier { get; set; }
    public DateTime? LastVisitFrom { get; set; }
    public DateTime? LastVisitTo { get; set; }
    public decimal? MinTotalSpent { get; set; }
    public decimal? MaxTotalSpent { get; set; }
    public string? Status { get; set; }
    public string? SortBy { get; set; } = "createdAt";
    public string? SortOrder { get; set; } = "desc";
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}

namespace CMS.Application.DTOs;

/// <summary>
/// Loyalty points balance DTO
/// </summary>
public class LoyaltyPointsDto
{
    public Guid UserId { get; set; }
    public string UserName { get; set; } = string.Empty;
    public int CurrentPoints { get; set; }
    public string CurrentTier { get; set; } = "Bronze";
    public int PointsToNextTier { get; set; }
    public string NextTier { get; set; } = "Silver";
    public decimal LifetimePoints { get; set; }
    public decimal LifetimeValue { get; set; }
    public DateTime LastEarnedAt { get; set; }
    public DateTime? ExpiryDate { get; set; }
    public int ExpiringPointsIn30Days { get; set; }
}

/// <summary>
/// Earn points request
/// </summary>
public class EarnPointsDto
{
    public Guid UserId { get; set; }
    public int Amount { get; set; }
    public string Reason { get; set; } = string.Empty;
    public Guid? ReferenceId { get; set; } // BookingId, PaymentId, etc.
    public string? ReferenceType { get; set; } // "booking", "payment", "referral"
}

/// <summary>
/// Redeem points request
/// </summary>
public class RedeemPointsDto
{
    public Guid UserId { get; set; }
    public int Points { get; set; }
    public string RedemptionType { get; set; } = "discount"; // "discount", "gift", "voucher"
    public Guid? BookingId { get; set; }
    public string? Notes { get; set; }
}

/// <summary>
/// Adjust points request (manual)
/// </summary>
public class AdjustPointsDto
{
    public Guid UserId { get; set; }
    public int Amount { get; set; } // Can be positive or negative
    public string Reason { get; set; } = string.Empty;
    public string AdjustmentType { get; set; } = "manual"; // "manual", "correction", "bonus", "penalty"
}

/// <summary>
/// Loyalty transaction DTO
/// </summary>
public class LoyaltyTransactionDto
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public string Type { get; set; } = string.Empty; // "earn", "redeem", "adjust", "expire"
    public int Amount { get; set; }
    public int BalanceBefore { get; set; }
    public int BalanceAfter { get; set; }
    public string Reason { get; set; } = string.Empty;
    public Guid? ReferenceId { get; set; }
    public string? ReferenceType { get; set; }
    public DateTime CreatedAt { get; set; }
    public string CreatedBy { get; set; } = string.Empty;
}

/// <summary>
/// Loyalty tier configuration DTO
/// </summary>
public class LoyaltyTierDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public int MinPoints { get; set; }
    public int MaxPoints { get; set; }
    public decimal DiscountPercentage { get; set; }
    public int PointsEarnRate { get; set; } // Points per 1000 VND
    public string Color { get; set; } = "#000000";
    public string Icon { get; set; } = string.Empty;
    public int Priority { get; set; }
    public List<string> Benefits { get; set; } = new();
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

/// <summary>
/// Update tier configuration request
/// </summary>
public class UpdateTierDto
{
    public string? Name { get; set; }
    public int? MinPoints { get; set; }
    public int? MaxPoints { get; set; }
    public decimal? DiscountPercentage { get; set; }
    public int? PointsEarnRate { get; set; }
    public string? Color { get; set; }
    public string? Icon { get; set; }
    public int? Priority { get; set; }
    public List<string>? Benefits { get; set; }
    public bool? IsActive { get; set; }
}

/// <summary>
/// Points transaction result
/// </summary>
public class PointsTransactionResultDto
{
    public bool Success { get; set; }
    public string Message { get; set; } = string.Empty;
    public LoyaltyPointsDto? UpdatedBalance { get; set; }
    public LoyaltyTransactionDto? Transaction { get; set; }
}

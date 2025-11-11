namespace CMS.Application.DTOs;

/// <summary>
/// CRM Analytics Dashboard DTO
/// </summary>
public class CRMAnalyticsDto
{
    // Overview Metrics
    public CustomerMetrics CustomerMetrics { get; set; } = new();

    // RFM Distribution
    public RfmDistribution RfmDistribution { get; set; } = new();

    // Loyalty Metrics
    public LoyaltyMetrics LoyaltyMetrics { get; set; } = new();

    // Customer Lifetime Value
    public ClvAnalysis ClvAnalysis { get; set; } = new();

    // Churn Prediction
    public ChurnPrediction ChurnPrediction { get; set; } = new();

    // Support Metrics
    public SupportMetrics SupportMetrics { get; set; } = new();

    // Growth Trends
    public GrowthTrends GrowthTrends { get; set; } = new();

    // Top Customers
    public List<TopCustomerDto> TopCustomers { get; set; } = new();
}

/// <summary>
/// Customer overview metrics
/// </summary>
public class CustomerMetrics
{
    public int TotalCustomers { get; set; }
    public int NewCustomersThisMonth { get; set; }
    public decimal GrowthRate { get; set; } // Percentage
    public int ActiveCustomers { get; set; }
    public decimal ActiveCustomersPercentage { get; set; }
    public decimal RetentionRate { get; set; }
    public decimal ChurnRate { get; set; }
    public decimal AverageClv { get; set; }
    public int TotalBookings { get; set; }
    public decimal TotalRevenue { get; set; }
}

/// <summary>
/// RFM distribution data
/// </summary>
public class RfmDistribution
{
    public Dictionary<string, RfmSegmentStats> SegmentStats { get; set; } = new();
    public DateTime LastCalculated { get; set; }
}

public class RfmSegmentStats
{
    public string SegmentName { get; set; } = string.Empty;
    public int CustomerCount { get; set; }
    public decimal Percentage { get; set; }
    public decimal AverageClv { get; set; }
    public decimal TotalRevenue { get; set; }
}

/// <summary>
/// Loyalty program metrics
/// </summary>
public class LoyaltyMetrics
{
    public Dictionary<string, int> TierDistribution { get; set; } = new();
    public int TotalPointsIssued { get; set; }
    public int TotalPointsRedeemed { get; set; }
    public decimal RedemptionRate { get; set; }
    public int ActiveMembers { get; set; }
}

/// <summary>
/// Customer Lifetime Value analysis
/// </summary>
public class ClvAnalysis
{
    public decimal AverageClv { get; set; }
    public decimal MedianClv { get; set; }
    public decimal TopPercentileClv { get; set; } // Top 10%
    public List<ClvSegment> ClvSegments { get; set; } = new();
    public List<DataPoint> ClvTrend { get; set; } = new();
}

public class ClvSegment
{
    public string Range { get; set; } = string.Empty;
    public int CustomerCount { get; set; }
    public decimal Percentage { get; set; }
    public decimal TotalValue { get; set; }
}

/// <summary>
/// Churn prediction data (ML ready)
/// </summary>
public class ChurnPrediction
{
    public int HighRiskCustomers { get; set; }
    public int MediumRiskCustomers { get; set; }
    public int LowRiskCustomers { get; set; }
    public decimal PredictedChurnRate { get; set; }
    public List<ChurnRiskCustomer> HighRiskList { get; set; } = new();
    public List<string> ChurnIndicators { get; set; } = new();
}

public class ChurnRiskCustomer
{
    public Guid CustomerId { get; set; }
    public string CustomerName { get; set; } = string.Empty;
    public decimal RiskScore { get; set; }
    public string RiskLevel { get; set; } = string.Empty;
    public DateTime? LastVisit { get; set; }
    public int DaysSinceLastVisit { get; set; }
    public List<string> Indicators { get; set; } = new();
}

/// <summary>
/// Support metrics
/// </summary>
public class SupportMetrics
{
    public int TotalTickets { get; set; }
    public int OpenTickets { get; set; }
    public int ResolvedTickets { get; set; }
    public decimal ResolutionRate { get; set; }
    public decimal AverageCsatScore { get; set; }
    public TimeSpan AverageResponseTime { get; set; }
    public TimeSpan AverageResolutionTime { get; set; }
}

/// <summary>
/// Growth trends over time
/// </summary>
public class GrowthTrends
{
    public List<DataPoint> CustomerGrowth { get; set; } = new();
    public List<DataPoint> RevenueGrowth { get; set; } = new();
    public List<DataPoint> RetentionTrend { get; set; } = new();
}

public class DataPoint
{
    public string Label { get; set; } = string.Empty;
    public decimal Value { get; set; }
    public DateTime Date { get; set; }
}

/// <summary>
/// Top customer DTO
/// </summary>
public class TopCustomerDto
{
    public Guid CustomerId { get; set; }
    public string CustomerName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public decimal TotalSpent { get; set; }
    public int TotalBookings { get; set; }
    public string LoyaltyTier { get; set; } = string.Empty;
    public string RfmSegment { get; set; } = string.Empty;
    public decimal Clv { get; set; }
}

/// <summary>
/// CRM Analytics query parameters
/// </summary>
public class CRMAnalyticsQueryDto
{
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public string? SegmentFilter { get; set; }
    public string? TierFilter { get; set; }
}

namespace CMS.Application.DTOs;

/// <summary>
/// Segment DTO (RFM hoặc Custom)
/// </summary>
public class SegmentDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Type { get; set; } = "rfm"; // "rfm" or "custom"
    public int CustomerCount { get; set; }
    public decimal AverageLifetimeValue { get; set; }
    public string Color { get; set; } = "#4CAF50";
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

/// <summary>
/// RFM Matrix data for 9 segments visualization
/// </summary>
public class RfmMatrixDto
{
    public List<RfmSegmentData> Segments { get; set; } = new();
    public DateTime LastCalculated { get; set; }
    public int TotalCustomers { get; set; }
}

public class RfmSegmentData
{
    public string Name { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public int CustomerCount { get; set; }
    public decimal Percentage { get; set; }
    public decimal AverageClv { get; set; }
    public string Color { get; set; } = string.Empty;
    public string Priority { get; set; } = "medium"; // "high", "medium", "low"
    public string ActionRecommendation { get; set; } = string.Empty;

    // RFM Score ranges for this segment
    public RfmScoreRange RecencyRange { get; set; } = new();
    public RfmScoreRange FrequencyRange { get; set; } = new();
    public RfmScoreRange MonetaryRange { get; set; } = new();
}

public class RfmScoreRange
{
    public int Min { get; set; }
    public int Max { get; set; }
}

/// <summary>
/// Custom segment with rules
/// </summary>
public class CustomSegmentDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public List<SegmentRuleDto> Rules { get; set; } = new();
    public string LogicOperator { get; set; } = "AND"; // "AND" or "OR"
    public int CustomerCount { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

public class SegmentRuleDto
{
    public string Field { get; set; } = string.Empty; // e.g., "totalSpent", "lastVisit", "loyaltyTier"
    public string Operator { get; set; } = string.Empty; // e.g., ">", "<", "=", "contains"
    public string Value { get; set; } = string.Empty;
    public string DataType { get; set; } = "string"; // "string", "number", "date", "boolean"
}

/// <summary>
/// Create custom segment request
/// </summary>
public class CreateSegmentDto
{
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public List<SegmentRuleDto> Rules { get; set; } = new();
    public string LogicOperator { get; set; } = "AND";
}

/// <summary>
/// Update segment request
/// </summary>
public class UpdateSegmentDto
{
    public string? Name { get; set; }
    public string? Description { get; set; }
    public List<SegmentRuleDto>? Rules { get; set; }
    public string? LogicOperator { get; set; }
    public bool? IsActive { get; set; }
}

/// <summary>
/// Segment customers response
/// </summary>
public class SegmentCustomersDto
{
    public Guid SegmentId { get; set; }
    public string SegmentName { get; set; } = string.Empty;
    public int TotalCustomers { get; set; }
    public List<CustomerDto> Customers { get; set; } = new();
}

/// <summary>
/// Calculate segment membership request
/// </summary>
public class CalculateSegmentDto
{
    public Guid? SegmentId { get; set; } // null = calculate all segments
    public bool RecalculateRfm { get; set; } = true;
}

/// <summary>
/// Segment calculation result
/// </summary>
public class SegmentCalculationResultDto
{
    public DateTime CalculatedAt { get; set; }
    public int TotalCustomersProcessed { get; set; }
    public int TotalSegmentsUpdated { get; set; }
    public List<SegmentUpdateInfo> SegmentUpdates { get; set; } = new();
    public TimeSpan Duration { get; set; }
}

public class SegmentUpdateInfo
{
    public Guid SegmentId { get; set; }
    public string SegmentName { get; set; } = string.Empty;
    public int PreviousCount { get; set; }
    public int NewCount { get; set; }
    public int Added { get; set; }
    public int Removed { get; set; }
}

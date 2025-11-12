namespace CMS.Core.Entities;

/// <summary>
/// Court pricing rule (placeholder - use pricing_rules table)
/// </summary>
public class CourtPricing : BaseEntity
{
    public Guid CourtId { get; set; }
    public string Name { get; set; } = string.Empty;
    public decimal BasePrice { get; set; }
    public string PriceType { get; set; } = "standard";

    // Navigation
    public Court Court { get; set; } = null!;
}

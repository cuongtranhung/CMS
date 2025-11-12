namespace CMS.Core.Entities;

/// <summary>
/// Represents a payment refund transaction
/// Table name: Refunds
/// </summary>
public class Refund : BaseEntity
{
    public Guid PaymentId { get; set; }
    public decimal OriginalAmount { get; set; }
    public decimal RefundAmount { get; set; }
    public decimal RefundFee { get; set; }
    public string Reason { get; set; } = string.Empty;
    public string? ApprovedBy { get; set; }
    public DateTime? ApprovedAt { get; set; }
    public string? ProcessedBy { get; set; }
    public DateTime? ProcessedAt { get; set; }
    public string? TransactionId { get; set; }
    public string? GatewayResponse { get; set; }
    public string? Notes { get; set; }

    // Navigation properties
    public Payment Payment { get; set; } = null!;
}

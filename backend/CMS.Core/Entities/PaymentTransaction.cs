namespace CMS.Core.Entities;

/// <summary>
/// Represents a payment transaction
/// </summary>
public class PaymentTransaction : BaseEntity
{
    public Guid TenantId { get; set; }
    public Guid UserId { get; set; }
    public Guid? BookingId { get; set; }

    public string TransactionCode { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public string PaymentMethod { get; set; } = string.Empty;
    public string? GatewayTransactionId { get; set; }
    public string Status { get; set; } = "pending";

    // Navigation properties
    public User User { get; set; } = null!;
    public Booking? Booking { get; set; }
}

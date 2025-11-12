using CMS.Core.Enums;

namespace CMS.Core.Entities;

/// <summary>
/// Represents a payment transaction
/// Table name: Payments
/// </summary>
public class Payment : BaseEntity
{
    public Guid? BookingId { get; set; }
    public Guid? InvoiceId { get; set; }
    public Guid UserId { get; set; }
    public decimal Amount { get; set; }
    public PaymentMethod Method { get; set; }
    public PaymentStatus Status { get; set; }
    public string? TransactionId { get; set; }
    public string? GatewayResponse { get; set; }
    public DateTime? PaidAt { get; set; }
    public string? Notes { get; set; }

    // Navigation properties
    public Booking? Booking { get; set; }
    public Invoice? Invoice { get; set; }
    public User User { get; set; } = null!;
    public ICollection<Refund> Refunds { get; set; } = new List<Refund>();
}

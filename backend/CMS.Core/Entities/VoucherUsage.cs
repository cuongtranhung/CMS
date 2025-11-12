namespace CMS.Core.Entities;

/// <summary>
/// Represents voucher usage
/// </summary>
public class VoucherUsage : BaseEntity
{
    public Guid TenantId { get; set; }
    public Guid VoucherId { get; set; }
    public Guid UserId { get; set; }
    public Guid? BookingId { get; set; }

    public decimal DiscountAmount { get; set; }
    public DateTime UsedAt { get; set; }

    // Navigation properties
    public User User { get; set; } = null!;
    public Booking? Booking { get; set; }
}

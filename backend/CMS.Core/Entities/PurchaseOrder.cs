namespace CMS.Core.Entities;

/// <summary>
/// Đơn đặt hàng từ nhà cung cấp
/// </summary>
public class PurchaseOrder : BaseEntity
{
    public string PONumber { get; set; } = string.Empty;
    public string VendorName { get; set; } = string.Empty;
    public string? VendorContact { get; set; }
    public DateTime OrderDate { get; set; }
    public DateTime? ExpectedDeliveryDate { get; set; }
    public DateTime? ActualDeliveryDate { get; set; }
    public decimal SubTotal { get; set; }
    public decimal VATAmount { get; set; } // 10%
    public decimal TotalAmount { get; set; }
    public string Status { get; set; } = string.Empty; // Pending, Received, Cancelled
    public bool IsReceived { get; set; }
    public string? Notes { get; set; }
    public Guid VenueId { get; set; }

    // Navigation properties
    public Venue? Venue { get; set; }
    public ICollection<PurchaseOrderItem> Items { get; set; } = new List<PurchaseOrderItem>();
}

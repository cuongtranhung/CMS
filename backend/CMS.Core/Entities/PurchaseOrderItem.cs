namespace CMS.Core.Entities;

/// <summary>
/// Sản phẩm trong đơn đặt hàng
/// </summary>
public class PurchaseOrderItem : BaseEntity
{
    public Guid PurchaseOrderId { get; set; }
    public Guid EquipmentId { get; set; }
    public int OrderedQuantity { get; set; }
    public int? ReceivedQuantity { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal TotalAmount { get; set; }
    public string? QualityNotes { get; set; }

    // Navigation properties
    public PurchaseOrder? PurchaseOrder { get; set; }
    public Equipment? Equipment { get; set; }
}

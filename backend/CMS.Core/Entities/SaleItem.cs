namespace CMS.Core.Entities;

/// <summary>
/// Sản phẩm trong đơn bán hàng
/// </summary>
public class SaleItem : BaseEntity
{
    public Guid SaleId { get; set; }
    public Guid EquipmentId { get; set; }
    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal DiscountAmount { get; set; }
    public decimal TotalAmount { get; set; }

    // Navigation properties
    public Sale? Sale { get; set; }
    public Equipment? Equipment { get; set; }
}

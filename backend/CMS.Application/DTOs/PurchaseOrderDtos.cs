namespace CMS.Application.DTOs;

/// <summary>
/// DTO đơn đặt hàng
/// </summary>
public class PurchaseOrderDto
{
    public Guid Id { get; set; }
    public string PONumber { get; set; } = string.Empty;
    public string VendorName { get; set; } = string.Empty;
    public string? VendorContact { get; set; }
    public DateTime OrderDate { get; set; }
    public DateTime? ExpectedDeliveryDate { get; set; }
    public DateTime? ActualDeliveryDate { get; set; }
    public decimal SubTotal { get; set; }
    public decimal VATAmount { get; set; }
    public decimal TotalAmount { get; set; }
    public string Status { get; set; } = string.Empty;
    public bool IsReceived { get; set; }
    public string? Notes { get; set; }
    public Guid VenueId { get; set; }
    public List<PurchaseOrderItemDto> Items { get; set; } = new();
    public DateTime CreatedAt { get; set; }
}

/// <summary>
/// DTO item đơn đặt hàng
/// </summary>
public class PurchaseOrderItemDto
{
    public Guid EquipmentId { get; set; }
    public string EquipmentName { get; set; } = string.Empty;
    public int OrderedQuantity { get; set; }
    public int? ReceivedQuantity { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal TotalAmount { get; set; }
    public string? QualityNotes { get; set; }
}

/// <summary>
/// DTO tạo đơn đặt hàng
/// </summary>
public class CreatePurchaseOrderDto
{
    public string VendorName { get; set; } = string.Empty;
    public string? VendorContact { get; set; }
    public DateTime OrderDate { get; set; }
    public DateTime? ExpectedDeliveryDate { get; set; }
    public List<CreatePurchaseOrderItemDto> Items { get; set; } = new();
    public string? Notes { get; set; }
    public Guid VenueId { get; set; }
}

/// <summary>
/// DTO tạo item đơn đặt hàng
/// </summary>
public class CreatePurchaseOrderItemDto
{
    public Guid EquipmentId { get; set; }
    public int OrderedQuantity { get; set; }
    public decimal UnitPrice { get; set; }
}

/// <summary>
/// DTO nhận hàng
/// </summary>
public class ReceivePurchaseOrderDto
{
    public DateTime ActualDeliveryDate { get; set; }
    public List<ReceiveItemDto> Items { get; set; } = new();
    public string? Notes { get; set; }
}

/// <summary>
/// DTO nhận item
/// </summary>
public class ReceiveItemDto
{
    public Guid ItemId { get; set; }
    public int ReceivedQuantity { get; set; }
    public string? QualityNotes { get; set; }
}

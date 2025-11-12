namespace CMS.Application.DTOs;

/// <summary>
/// DTO bán hàng
/// </summary>
public class SaleDto
{
    public Guid Id { get; set; }
    public string SaleNumber { get; set; } = string.Empty;
    public Guid CustomerId { get; set; }
    public string CustomerName { get; set; } = string.Empty;
    public DateTime SaleDate { get; set; }
    public decimal TotalAmount { get; set; }
    public decimal DiscountAmount { get; set; }
    public decimal FinalAmount { get; set; }
    public string PaymentMethod { get; set; } = string.Empty;
    public bool IsRefunded { get; set; }
    public DateTime? RefundDate { get; set; }
    public decimal? RefundAmount { get; set; }
    public string? RefundReason { get; set; }
    public string? Notes { get; set; }
    public Guid VenueId { get; set; }
    public List<SaleItemDto> Items { get; set; } = new();
    public DateTime CreatedAt { get; set; }
}

/// <summary>
/// DTO item bán hàng
/// </summary>
public class SaleItemDto
{
    public Guid EquipmentId { get; set; }
    public string EquipmentName { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal DiscountAmount { get; set; }
    public decimal TotalAmount { get; set; }
}

/// <summary>
/// DTO tạo đơn bán hàng
/// </summary>
public class CreateSaleDto
{
    public Guid CustomerId { get; set; }
    public DateTime SaleDate { get; set; }
    public List<CreateSaleItemDto> Items { get; set; } = new();
    public decimal DiscountAmount { get; set; }
    public string PaymentMethod { get; set; } = string.Empty;
    public string? Notes { get; set; }
    public Guid VenueId { get; set; }
}

/// <summary>
/// DTO tạo item bán hàng
/// </summary>
public class CreateSaleItemDto
{
    public Guid EquipmentId { get; set; }
    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal DiscountAmount { get; set; }
}

/// <summary>
/// DTO hoàn trả
/// </summary>
public class RefundSaleDto
{
    public decimal RefundAmount { get; set; }
    public string RefundReason { get; set; } = string.Empty;
    public DateTime RefundDate { get; set; }
}

/// <summary>
/// DTO phân tích bán hàng
/// </summary>
public class SalesAnalyticsDto
{
    public decimal TotalRevenue { get; set; }
    public int TotalSales { get; set; }
    public decimal AverageOrderValue { get; set; }
    public int TotalRefunds { get; set; }
    public decimal TotalRefundAmount { get; set; }
    public List<CategorySalesDto> SalesByCategory { get; set; } = new();
    public List<TopSellingProductDto> TopSellingProducts { get; set; } = new();
}

/// <summary>
/// DTO doanh thu theo danh mục
/// </summary>
public class CategorySalesDto
{
    public string Category { get; set; } = string.Empty;
    public decimal Revenue { get; set; }
    public int Units { get; set; }
}

/// <summary>
/// DTO sản phẩm bán chạy
/// </summary>
public class TopSellingProductDto
{
    public Guid EquipmentId { get; set; }
    public string EquipmentName { get; set; } = string.Empty;
    public int UnitsSold { get; set; }
    public decimal Revenue { get; set; }
}

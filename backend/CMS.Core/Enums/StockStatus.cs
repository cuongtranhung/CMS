namespace CMS.Core.Enums;

/// <summary>
/// Trạng thái kho
/// </summary>
public enum StockStatus
{
    InStock = 0,    // Còn hàng
    LowStock = 1,   // Sắp hết
    OutOfStock = 2, // Hết hàng
    OnOrder = 3     // Đang đặt hàng
}

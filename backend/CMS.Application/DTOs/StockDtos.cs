using CMS.Core.Enums;

namespace CMS.Application.DTOs;

/// <summary>
/// DTO tồn kho
/// </summary>
public class StockDto
{
    public Guid EquipmentId { get; set; }
    public string EquipmentName { get; set; } = string.Empty;
    public EquipmentCategory Category { get; set; }
    public int CurrentStock { get; set; }
    public int MinStockLevel { get; set; }
    public int MaxStockLevel { get; set; }
    public StockStatus Status { get; set; }
    public decimal UnitValue { get; set; }
    public decimal TotalValue { get; set; }
    public DateTime LastRestocked { get; set; }
}

/// <summary>
/// DTO cập nhật tồn kho
/// </summary>
public class UpdateStockDto
{
    public int Quantity { get; set; }
    public string Reason { get; set; } = string.Empty;
}

/// <summary>
/// DTO cảnh báo tồn kho
/// </summary>
public class StockAlertDto
{
    public Guid EquipmentId { get; set; }
    public string EquipmentName { get; set; } = string.Empty;
    public EquipmentCategory Category { get; set; }
    public int CurrentStock { get; set; }
    public int MinStockLevel { get; set; }
    public StockStatus Status { get; set; }
    public string AlertMessage { get; set; } = string.Empty;
}

/// <summary>
/// DTO điều chỉnh tồn kho
/// </summary>
public class StockAdjustmentDto
{
    public Guid EquipmentId { get; set; }
    public int AdjustmentQuantity { get; set; } // Có thể âm hoặc dương
    public string Reason { get; set; } = string.Empty;
    public string? Notes { get; set; }
}

/// <summary>
/// DTO định giá tồn kho
/// </summary>
public class StockValuationDto
{
    public decimal TotalStockValue { get; set; }
    public int TotalItems { get; set; }
    public List<CategoryValuationDto> ByCategory { get; set; } = new();
}

/// <summary>
/// DTO định giá theo danh mục
/// </summary>
public class CategoryValuationDto
{
    public EquipmentCategory Category { get; set; }
    public string CategoryName { get; set; } = string.Empty;
    public int ItemCount { get; set; }
    public decimal TotalValue { get; set; }
}

/// <summary>
/// DTO vòng quay kho
/// </summary>
public class StockTurnoverDto
{
    public decimal TurnoverRate { get; set; }
    public decimal AverageDaysInStock { get; set; }
    public List<ProductTurnoverDto> ByProduct { get; set; } = new();
}

/// <summary>
/// DTO vòng quay theo sản phẩm
/// </summary>
public class ProductTurnoverDto
{
    public Guid EquipmentId { get; set; }
    public string EquipmentName { get; set; } = string.Empty;
    public decimal TurnoverRate { get; set; }
    public int DaysInStock { get; set; }
}

/// <summary>
/// DTO kiểm kê kho
/// </summary>
public class StockCountDto
{
    public Guid EquipmentId { get; set; }
    public int SystemQuantity { get; set; }
    public int ActualQuantity { get; set; }
    public int Variance { get; set; }
    public string? Notes { get; set; }
    public DateTime CountDate { get; set; }
}

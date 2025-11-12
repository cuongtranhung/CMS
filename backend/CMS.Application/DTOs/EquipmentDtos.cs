using CMS.Core.Enums;

namespace CMS.Application.DTOs;

/// <summary>
/// DTO cho thiết bị
/// </summary>
public class EquipmentDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public EquipmentCategory Category { get; set; }
    public string? Brand { get; set; }
    public string? Model { get; set; }
    public string? Size { get; set; }
    public decimal PurchasePrice { get; set; }
    public decimal RentalPricePerHour { get; set; }
    public decimal SalePrice { get; set; }
    public EquipmentCondition Condition { get; set; }
    public bool IsAvailableForRental { get; set; }
    public bool IsAvailableForSale { get; set; }
    public string? QRCode { get; set; }
    public string? Barcode { get; set; }
    public string? PhotoUrl { get; set; }
    public int StockQuantity { get; set; }
    public int MinStockLevel { get; set; }
    public int MaxStockLevel { get; set; }
    public Guid VenueId { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

/// <summary>
/// DTO tạo thiết bị mới
/// </summary>
public class CreateEquipmentDto
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public EquipmentCategory Category { get; set; }
    public string? Brand { get; set; }
    public string? Model { get; set; }
    public string? Size { get; set; }
    public decimal PurchasePrice { get; set; }
    public decimal RentalPricePerHour { get; set; }
    public decimal SalePrice { get; set; }
    public EquipmentCondition Condition { get; set; }
    public bool IsAvailableForRental { get; set; }
    public bool IsAvailableForSale { get; set; }
    public string? QRCode { get; set; }
    public string? Barcode { get; set; }
    public string? PhotoUrl { get; set; }
    public int StockQuantity { get; set; }
    public int MinStockLevel { get; set; }
    public int MaxStockLevel { get; set; }
    public Guid VenueId { get; set; }
}

/// <summary>
/// DTO cập nhật thiết bị
/// </summary>
public class UpdateEquipmentDto
{
    public string? Name { get; set; }
    public string? Description { get; set; }
    public EquipmentCategory? Category { get; set; }
    public string? Brand { get; set; }
    public string? Model { get; set; }
    public string? Size { get; set; }
    public decimal? PurchasePrice { get; set; }
    public decimal? RentalPricePerHour { get; set; }
    public decimal? SalePrice { get; set; }
    public EquipmentCondition? Condition { get; set; }
    public bool? IsAvailableForRental { get; set; }
    public bool? IsAvailableForSale { get; set; }
    public string? QRCode { get; set; }
    public string? Barcode { get; set; }
    public string? PhotoUrl { get; set; }
    public int? StockQuantity { get; set; }
    public int? MinStockLevel { get; set; }
    public int? MaxStockLevel { get; set; }
}

/// <summary>
/// DTO query thiết bị
/// </summary>
public class EquipmentQueryDto
{
    public EquipmentCategory? Category { get; set; }
    public EquipmentCondition? Condition { get; set; }
    public bool? IsAvailableForRental { get; set; }
    public bool? IsAvailableForSale { get; set; }
    public Guid? VenueId { get; set; }
}

/// <summary>
/// DTO chi tiết thiết bị với lịch sử
/// </summary>
public class EquipmentDetailDto : EquipmentDto
{
    public int TotalRentals { get; set; }
    public int ActiveRentals { get; set; }
    public decimal TotalRentalRevenue { get; set; }
    public List<RentalDto> RecentRentals { get; set; } = new();
    public List<EquipmentMaintenanceDto> MaintenanceHistory { get; set; } = new();
}

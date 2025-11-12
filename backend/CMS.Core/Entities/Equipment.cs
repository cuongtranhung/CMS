using CMS.Core.Enums;

namespace CMS.Core.Entities;

/// <summary>
/// Thiết bị (vợt, bóng, giày, áo)
/// </summary>
public class Equipment : BaseEntity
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

    // Navigation properties
    public Venue? Venue { get; set; }
    public ICollection<Rental> Rentals { get; set; } = new List<Rental>();
    public ICollection<EquipmentMaintenance> MaintenanceRecords { get; set; } = new List<EquipmentMaintenance>();
}

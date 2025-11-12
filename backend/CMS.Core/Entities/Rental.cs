using CMS.Core.Enums;

namespace CMS.Core.Entities;

/// <summary>
/// Cho thuê thiết bị
/// </summary>
public class Rental : BaseEntity
{
    public Guid CustomerId { get; set; }
    public Guid EquipmentId { get; set; }
    public DateTime RentalDate { get; set; }
    public DateTime ExpectedReturnDate { get; set; }
    public DateTime? ActualReturnDate { get; set; }
    public RentalStatus Status { get; set; }
    public decimal RentalPrice { get; set; }
    public decimal DepositAmount { get; set; }
    public decimal? LateFee { get; set; }
    public EquipmentCondition ConditionAtRental { get; set; }
    public EquipmentCondition? ConditionAtReturn { get; set; }
    public string? Notes { get; set; }
    public Guid VenueId { get; set; }

    // Navigation properties
    public User? Customer { get; set; }
    public Equipment? Equipment { get; set; }
    public Venue? Venue { get; set; }
}

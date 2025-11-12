using CMS.Core.Enums;

namespace CMS.Application.DTOs;

/// <summary>
/// DTO cho thuê thiết bị
/// </summary>
public class RentalDto
{
    public Guid Id { get; set; }
    public Guid CustomerId { get; set; }
    public string CustomerName { get; set; } = string.Empty;
    public Guid EquipmentId { get; set; }
    public string EquipmentName { get; set; } = string.Empty;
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
    public DateTime CreatedAt { get; set; }
}

/// <summary>
/// DTO tạo thuê mới
/// </summary>
public class CreateRentalDto
{
    public Guid CustomerId { get; set; }
    public List<RentalItemDto> Items { get; set; } = new();
    public DateTime RentalDate { get; set; }
    public DateTime ExpectedReturnDate { get; set; }
    public string? Notes { get; set; }
    public Guid VenueId { get; set; }
}

/// <summary>
/// DTO item trong giỏ thuê
/// </summary>
public class RentalItemDto
{
    public Guid EquipmentId { get; set; }
    public EquipmentCondition ConditionAtRental { get; set; }
}

/// <summary>
/// DTO trả thiết bị
/// </summary>
public class ReturnRentalDto
{
    public DateTime ActualReturnDate { get; set; }
    public EquipmentCondition ConditionAtReturn { get; set; }
    public string? Notes { get; set; }
}

/// <summary>
/// DTO gia hạn thuê
/// </summary>
public class ExtendRentalDto
{
    public DateTime NewExpectedReturnDate { get; set; }
    public string? Notes { get; set; }
}

/// <summary>
/// DTO query thuê
/// </summary>
public class RentalQueryDto
{
    public RentalStatus? Status { get; set; }
    public Guid? CustomerId { get; set; }
    public Guid? EquipmentId { get; set; }
    public Guid? VenueId { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
}

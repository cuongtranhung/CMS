using CMS.Core.Enums;

namespace CMS.Application.DTOs;

public class CourtPricingDto
{
    public Guid Id { get; set; }
    public Guid CourtId { get; set; }
    public string CourtName { get; set; } = string.Empty;
    public DayOfWeek? DayOfWeek { get; set; }
    public TimeSpan StartTime { get; set; }
    public TimeSpan EndTime { get; set; }
    public decimal PricePerHour { get; set; }
    public PricingType PricingType { get; set; }
    public DateTime? ValidFrom { get; set; }
    public DateTime? ValidTo { get; set; }
    public bool IsActive { get; set; }
    public string? Description { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class CreateCourtPricingDto
{
    public Guid CourtId { get; set; }
    public DayOfWeek? DayOfWeek { get; set; }
    public TimeSpan StartTime { get; set; }
    public TimeSpan EndTime { get; set; }
    public decimal PricePerHour { get; set; }
    public PricingType PricingType { get; set; }
    public DateTime? ValidFrom { get; set; }
    public DateTime? ValidTo { get; set; }
    public string? Description { get; set; }
}

public class UpdateCourtPricingDto
{
    public DayOfWeek? DayOfWeek { get; set; }
    public TimeSpan StartTime { get; set; }
    public TimeSpan EndTime { get; set; }
    public decimal PricePerHour { get; set; }
    public PricingType PricingType { get; set; }
    public DateTime? ValidFrom { get; set; }
    public DateTime? ValidTo { get; set; }
    public bool IsActive { get; set; }
    public string? Description { get; set; }
}

public class CalculatePriceDto
{
    public Guid CourtId { get; set; }
    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }
}

public class PriceCalculationResultDto
{
    public decimal TotalAmount { get; set; }
    public double DurationHours { get; set; }
    public List<PriceBreakdownDto> Breakdown { get; set; } = new();
}

public class PriceBreakdownDto
{
    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }
    public decimal PricePerHour { get; set; }
    public double Hours { get; set; }
    public decimal Amount { get; set; }
    public string PricingType { get; set; } = string.Empty;
}

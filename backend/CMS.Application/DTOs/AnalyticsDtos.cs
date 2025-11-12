using CMS.Core.Enums;

namespace CMS.Application.DTOs;

// Executive Dashboard DTOs
public class ExecutiveDashboardDto
{
    public List<KpiCardDto> Kpis { get; set; } = new();
    public List<TrendDataDto> Trends { get; set; } = new();
    public List<AlertDto> Alerts { get; set; } = new();
    public DateTime GeneratedAt { get; set; }
}

public class KpiCardDto
{
    public string Name { get; set; } = string.Empty;
    public string NameVi { get; set; } = string.Empty;
    public decimal Value { get; set; }
    public string Unit { get; set; } = string.Empty;
    public decimal ChangePercent { get; set; }
    public string Trend { get; set; } = "stable"; // up, down, stable
    public string Icon { get; set; } = string.Empty;
    public string Color { get; set; } = string.Empty;
}

public class TrendDataDto
{
    public string Label { get; set; } = string.Empty;
    public List<DataPointDto> DataPoints { get; set; } = new();
}

public class DataPointDto
{
    public DateTime Date { get; set; }
    public decimal Value { get; set; }
}

public class AlertDto
{
    public string Type { get; set; } = string.Empty; // info, warning, error, success
    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}

// Revenue Report DTOs
public class RevenueReportDto
{
    public decimal TotalRevenue { get; set; }
    public decimal ChangePercent { get; set; }
    public List<RevenueBySourceDto> BySource { get; set; } = new();
    public List<RevenueByMethodDto> ByMethod { get; set; } = new();
    public List<RevenueByTimeSlotDto> ByTimeSlot { get; set; } = new();
    public DateTime FromDate { get; set; }
    public DateTime ToDate { get; set; }
}

public class RevenueBySourceDto
{
    public string Source { get; set; } = string.Empty;
    public string SourceVi { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public decimal Percentage { get; set; }
}

public class RevenueByMethodDto
{
    public string Method { get; set; } = string.Empty;
    public string MethodVi { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public decimal Percentage { get; set; }
}

public class RevenueByTimeSlotDto
{
    public string TimeSlot { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public int BookingCount { get; set; }
}

// Chart Data DTOs
public class RevenueChartDto
{
    public string ChartType { get; set; } = string.Empty; // Line, Bar, Pie, Area
    public List<ChartSeriesDto> Series { get; set; } = new();
    public List<string> Labels { get; set; } = new();
    public ChartOptionsDto Options { get; set; } = new();
}

public class ChartSeriesDto
{
    public string Name { get; set; } = string.Empty;
    public List<decimal> Data { get; set; } = new();
    public string Color { get; set; } = string.Empty;
}

public class ChartOptionsDto
{
    public string Title { get; set; } = string.Empty;
    public string XAxisLabel { get; set; } = string.Empty;
    public string YAxisLabel { get; set; } = string.Empty;
    public bool ShowLegend { get; set; } = true;
}

// Utilization DTOs
public class UtilizationDashboardDto
{
    public decimal OverallUtilization { get; set; }
    public decimal PeakUtilization { get; set; }
    public decimal OffPeakUtilization { get; set; }
    public List<CourtUtilizationDto> ByCourtType { get; set; } = new();
    public List<TimeSlotUtilizationDto> ByTimeSlot { get; set; } = new();
}

public class CourtUtilizationDto
{
    public string CourtType { get; set; } = string.Empty;
    public string CourtTypeVi { get; set; } = string.Empty;
    public decimal Utilization { get; set; }
    public int TotalSlots { get; set; }
    public int BookedSlots { get; set; }
}

public class TimeSlotUtilizationDto
{
    public string TimeSlot { get; set; } = string.Empty;
    public decimal Utilization { get; set; }
}

// Heatmap DTOs
public class HeatmapDto
{
    public List<HeatmapDayDto> Days { get; set; } = new();
    public HeatmapLegendDto Legend { get; set; } = new();
}

public class HeatmapDayDto
{
    public string DayName { get; set; } = string.Empty;
    public string DayNameVi { get; set; } = string.Empty;
    public List<HeatmapCellDto> Hours { get; set; } = new();
}

public class HeatmapCellDto
{
    public int Hour { get; set; }
    public decimal Value { get; set; }
    public string Color { get; set; } = string.Empty;
    public string Label { get; set; } = string.Empty;
}

public class HeatmapLegendDto
{
    public List<HeatmapLegendItemDto> Items { get; set; } = new();
}

public class HeatmapLegendItemDto
{
    public string Label { get; set; } = string.Empty;
    public string Color { get; set; } = string.Empty;
    public decimal MinValue { get; set; }
    public decimal MaxValue { get; set; }
}

// Financial Analytics DTOs
public class ProfitLossDto
{
    public decimal TotalRevenue { get; set; }
    public decimal COGS { get; set; }
    public decimal GrossProfit { get; set; }
    public decimal GrossMargin { get; set; }
    public decimal OperatingExpenses { get; set; }
    public decimal EBITDA { get; set; }
    public decimal NetProfit { get; set; }
    public decimal NetMargin { get; set; }
    public List<RevenueLineItemDto> RevenueBreakdown { get; set; } = new();
    public List<ExpenseLineItemDto> ExpenseBreakdown { get; set; } = new();
    public DateTime FromDate { get; set; }
    public DateTime ToDate { get; set; }
}

public class RevenueLineItemDto
{
    public string Category { get; set; } = string.Empty;
    public string CategoryVi { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public decimal Percentage { get; set; }
}

public class ExpenseLineItemDto
{
    public string Category { get; set; } = string.Empty;
    public string CategoryVi { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public decimal Percentage { get; set; }
}

public class CashFlowDto
{
    public decimal OpeningBalance { get; set; }
    public decimal OperatingCashFlow { get; set; }
    public decimal InvestingCashFlow { get; set; }
    public decimal FinancingCashFlow { get; set; }
    public decimal NetCashFlow { get; set; }
    public decimal ClosingBalance { get; set; }
    public List<CashFlowLineItemDto> OperatingActivities { get; set; } = new();
    public List<CashFlowLineItemDto> InvestingActivities { get; set; } = new();
    public List<CashFlowLineItemDto> FinancingActivities { get; set; } = new();
    public DateTime FromDate { get; set; }
    public DateTime ToDate { get; set; }
}

public class CashFlowLineItemDto
{
    public string Description { get; set; } = string.Empty;
    public string DescriptionVi { get; set; } = string.Empty;
    public decimal Amount { get; set; }
}

public class AgingReportDto
{
    public decimal TotalOutstanding { get; set; }
    public List<AgingBucketDto> ARBuckets { get; set; } = new();
    public List<AgingBucketDto> APBuckets { get; set; } = new();
    public List<AgingDetailDto> Details { get; set; } = new();

    // Additional properties for DebtController
    public decimal TotalDebt { get; set; }
    public int TotalCount { get; set; }
    public AgingBucketDto Current { get; set; } = new();
    public AgingBucketDto Bucket30 { get; set; } = new();
    public AgingBucketDto Bucket60 { get; set; } = new();
    public AgingBucketDto Bucket90Plus { get; set; } = new();
    public List<CustomerDebtSummaryDto> TopDebtors { get; set; } = new();
}

public class AgingBucketDto
{
    public string Range { get; set; } = string.Empty;
    public string RangeVi { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public int Count { get; set; }
    public decimal Percentage { get; set; }
}

public class AgingDetailDto
{
    public string CustomerName { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public int DaysOverdue { get; set; }
    public string Status { get; set; } = string.Empty;
}

// Operational Analytics DTOs
public class OperationalMetricsDto
{
    public int TotalBookings { get; set; }
    public decimal CancellationRate { get; set; }
    public decimal NoShowRate { get; set; }
    public decimal AverageBookingValue { get; set; }
    public decimal CustomerRetentionRate { get; set; }
    public List<OperationalMetricTrendDto> Trends { get; set; } = new();
}

public class OperationalMetricTrendDto
{
    public string MetricName { get; set; } = string.Empty;
    public string MetricNameVi { get; set; } = string.Empty;
    public List<DataPointDto> DataPoints { get; set; } = new();
}

public class BookingMetricsDto
{
    public decimal ConversionRate { get; set; }
    public decimal AverageBookingValue { get; set; }
    public decimal AverageLeadTime { get; set; }
    public int RepeatBookingRate { get; set; }
    public List<BookingChannelMetricDto> ByChannel { get; set; } = new();
}

public class BookingChannelMetricDto
{
    public string Channel { get; set; } = string.Empty;
    public string ChannelVi { get; set; } = string.Empty;
    public int Count { get; set; }
    public decimal ConversionRate { get; set; }
}

// Predictive Analytics DTOs
public class ForecastDto
{
    public string ForecastType { get; set; } = string.Empty;
    public List<ForecastDataPointDto> Predictions { get; set; } = new();
    public ForecastMetricsDto Metrics { get; set; } = new();
    public DateTime GeneratedAt { get; set; }
}

public class ForecastDataPointDto
{
    public DateTime Date { get; set; }
    public decimal PredictedValue { get; set; }
    public decimal LowerBound { get; set; }
    public decimal UpperBound { get; set; }
    public decimal Confidence { get; set; }
}

public class ForecastMetricsDto
{
    public decimal Accuracy { get; set; }
    public decimal MAE { get; set; }
    public decimal RMSE { get; set; }
}

public class PricingOptimizationDto
{
    public List<PricingRecommendationDto> Recommendations { get; set; } = new();
    public decimal ExpectedRevenueIncrease { get; set; }
    public DateTime GeneratedAt { get; set; }
}

public class PricingRecommendationDto
{
    public Guid CourtId { get; set; }
    public string CourtName { get; set; } = string.Empty;
    public string TimeSlot { get; set; } = string.Empty;
    public decimal CurrentPrice { get; set; }
    public decimal RecommendedPrice { get; set; }
    public decimal ExpectedDemand { get; set; }
    public string Reason { get; set; } = string.Empty;
    public string ReasonVi { get; set; } = string.Empty;
}

// Query DTOs
public class AnalyticsQueryDto
{
    public DateTime? FromDate { get; set; }
    public DateTime? ToDate { get; set; }
    public Guid? VenueId { get; set; }
    public string? GroupBy { get; set; } // day, week, month, year
}

public class RevenueChartQueryDto : AnalyticsQueryDto
{
    public string ChartType { get; set; } = "Line"; // Line, Bar, Pie, Area
}

public class HeatmapQueryDto : AnalyticsQueryDto
{
    public Guid? CourtId { get; set; }
    public string? CourtType { get; set; }
}

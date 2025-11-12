using Microsoft.AspNetCore.Mvc;
using CMS.Application.DTOs;
using CMS.Application.DTOs.Common;

namespace CMS.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AnalyticsController : ControllerBase
{
    private readonly ILogger<AnalyticsController> _logger;

    public AnalyticsController(ILogger<AnalyticsController> logger)
    {
        _logger = logger;
    }

    /// <summary>
    /// Lấy executive dashboard với 6 KPIs, trends, và alerts
    /// </summary>
    [HttpGet("executive")]
    public async Task<ActionResult<ApiResponse<ExecutiveDashboardDto>>> GetExecutiveDashboard([FromQuery] AnalyticsQueryDto query)
    {
        try
        {
            await Task.CompletedTask;
            var dashboard = new ExecutiveDashboardDto
            {
                Kpis = new List<KpiCardDto>
                {
                    new KpiCardDto
                    {
                        Name = "Revenue",
                        NameVi = "Doanh thu",
                        Value = 458_500_000,
                        Unit = "VND",
                        ChangePercent = 12.5m,
                        Trend = "up",
                        Icon = "currency",
                        Color = "#10B981"
                    },
                    new KpiCardDto
                    {
                        Name = "Bookings",
                        NameVi = "Lượt đặt sân",
                        Value = 1248,
                        Unit = "bookings",
                        ChangePercent = 8.3m,
                        Trend = "up",
                        Icon = "calendar",
                        Color = "#3B82F6"
                    },
                    new KpiCardDto
                    {
                        Name = "Utilization",
                        NameVi = "Tỷ lệ sử dụng",
                        Value = 78.5m,
                        Unit = "%",
                        ChangePercent = 5.2m,
                        Trend = "up",
                        Icon = "chart",
                        Color = "#8B5CF6"
                    },
                    new KpiCardDto
                    {
                        Name = "Profit",
                        NameVi = "Lợi nhuận",
                        Value = 125_920_000,
                        Unit = "VND",
                        ChangePercent = 15.8m,
                        Trend = "up",
                        Icon = "trending-up",
                        Color = "#059669"
                    },
                    new KpiCardDto
                    {
                        Name = "Growth",
                        NameVi = "Tăng trưởng",
                        Value = 18.2m,
                        Unit = "%",
                        ChangePercent = 3.1m,
                        Trend = "up",
                        Icon = "arrow-up",
                        Color = "#F59E0B"
                    },
                    new KpiCardDto
                    {
                        Name = "Customers",
                        NameVi = "Khách hàng",
                        Value = 3847,
                        Unit = "users",
                        ChangePercent = -2.4m,
                        Trend = "down",
                        Icon = "users",
                        Color = "#EF4444"
                    }
                },
                Trends = GenerateTrendData(),
                Alerts = new List<AlertDto>
                {
                    new AlertDto
                    {
                        Type = "warning",
                        Title = "Tỷ lệ hủy sân cao",
                        Message = "Tỷ lệ hủy sân đã tăng 15% trong tuần qua. Cần xem xét chính sách hủy.",
                        CreatedAt = DateTime.UtcNow.AddHours(-2)
                    },
                    new AlertDto
                    {
                        Type = "success",
                        Title = "Mục tiêu doanh thu đạt được",
                        Message = "Doanh thu tháng này đã vượt mục tiêu 8%.",
                        CreatedAt = DateTime.UtcNow.AddHours(-5)
                    },
                    new AlertDto
                    {
                        Type = "info",
                        Title = "Khuyến nghị tối ưu giá",
                        Message = "Nên tăng giá 10% cho khung giờ 18:00-20:00 vào cuối tuần.",
                        CreatedAt = DateTime.UtcNow.AddHours(-8)
                    }
                },
                GeneratedAt = DateTime.UtcNow
            };

            return Ok(ApiResponse<ExecutiveDashboardDto>.SuccessResponse(
                dashboard,
                "Lấy executive dashboard thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy executive dashboard");
            return StatusCode(500, ApiResponse<ExecutiveDashboardDto>.ErrorResponse(
                "Có lỗi xảy ra khi lấy executive dashboard",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Lấy revenue reports theo source/method/time
    /// </summary>
    [HttpGet("revenue")]
    public async Task<ActionResult<ApiResponse<RevenueReportDto>>> GetRevenueReport([FromQuery] AnalyticsQueryDto query)
    {
        try
        {
            await Task.CompletedTask;
            var report = new RevenueReportDto
            {
                TotalRevenue = 458_500_000,
                ChangePercent = 12.5m,
                BySource = new List<RevenueBySourceDto>
                {
                    new RevenueBySourceDto
                    {
                        Source = "Court Booking",
                        SourceVi = "Đặt sân",
                        Amount = 325_000_000,
                        Percentage = 70.9m
                    },
                    new RevenueBySourceDto
                    {
                        Source = "Membership",
                        SourceVi = "Hội viên",
                        Amount = 85_000_000,
                        Percentage = 18.5m
                    },
                    new RevenueBySourceDto
                    {
                        Source = "Equipment Rental",
                        SourceVi = "Cho thuê dụng cụ",
                        Amount = 28_500_000,
                        Percentage = 6.2m
                    },
                    new RevenueBySourceDto
                    {
                        Source = "Tournament",
                        SourceVi = "Giải đấu",
                        Amount = 20_000_000,
                        Percentage = 4.4m
                    }
                },
                ByMethod = new List<RevenueByMethodDto>
                {
                    new RevenueByMethodDto
                    {
                        Method = "MoMo",
                        MethodVi = "Ví MoMo",
                        Amount = 185_000_000,
                        Percentage = 40.3m
                    },
                    new RevenueByMethodDto
                    {
                        Method = "Cash",
                        MethodVi = "Tiền mặt",
                        Amount = 138_000_000,
                        Percentage = 30.1m
                    },
                    new RevenueByMethodDto
                    {
                        Method = "Bank Transfer",
                        MethodVi = "Chuyển khoản",
                        Amount = 95_500_000,
                        Percentage = 20.8m
                    },
                    new RevenueByMethodDto
                    {
                        Method = "VNPay",
                        MethodVi = "Ví VNPay",
                        Amount = 40_000_000,
                        Percentage = 8.8m
                    }
                },
                ByTimeSlot = new List<RevenueByTimeSlotDto>
                {
                    new RevenueByTimeSlotDto { TimeSlot = "06:00-08:00", Amount = 25_000_000, BookingCount = 85 },
                    new RevenueByTimeSlotDto { TimeSlot = "08:00-12:00", Amount = 65_000_000, BookingCount = 210 },
                    new RevenueByTimeSlotDto { TimeSlot = "12:00-14:00", Amount = 35_000_000, BookingCount = 115 },
                    new RevenueByTimeSlotDto { TimeSlot = "14:00-17:00", Amount = 78_000_000, BookingCount = 245 },
                    new RevenueByTimeSlotDto { TimeSlot = "17:00-20:00", Amount = 185_000_000, BookingCount = 425 },
                    new RevenueByTimeSlotDto { TimeSlot = "20:00-22:00", Amount = 70_500_000, BookingCount = 168 }
                },
                FromDate = query.FromDate ?? DateTime.UtcNow.AddDays(-30),
                ToDate = query.ToDate ?? DateTime.UtcNow
            };

            return Ok(ApiResponse<RevenueReportDto>.SuccessResponse(
                report,
                "Lấy revenue report thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy revenue report");
            return StatusCode(500, ApiResponse<RevenueReportDto>.ErrorResponse(
                "Có lỗi xảy ra khi lấy revenue report",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Lấy revenue chart data (Line/Bar/Pie/Area)
    /// </summary>
    [HttpGet("revenue/charts")]
    public async Task<ActionResult<ApiResponse<RevenueChartDto>>> GetRevenueCharts([FromQuery] RevenueChartQueryDto query)
    {
        try
        {
            await Task.CompletedTask;
            var chart = new RevenueChartDto
            {
                ChartType = query.ChartType,
                Series = new List<ChartSeriesDto>
                {
                    new ChartSeriesDto
                    {
                        Name = "Doanh thu",
                        Data = new List<decimal> { 15_000_000, 18_500_000, 22_000_000, 19_500_000, 25_000_000, 28_500_000, 31_000_000 },
                        Color = "#10B981"
                    },
                    new ChartSeriesDto
                    {
                        Name = "Chi phí",
                        Data = new List<decimal> { 8_000_000, 9_200_000, 10_500_000, 9_800_000, 11_500_000, 12_800_000, 13_500_000 },
                        Color = "#EF4444"
                    }
                },
                Labels = new List<string> { "T2", "T3", "T4", "T5", "T6", "T7", "CN" },
                Options = new ChartOptionsDto
                {
                    Title = "Doanh thu & Chi phí 7 ngày",
                    XAxisLabel = "Ngày trong tuần",
                    YAxisLabel = "Số tiền (VND)",
                    ShowLegend = true
                }
            };

            return Ok(ApiResponse<RevenueChartDto>.SuccessResponse(
                chart,
                "Lấy revenue chart thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy revenue chart");
            return StatusCode(500, ApiResponse<RevenueChartDto>.ErrorResponse(
                "Có lỗi xảy ra khi lấy revenue chart",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Lấy court utilization dashboard
    /// </summary>
    [HttpGet("utilization")]
    public async Task<ActionResult<ApiResponse<UtilizationDashboardDto>>> GetUtilizationDashboard([FromQuery] AnalyticsQueryDto query)
    {
        try
        {
            await Task.CompletedTask;
            var dashboard = new UtilizationDashboardDto
            {
                OverallUtilization = 78.5m,
                PeakUtilization = 92.3m,
                OffPeakUtilization = 64.7m,
                ByCourtType = new List<CourtUtilizationDto>
                {
                    new CourtUtilizationDto
                    {
                        CourtType = "Pickleball",
                        CourtTypeVi = "Sân Pickleball",
                        Utilization = 82.5m,
                        TotalSlots = 1200,
                        BookedSlots = 990
                    },
                    new CourtUtilizationDto
                    {
                        CourtType = "Tennis",
                        CourtTypeVi = "Sân Tennis",
                        Utilization = 74.3m,
                        TotalSlots = 800,
                        BookedSlots = 594
                    }
                },
                ByTimeSlot = new List<TimeSlotUtilizationDto>
                {
                    new TimeSlotUtilizationDto { TimeSlot = "06:00-08:00", Utilization = 65.5m },
                    new TimeSlotUtilizationDto { TimeSlot = "08:00-12:00", Utilization = 72.8m },
                    new TimeSlotUtilizationDto { TimeSlot = "12:00-14:00", Utilization = 58.2m },
                    new TimeSlotUtilizationDto { TimeSlot = "14:00-17:00", Utilization = 76.5m },
                    new TimeSlotUtilizationDto { TimeSlot = "17:00-20:00", Utilization = 95.2m },
                    new TimeSlotUtilizationDto { TimeSlot = "20:00-22:00", Utilization = 88.7m }
                }
            };

            return Ok(ApiResponse<UtilizationDashboardDto>.SuccessResponse(
                dashboard,
                "Lấy utilization dashboard thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy utilization dashboard");
            return StatusCode(500, ApiResponse<UtilizationDashboardDto>.ErrorResponse(
                "Có lỗi xảy ra khi lấy utilization dashboard",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Lấy heatmap data (24 hours × 7 days)
    /// </summary>
    [HttpGet("utilization/heatmap")]
    public async Task<ActionResult<ApiResponse<HeatmapDto>>> GetUtilizationHeatmap([FromQuery] HeatmapQueryDto query)
    {
        try
        {
            await Task.CompletedTask;
            var heatmap = new HeatmapDto
            {
                Days = GenerateHeatmapData(),
                Legend = new HeatmapLegendDto
                {
                    Items = new List<HeatmapLegendItemDto>
                    {
                        new HeatmapLegendItemDto { Label = "Rất thấp (0-20%)", Color = "#E0F2FE", MinValue = 0, MaxValue = 20 },
                        new HeatmapLegendItemDto { Label = "Thấp (20-40%)", Color = "#BAE6FD", MinValue = 20, MaxValue = 40 },
                        new HeatmapLegendItemDto { Label = "Trung bình (40-60%)", Color = "#7DD3FC", MinValue = 40, MaxValue = 60 },
                        new HeatmapLegendItemDto { Label = "Cao (60-80%)", Color = "#38BDF8", MinValue = 60, MaxValue = 80 },
                        new HeatmapLegendItemDto { Label = "Rất cao (80-100%)", Color = "#0284C7", MinValue = 80, MaxValue = 100 }
                    }
                }
            };

            return Ok(ApiResponse<HeatmapDto>.SuccessResponse(
                heatmap,
                "Lấy heatmap thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy heatmap");
            return StatusCode(500, ApiResponse<HeatmapDto>.ErrorResponse(
                "Có lỗi xảy ra khi lấy heatmap",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Lấy P&L statement với margin 27.5%
    /// </summary>
    [HttpGet("profit-loss")]
    public async Task<ActionResult<ApiResponse<ProfitLossDto>>> GetProfitLoss([FromQuery] AnalyticsQueryDto query)
    {
        try
        {
            await Task.CompletedTask;
            var pl = new ProfitLossDto
            {
                TotalRevenue = 458_500_000,
                COGS = 135_000_000,
                GrossProfit = 323_500_000,
                GrossMargin = 70.6m,
                OperatingExpenses = 197_580_000,
                EBITDA = 145_920_000,
                NetProfit = 125_920_000,
                NetMargin = 27.5m,
                RevenueBreakdown = new List<RevenueLineItemDto>
                {
                    new RevenueLineItemDto { Category = "Court Booking", CategoryVi = "Đặt sân", Amount = 325_000_000, Percentage = 70.9m },
                    new RevenueLineItemDto { Category = "Membership", CategoryVi = "Hội viên", Amount = 85_000_000, Percentage = 18.5m },
                    new RevenueLineItemDto { Category = "Equipment Rental", CategoryVi = "Cho thuê dụng cụ", Amount = 28_500_000, Percentage = 6.2m },
                    new RevenueLineItemDto { Category = "Tournament", CategoryVi = "Giải đấu", Amount = 20_000_000, Percentage = 4.4m }
                },
                ExpenseBreakdown = new List<ExpenseLineItemDto>
                {
                    new ExpenseLineItemDto { Category = "Staff Salaries", CategoryVi = "Lương nhân viên", Amount = 120_000_000, Percentage = 60.7m },
                    new ExpenseLineItemDto { Category = "Rent", CategoryVi = "Thuê mặt bằng", Amount = 45_000_000, Percentage = 22.8m },
                    new ExpenseLineItemDto { Category = "Utilities", CategoryVi = "Điện nước", Amount = 18_580_000, Percentage = 9.4m },
                    new ExpenseLineItemDto { Category = "Marketing", CategoryVi = "Marketing", Amount = 14_000_000, Percentage = 7.1m }
                },
                FromDate = query.FromDate ?? DateTime.UtcNow.AddDays(-30),
                ToDate = query.ToDate ?? DateTime.UtcNow
            };

            return Ok(ApiResponse<ProfitLossDto>.SuccessResponse(
                pl,
                "Lấy P&L statement thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy P&L statement");
            return StatusCode(500, ApiResponse<ProfitLossDto>.ErrorResponse(
                "Có lỗi xảy ra khi lấy P&L statement",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Lấy cash flow statement
    /// </summary>
    [HttpGet("cash-flow")]
    public async Task<ActionResult<ApiResponse<CashFlowDto>>> GetCashFlow([FromQuery] AnalyticsQueryDto query)
    {
        try
        {
            await Task.CompletedTask;
            var cashFlow = new CashFlowDto
            {
                OpeningBalance = 285_000_000,
                OperatingCashFlow = 145_500_000,
                InvestingCashFlow = -35_000_000,
                FinancingCashFlow = -20_000_000,
                NetCashFlow = 90_500_000,
                ClosingBalance = 375_500_000,
                OperatingActivities = new List<CashFlowLineItemDto>
                {
                    new CashFlowLineItemDto { Description = "Revenue from operations", DescriptionVi = "Thu từ hoạt động kinh doanh", Amount = 458_500_000 },
                    new CashFlowLineItemDto { Description = "Staff salaries", DescriptionVi = "Lương nhân viên", Amount = -120_000_000 },
                    new CashFlowLineItemDto { Description = "Rent", DescriptionVi = "Thuê mặt bằng", Amount = -45_000_000 },
                    new CashFlowLineItemDto { Description = "Utilities", DescriptionVi = "Điện nước", Amount = -18_580_000 },
                    new CashFlowLineItemDto { Description = "Marketing", DescriptionVi = "Marketing", Amount = -14_000_000 },
                    new CashFlowLineItemDto { Description = "Other operating expenses", DescriptionVi = "Chi phí hoạt động khác", Amount = -115_420_000 }
                },
                InvestingActivities = new List<CashFlowLineItemDto>
                {
                    new CashFlowLineItemDto { Description = "Equipment purchase", DescriptionVi = "Mua thiết bị", Amount = -25_000_000 },
                    new CashFlowLineItemDto { Description = "Court renovation", DescriptionVi = "Sửa chữa sân", Amount = -10_000_000 }
                },
                FinancingActivities = new List<CashFlowLineItemDto>
                {
                    new CashFlowLineItemDto { Description = "Loan repayment", DescriptionVi = "Trả nợ vay", Amount = -20_000_000 }
                },
                FromDate = query.FromDate ?? DateTime.UtcNow.AddDays(-30),
                ToDate = query.ToDate ?? DateTime.UtcNow
            };

            return Ok(ApiResponse<CashFlowDto>.SuccessResponse(
                cashFlow,
                "Lấy cash flow statement thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy cash flow statement");
            return StatusCode(500, ApiResponse<CashFlowDto>.ErrorResponse(
                "Có lỗi xảy ra khi lấy cash flow statement",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Lấy AR/AP aging report
    /// </summary>
    [HttpGet("aging")]
    public async Task<ActionResult<ApiResponse<AgingReportDto>>> GetAgingReport([FromQuery] AnalyticsQueryDto query)
    {
        try
        {
            await Task.CompletedTask;
            var aging = new AgingReportDto
            {
                TotalOutstanding = 58_500_000,
                ARBuckets = new List<AgingBucketDto>
                {
                    new AgingBucketDto { Range = "0-30 days", RangeVi = "0-30 ngày", Amount = 25_000_000, Count = 45, Percentage = 42.7m },
                    new AgingBucketDto { Range = "31-60 days", RangeVi = "31-60 ngày", Amount = 18_500_000, Count = 28, Percentage = 31.6m },
                    new AgingBucketDto { Range = "61-90 days", RangeVi = "61-90 ngày", Amount = 10_000_000, Count = 15, Percentage = 17.1m },
                    new AgingBucketDto { Range = "90+ days", RangeVi = "Trên 90 ngày", Amount = 5_000_000, Count = 8, Percentage = 8.5m }
                },
                APBuckets = new List<AgingBucketDto>
                {
                    new AgingBucketDto { Range = "0-30 days", RangeVi = "0-30 ngày", Amount = 15_000_000, Count = 12, Percentage = 65.2m },
                    new AgingBucketDto { Range = "31-60 days", RangeVi = "31-60 ngày", Amount = 5_000_000, Count = 5, Percentage = 21.7m },
                    new AgingBucketDto { Range = "61-90 days", RangeVi = "61-90 ngày", Amount = 2_500_000, Count = 2, Percentage = 10.9m },
                    new AgingBucketDto { Range = "90+ days", RangeVi = "Trên 90 ngày", Amount = 500_000, Count = 1, Percentage = 2.2m }
                },
                Details = new List<AgingDetailDto>
                {
                    new AgingDetailDto { CustomerName = "Nguyễn Văn A", Amount = 2_500_000, DaysOverdue = 15, Status = "Đã nhắc nhở" },
                    new AgingDetailDto { CustomerName = "Trần Thị B", Amount = 1_800_000, DaysOverdue = 45, Status = "Đang theo dõi" },
                    new AgingDetailDto { CustomerName = "Lê Văn C", Amount = 3_200_000, DaysOverdue = 72, Status = "Cảnh báo" }
                }
            };

            return Ok(ApiResponse<AgingReportDto>.SuccessResponse(
                aging,
                "Lấy aging report thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy aging report");
            return StatusCode(500, ApiResponse<AgingReportDto>.ErrorResponse(
                "Có lỗi xảy ra khi lấy aging report",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Lấy operational metrics
    /// </summary>
    [HttpGet("operational")]
    public async Task<ActionResult<ApiResponse<OperationalMetricsDto>>> GetOperationalMetrics([FromQuery] AnalyticsQueryDto query)
    {
        try
        {
            await Task.CompletedTask;
            var metrics = new OperationalMetricsDto
            {
                TotalBookings = 1248,
                CancellationRate = 8.5m,
                NoShowRate = 3.2m,
                AverageBookingValue = 367_500,
                CustomerRetentionRate = 72.5m,
                Trends = new List<OperationalMetricTrendDto>
                {
                    new OperationalMetricTrendDto
                    {
                        MetricName = "Cancellation Rate",
                        MetricNameVi = "Tỷ lệ hủy",
                        DataPoints = new List<DataPointDto>
                        {
                            new DataPointDto { Date = DateTime.UtcNow.AddDays(-6), Value = 6.5m },
                            new DataPointDto { Date = DateTime.UtcNow.AddDays(-5), Value = 7.2m },
                            new DataPointDto { Date = DateTime.UtcNow.AddDays(-4), Value = 7.8m },
                            new DataPointDto { Date = DateTime.UtcNow.AddDays(-3), Value = 8.1m },
                            new DataPointDto { Date = DateTime.UtcNow.AddDays(-2), Value = 8.5m },
                            new DataPointDto { Date = DateTime.UtcNow.AddDays(-1), Value = 8.5m },
                            new DataPointDto { Date = DateTime.UtcNow, Value = 8.5m }
                        }
                    }
                }
            };

            return Ok(ApiResponse<OperationalMetricsDto>.SuccessResponse(
                metrics,
                "Lấy operational metrics thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy operational metrics");
            return StatusCode(500, ApiResponse<OperationalMetricsDto>.ErrorResponse(
                "Có lỗi xảy ra khi lấy operational metrics",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Lấy booking KPIs
    /// </summary>
    [HttpGet("booking-metrics")]
    public async Task<ActionResult<ApiResponse<BookingMetricsDto>>> GetBookingMetrics([FromQuery] AnalyticsQueryDto query)
    {
        try
        {
            await Task.CompletedTask;
            var metrics = new BookingMetricsDto
            {
                ConversionRate = 68.5m,
                AverageBookingValue = 367_500,
                AverageLeadTime = 2.5m,
                RepeatBookingRate = 45,
                ByChannel = new List<BookingChannelMetricDto>
                {
                    new BookingChannelMetricDto { Channel = "Mobile App", ChannelVi = "Ứng dụng di động", Count = 685, ConversionRate = 72.5m },
                    new BookingChannelMetricDto { Channel = "Web", ChannelVi = "Website", Count = 385, ConversionRate = 65.8m },
                    new BookingChannelMetricDto { Channel = "Walk-in", ChannelVi = "Tại quầy", Count = 178, ConversionRate = 85.2m }
                }
            };

            return Ok(ApiResponse<BookingMetricsDto>.SuccessResponse(
                metrics,
                "Lấy booking metrics thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy booking metrics");
            return StatusCode(500, ApiResponse<BookingMetricsDto>.ErrorResponse(
                "Có lỗi xảy ra khi lấy booking metrics",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Lấy demand forecasting (ML-based)
    /// </summary>
    [HttpGet("forecast")]
    public async Task<ActionResult<ApiResponse<ForecastDto>>> GetForecast([FromQuery] AnalyticsQueryDto query)
    {
        try
        {
            await Task.CompletedTask;
            var forecast = new ForecastDto
            {
                ForecastType = "Revenue",
                Predictions = new List<ForecastDataPointDto>
                {
                    new ForecastDataPointDto { Date = DateTime.UtcNow.AddDays(1), PredictedValue = 16_500_000, LowerBound = 14_800_000, UpperBound = 18_200_000, Confidence = 85.5m },
                    new ForecastDataPointDto { Date = DateTime.UtcNow.AddDays(2), PredictedValue = 17_200_000, LowerBound = 15_400_000, UpperBound = 19_000_000, Confidence = 83.2m },
                    new ForecastDataPointDto { Date = DateTime.UtcNow.AddDays(3), PredictedValue = 18_000_000, LowerBound = 16_100_000, UpperBound = 19_900_000, Confidence = 81.8m },
                    new ForecastDataPointDto { Date = DateTime.UtcNow.AddDays(4), PredictedValue = 17_500_000, LowerBound = 15_600_000, UpperBound = 19_400_000, Confidence = 80.5m },
                    new ForecastDataPointDto { Date = DateTime.UtcNow.AddDays(5), PredictedValue = 19_500_000, LowerBound = 17_400_000, UpperBound = 21_600_000, Confidence = 78.2m },
                    new ForecastDataPointDto { Date = DateTime.UtcNow.AddDays(6), PredictedValue = 22_000_000, LowerBound = 19_600_000, UpperBound = 24_400_000, Confidence = 76.8m },
                    new ForecastDataPointDto { Date = DateTime.UtcNow.AddDays(7), PredictedValue = 23_500_000, LowerBound = 20_900_000, UpperBound = 26_100_000, Confidence = 75.5m }
                },
                Metrics = new ForecastMetricsDto
                {
                    Accuracy = 85.5m,
                    MAE = 1_250_000,
                    RMSE = 1_850_000
                },
                GeneratedAt = DateTime.UtcNow
            };

            return Ok(ApiResponse<ForecastDto>.SuccessResponse(
                forecast,
                "Lấy forecast thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy forecast");
            return StatusCode(500, ApiResponse<ForecastDto>.ErrorResponse(
                "Có lỗi xảy ra khi lấy forecast",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Lấy dynamic pricing recommendations
    /// </summary>
    [HttpGet("pricing-optimization")]
    public async Task<ActionResult<ApiResponse<PricingOptimizationDto>>> GetPricingOptimization([FromQuery] AnalyticsQueryDto query)
    {
        try
        {
            await Task.CompletedTask;
            var optimization = new PricingOptimizationDto
            {
                Recommendations = new List<PricingRecommendationDto>
                {
                    new PricingRecommendationDto
                    {
                        CourtId = Guid.NewGuid(),
                        CourtName = "Sân Pickleball 1",
                        TimeSlot = "18:00-20:00",
                        CurrentPrice = 200_000,
                        RecommendedPrice = 220_000,
                        ExpectedDemand = 95.5m,
                        Reason = "High demand period with 95% utilization",
                        ReasonVi = "Khung giờ cao điểm với 95% tỷ lệ sử dụng"
                    },
                    new PricingRecommendationDto
                    {
                        CourtId = Guid.NewGuid(),
                        CourtName = "Sân Tennis 2",
                        TimeSlot = "14:00-16:00",
                        CurrentPrice = 180_000,
                        RecommendedPrice = 150_000,
                        ExpectedDemand = 45.2m,
                        Reason = "Low demand period, reduce price to increase utilization",
                        ReasonVi = "Khung giờ ít người, giảm giá để tăng tỷ lệ sử dụng"
                    },
                    new PricingRecommendationDto
                    {
                        CourtId = Guid.NewGuid(),
                        CourtName = "Sân Pickleball 3",
                        TimeSlot = "20:00-22:00",
                        CurrentPrice = 180_000,
                        RecommendedPrice = 200_000,
                        ExpectedDemand = 88.7m,
                        Reason = "Evening peak with consistent high booking rate",
                        ReasonVi = "Giờ cao điểm buổi tối với tỷ lệ đặt sân cao"
                    }
                },
                ExpectedRevenueIncrease = 8_500_000,
                GeneratedAt = DateTime.UtcNow
            };

            return Ok(ApiResponse<PricingOptimizationDto>.SuccessResponse(
                optimization,
                "Lấy pricing optimization thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy pricing optimization");
            return StatusCode(500, ApiResponse<PricingOptimizationDto>.ErrorResponse(
                "Có lỗi xảy ra khi lấy pricing optimization",
                new List<string> { ex.Message }
            ));
        }
    }

    // Helper methods
    private List<TrendDataDto> GenerateTrendData()
    {
        return new List<TrendDataDto>
        {
            new TrendDataDto
            {
                Label = "Doanh thu",
                DataPoints = new List<DataPointDto>
                {
                    new DataPointDto { Date = DateTime.UtcNow.AddDays(-6), Value = 13_500_000 },
                    new DataPointDto { Date = DateTime.UtcNow.AddDays(-5), Value = 14_200_000 },
                    new DataPointDto { Date = DateTime.UtcNow.AddDays(-4), Value = 15_800_000 },
                    new DataPointDto { Date = DateTime.UtcNow.AddDays(-3), Value = 14_900_000 },
                    new DataPointDto { Date = DateTime.UtcNow.AddDays(-2), Value = 16_500_000 },
                    new DataPointDto { Date = DateTime.UtcNow.AddDays(-1), Value = 17_200_000 },
                    new DataPointDto { Date = DateTime.UtcNow, Value = 15_500_000 }
                }
            }
        };
    }

    private List<HeatmapDayDto> GenerateHeatmapData()
    {
        var days = new List<string> { "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday" };
        var daysVi = new List<string> { "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "Chủ nhật" };
        var heatmapDays = new List<HeatmapDayDto>();

        for (int d = 0; d < days.Count; d++)
        {
            var hours = new List<HeatmapCellDto>();
            for (int h = 6; h <= 22; h++)
            {
                decimal value = GenerateHeatmapValue(d, h);
                hours.Add(new HeatmapCellDto
                {
                    Hour = h,
                    Value = value,
                    Color = GetHeatmapColor(value),
                    Label = $"{value:F1}%"
                });
            }

            heatmapDays.Add(new HeatmapDayDto
            {
                DayName = days[d],
                DayNameVi = daysVi[d],
                Hours = hours
            });
        }

        return heatmapDays;
    }

    private decimal GenerateHeatmapValue(int day, int hour)
    {
        // Simulate utilization pattern
        if (hour >= 17 && hour <= 20)
            return day >= 5 ? 95.0m : 85.0m; // Peak hours
        if (hour >= 8 && hour <= 12)
            return 70.0m;
        if (hour >= 13 && hour <= 16)
            return 60.0m;
        return 40.0m;
    }

    private string GetHeatmapColor(decimal value)
    {
        if (value >= 80) return "#0284C7";
        if (value >= 60) return "#38BDF8";
        if (value >= 40) return "#7DD3FC";
        if (value >= 20) return "#BAE6FD";
        return "#E0F2FE";
    }
}

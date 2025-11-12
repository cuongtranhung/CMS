using Microsoft.AspNetCore.Mvc;
using CMS.Application.DTOs;
using CMS.Application.DTOs.Common;

namespace CMS.API.Controllers;

[ApiController]
[Route("api/crm/analytics")]
public class CRMAnalyticsController : ControllerBase
{
    private readonly ILogger<CRMAnalyticsController> _logger;

    public CRMAnalyticsController(ILogger<CRMAnalyticsController> logger)
    {
        _logger = logger;
    }

    /// <summary>
    /// Lấy CRM analytics dashboard data
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<ApiResponse<CRMAnalyticsDto>>> GetAnalytics([FromQuery] CRMAnalyticsQueryDto query)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call with date range filtering
            var analytics = GenerateMockAnalytics(query);

            return Ok(ApiResponse<CRMAnalyticsDto>.SuccessResponse(
                analytics,
                "Lấy CRM analytics thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy CRM analytics");
            return StatusCode(500, ApiResponse<CRMAnalyticsDto>.ErrorResponse(
                "Có lỗi xảy ra khi lấy CRM analytics",
                new List<string> { ex.Message }
            ));
        }
    }

    #region Mock Data Generator

    private CRMAnalyticsDto GenerateMockAnalytics(CRMAnalyticsQueryDto query)
    {
        return new CRMAnalyticsDto
        {
            CustomerMetrics = new CustomerMetrics
            {
                TotalCustomers = 2458,
                NewCustomersThisMonth = 145,
                GrowthRate = 6.3m,
                ActiveCustomers = 1930,
                ActiveCustomersPercentage = 78.5m,
                RetentionRate = 78.5m,
                ChurnRate = 5.2m,
                AverageClv = 1850000,
                TotalBookings = 15847,
                TotalRevenue = 4850000000
            },

            RfmDistribution = new RfmDistribution
            {
                SegmentStats = new Dictionary<string, RfmSegmentStats>
                {
                    ["Champions"] = new RfmSegmentStats
                    {
                        SegmentName = "Champions",
                        CustomerCount = 458,
                        Percentage = 18.6m,
                        AverageClv = 8500000,
                        TotalRevenue = 3893000000
                    },
                    ["Loyal"] = new RfmSegmentStats
                    {
                        SegmentName = "Loyal",
                        CustomerCount = 375,
                        Percentage = 15.3m,
                        AverageClv = 5200000,
                        TotalRevenue = 1950000000
                    },
                    ["Potential"] = new RfmSegmentStats
                    {
                        SegmentName = "Potential Loyalist",
                        CustomerCount = 290,
                        Percentage = 11.8m,
                        AverageClv = 3800000,
                        TotalRevenue = 1102000000
                    },
                    ["New"] = new RfmSegmentStats
                    {
                        SegmentName = "New Customers",
                        CustomerCount = 520,
                        Percentage = 21.2m,
                        AverageClv = 450000,
                        TotalRevenue = 234000000
                    },
                    ["AtRisk"] = new RfmSegmentStats
                    {
                        SegmentName = "At Risk",
                        CustomerCount = 185,
                        Percentage = 7.5m,
                        AverageClv = 4200000,
                        TotalRevenue = 777000000
                    }
                },
                LastCalculated = DateTime.UtcNow.AddHours(-1)
            },

            LoyaltyMetrics = new LoyaltyMetrics
            {
                TierDistribution = new Dictionary<string, int>
                {
                    ["Bronze"] = 1200,
                    ["Silver"] = 680,
                    ["Gold"] = 458,
                    ["Platinum"] = 120
                },
                TotalPointsIssued = 8500000,
                TotalPointsRedeemed = 3200000,
                RedemptionRate = 37.6m,
                ActiveMembers = 1930
            },

            ClvAnalysis = new ClvAnalysis
            {
                AverageClv = 1850000,
                MedianClv = 1200000,
                TopPercentileClv = 8500000,
                ClvSegments = new List<ClvSegment>
                {
                    new ClvSegment
                    {
                        Range = "0-500K",
                        CustomerCount = 520,
                        Percentage = 21.2m,
                        TotalValue = 234000000
                    },
                    new ClvSegment
                    {
                        Range = "500K-2M",
                        CustomerCount = 985,
                        Percentage = 40.1m,
                        TotalValue = 1477500000
                    },
                    new ClvSegment
                    {
                        Range = "2M-5M",
                        CustomerCount = 628,
                        Percentage = 25.5m,
                        TotalValue = 2198000000
                    },
                    new ClvSegment
                    {
                        Range = "5M+",
                        CustomerCount = 325,
                        Percentage = 13.2m,
                        TotalValue = 2762500000
                    }
                },
                ClvTrend = GenerateClvTrend()
            },

            ChurnPrediction = new ChurnPrediction
            {
                HighRiskCustomers = 128,
                MediumRiskCustomers = 245,
                LowRiskCustomers = 1557,
                PredictedChurnRate = 5.2m,
                HighRiskList = GenerateHighRiskCustomers(),
                ChurnIndicators = new List<string>
                {
                    "Không đặt sân trong 60 ngày",
                    "Giảm tần suất đặt sân",
                    "Hủy booking nhiều lần",
                    "CSAT score thấp",
                    "Không tương tác với ưu đãi"
                }
            },

            SupportMetrics = new SupportMetrics
            {
                TotalTickets = 847,
                OpenTickets = 45,
                ResolvedTickets = 802,
                ResolutionRate = 94.7m,
                AverageCsatScore = 4.6m,
                AverageResponseTime = TimeSpan.FromMinutes(18),
                AverageResolutionTime = TimeSpan.FromHours(4.5)
            },

            GrowthTrends = new GrowthTrends
            {
                CustomerGrowth = GenerateCustomerGrowth(),
                RevenueGrowth = GenerateRevenueGrowth(),
                RetentionTrend = GenerateRetentionTrend()
            },

            TopCustomers = GenerateTopCustomers()
        };
    }

    private List<DataPoint> GenerateClvTrend()
    {
        var trend = new List<DataPoint>();
        for (int i = 5; i >= 0; i--)
        {
            var date = DateTime.UtcNow.AddMonths(-i);
            trend.Add(new DataPoint
            {
                Label = date.ToString("MMM yyyy"),
                Value = 1500000 + (i * 70000),
                Date = date
            });
        }
        return trend;
    }

    private List<ChurnRiskCustomer> GenerateHighRiskCustomers()
    {
        var customers = new List<ChurnRiskCustomer>();
        for (int i = 0; i < 10; i++)
        {
            customers.Add(new ChurnRiskCustomer
            {
                CustomerId = Guid.NewGuid(),
                CustomerName = $"Khách hàng {i + 1}",
                RiskScore = 0.75m + (i * 0.02m),
                RiskLevel = "high",
                LastVisit = DateTime.UtcNow.AddDays(-60 - i * 5),
                DaysSinceLastVisit = 60 + i * 5,
                Indicators = new List<string>
                {
                    "Không đặt sân trong 60+ ngày",
                    "Giảm 80% tần suất đặt sân",
                    "3 booking bị hủy gần đây"
                }
            });
        }
        return customers;
    }

    private List<DataPoint> GenerateCustomerGrowth()
    {
        var growth = new List<DataPoint>();
        for (int i = 11; i >= 0; i--)
        {
            var date = DateTime.UtcNow.AddMonths(-i);
            growth.Add(new DataPoint
            {
                Label = date.ToString("MMM"),
                Value = 2000 + ((11 - i) * 45),
                Date = date
            });
        }
        return growth;
    }

    private List<DataPoint> GenerateRevenueGrowth()
    {
        var growth = new List<DataPoint>();
        for (int i = 11; i >= 0; i--)
        {
            var date = DateTime.UtcNow.AddMonths(-i);
            growth.Add(new DataPoint
            {
                Label = date.ToString("MMM"),
                Value = 350000000 + ((11 - i) * 25000000),
                Date = date
            });
        }
        return growth;
    }

    private List<DataPoint> GenerateRetentionTrend()
    {
        var trend = new List<DataPoint>();
        var retentionRates = new[] { 72.5m, 73.8m, 75.2m, 76.1m, 77.3m, 78.5m };
        for (int i = 5; i >= 0; i--)
        {
            var date = DateTime.UtcNow.AddMonths(-i);
            trend.Add(new DataPoint
            {
                Label = date.ToString("MMM"),
                Value = retentionRates[5 - i],
                Date = date
            });
        }
        return trend;
    }

    private List<TopCustomerDto> GenerateTopCustomers()
    {
        var customers = new List<TopCustomerDto>();
        var tiers = new[] { "Platinum", "Platinum", "Gold", "Gold", "Gold", "Gold", "Silver", "Silver", "Silver", "Silver" };
        var segments = new[] { "Champions", "Champions", "Champions", "Champions", "Loyal", "Loyal", "Champions", "Loyal", "Potential", "Potential" };

        for (int i = 0; i < 10; i++)
        {
            customers.Add(new TopCustomerDto
            {
                CustomerId = Guid.NewGuid(),
                CustomerName = $"VIP Customer {i + 1}",
                Email = $"vip{i + 1}@example.com",
                TotalSpent = 15000000 - (i * 1000000),
                TotalBookings = 120 - (i * 10),
                LoyaltyTier = tiers[i],
                RfmSegment = segments[i],
                Clv = 15000000 - (i * 1000000)
            });
        }

        return customers;
    }

    #endregion
}

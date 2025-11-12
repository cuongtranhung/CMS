using Microsoft.AspNetCore.Mvc;
using CMS.Application.DTOs;
using CMS.Application.DTOs.Common;

namespace CMS.API.Controllers;

[ApiController]
[Route("api/marketing")]
public class MarketingAnalyticsController : ControllerBase
{
    private readonly ILogger<MarketingAnalyticsController> _logger;

    public MarketingAnalyticsController(ILogger<MarketingAnalyticsController> logger)
    {
        _logger = logger;
    }

    /// <summary>
    /// Marketing dashboard tổng quan (ROAS 18.5x, 23 campaigns active)
    /// </summary>
    [HttpGet("dashboard")]
    public async Task<ActionResult<ApiResponse<MarketingDashboardDto>>> GetMarketingDashboard()
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var dashboard = new MarketingDashboardDto
            {
                TotalRoas = 18.5m,
                TotalRoi = 285m,
                TotalSpent = 45000000,
                TotalRevenue = 832500000,
                ActiveCampaigns = 23,
                TotalCampaigns = 47,
                TotalConversions = 1847,
                AverageConversionRate = 13.2m,
                TopChannels = new List<ChannelPerformanceDto>
                {
                    new ChannelPerformanceDto
                    {
                        Channel = CampaignChannel.Email,
                        ChannelName = "Email Marketing",
                        Roas = 37.0m,
                        Spent = 8000000,
                        Revenue = 296000000,
                        Campaigns = 8,
                        Conversions = 623,
                        ConversionRate = 17.5m
                    },
                    new ChannelPerformanceDto
                    {
                        Channel = CampaignChannel.Social,
                        ChannelName = "Facebook/Instagram",
                        Roas = 22.6m,
                        Spent = 15000000,
                        Revenue = 339000000,
                        Campaigns = 12,
                        Conversions = 789,
                        ConversionRate = 12.3m
                    },
                    new ChannelPerformanceDto
                    {
                        Channel = CampaignChannel.SMS,
                        ChannelName = "SMS Marketing",
                        Roas = 15.2m,
                        Spent = 5000000,
                        Revenue = 76000000,
                        Campaigns = 5,
                        Conversions = 234,
                        ConversionRate = 9.8m
                    }
                },
                RecentCampaigns = new List<CampaignDto>
                {
                    new CampaignDto
                    {
                        Id = Guid.NewGuid(),
                        Name = "Khuyến mãi Tết 2025",
                        Status = CampaignStatus.Active,
                        Channel = CampaignChannel.Email,
                        Roas = 18.5m,
                        Revenue = 64750000,
                        Conversions = 156,
                        CreatedAt = DateTime.UtcNow.AddDays(-7)
                    },
                    new CampaignDto
                    {
                        Id = Guid.NewGuid(),
                        Name = "Facebook Retargeting",
                        Status = CampaignStatus.Active,
                        Channel = CampaignChannel.Social,
                        Roas = 22.6m,
                        Revenue = 79552000,
                        Conversions = 234,
                        CreatedAt = DateTime.UtcNow.AddDays(-20)
                    }
                }
            };

            return Ok(ApiResponse<MarketingDashboardDto>.SuccessResponse(
                dashboard,
                "Lấy marketing dashboard thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy marketing dashboard");
            return StatusCode(500, ApiResponse<MarketingDashboardDto>.ErrorResponse(
                "Có lỗi xảy ra khi lấy marketing dashboard",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// ROI metrics (CAC, LTV, ROI 285%)
    /// </summary>
    [HttpGet("roi")]
    public async Task<ActionResult<ApiResponse<RoiMetricsDto>>> GetRoiMetrics()
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var roi = new RoiMetricsDto
            {
                Cac = 243902, // Customer Acquisition Cost
                Ltv = 8500000, // Lifetime Value
                LtvCacRatio = 34.8m,
                Roi = 285m,
                TotalMarketingSpend = 45000000,
                TotalRevenue = 832500000,
                NewCustomersAcquired = 523,
                AverageOrderValue = 415064
            };

            return Ok(ApiResponse<RoiMetricsDto>.SuccessResponse(
                roi,
                "Lấy ROI metrics thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy ROI metrics");
            return StatusCode(500, ApiResponse<RoiMetricsDto>.ErrorResponse(
                "Có lỗi xảy ra khi lấy ROI metrics",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Conversion funnel (Awareness → Purchase)
    /// </summary>
    [HttpGet("funnel")]
    public async Task<ActionResult<ApiResponse<ConversionFunnelDto>>> GetConversionFunnel()
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var funnel = new ConversionFunnelDto
            {
                Stages = new List<FunnelStageDto>
                {
                    new FunnelStageDto
                    {
                        StageName = "Awareness (Impressions)",
                        Count = 125000,
                        PercentageOfTotal = 100.0m,
                        DropoffRate = 0
                    },
                    new FunnelStageDto
                    {
                        StageName = "Interest (Click)",
                        Count = 18750,
                        PercentageOfTotal = 15.0m,
                        DropoffRate = 85.0m
                    },
                    new FunnelStageDto
                    {
                        StageName = "Consideration (View Details)",
                        Count = 9375,
                        PercentageOfTotal = 7.5m,
                        DropoffRate = 50.0m
                    },
                    new FunnelStageDto
                    {
                        StageName = "Intent (Add to Cart)",
                        Count = 3750,
                        PercentageOfTotal = 3.0m,
                        DropoffRate = 60.0m
                    },
                    new FunnelStageDto
                    {
                        StageName = "Purchase (Complete Booking)",
                        Count = 1875,
                        PercentageOfTotal = 1.5m,
                        DropoffRate = 50.0m
                    }
                },
                OverallConversionRate = 1.5m,
                TotalDropoffs = 123125,
                HighestDropoffStage = new FunnelStageDto
                {
                    StageName = "Awareness (Impressions)",
                    DropoffRate = 85.0m
                }
            };

            return Ok(ApiResponse<ConversionFunnelDto>.SuccessResponse(
                funnel,
                "Lấy conversion funnel thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy conversion funnel");
            return StatusCode(500, ApiResponse<ConversionFunnelDto>.ErrorResponse(
                "Có lỗi xảy ra khi lấy conversion funnel",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Channel performance (Facebook 22.6x, Email 37.0x, SMS 15.2x)
    /// </summary>
    [HttpGet("channels")]
    public async Task<ActionResult<ApiResponse<IEnumerable<ChannelPerformanceDto>>>> GetChannelPerformance()
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var channels = new List<ChannelPerformanceDto>
            {
                new ChannelPerformanceDto
                {
                    Channel = CampaignChannel.Email,
                    ChannelName = "Email Marketing",
                    Roas = 37.0m,
                    Spent = 8000000,
                    Revenue = 296000000,
                    Campaigns = 8,
                    Conversions = 623,
                    ConversionRate = 17.5m
                },
                new ChannelPerformanceDto
                {
                    Channel = CampaignChannel.Social,
                    ChannelName = "Facebook/Instagram",
                    Roas = 22.6m,
                    Spent = 15000000,
                    Revenue = 339000000,
                    Campaigns = 12,
                    Conversions = 789,
                    ConversionRate = 12.3m
                },
                new ChannelPerformanceDto
                {
                    Channel = CampaignChannel.SMS,
                    ChannelName = "SMS Marketing",
                    Roas = 15.2m,
                    Spent = 5000000,
                    Revenue = 76000000,
                    Campaigns = 5,
                    Conversions = 234,
                    ConversionRate = 9.8m
                },
                new ChannelPerformanceDto
                {
                    Channel = CampaignChannel.Push,
                    ChannelName = "Push Notifications",
                    Roas = 12.8m,
                    Spent = 3000000,
                    Revenue = 38400000,
                    Campaigns = 6,
                    Conversions = 145,
                    ConversionRate = 8.2m
                }
            };

            return Ok(ApiResponse<IEnumerable<ChannelPerformanceDto>>.SuccessResponse(
                channels,
                $"Lấy hiệu suất {channels.Count} kênh marketing thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy channel performance");
            return StatusCode(500, ApiResponse<IEnumerable<ChannelPerformanceDto>>.ErrorResponse(
                "Có lỗi xảy ra khi lấy hiệu suất kênh",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Gửi email campaign (with template, personalization)
    /// </summary>
    [HttpPost("email/send")]
    public async Task<ActionResult<ApiResponse<object>>> SendEmailCampaign([FromBody] EmailCampaignDto request)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement email sending logic (SendGrid/AWS SES)
            var result = new
            {
                campaignId = Guid.NewGuid(),
                subject = request.Subject,
                recipientCount = request.Recipients.Count,
                scheduledTime = request.ScheduledTime ?? DateTime.UtcNow,
                status = request.ScheduledTime.HasValue ? "scheduled" : "sent",
                estimatedDeliveryTime = DateTime.UtcNow.AddMinutes(5)
            };

            return Ok(ApiResponse<object>.SuccessResponse(
                result,
                $"Gửi email campaign thành công cho {request.Recipients.Count} người nhận"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi gửi email campaign");
            return StatusCode(500, ApiResponse<object>.ErrorResponse(
                "Có lỗi xảy ra khi gửi email campaign",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Gửi SMS campaign (160 chars, link shortener)
    /// </summary>
    [HttpPost("sms/send")]
    public async Task<ActionResult<ApiResponse<object>>> SendSMSCampaign([FromBody] SMSCampaignDto request)
    {
        try
        {
            await Task.CompletedTask;
            // Validate SMS length
            if (request.Message.Length > 160)
            {
                return BadRequest(ApiResponse<object>.ErrorResponse(
                    "Nội dung SMS không được vượt quá 160 ký tự"
                ));
            }

            // TODO: Implement SMS sending logic (Esms.vn)
            var result = new
            {
                campaignId = Guid.NewGuid(),
                message = request.Message,
                recipientCount = request.Recipients.Count,
                shortUrl = request.ShortUrl ?? "https://bit.ly/911sd",
                scheduledTime = request.ScheduledTime ?? DateTime.UtcNow,
                status = request.ScheduledTime.HasValue ? "scheduled" : "sent",
                estimatedCost = request.Recipients.Count * 500 // 500đ per SMS
            };

            return Ok(ApiResponse<object>.SuccessResponse(
                result,
                $"Gửi SMS campaign thành công cho {request.Recipients.Count} số điện thoại"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi gửi SMS campaign");
            return StatusCode(500, ApiResponse<object>.ErrorResponse(
                "Có lỗi xảy ra khi gửi SMS campaign",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Referral program stats (89 referrers, 127 new customers)
    /// </summary>
    [HttpGet("referrals")]
    public async Task<ActionResult<ApiResponse<ReferralStatsDto>>> GetReferralStats()
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var stats = new ReferralStatsDto
            {
                TotalReferrers = 89,
                TotalReferrals = 234,
                SuccessfulReferrals = 127,
                ConversionRate = 54.3m,
                TotalRewardsPaid = 6350000, // 127 * 50,000đ
                RevenueFromReferrals = 107950000,
                Roi = 1600m, // 16x ROI
                TopReferrers = new List<TopReferrerDto>
                {
                    new TopReferrerDto
                    {
                        CustomerId = Guid.NewGuid(),
                        CustomerName = "Nguyễn Văn An",
                        ReferralCount = 23,
                        SuccessfulReferrals = 15,
                        TotalRewards = 750000
                    },
                    new TopReferrerDto
                    {
                        CustomerId = Guid.NewGuid(),
                        CustomerName = "Trần Thị Bình",
                        ReferralCount = 18,
                        SuccessfulReferrals = 12,
                        TotalRewards = 600000
                    },
                    new TopReferrerDto
                    {
                        CustomerId = Guid.NewGuid(),
                        CustomerName = "Lê Văn Cường",
                        ReferralCount = 15,
                        SuccessfulReferrals = 9,
                        TotalRewards = 450000
                    }
                }
            };

            return Ok(ApiResponse<ReferralStatsDto>.SuccessResponse(
                stats,
                "Lấy thống kê referral program thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy referral stats");
            return StatusCode(500, ApiResponse<ReferralStatsDto>.ErrorResponse(
                "Có lỗi xảy ra khi lấy thống kê referral",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Tạo referral mới (reward 50k per referral)
    /// </summary>
    [HttpPost("referrals/{userId}/refer")]
    public async Task<ActionResult<ApiResponse<object>>> CreateReferral(Guid userId, [FromBody] CreateReferralDto request)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var referral = new
            {
                id = Guid.NewGuid(),
                referrerId = userId,
                referredEmail = request.ReferredEmail,
                referredPhone = request.ReferredPhone,
                referredName = request.ReferredName,
                referralCode = $"REF{userId.ToString().Substring(0, 8).ToUpper()}",
                status = "pending",
                rewardAmount = 50000,
                createdAt = DateTime.UtcNow
            };

            return Ok(ApiResponse<object>.SuccessResponse(
                referral,
                "Tạo referral thành công. Bạn sẽ nhận 50,000đ khi người được giới thiệu hoàn tất booking đầu tiên."
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi tạo referral cho user {UserId}", userId);
            return StatusCode(500, ApiResponse<object>.ErrorResponse(
                "Có lỗi xảy ra khi tạo referral",
                new List<string> { ex.Message }
            ));
        }
    }
}

using Microsoft.AspNetCore.Mvc;
using CMS.Application.DTOs;
using CMS.Application.DTOs.Common;

namespace CMS.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CampaignsController : ControllerBase
{
    private readonly ILogger<CampaignsController> _logger;

    public CampaignsController(ILogger<CampaignsController> logger)
    {
        _logger = logger;
    }

    /// <summary>
    /// Lấy danh sách campaigns với filters: status, channel, dateRange
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<ApiResponse<IEnumerable<CampaignDto>>>> GetCampaigns([FromQuery] CampaignQueryDto query)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var campaigns = GenerateMockCampaigns(query);

            return Ok(ApiResponse<IEnumerable<CampaignDto>>.SuccessResponse(
                campaigns,
                $"Lấy danh sách {campaigns.Count} chiến dịch marketing thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy danh sách campaigns");
            return StatusCode(500, ApiResponse<IEnumerable<CampaignDto>>.ErrorResponse(
                "Có lỗi xảy ra khi lấy danh sách campaigns",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Lấy chi tiết campaign theo ID
    /// </summary>
    [HttpGet("{id}")]
    public async Task<ActionResult<ApiResponse<CampaignDto>>> GetCampaign(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var campaign = new CampaignDto
            {
                Id = id,
                Name = "Khuyến mãi Tết 2025",
                Description = "Campaign khuyến mãi lớn dịp Tết Nguyên Đán 2025",
                Status = CampaignStatus.Active,
                Channel = CampaignChannel.Email,
                TargetAudience = "Champions + Loyal customers",
                TargetSize = 1247,
                StartDate = DateTime.UtcNow.AddDays(-5),
                EndDate = DateTime.UtcNow.AddDays(25),
                Budget = 10000000,
                Spent = 3500000,
                Revenue = 64750000,
                Roas = 18.5m,
                Impressions = 8924,
                Clicks = 1247,
                Conversions = 156,
                ConversionRate = 12.5m,
                Ctr = 14.0m,
                VoucherCode = "TET2025",
                Template = "tet_promo_template",
                CreatedAt = DateTime.UtcNow.AddDays(-7),
                UpdatedAt = DateTime.UtcNow,
                CreatedBy = "marketing@911sd.vn"
            };

            return Ok(ApiResponse<CampaignDto>.SuccessResponse(
                campaign,
                "Lấy thông tin campaign thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy chi tiết campaign {CampaignId}", id);
            return StatusCode(500, ApiResponse<CampaignDto>.ErrorResponse(
                "Có lỗi xảy ra khi lấy thông tin campaign",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Lấy thống kê hiệu suất campaign (ROAS, conversion, revenue)
    /// </summary>
    [HttpGet("{id}/statistics")]
    public async Task<ActionResult<ApiResponse<CampaignStatisticsDto>>> GetCampaignStatistics(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var stats = new CampaignStatisticsDto
            {
                CampaignId = id,
                CampaignName = "Khuyến mãi Tết 2025",
                Status = CampaignStatus.Active,
                Roas = 18.5m,
                Roi = 285m,
                Budget = 10000000,
                Spent = 3500000,
                Revenue = 64750000,
                Profit = 61250000,
                Impressions = 8924,
                Clicks = 1247,
                Conversions = 156,
                Ctr = 14.0m,
                ConversionRate = 12.5m,
                CostPerClick = 2806,
                CostPerConversion = 22436,
                TargetSize = 1247,
                Reached = 1089,
                NewCustomers = 42,
                ReturningCustomers = 114,
                AverageOrderValue = 415064,
                StartDate = DateTime.UtcNow.AddDays(-5),
                EndDate = DateTime.UtcNow.AddDays(25),
                DurationDays = 30,
                DaysRemaining = 25
            };

            return Ok(ApiResponse<CampaignStatisticsDto>.SuccessResponse(
                stats,
                "Lấy thống kê campaign thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy statistics của campaign {CampaignId}", id);
            return StatusCode(500, ApiResponse<CampaignStatisticsDto>.ErrorResponse(
                "Có lỗi xảy ra khi lấy thống kê campaign",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Tạo campaign mới (5-step wizard: Basics, Audience, Content, Voucher, Review)
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<ApiResponse<CampaignDto>>> CreateCampaign([FromBody] CreateCampaignDto request)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var campaign = new CampaignDto
            {
                Id = Guid.NewGuid(),
                Name = request.Name,
                Description = request.Description,
                Status = CampaignStatus.Draft,
                Channel = request.Channel,
                TargetAudience = request.TargetAudience,
                TargetSize = 0, // Calculate after creating
                StartDate = request.StartDate,
                EndDate = request.EndDate,
                Budget = request.Budget,
                Spent = 0,
                Revenue = 0,
                Roas = 0,
                Impressions = 0,
                Clicks = 0,
                Conversions = 0,
                ConversionRate = 0,
                Ctr = 0,
                VoucherCode = request.VoucherCode,
                Template = request.Template,
                CreatedAt = DateTime.UtcNow,
                CreatedBy = "admin@911sd.vn"
            };

            return CreatedAtAction(
                nameof(GetCampaign),
                new { id = campaign.Id },
                ApiResponse<CampaignDto>.SuccessResponse(campaign, "Tạo campaign thành công")
            );
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi tạo campaign");
            return StatusCode(500, ApiResponse<CampaignDto>.ErrorResponse(
                "Có lỗi xảy ra khi tạo campaign",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Cập nhật campaign
    /// </summary>
    [HttpPut("{id}")]
    public async Task<ActionResult<ApiResponse<CampaignDto>>> UpdateCampaign(Guid id, [FromBody] UpdateCampaignDto request)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var campaign = new CampaignDto
            {
                Id = id,
                Name = request.Name ?? "Campaign đã cập nhật",
                Description = request.Description ?? "Mô tả đã cập nhật",
                Status = CampaignStatus.Draft,
                StartDate = request.StartDate,
                EndDate = request.EndDate,
                Budget = request.Budget ?? 5000000,
                UpdatedAt = DateTime.UtcNow
            };

            return Ok(ApiResponse<CampaignDto>.SuccessResponse(
                campaign,
                "Cập nhật campaign thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi cập nhật campaign {CampaignId}", id);
            return StatusCode(500, ApiResponse<CampaignDto>.ErrorResponse(
                "Có lỗi xảy ra khi cập nhật campaign",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Xóa campaign
    /// </summary>
    [HttpDelete("{id}")]
    public async Task<ActionResult<ApiResponse<object>>> DeleteCampaign(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call (soft delete)
            return Ok(ApiResponse<object>.SuccessResponse(
                new { id, deletedAt = DateTime.UtcNow },
                "Xóa campaign thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi xóa campaign {CampaignId}", id);
            return StatusCode(500, ApiResponse<object>.ErrorResponse(
                "Có lỗi xảy ra khi xóa campaign",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Phát hành campaign (chuyển từ Draft/Scheduled → Active)
    /// </summary>
    [HttpPost("{id}/launch")]
    public async Task<ActionResult<ApiResponse<CampaignDto>>> LaunchCampaign(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var campaign = new CampaignDto
            {
                Id = id,
                Name = "Campaign đã launch",
                Status = CampaignStatus.Active,
                StartDate = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            return Ok(ApiResponse<CampaignDto>.SuccessResponse(
                campaign,
                "Phát hành campaign thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi launch campaign {CampaignId}", id);
            return StatusCode(500, ApiResponse<CampaignDto>.ErrorResponse(
                "Có lỗi xảy ra khi phát hành campaign",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Tạm dừng campaign (Active → Paused)
    /// </summary>
    [HttpPost("{id}/pause")]
    public async Task<ActionResult<ApiResponse<CampaignDto>>> PauseCampaign(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var campaign = new CampaignDto
            {
                Id = id,
                Name = "Campaign đã tạm dừng",
                Status = CampaignStatus.Paused,
                UpdatedAt = DateTime.UtcNow
            };

            return Ok(ApiResponse<CampaignDto>.SuccessResponse(
                campaign,
                "Tạm dừng campaign thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi pause campaign {CampaignId}", id);
            return StatusCode(500, ApiResponse<CampaignDto>.ErrorResponse(
                "Có lỗi xảy ra khi tạm dừng campaign",
                new List<string> { ex.Message }
            ));
        }
    }

    #region Mock Data Generators

    private List<CampaignDto> GenerateMockCampaigns(CampaignQueryDto query)
    {
        var campaigns = new List<CampaignDto>
        {
            new CampaignDto
            {
                Id = Guid.NewGuid(),
                Name = "Khuyến mãi Tết 2025",
                Description = "Campaign khuyến mãi lớn dịp Tết",
                Status = CampaignStatus.Active,
                Channel = CampaignChannel.Email,
                TargetSize = 1247,
                Budget = 10000000,
                Spent = 3500000,
                Revenue = 64750000,
                Roas = 18.5m,
                Conversions = 156,
                ConversionRate = 12.5m,
                CreatedAt = DateTime.UtcNow.AddDays(-7)
            },
            new CampaignDto
            {
                Id = Guid.NewGuid(),
                Name = "Welcome Series - Q1 2025",
                Description = "Email automation cho khách hàng mới",
                Status = CampaignStatus.Active,
                Channel = CampaignChannel.Email,
                TargetSize = 523,
                Budget = 5000000,
                Spent = 1350000,
                Revenue = 49950000,
                Roas = 37.0m,
                Conversions = 89,
                ConversionRate = 17.0m,
                CreatedAt = DateTime.UtcNow.AddDays(-15)
            },
            new CampaignDto
            {
                Id = Guid.NewGuid(),
                Name = "Facebook Retargeting",
                Description = "Retarget khách hàng đã xem nhưng chưa book",
                Status = CampaignStatus.Active,
                Channel = CampaignChannel.Social,
                TargetSize = 2341,
                Budget = 8000000,
                Spent = 3520000,
                Revenue = 79552000,
                Roas = 22.6m,
                Conversions = 234,
                ConversionRate = 10.0m,
                CreatedAt = DateTime.UtcNow.AddDays(-20)
            }
        };

        return campaigns;
    }

    #endregion
}

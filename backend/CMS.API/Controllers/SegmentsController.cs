using Microsoft.AspNetCore.Mvc;
using CMS.Application.DTOs;
using CMS.Application.DTOs.Common;

namespace CMS.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SegmentsController : ControllerBase
{
    private readonly ILogger<SegmentsController> _logger;

    public SegmentsController(ILogger<SegmentsController> logger)
    {
        _logger = logger;
    }

    /// <summary>
    /// Lấy danh sách tất cả segments (RFM + Custom)
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<ApiResponse<IEnumerable<SegmentDto>>>> GetSegments()
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var segments = GenerateMockSegments();

            return Ok(ApiResponse<IEnumerable<SegmentDto>>.SuccessResponse(
                segments,
                $"Lấy danh sách {segments.Count} segments thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy danh sách segments");
            return StatusCode(500, ApiResponse<IEnumerable<SegmentDto>>.ErrorResponse(
                "Có lỗi xảy ra khi lấy danh sách segments",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Lấy chi tiết segment theo ID
    /// </summary>
    [HttpGet("{id}")]
    public async Task<ActionResult<ApiResponse<CustomSegmentDto>>> GetSegment(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var segment = new CustomSegmentDto
            {
                Id = id,
                Name = "VIP Customers",
                Description = "Khách hàng chi tiêu trên 5 triệu trong 3 tháng gần đây",
                Rules = new List<SegmentRuleDto>
                {
                    new SegmentRuleDto
                    {
                        Field = "totalSpent",
                        Operator = ">",
                        Value = "5000000",
                        DataType = "number"
                    },
                    new SegmentRuleDto
                    {
                        Field = "lastVisit",
                        Operator = ">=",
                        Value = DateTime.UtcNow.AddMonths(-3).ToString("yyyy-MM-dd"),
                        DataType = "date"
                    }
                },
                LogicOperator = "AND",
                CustomerCount = 458,
                IsActive = true,
                CreatedAt = DateTime.UtcNow.AddMonths(-2),
                UpdatedAt = DateTime.UtcNow
            };

            return Ok(ApiResponse<CustomSegmentDto>.SuccessResponse(
                segment,
                "Lấy thông tin segment thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy chi tiết segment {SegmentId}", id);
            return StatusCode(500, ApiResponse<CustomSegmentDto>.ErrorResponse(
                "Có lỗi xảy ra khi lấy thông tin segment",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Lấy danh sách customers trong segment
    /// </summary>
    [HttpGet("{id}/customers")]
    public async Task<ActionResult<ApiResponse<SegmentCustomersDto>>> GetSegmentCustomers(Guid id, [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var result = new SegmentCustomersDto
            {
                SegmentId = id,
                SegmentName = "Champions",
                TotalCustomers = 458,
                Customers = GenerateMockCustomersForSegment(page, pageSize)
            };

            return Ok(ApiResponse<SegmentCustomersDto>.SuccessResponse(
                result,
                $"Lấy danh sách {result.Customers.Count} khách hàng trong segment thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy customers của segment {SegmentId}", id);
            return StatusCode(500, ApiResponse<SegmentCustomersDto>.ErrorResponse(
                "Có lỗi xảy ra khi lấy danh sách khách hàng",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Tạo mới custom segment với rules
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<ApiResponse<CustomSegmentDto>>> CreateSegment([FromBody] CreateSegmentDto request)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var segment = new CustomSegmentDto
            {
                Id = Guid.NewGuid(),
                Name = request.Name,
                Description = request.Description,
                Rules = request.Rules,
                LogicOperator = request.LogicOperator,
                CustomerCount = 0, // Will be calculated
                IsActive = true,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            return CreatedAtAction(
                nameof(GetSegment),
                new { id = segment.Id },
                ApiResponse<CustomSegmentDto>.SuccessResponse(segment, "Tạo segment thành công")
            );
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi tạo segment");
            return StatusCode(500, ApiResponse<CustomSegmentDto>.ErrorResponse(
                "Có lỗi xảy ra khi tạo segment",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Cập nhật segment
    /// </summary>
    [HttpPut("{id}")]
    public async Task<ActionResult<ApiResponse<CustomSegmentDto>>> UpdateSegment(Guid id, [FromBody] UpdateSegmentDto request)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var segment = new CustomSegmentDto
            {
                Id = id,
                Name = request.Name ?? "Updated Segment",
                Description = request.Description ?? "Updated description",
                Rules = request.Rules ?? new List<SegmentRuleDto>(),
                LogicOperator = request.LogicOperator ?? "AND",
                IsActive = request.IsActive ?? true,
                UpdatedAt = DateTime.UtcNow
            };

            return Ok(ApiResponse<CustomSegmentDto>.SuccessResponse(
                segment,
                "Cập nhật segment thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi cập nhật segment {SegmentId}", id);
            return StatusCode(500, ApiResponse<CustomSegmentDto>.ErrorResponse(
                "Có lỗi xảy ra khi cập nhật segment",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Xóa custom segment
    /// </summary>
    [HttpDelete("{id}")]
    public async Task<ActionResult<ApiResponse<object>>> DeleteSegment(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            return Ok(ApiResponse<object>.SuccessResponse(
                new { id, deletedAt = DateTime.UtcNow },
                "Xóa segment thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi xóa segment {SegmentId}", id);
            return StatusCode(500, ApiResponse<object>.ErrorResponse(
                "Có lỗi xảy ra khi xóa segment",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Lấy RFM matrix data với 9 segments
    /// </summary>
    [HttpGet("rfm-matrix")]
    public async Task<ActionResult<ApiResponse<RfmMatrixDto>>> GetRfmMatrix()
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var matrix = new RfmMatrixDto
            {
                LastCalculated = DateTime.UtcNow.AddHours(-1),
                TotalCustomers = 2458,
                Segments = GenerateRfmSegments()
            };

            return Ok(ApiResponse<RfmMatrixDto>.SuccessResponse(
                matrix,
                "Lấy RFM matrix thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy RFM matrix");
            return StatusCode(500, ApiResponse<RfmMatrixDto>.ErrorResponse(
                "Có lỗi xảy ra khi lấy RFM matrix",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Tính toán segment membership cho tất cả customers (chạy rules)
    /// </summary>
    [HttpPost("calculate")]
    public async Task<ActionResult<ApiResponse<SegmentCalculationResultDto>>> CalculateSegments([FromBody] CalculateSegmentDto request)
    {
        try
        {
            await Task.CompletedTask;
            var startTime = DateTime.UtcNow;

            // TODO: Implement actual calculation logic
            // 1. If RecalculateRfm = true, recalculate all RFM scores
            // 2. If SegmentId is provided, only recalculate that segment
            // 3. Otherwise, recalculate all segments

            var result = new SegmentCalculationResultDto
            {
                CalculatedAt = DateTime.UtcNow,
                TotalCustomersProcessed = 2458,
                TotalSegmentsUpdated = 12,
                Duration = DateTime.UtcNow - startTime,
                SegmentUpdates = new List<SegmentUpdateInfo>
                {
                    new SegmentUpdateInfo
                    {
                        SegmentId = Guid.NewGuid(),
                        SegmentName = "Champions",
                        PreviousCount = 450,
                        NewCount = 458,
                        Added = 15,
                        Removed = 7
                    },
                    new SegmentUpdateInfo
                    {
                        SegmentId = Guid.NewGuid(),
                        SegmentName = "Loyal",
                        PreviousCount = 380,
                        NewCount = 375,
                        Added = 8,
                        Removed = 13
                    }
                }
            };

            return Ok(ApiResponse<SegmentCalculationResultDto>.SuccessResponse(
                result,
                $"Tính toán segment membership thành công cho {result.TotalCustomersProcessed} khách hàng"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi tính toán segments");
            return StatusCode(500, ApiResponse<SegmentCalculationResultDto>.ErrorResponse(
                "Có lỗi xảy ra khi tính toán segments",
                new List<string> { ex.Message }
            ));
        }
    }

    #region Mock Data Generators

    private List<SegmentDto> GenerateMockSegments()
    {
        return new List<SegmentDto>
        {
            // RFM Segments
            new SegmentDto
            {
                Id = Guid.NewGuid(),
                Name = "Champions",
                Description = "Khách hàng VIP - Mua gần đây, thường xuyên và chi tiêu cao",
                Type = "rfm",
                CustomerCount = 458,
                AverageLifetimeValue = 8500000,
                Color = "#4CAF50",
                IsActive = true,
                CreatedAt = DateTime.UtcNow.AddMonths(-6)
            },
            new SegmentDto
            {
                Id = Guid.NewGuid(),
                Name = "Loyal",
                Description = "Khách hàng trung thành - Mua thường xuyên",
                Type = "rfm",
                CustomerCount = 375,
                AverageLifetimeValue = 5200000,
                Color = "#2196F3",
                IsActive = true,
                CreatedAt = DateTime.UtcNow.AddMonths(-6)
            },
            new SegmentDto
            {
                Id = Guid.NewGuid(),
                Name = "Potential",
                Description = "Tiềm năng - Mua gần đây với giá trị cao",
                Type = "rfm",
                CustomerCount = 290,
                AverageLifetimeValue = 3800000,
                Color = "#FF9800",
                IsActive = true,
                CreatedAt = DateTime.UtcNow.AddMonths(-6)
            },
            new SegmentDto
            {
                Id = Guid.NewGuid(),
                Name = "New",
                Description = "Khách hàng mới",
                Type = "rfm",
                CustomerCount = 520,
                AverageLifetimeValue = 450000,
                Color = "#9C27B0",
                IsActive = true,
                CreatedAt = DateTime.UtcNow.AddMonths(-6)
            },
            new SegmentDto
            {
                Id = Guid.NewGuid(),
                Name = "At Risk",
                Description = "Có nguy cơ rời bỏ - Chưa mua trong thời gian dài",
                Type = "rfm",
                CustomerCount = 185,
                AverageLifetimeValue = 4200000,
                Color = "#FF5722",
                IsActive = true,
                CreatedAt = DateTime.UtcNow.AddMonths(-6)
            },
            // Custom Segments
            new SegmentDto
            {
                Id = Guid.NewGuid(),
                Name = "VIP Customers",
                Description = "Chi tiêu trên 5 triệu/tháng",
                Type = "custom",
                CustomerCount = 125,
                AverageLifetimeValue = 12000000,
                Color = "#FFD700",
                IsActive = true,
                CreatedAt = DateTime.UtcNow.AddMonths(-2)
            }
        };
    }

    private List<RfmSegmentData> GenerateRfmSegments()
    {
        return new List<RfmSegmentData>
        {
            new RfmSegmentData
            {
                Name = "Champions",
                Code = "555",
                Description = "Khách hàng VIP - Mua gần đây, thường xuyên và chi tiêu cao",
                CustomerCount = 458,
                Percentage = 18.6m,
                AverageClv = 8500000,
                Color = "#4CAF50",
                Priority = "high",
                ActionRecommendation = "Giữ chân, tặng VIP benefits, feedback về dịch vụ mới",
                RecencyRange = new RfmScoreRange { Min = 5, Max = 5 },
                FrequencyRange = new RfmScoreRange { Min = 5, Max = 5 },
                MonetaryRange = new RfmScoreRange { Min = 5, Max = 5 }
            },
            new RfmSegmentData
            {
                Name = "Loyal",
                Code = "X4X",
                Description = "Khách hàng trung thành - Mua thường xuyên nhưng không gần đây",
                CustomerCount = 375,
                Percentage = 15.3m,
                AverageClv = 5200000,
                Color = "#2196F3",
                Priority = "high",
                ActionRecommendation = "Tặng ưu đãi đặc biệt để khuyến khích quay lại",
                RecencyRange = new RfmScoreRange { Min = 2, Max = 4 },
                FrequencyRange = new RfmScoreRange { Min = 4, Max = 5 },
                MonetaryRange = new RfmScoreRange { Min = 3, Max = 5 }
            },
            new RfmSegmentData
            {
                Name = "Potential Loyalist",
                Code = "5XX",
                Description = "Tiềm năng trở thành loyal - Mua gần đây",
                CustomerCount = 290,
                Percentage = 11.8m,
                AverageClv = 3800000,
                Color = "#FF9800",
                Priority = "high",
                ActionRecommendation = "Tăng engagement, membership offers",
                RecencyRange = new RfmScoreRange { Min = 5, Max = 5 },
                FrequencyRange = new RfmScoreRange { Min = 2, Max = 4 },
                MonetaryRange = new RfmScoreRange { Min = 3, Max = 5 }
            },
            new RfmSegmentData
            {
                Name = "New Customers",
                Code = "51X",
                Description = "Khách hàng mới - Mua lần đầu gần đây",
                CustomerCount = 520,
                Percentage = 21.2m,
                AverageClv = 450000,
                Color = "#9C27B0",
                Priority = "medium",
                ActionRecommendation = "Onboarding program, giới thiệu dịch vụ",
                RecencyRange = new RfmScoreRange { Min = 5, Max = 5 },
                FrequencyRange = new RfmScoreRange { Min = 1, Max = 1 },
                MonetaryRange = new RfmScoreRange { Min = 1, Max = 5 }
            },
            new RfmSegmentData
            {
                Name = "Promising",
                Code = "41X",
                Description = "Hứa hẹn - Mua gần đây với giá trị trung bình",
                CustomerCount = 215,
                Percentage = 8.7m,
                AverageClv = 2100000,
                Color = "#00BCD4",
                Priority = "medium",
                ActionRecommendation = "Upsell, cross-sell opportunities",
                RecencyRange = new RfmScoreRange { Min = 4, Max = 4 },
                FrequencyRange = new RfmScoreRange { Min = 1, Max = 3 },
                MonetaryRange = new RfmScoreRange { Min = 1, Max = 5 }
            },
            new RfmSegmentData
            {
                Name = "Need Attention",
                Code = "3XX",
                Description = "Cần chú ý - Có dấu hiệu giảm hoạt động",
                CustomerCount = 180,
                Percentage = 7.3m,
                AverageClv = 3200000,
                Color = "#FFC107",
                Priority = "medium",
                ActionRecommendation = "Re-engagement campaign, personalized offers",
                RecencyRange = new RfmScoreRange { Min = 3, Max = 3 },
                FrequencyRange = new RfmScoreRange { Min = 2, Max = 5 },
                MonetaryRange = new RfmScoreRange { Min = 2, Max = 5 }
            },
            new RfmSegmentData
            {
                Name = "At Risk",
                Code = "2XX",
                Description = "Có nguy cơ rời bỏ - Lâu không mua",
                CustomerCount = 185,
                Percentage = 7.5m,
                AverageClv = 4200000,
                Color = "#FF5722",
                Priority = "high",
                ActionRecommendation = "Win-back campaign khẩn cấp, ưu đãi lớn",
                RecencyRange = new RfmScoreRange { Min = 2, Max = 2 },
                FrequencyRange = new RfmScoreRange { Min = 2, Max = 5 },
                MonetaryRange = new RfmScoreRange { Min = 2, Max = 5 }
            },
            new RfmSegmentData
            {
                Name = "Hibernating",
                Code = "1XX",
                Description = "Ngủ đông - Rất lâu không mua",
                CustomerCount = 155,
                Percentage = 6.3m,
                AverageClv = 1800000,
                Color = "#9E9E9E",
                Priority = "low",
                ActionRecommendation = "Last chance offers, survey để hiểu lý do",
                RecencyRange = new RfmScoreRange { Min = 1, Max = 1 },
                FrequencyRange = new RfmScoreRange { Min = 2, Max = 4 },
                MonetaryRange = new RfmScoreRange { Min = 2, Max = 5 }
            },
            new RfmSegmentData
            {
                Name = "Lost",
                Code = "111",
                Description = "Đã mất - Mua ít, lâu và giá trị thấp",
                CustomerCount = 80,
                Percentage = 3.3m,
                AverageClv = 600000,
                Color = "#607D8B",
                Priority = "low",
                ActionRecommendation = "Có thể bỏ qua hoặc one-time win-back attempt",
                RecencyRange = new RfmScoreRange { Min = 1, Max = 1 },
                FrequencyRange = new RfmScoreRange { Min = 1, Max = 1 },
                MonetaryRange = new RfmScoreRange { Min = 1, Max = 1 }
            }
        };
    }

    private List<CustomerDto> GenerateMockCustomersForSegment(int page, int pageSize)
    {
        var customers = new List<CustomerDto>();
        for (int i = 0; i < pageSize; i++)
        {
            customers.Add(new CustomerDto
            {
                Id = Guid.NewGuid(),
                FullName = $"Khách hàng {i + 1}",
                Email = $"customer{i + 1}@example.com",
                Phone = $"+8490{1234567 + i}",
                Status = "active",
                RfmSegment = "Champions",
                RecencyScore = 5,
                FrequencyScore = 5,
                MonetaryScore = 5,
                LoyaltyTier = "Gold",
                LoyaltyPoints = Random.Shared.Next(1000, 5000),
                TotalSpent = Random.Shared.Next(5000000, 15000000),
                TotalBookings = Random.Shared.Next(30, 100),
                LastVisit = DateTime.UtcNow.AddDays(-Random.Shared.Next(1, 30)),
                CreatedAt = DateTime.UtcNow.AddMonths(-Random.Shared.Next(6, 24))
            });
        }
        return customers;
    }

    #endregion
}

using Microsoft.AspNetCore.Mvc;
using CMS.Application.DTOs;
using CMS.Application.DTOs.Common;

namespace CMS.API.Controllers;

[ApiController]
[Route("api/ab-tests")]
public class ABTestingController : ControllerBase
{
    private readonly ILogger<ABTestingController> _logger;

    public ABTestingController(ILogger<ABTestingController> logger)
    {
        _logger = logger;
    }

    /// <summary>
    /// Lấy danh sách A/B tests
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<ApiResponse<IEnumerable<ABTestDto>>>> GetABTests()
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var tests = GenerateMockABTests();

            return Ok(ApiResponse<IEnumerable<ABTestDto>>.SuccessResponse(
                tests,
                $"Lấy danh sách {tests.Count} A/B test thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy danh sách A/B tests");
            return StatusCode(500, ApiResponse<IEnumerable<ABTestDto>>.ErrorResponse(
                "Có lỗi xảy ra khi lấy danh sách A/B tests",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Tạo A/B test mới (variants, traffic split 50/50)
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<ApiResponse<ABTestDto>>> CreateABTest([FromBody] CreateABTestDto request)
    {
        try
        {
            await Task.CompletedTask;
            // Validate traffic split totals 100%
            var totalTraffic = request.Variants.Sum(v => v.TrafficPercentage);
            if (totalTraffic != 100)
            {
                return BadRequest(ApiResponse<ABTestDto>.ErrorResponse(
                    "Tổng traffic phải bằng 100%"
                ));
            }

            // TODO: Implement repository call
            var test = new ABTestDto
            {
                Id = Guid.NewGuid(),
                Name = request.Name,
                Description = request.Description,
                Status = "Draft",
                StartDate = request.StartDate,
                EndDate = request.EndDate,
                Variants = request.Variants.Select(v => new ABTestVariantDto
                {
                    Id = Guid.NewGuid(),
                    Name = v.Name,
                    Content = v.Content,
                    TrafficPercentage = v.TrafficPercentage,
                    Participants = 0,
                    Conversions = 0,
                    ConversionRate = 0,
                    Revenue = 0
                }).ToList(),
                TotalParticipants = 0,
                CreatedAt = DateTime.UtcNow
            };

            return CreatedAtAction(
                nameof(GetABTests),
                new { id = test.Id },
                ApiResponse<ABTestDto>.SuccessResponse(test, "Tạo A/B test thành công")
            );
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi tạo A/B test");
            return StatusCode(500, ApiResponse<ABTestDto>.ErrorResponse(
                "Có lỗi xảy ra khi tạo A/B test",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Lấy kết quả A/B test (winner, confidence level)
    /// </summary>
    [HttpGet("{id}/results")]
    public async Task<ActionResult<ApiResponse<ABTestResultsDto>>> GetABTestResults(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call with statistical analysis
            var results = new ABTestResultsDto
            {
                TestId = id,
                TestName = "Email Subject Line Test",
                Status = "Completed",
                TotalParticipants = 2000,
                Variants = new List<ABTestVariantDto>
                {
                    new ABTestVariantDto
                    {
                        Id = Guid.NewGuid(),
                        Name = "Variant A - Formal",
                        Content = "Ưu đãi đặc biệt dành cho bạn tại 911SD",
                        TrafficPercentage = 50,
                        Participants = 1000,
                        Conversions = 145,
                        ConversionRate = 14.5m,
                        Revenue = 29000000
                    },
                    new ABTestVariantDto
                    {
                        Id = Guid.NewGuid(),
                        Name = "Variant B - Casual",
                        Content = "🎉 Giảm 50% cuối tuần - Book ngay!",
                        TrafficPercentage = 50,
                        Participants = 1000,
                        Conversions = 187,
                        ConversionRate = 18.7m,
                        Revenue = 37400000
                    }
                },
                WinnerVariant = new ABTestVariantDto
                {
                    Id = Guid.NewGuid(),
                    Name = "Variant B - Casual",
                    Content = "🎉 Giảm 50% cuối tuần - Book ngay!",
                    TrafficPercentage = 50,
                    Participants = 1000,
                    Conversions = 187,
                    ConversionRate = 18.7m,
                    Revenue = 37400000
                },
                ConfidenceLevel = 95.3m,
                StatisticalSignificance = "Significant",
                Recommendation = "Variant B có tỷ lệ chuyển đổi cao hơn 29% so với Variant A với độ tin cậy 95.3%. Khuyến nghị sử dụng Variant B cho campaigns tương lai."
            };

            return Ok(ApiResponse<ABTestResultsDto>.SuccessResponse(
                results,
                "Lấy kết quả A/B test thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy kết quả A/B test {TestId}", id);
            return StatusCode(500, ApiResponse<ABTestResultsDto>.ErrorResponse(
                "Có lỗi xảy ra khi lấy kết quả A/B test",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Công bố winner variant
    /// </summary>
    [HttpPost("{id}/declare-winner")]
    public async Task<ActionResult<ApiResponse<ABTestDto>>> DeclareWinner(Guid id, [FromBody] DeclareWinnerDto request)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var test = new ABTestDto
            {
                Id = id,
                Name = "A/B Test hoàn thành",
                Status = "Completed",
                WinnerVariantId = request.VariantId,
                ConfidenceLevel = request.ConfidenceLevel,
                UpdatedAt = DateTime.UtcNow
            };

            return Ok(ApiResponse<ABTestDto>.SuccessResponse(
                test,
                "Công bố winner thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi declare winner cho A/B test {TestId}", id);
            return StatusCode(500, ApiResponse<ABTestDto>.ErrorResponse(
                "Có lỗi xảy ra khi công bố winner",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Xóa A/B test
    /// </summary>
    [HttpDelete("{id}")]
    public async Task<ActionResult<ApiResponse<object>>> DeleteABTest(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call (soft delete)
            return Ok(ApiResponse<object>.SuccessResponse(
                new { id, deletedAt = DateTime.UtcNow },
                "Xóa A/B test thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi xóa A/B test {TestId}", id);
            return StatusCode(500, ApiResponse<object>.ErrorResponse(
                "Có lỗi xảy ra khi xóa A/B test",
                new List<string> { ex.Message }
            ));
        }
    }

    #region Mock Data Generators

    private List<ABTestDto> GenerateMockABTests()
    {
        return new List<ABTestDto>
        {
            new ABTestDto
            {
                Id = Guid.NewGuid(),
                Name = "Email Subject Line Test",
                Description = "Test 2 variants của subject line email",
                Status = "Running",
                StartDate = DateTime.UtcNow.AddDays(-7),
                EndDate = DateTime.UtcNow.AddDays(7),
                Variants = new List<ABTestVariantDto>
                {
                    new ABTestVariantDto
                    {
                        Id = Guid.NewGuid(),
                        Name = "Variant A - Formal",
                        Content = "Ưu đãi đặc biệt dành cho bạn tại 911SD",
                        TrafficPercentage = 50,
                        Participants = 523,
                        Conversions = 76,
                        ConversionRate = 14.5m,
                        Revenue = 15200000
                    },
                    new ABTestVariantDto
                    {
                        Id = Guid.NewGuid(),
                        Name = "Variant B - Casual",
                        Content = "🎉 Giảm 50% cuối tuần - Book ngay!",
                        TrafficPercentage = 50,
                        Participants = 512,
                        Conversions = 96,
                        ConversionRate = 18.7m,
                        Revenue = 19200000
                    }
                },
                TotalParticipants = 1035,
                CreatedAt = DateTime.UtcNow.AddDays(-7)
            },
            new ABTestDto
            {
                Id = Guid.NewGuid(),
                Name = "CTA Button Color Test",
                Description = "Test màu button 'Đặt sân ngay'",
                Status = "Completed",
                StartDate = DateTime.UtcNow.AddDays(-30),
                EndDate = DateTime.UtcNow.AddDays(-16),
                Variants = new List<ABTestVariantDto>
                {
                    new ABTestVariantDto
                    {
                        Id = Guid.NewGuid(),
                        Name = "Green Button",
                        Content = "#28a745",
                        TrafficPercentage = 50,
                        Participants = 1200,
                        Conversions = 156,
                        ConversionRate = 13.0m,
                        Revenue = 31200000
                    },
                    new ABTestVariantDto
                    {
                        Id = Guid.NewGuid(),
                        Name = "Orange Button",
                        Content = "#ff6b35",
                        TrafficPercentage = 50,
                        Participants = 1200,
                        Conversions = 192,
                        ConversionRate = 16.0m,
                        Revenue = 38400000
                    }
                },
                TotalParticipants = 2400,
                WinnerVariantId = Guid.NewGuid(),
                ConfidenceLevel = 97.2m,
                CreatedAt = DateTime.UtcNow.AddDays(-30)
            }
        };
    }

    #endregion
}

public class DeclareWinnerDto
{
    public Guid VariantId { get; set; }
    public decimal ConfidenceLevel { get; set; }
}

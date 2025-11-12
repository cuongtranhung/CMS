using Microsoft.AspNetCore.Mvc;
using CMS.Application.DTOs;
using CMS.Application.DTOs.Common;

namespace CMS.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class LoyaltyController : ControllerBase
{
    private readonly ILogger<LoyaltyController> _logger;

    public LoyaltyController(ILogger<LoyaltyController> logger)
    {
        _logger = logger;
    }

    /// <summary>
    /// Lấy loyalty points balance của user
    /// </summary>
    [HttpGet("points/{userId}")]
    public async Task<ActionResult<ApiResponse<LoyaltyPointsDto>>> GetUserPoints(Guid userId)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var points = new LoyaltyPointsDto
            {
                UserId = userId,
                UserName = "Nguyễn Văn An",
                CurrentPoints = 2500,
                CurrentTier = "Gold",
                PointsToNextTier = 500,
                NextTier = "Platinum",
                LifetimePoints = 8500,
                LifetimeValue = 8500000,
                LastEarnedAt = DateTime.UtcNow.AddDays(-3),
                ExpiryDate = DateTime.UtcNow.AddMonths(12),
                ExpiringPointsIn30Days = 150
            };

            return Ok(ApiResponse<LoyaltyPointsDto>.SuccessResponse(
                points,
                "Lấy thông tin điểm loyalty thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy points của user {UserId}", userId);
            return StatusCode(500, ApiResponse<LoyaltyPointsDto>.ErrorResponse(
                "Có lỗi xảy ra khi lấy thông tin điểm",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Tích điểm cho user
    /// </summary>
    [HttpPost("points/earn")]
    public async Task<ActionResult<ApiResponse<PointsTransactionResultDto>>> EarnPoints([FromBody] EarnPointsDto request)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var result = new PointsTransactionResultDto
            {
                Success = true,
                Message = $"Tích thành công {request.Amount} điểm",
                UpdatedBalance = new LoyaltyPointsDto
                {
                    UserId = request.UserId,
                    CurrentPoints = 2650,
                    CurrentTier = "Gold",
                    PointsToNextTier = 350
                },
                Transaction = new LoyaltyTransactionDto
                {
                    Id = Guid.NewGuid(),
                    UserId = request.UserId,
                    Type = "earn",
                    Amount = request.Amount,
                    BalanceBefore = 2500,
                    BalanceAfter = 2650,
                    Reason = request.Reason,
                    ReferenceId = request.ReferenceId,
                    ReferenceType = request.ReferenceType,
                    CreatedAt = DateTime.UtcNow,
                    CreatedBy = "System"
                }
            };

            return Ok(ApiResponse<PointsTransactionResultDto>.SuccessResponse(
                result,
                $"Tích thành công {request.Amount} điểm"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi tích điểm cho user {UserId}", request.UserId);
            return StatusCode(500, ApiResponse<PointsTransactionResultDto>.ErrorResponse(
                "Có lỗi xảy ra khi tích điểm",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Đổi điểm (redeem)
    /// </summary>
    [HttpPost("points/redeem")]
    public async Task<ActionResult<ApiResponse<PointsTransactionResultDto>>> RedeemPoints([FromBody] RedeemPointsDto request)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            // Validate user has enough points
            var result = new PointsTransactionResultDto
            {
                Success = true,
                Message = $"Đổi thành công {request.Points} điểm",
                UpdatedBalance = new LoyaltyPointsDto
                {
                    UserId = request.UserId,
                    CurrentPoints = 2300,
                    CurrentTier = "Gold",
                    PointsToNextTier = 700
                },
                Transaction = new LoyaltyTransactionDto
                {
                    Id = Guid.NewGuid(),
                    UserId = request.UserId,
                    Type = "redeem",
                    Amount = -request.Points,
                    BalanceBefore = 2500,
                    BalanceAfter = 2300,
                    Reason = $"Đổi điểm - {request.RedemptionType}",
                    ReferenceId = request.BookingId,
                    CreatedAt = DateTime.UtcNow,
                    CreatedBy = "System"
                }
            };

            return Ok(ApiResponse<PointsTransactionResultDto>.SuccessResponse(
                result,
                $"Đổi thành công {request.Points} điểm"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi đổi điểm cho user {UserId}", request.UserId);
            return StatusCode(500, ApiResponse<PointsTransactionResultDto>.ErrorResponse(
                "Có lỗi xảy ra khi đổi điểm",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Điều chỉnh điểm thủ công (manual adjustment +/-)
    /// </summary>
    [HttpPost("points/adjust")]
    public async Task<ActionResult<ApiResponse<PointsTransactionResultDto>>> AdjustPoints([FromBody] AdjustPointsDto request)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var result = new PointsTransactionResultDto
            {
                Success = true,
                Message = $"Điều chỉnh thành công {Math.Abs(request.Amount)} điểm",
                UpdatedBalance = new LoyaltyPointsDto
                {
                    UserId = request.UserId,
                    CurrentPoints = 2500 + request.Amount,
                    CurrentTier = "Gold"
                },
                Transaction = new LoyaltyTransactionDto
                {
                    Id = Guid.NewGuid(),
                    UserId = request.UserId,
                    Type = "adjust",
                    Amount = request.Amount,
                    BalanceBefore = 2500,
                    BalanceAfter = 2500 + request.Amount,
                    Reason = request.Reason,
                    CreatedAt = DateTime.UtcNow,
                    CreatedBy = "Admin"
                }
            };

            return Ok(ApiResponse<PointsTransactionResultDto>.SuccessResponse(
                result,
                $"Điều chỉnh thành công {Math.Abs(request.Amount)} điểm"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi điều chỉnh điểm cho user {UserId}", request.UserId);
            return StatusCode(500, ApiResponse<PointsTransactionResultDto>.ErrorResponse(
                "Có lỗi xảy ra khi điều chỉnh điểm",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Lấy lịch sử giao dịch điểm của user
    /// </summary>
    [HttpGet("transactions/{userId}")]
    public async Task<ActionResult<ApiResponse<IEnumerable<LoyaltyTransactionDto>>>> GetUserTransactions(
        Guid userId,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var transactions = GenerateMockTransactions(userId, page, pageSize);

            return Ok(ApiResponse<IEnumerable<LoyaltyTransactionDto>>.SuccessResponse(
                transactions,
                $"Lấy danh sách {transactions.Count} giao dịch thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy transactions của user {UserId}", userId);
            return StatusCode(500, ApiResponse<IEnumerable<LoyaltyTransactionDto>>.ErrorResponse(
                "Có lỗi xảy ra khi lấy lịch sử giao dịch",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Lấy cấu hình các tier
    /// </summary>
    [HttpGet("tiers")]
    public async Task<ActionResult<ApiResponse<IEnumerable<LoyaltyTierDto>>>> GetTiers()
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var tiers = GenerateMockTiers();

            return Ok(ApiResponse<IEnumerable<LoyaltyTierDto>>.SuccessResponse(
                tiers,
                $"Lấy danh sách {tiers.Count} tier thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy danh sách tiers");
            return StatusCode(500, ApiResponse<IEnumerable<LoyaltyTierDto>>.ErrorResponse(
                "Có lỗi xảy ra khi lấy danh sách tier",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Cập nhật cấu hình tier
    /// </summary>
    [HttpPut("tiers/{id}")]
    public async Task<ActionResult<ApiResponse<LoyaltyTierDto>>> UpdateTier(Guid id, [FromBody] UpdateTierDto request)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var tier = new LoyaltyTierDto
            {
                Id = id,
                Name = request.Name ?? "Gold",
                MinPoints = request.MinPoints ?? 2000,
                MaxPoints = request.MaxPoints ?? 2999,
                DiscountPercentage = request.DiscountPercentage ?? 15,
                PointsEarnRate = request.PointsEarnRate ?? 15,
                Color = request.Color ?? "#FFD700",
                Icon = request.Icon ?? "star",
                Priority = request.Priority ?? 3,
                Benefits = request.Benefits ?? new List<string>(),
                IsActive = request.IsActive ?? true,
                UpdatedAt = DateTime.UtcNow
            };

            return Ok(ApiResponse<LoyaltyTierDto>.SuccessResponse(
                tier,
                "Cập nhật tier thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi cập nhật tier {TierId}", id);
            return StatusCode(500, ApiResponse<LoyaltyTierDto>.ErrorResponse(
                "Có lỗi xảy ra khi cập nhật tier",
                new List<string> { ex.Message }
            ));
        }
    }

    #region Mock Data Generators

    private List<LoyaltyTransactionDto> GenerateMockTransactions(Guid userId, int page, int pageSize)
    {
        var transactions = new List<LoyaltyTransactionDto>();
        var types = new[] { "earn", "redeem", "adjust", "expire" };
        var reasons = new[]
        {
            "Đặt sân thành công",
            "Thanh toán booking",
            "Đổi điểm giảm giá",
            "Bonus tháng",
            "Điểm hết hạn"
        };

        for (int i = 0; i < pageSize; i++)
        {
            var type = types[i % types.Length];
            var amount = type == "earn" ? Random.Shared.Next(50, 200) : -Random.Shared.Next(50, 200);

            transactions.Add(new LoyaltyTransactionDto
            {
                Id = Guid.NewGuid(),
                UserId = userId,
                Type = type,
                Amount = amount,
                BalanceBefore = 2500,
                BalanceAfter = 2500 + amount,
                Reason = reasons[i % reasons.Length],
                ReferenceId = Guid.NewGuid(),
                ReferenceType = "booking",
                CreatedAt = DateTime.UtcNow.AddDays(-i),
                CreatedBy = type == "adjust" ? "Admin" : "System"
            });
        }

        return transactions;
    }

    private List<LoyaltyTierDto> GenerateMockTiers()
    {
        return new List<LoyaltyTierDto>
        {
            new LoyaltyTierDto
            {
                Id = Guid.NewGuid(),
                Name = "Bronze",
                MinPoints = 0,
                MaxPoints = 999,
                DiscountPercentage = 5,
                PointsEarnRate = 10,
                Color = "#CD7F32",
                Icon = "bronze-medal",
                Priority = 1,
                Benefits = new List<string>
                {
                    "Tích 10 điểm/1000đ",
                    "Giảm 5% mọi booking",
                    "Ưu tiên đặt sân"
                },
                IsActive = true,
                CreatedAt = DateTime.UtcNow.AddMonths(-6)
            },
            new LoyaltyTierDto
            {
                Id = Guid.NewGuid(),
                Name = "Silver",
                MinPoints = 1000,
                MaxPoints = 1999,
                DiscountPercentage = 10,
                PointsEarnRate = 12,
                Color = "#C0C0C0",
                Icon = "silver-medal",
                Priority = 2,
                Benefits = new List<string>
                {
                    "Tích 12 điểm/1000đ",
                    "Giảm 10% mọi booking",
                    "Booking ưu tiên",
                    "Free 2 giờ sân/tháng"
                },
                IsActive = true,
                CreatedAt = DateTime.UtcNow.AddMonths(-6)
            },
            new LoyaltyTierDto
            {
                Id = Guid.NewGuid(),
                Name = "Gold",
                MinPoints = 2000,
                MaxPoints = 2999,
                DiscountPercentage = 15,
                PointsEarnRate = 15,
                Color = "#FFD700",
                Icon = "gold-medal",
                Priority = 3,
                Benefits = new List<string>
                {
                    "Tích 15 điểm/1000đ",
                    "Giảm 15% mọi booking",
                    "Booking ưu tiên cao",
                    "Free 4 giờ sân/tháng",
                    "Free nước uống"
                },
                IsActive = true,
                CreatedAt = DateTime.UtcNow.AddMonths(-6)
            },
            new LoyaltyTierDto
            {
                Id = Guid.NewGuid(),
                Name = "Platinum",
                MinPoints = 3000,
                MaxPoints = 999999,
                DiscountPercentage = 20,
                PointsEarnRate = 20,
                Color = "#E5E4E2",
                Icon = "platinum-medal",
                Priority = 4,
                Benefits = new List<string>
                {
                    "Tích 20 điểm/1000đ",
                    "Giảm 20% mọi booking",
                    "Booking ưu tiên VIP",
                    "Free 8 giờ sân/tháng",
                    "Free nước uống & đồ ăn nhẹ",
                    "Free thuê vợt",
                    "Concierge service"
                },
                IsActive = true,
                CreatedAt = DateTime.UtcNow.AddMonths(-6)
            }
        };
    }

    #endregion
}

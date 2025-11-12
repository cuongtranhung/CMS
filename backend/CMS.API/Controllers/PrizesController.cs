using Microsoft.AspNetCore.Mvc;
using CMS.Application.DTOs;
using CMS.Application.DTOs.Common;

namespace CMS.API.Controllers;

/// <summary>
/// Controller quản lý giải thưởng giải đấu
/// 3 endpoints: xem cấu trúc giải thưởng, thiết lập, phân phối
/// </summary>
[ApiController]
[Route("api/tournaments")]
public class PrizesController : ControllerBase
{
    private readonly ILogger<PrizesController> _logger;

    public PrizesController(ILogger<PrizesController> logger)
    {
        _logger = logger;
    }

    /// <summary>
    /// Xem cấu trúc giải thưởng của giải đấu
    /// </summary>
    /// <param name="id">ID giải đấu</param>
    /// <returns>Tổng giải thưởng 19,000,000đ</returns>
    [HttpGet("{id}/prizes")]
    public async Task<ActionResult<ApiResponse<IEnumerable<PrizeDto>>>> GetPrizes(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            // Mock cấu trúc giải thưởng 19M
            var prizes = new List<PrizeDto>
            {
                new PrizeDto
                {
                    Id = Guid.NewGuid(),
                    TournamentId = id,
                    Position = 1,
                    PositionName = "Vô địch 🥇",
                    Amount = 10000000, // 10 triệu
                    WinnerId = Guid.NewGuid(),
                    WinnerName = "Nguyễn Văn A",
                    Distributed = true
                },
                new PrizeDto
                {
                    Id = Guid.NewGuid(),
                    TournamentId = id,
                    Position = 2,
                    PositionName = "Á quân 🥈",
                    Amount = 5000000, // 5 triệu
                    WinnerId = Guid.NewGuid(),
                    WinnerName = "Trần Văn B",
                    Distributed = true
                },
                new PrizeDto
                {
                    Id = Guid.NewGuid(),
                    TournamentId = id,
                    Position = 3,
                    PositionName = "Hạng ba 🥉 (VĐV 1)",
                    Amount = 2000000, // 2 triệu
                    WinnerId = Guid.NewGuid(),
                    WinnerName = "Lê Văn C",
                    Distributed = true
                },
                new PrizeDto
                {
                    Id = Guid.NewGuid(),
                    TournamentId = id,
                    Position = 3,
                    PositionName = "Hạng ba 🥉 (VĐV 2)",
                    Amount = 2000000, // 2 triệu
                    WinnerId = Guid.NewGuid(),
                    WinnerName = "Phạm Văn D",
                    Distributed = true
                }
            };

            var totalPrizePool = prizes.Sum(p => p.Amount);

            return Ok(new ApiResponse<IEnumerable<PrizeDto>>
            {
                Success = true,
                Message = $"Lấy cấu trúc giải thưởng thành công. Tổng giải: {totalPrizePool:N0}đ",
                Data = prizes
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy cấu trúc giải thưởng giải {TournamentId}", id);
            return StatusCode(500, new ApiResponse<IEnumerable<PrizeDto>>
            {
                Success = false,
                Message = "Lỗi hệ thống"
            });
        }
    }

    /// <summary>
    /// Thiết lập cấu trúc giải thưởng
    /// </summary>
    /// <param name="id">ID giải đấu</param>
    /// <param name="prizes">Danh sách giải thưởng theo vị trí</param>
    [HttpPost("{id}/prizes/setup")]
    public async Task<ActionResult<ApiResponse<IEnumerable<PrizeDto>>>> SetupPrizes(Guid id, [FromBody] List<SetupPrizeDto> prizes)
    {
        try
        {
            await Task.CompletedTask;
            var createdPrizes = prizes.Select(p => new PrizeDto
            {
                Id = Guid.NewGuid(),
                TournamentId = id,
                Position = p.Position,
                PositionName = p.PositionName,
                Amount = p.Amount,
                Distributed = false
            }).ToList();

            var totalPrizePool = createdPrizes.Sum(p => p.Amount);

            _logger.LogInformation("Thiết lập cấu trúc giải thưởng cho giải {TournamentId}: {TotalPrize:N0}đ",
                id, totalPrizePool);

            return Ok(new ApiResponse<IEnumerable<PrizeDto>>
            {
                Success = true,
                Message = $"Thiết lập giải thưởng thành công. Tổng giải: {totalPrizePool:N0}đ",
                Data = createdPrizes
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi thiết lập giải thưởng giải {TournamentId}", id);
            return StatusCode(500, new ApiResponse<IEnumerable<PrizeDto>>
            {
                Success = false,
                Message = "Lỗi hệ thống"
            });
        }
    }

    /// <summary>
    /// Phân phối giải thưởng cho các vị trí đã xác định
    /// </summary>
    /// <param name="id">ID giải đấu</param>
    /// <param name="dto">Thông tin phân phối (prizeId, winnerId)</param>
    [HttpPost("{id}/prizes/distribute")]
    public async Task<ActionResult<ApiResponse<object>>> DistributePrizes(Guid id, [FromBody] DistributePrizesDto dto)
    {
        try
        {
            await Task.CompletedTask;
            var distributedPrizes = dto.Distributions.Select(d => new
            {
                PrizeId = d.PrizeId,
                WinnerId = d.WinnerId,
                Status = "Đã phân phối",
                DistributedAt = DateTime.UtcNow
            }).ToList();

            _logger.LogInformation("Phân phối {Count} giải thưởng cho giải {TournamentId}",
                dto.Distributions.Count, id);

            return Ok(new ApiResponse<object>
            {
                Success = true,
                Message = $"Phân phối {dto.Distributions.Count} giải thưởng thành công",
                Data = new
                {
                    TournamentId = id,
                    TotalDistributed = dto.Distributions.Count,
                    Prizes = distributedPrizes
                }
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi phân phối giải thưởng giải {TournamentId}", id);
            return StatusCode(500, new ApiResponse<object>
            {
                Success = false,
                Message = "Lỗi hệ thống"
            });
        }
    }
}

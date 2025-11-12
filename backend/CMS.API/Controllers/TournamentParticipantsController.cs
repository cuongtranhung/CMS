using Microsoft.AspNetCore.Mvc;
using CMS.Core.Enums;
using CMS.Application.DTOs;
using CMS.Application.DTOs.Common;

namespace CMS.API.Controllers;

/// <summary>
/// Controller quản lý vận động viên tham gia giải đấu
/// 6 endpoints: danh sách VĐV, đăng ký, xóa, cập nhật seeding, xem bracket, tạo bracket
/// </summary>
[ApiController]
[Route("api/tournaments")]
public class TournamentParticipantsController : ControllerBase
{
    private readonly ILogger<TournamentParticipantsController> _logger;

    public TournamentParticipantsController(ILogger<TournamentParticipantsController> logger)
    {
        _logger = logger;
    }

    /// <summary>
    /// Lấy danh sách vận động viên tham gia giải đấu
    /// </summary>
    /// <param name="id">ID giải đấu</param>
    /// <returns>32 VĐV</returns>
    [HttpGet("{id}/participants")]
    public async Task<ActionResult<ApiResponse<IEnumerable<ParticipantDto>>>> GetParticipants(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            // Mock 32 vận động viên
            var participants = Enumerable.Range(1, 32).Select(i => new ParticipantDto
            {
                Id = Guid.NewGuid(),
                TournamentId = id,
                UserId = Guid.NewGuid(),
                UserName = $"Nguyễn Văn {(char)('A' + (i - 1) % 26)}",
                UserPhone = $"090{1000000 + i:D7}",
                SeedNumber = i,
                PaymentCompleted = true,
                RegisteredAt = DateTime.UtcNow.AddDays(-20 + i)
            }).ToList();

            return Ok(new ApiResponse<IEnumerable<ParticipantDto>>
            {
                Success = true,
                Message = "Lấy danh sách 32 vận động viên thành công",
                Data = participants
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy danh sách vận động viên giải đấu {TournamentId}", id);
            return StatusCode(500, new ApiResponse<IEnumerable<ParticipantDto>>
            {
                Success = false,
                Message = "Lỗi hệ thống"
            });
        }
    }

    /// <summary>
    /// Đăng ký tham gia giải đấu
    /// </summary>
    /// <param name="id">ID giải đấu</param>
    /// <param name="dto">Thông tin đăng ký (500k fee, payment)</param>
    [HttpPost("{id}/register")]
    public async Task<ActionResult<ApiResponse<ParticipantDto>>> RegisterParticipant(Guid id, [FromBody] RegisterParticipantDto dto)
    {
        try
        {
            await Task.CompletedTask;
            var participant = new ParticipantDto
            {
                Id = Guid.NewGuid(),
                TournamentId = id,
                UserId = dto.UserId,
                UserName = "Nguyễn Văn A",
                UserPhone = "0901234567",
                SeedNumber = null, // Chưa có seeding
                PaymentCompleted = true, // Đã thanh toán 500k
                RegisteredAt = DateTime.UtcNow
            };

            _logger.LogInformation("Đăng ký VĐV {UserId} vào giải đấu {TournamentId}", dto.UserId, id);

            return CreatedAtAction(nameof(GetParticipants), new { id }, new ApiResponse<ParticipantDto>
            {
                Success = true,
                Message = "Đăng ký tham gia giải đấu thành công. Phí tham gia: 500,000đ",
                Data = participant
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi đăng ký vận động viên vào giải đấu {TournamentId}", id);
            return StatusCode(500, new ApiResponse<ParticipantDto>
            {
                Success = false,
                Message = "Lỗi hệ thống khi đăng ký tham gia"
            });
        }
    }

    /// <summary>
    /// Xóa vận động viên khỏi giải đấu
    /// </summary>
    [HttpDelete("{id}/participants/{participantId}")]
    public async Task<ActionResult<ApiResponse<object>>> RemoveParticipant(Guid id, Guid participantId)
    {
        try
        {
            await Task.CompletedTask;
            _logger.LogInformation("Xóa VĐV {ParticipantId} khỏi giải đấu {TournamentId}", participantId, id);

            return Ok(new ApiResponse<object>
            {
                Success = true,
                Message = "Xóa vận động viên khỏi giải đấu thành công",
                Data = new { tournamentId = id, participantId }
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi xóa VĐV {ParticipantId}", participantId);
            return StatusCode(500, new ApiResponse<object>
            {
                Success = false,
                Message = "Lỗi hệ thống"
            });
        }
    }

    /// <summary>
    /// Cập nhật seeding cho vận động viên
    /// </summary>
    [HttpPut("{id}/participants/{participantId}/seed")]
    public async Task<ActionResult<ApiResponse<ParticipantDto>>> UpdateSeed(Guid id, Guid participantId, [FromBody] UpdateSeedDto dto)
    {
        try
        {
            await Task.CompletedTask;
            var participant = new ParticipantDto
            {
                Id = participantId,
                TournamentId = id,
                UserId = Guid.NewGuid(),
                UserName = "Nguyễn Văn A",
                UserPhone = "0901234567",
                SeedNumber = dto.SeedNumber,
                PaymentCompleted = true,
                RegisteredAt = DateTime.UtcNow.AddDays(-10)
            };

            _logger.LogInformation("Cập nhật seed {SeedNumber} cho VĐV {ParticipantId}", dto.SeedNumber, participantId);

            return Ok(new ApiResponse<ParticipantDto>
            {
                Success = true,
                Message = $"Cập nhật seeding #{dto.SeedNumber} thành công",
                Data = participant
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi cập nhật seeding cho VĐV {ParticipantId}", participantId);
            return StatusCode(500, new ApiResponse<ParticipantDto>
            {
                Success = false,
                Message = "Lỗi hệ thống"
            });
        }
    }

    /// <summary>
    /// Xem bảng đấu (bracket)
    /// Hỗ trợ 3 loại: Single/Double Elimination, Round Robin
    /// </summary>
    [HttpGet("{id}/bracket")]
    public async Task<ActionResult<ApiResponse<BracketDto>>> GetBracket(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            // Mock bracket Single Elimination với 32 VĐV
            var bracket = new BracketDto
            {
                TournamentId = id,
                Format = TournamentFormat.SingleElimination,
                Rounds = new List<RoundDto>
                {
                    new RoundDto
                    {
                        RoundNumber = 1,
                        RoundName = "Vòng 1/16",
                        Matches = Enumerable.Range(1, 16).Select(i => new MatchDto
                        {
                            Id = Guid.NewGuid(),
                            TournamentId = id,
                            RoundNumber = 1,
                            MatchNumber = i,
                            Participant1Name = $"VĐV {i * 2 - 1}",
                            Participant2Name = $"VĐV {i * 2}",
                            Status = MatchStatus.Completed,
                            WinnerName = $"VĐV {i * 2 - 1}"
                        }).ToList()
                    },
                    new RoundDto
                    {
                        RoundNumber = 2,
                        RoundName = "Vòng 1/8",
                        Matches = Enumerable.Range(1, 8).Select(i => new MatchDto
                        {
                            Id = Guid.NewGuid(),
                            TournamentId = id,
                            RoundNumber = 2,
                            MatchNumber = i,
                            Status = MatchStatus.Scheduled
                        }).ToList()
                    },
                    new RoundDto
                    {
                        RoundNumber = 3,
                        RoundName = "Tứ kết",
                        Matches = Enumerable.Range(1, 4).Select(i => new MatchDto
                        {
                            Id = Guid.NewGuid(),
                            TournamentId = id,
                            RoundNumber = 3,
                            MatchNumber = i,
                            Status = MatchStatus.Scheduled
                        }).ToList()
                    },
                    new RoundDto
                    {
                        RoundNumber = 4,
                        RoundName = "Bán kết",
                        Matches = Enumerable.Range(1, 2).Select(i => new MatchDto
                        {
                            Id = Guid.NewGuid(),
                            TournamentId = id,
                            RoundNumber = 4,
                            MatchNumber = i,
                            Status = MatchStatus.Scheduled
                        }).ToList()
                    },
                    new RoundDto
                    {
                        RoundNumber = 5,
                        RoundName = "Chung kết",
                        Matches = new List<MatchDto>
                        {
                            new MatchDto
                            {
                                Id = Guid.NewGuid(),
                                TournamentId = id,
                                RoundNumber = 5,
                                MatchNumber = 1,
                                Status = MatchStatus.Scheduled
                            }
                        }
                    }
                }
            };

            return Ok(new ApiResponse<BracketDto>
            {
                Success = true,
                Message = "Lấy bảng đấu thành công",
                Data = bracket
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy bracket giải đấu {TournamentId}", id);
            return StatusCode(500, new ApiResponse<BracketDto>
            {
                Success = false,
                Message = "Lỗi hệ thống"
            });
        }
    }

    /// <summary>
    /// Tạo bảng đấu tự động
    /// Thuật toán: Single/Double Elimination hoặc Round Robin
    /// </summary>
    [HttpPost("{id}/bracket/generate")]
    public async Task<ActionResult<ApiResponse<BracketDto>>> GenerateBracket(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            // Tạo bracket tự động dựa trên seeding
            var bracket = new BracketDto
            {
                TournamentId = id,
                Format = TournamentFormat.SingleElimination,
                Rounds = new List<RoundDto>()
            };

            // Thuật toán: 32 VĐV → 5 vòng (16, 8, 4, 2, 1)
            int totalRounds = 5;
            int matchesInRound = 16;

            for (int round = 1; round <= totalRounds; round++)
            {
                bracket.Rounds.Add(new RoundDto
                {
                    RoundNumber = round,
                    RoundName = GetRoundName(round, totalRounds),
                    Matches = Enumerable.Range(1, matchesInRound).Select(m => new MatchDto
                    {
                        Id = Guid.NewGuid(),
                        TournamentId = id,
                        RoundNumber = round,
                        MatchNumber = m,
                        Status = MatchStatus.Scheduled
                    }).ToList()
                });

                matchesInRound /= 2;
            }

            _logger.LogInformation("Tạo bracket tự động cho giải đấu {TournamentId}", id);

            return Ok(new ApiResponse<BracketDto>
            {
                Success = true,
                Message = "Tạo bảng đấu thành công với 31 trận (5 vòng)",
                Data = bracket
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi tạo bracket giải đấu {TournamentId}", id);
            return StatusCode(500, new ApiResponse<BracketDto>
            {
                Success = false,
                Message = "Lỗi hệ thống khi tạo bảng đấu"
            });
        }
    }

    private string GetRoundName(int round, int totalRounds)
    {
        return (totalRounds - round) switch
        {
            0 => "Chung kết",
            1 => "Bán kết",
            2 => "Tứ kết",
            3 => "Vòng 1/8",
            4 => "Vòng 1/16",
            _ => $"Vòng {round}"
        };
    }
}

using Microsoft.AspNetCore.Mvc;
using CMS.Core.Enums;
using CMS.Application.DTOs;
using CMS.Application.DTOs.Common;

namespace CMS.API.Controllers;

/// <summary>
/// Controller quản lý trận đấu trong giải đấu
/// 7 endpoints: danh sách trận đấu, chi tiết, cập nhật tỷ số, hoàn thành, lịch thi đấu, bảng xếp hạng, kết quả
/// </summary>
[ApiController]
[Route("api")]
public class MatchesController : ControllerBase
{
    private readonly ILogger<MatchesController> _logger;

    public MatchesController(ILogger<MatchesController> logger)
    {
        _logger = logger;
    }

    /// <summary>
    /// Lấy tất cả trận đấu của giải đấu
    /// </summary>
    /// <param name="id">ID giải đấu</param>
    /// <returns>31 trận đấu (Single Elimination với 32 VĐV)</returns>
    [HttpGet("tournaments/{id}/matches")]
    public async Task<ActionResult<ApiResponse<IEnumerable<MatchDto>>>> GetMatches(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            // Mock 31 trận đấu
            var matches = new List<MatchDto>();

            // Vòng 1: 16 trận
            for (int i = 1; i <= 16; i++)
            {
                matches.Add(new MatchDto
                {
                    Id = Guid.NewGuid(),
                    TournamentId = id,
                    RoundNumber = 1,
                    MatchNumber = i,
                    Participant1Name = $"VĐV Seed {i * 2 - 1}",
                    Participant2Name = $"VĐV Seed {i * 2}",
                    Participant1Score = 11,
                    Participant2Score = 7,
                    Status = MatchStatus.Completed,
                    WinnerName = $"VĐV Seed {i * 2 - 1}",
                    ScheduledTime = DateTime.UtcNow.AddDays(-2).AddHours(i),
                    CourtName = $"Sân {(i % 4) + 1}"
                });
            }

            // Vòng 2: 8 trận
            for (int i = 1; i <= 8; i++)
            {
                matches.Add(new MatchDto
                {
                    Id = Guid.NewGuid(),
                    TournamentId = id,
                    RoundNumber = 2,
                    MatchNumber = i,
                    Status = MatchStatus.InProgress,
                    ScheduledTime = DateTime.UtcNow.AddHours(i),
                    CourtName = $"Sân {(i % 4) + 1}"
                });
            }

            // Vòng 3-5: 7 trận
            for (int i = 1; i <= 7; i++)
            {
                matches.Add(new MatchDto
                {
                    Id = Guid.NewGuid(),
                    TournamentId = id,
                    RoundNumber = 3 + (i - 1) / 4,
                    MatchNumber = ((i - 1) % 4) + 1,
                    Status = MatchStatus.Scheduled,
                    ScheduledTime = DateTime.UtcNow.AddDays(1).AddHours(i),
                    CourtName = "Sân chính"
                });
            }

            return Ok(new ApiResponse<IEnumerable<MatchDto>>
            {
                Success = true,
                Message = "Lấy 31 trận đấu thành công",
                Data = matches
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy danh sách trận đấu giải {TournamentId}", id);
            return StatusCode(500, new ApiResponse<IEnumerable<MatchDto>>
            {
                Success = false,
                Message = "Lỗi hệ thống"
            });
        }
    }

    /// <summary>
    /// Lấy chi tiết một trận đấu
    /// </summary>
    [HttpGet("matches/{matchId}")]
    public async Task<ActionResult<ApiResponse<MatchDto>>> GetMatchById(Guid matchId)
    {
        try
        {
            await Task.CompletedTask;
            var match = new MatchDto
            {
                Id = matchId,
                TournamentId = Guid.NewGuid(),
                RoundNumber = 1,
                MatchNumber = 1,
                Participant1Id = Guid.NewGuid(),
                Participant1Name = "Nguyễn Văn A (Seed #1)",
                Participant2Id = Guid.NewGuid(),
                Participant2Name = "Trần Văn B (Seed #32)",
                Participant1Score = 11,
                Participant2Score = 7,
                WinnerId = Guid.NewGuid(),
                WinnerName = "Nguyễn Văn A",
                Status = MatchStatus.Completed,
                ScheduledTime = DateTime.UtcNow.AddDays(-1),
                CourtId = Guid.NewGuid(),
                CourtName = "Sân số 1"
            };

            return Ok(new ApiResponse<MatchDto>
            {
                Success = true,
                Message = "Lấy chi tiết trận đấu thành công",
                Data = match
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy chi tiết trận đấu {MatchId}", matchId);
            return StatusCode(500, new ApiResponse<MatchDto>
            {
                Success = false,
                Message = "Lỗi hệ thống"
            });
        }
    }

    /// <summary>
    /// Cập nhật tỷ số trận đấu (live scoring)
    /// </summary>
    [HttpPut("matches/{matchId}/score")]
    public async Task<ActionResult<ApiResponse<MatchDto>>> UpdateScore(Guid matchId, [FromBody] UpdateScoreDto dto)
    {
        try
        {
            await Task.CompletedTask;
            var match = new MatchDto
            {
                Id = matchId,
                TournamentId = Guid.NewGuid(),
                RoundNumber = 2,
                MatchNumber = 3,
                Participant1Name = "Nguyễn Văn A",
                Participant2Name = "Trần Văn B",
                Participant1Score = dto.Participant1Score,
                Participant2Score = dto.Participant2Score,
                Status = MatchStatus.InProgress,
                ScheduledTime = DateTime.UtcNow,
                CourtName = "Sân số 2"
            };

            _logger.LogInformation("Cập nhật tỷ số trận đấu {MatchId}: {Score1}-{Score2}",
                matchId, dto.Participant1Score, dto.Participant2Score);

            return Ok(new ApiResponse<MatchDto>
            {
                Success = true,
                Message = $"Cập nhật tỷ số thành công: {dto.Participant1Score}-{dto.Participant2Score}",
                Data = match
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi cập nhật tỷ số trận đấu {MatchId}", matchId);
            return StatusCode(500, new ApiResponse<MatchDto>
            {
                Success = false,
                Message = "Lỗi hệ thống"
            });
        }
    }

    /// <summary>
    /// Hoàn thành trận đấu
    /// </summary>
    [HttpPost("matches/{matchId}/complete")]
    public async Task<ActionResult<ApiResponse<MatchDto>>> CompleteMatch(Guid matchId)
    {
        try
        {
            await Task.CompletedTask;
            var match = new MatchDto
            {
                Id = matchId,
                TournamentId = Guid.NewGuid(),
                RoundNumber = 1,
                MatchNumber = 5,
                Participant1Name = "Nguyễn Văn C",
                Participant2Name = "Trần Văn D",
                Participant1Score = 11,
                Participant2Score = 9,
                WinnerName = "Nguyễn Văn C",
                Status = MatchStatus.Completed,
                ScheduledTime = DateTime.UtcNow,
                CourtName = "Sân số 3"
            };

            _logger.LogInformation("Hoàn thành trận đấu {MatchId}", matchId);

            return Ok(new ApiResponse<MatchDto>
            {
                Success = true,
                Message = "Hoàn thành trận đấu thành công",
                Data = match
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi hoàn thành trận đấu {MatchId}", matchId);
            return StatusCode(500, new ApiResponse<MatchDto>
            {
                Success = false,
                Message = "Lỗi hệ thống"
            });
        }
    }

    /// <summary>
    /// Lấy lịch thi đấu theo ngày
    /// </summary>
    [HttpGet("tournaments/{id}/schedule")]
    public async Task<ActionResult<ApiResponse<IEnumerable<MatchScheduleDto>>>> GetSchedule(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            var schedule = new List<MatchScheduleDto>
            {
                new MatchScheduleDto
                {
                    Date = DateTime.UtcNow.Date,
                    Matches = Enumerable.Range(1, 8).Select(i => new MatchDto
                    {
                        Id = Guid.NewGuid(),
                        TournamentId = id,
                        RoundNumber = 2,
                        MatchNumber = i,
                        ScheduledTime = DateTime.UtcNow.Date.AddHours(9 + i),
                        Status = MatchStatus.Scheduled,
                        CourtName = $"Sân {(i % 4) + 1}"
                    }).ToList()
                },
                new MatchScheduleDto
                {
                    Date = DateTime.UtcNow.Date.AddDays(1),
                    Matches = Enumerable.Range(1, 4).Select(i => new MatchDto
                    {
                        Id = Guid.NewGuid(),
                        TournamentId = id,
                        RoundNumber = 3,
                        MatchNumber = i,
                        ScheduledTime = DateTime.UtcNow.Date.AddDays(1).AddHours(10 + i * 2),
                        Status = MatchStatus.Scheduled,
                        CourtName = "Sân chính"
                    }).ToList()
                }
            };

            return Ok(new ApiResponse<IEnumerable<MatchScheduleDto>>
            {
                Success = true,
                Message = "Lấy lịch thi đấu thành công",
                Data = schedule
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy lịch thi đấu giải {TournamentId}", id);
            return StatusCode(500, new ApiResponse<IEnumerable<MatchScheduleDto>>
            {
                Success = false,
                Message = "Lỗi hệ thống"
            });
        }
    }

    /// <summary>
    /// Lấy bảng xếp hạng hiện tại (cho Round Robin)
    /// </summary>
    [HttpGet("tournaments/{id}/standings")]
    public async Task<ActionResult<ApiResponse<IEnumerable<StandingDto>>>> GetStandings(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            var standings = Enumerable.Range(1, 32).Select(i => new StandingDto
            {
                ParticipantId = Guid.NewGuid(),
                ParticipantName = $"VĐV {i}",
                MatchesPlayed = 4 - (i - 1) / 8,
                Wins = 4 - (i - 1) / 8,
                Losses = 0,
                Points = (4 - (i - 1) / 8) * 3, // 3 điểm mỗi trận thắng
                Rank = i
            }).ToList();

            return Ok(new ApiResponse<IEnumerable<StandingDto>>
            {
                Success = true,
                Message = "Lấy bảng xếp hạng thành công",
                Data = standings
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy bảng xếp hạng giải {TournamentId}", id);
            return StatusCode(500, new ApiResponse<IEnumerable<StandingDto>>
            {
                Success = false,
                Message = "Lỗi hệ thống"
            });
        }
    }

    /// <summary>
    /// Lấy kết quả cuối cùng của giải đấu
    /// </summary>
    /// <returns>Vô địch 🥇, Á quân 🥈, Hạng ba 🥉</returns>
    [HttpGet("tournaments/{id}/results")]
    public async Task<ActionResult<ApiResponse<TournamentResultDto>>> GetResults(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            var result = new TournamentResultDto
            {
                TournamentId = id,
                TournamentName = "Giải Pickleball Hà Nội Mở Rộng 2025",
                ChampionId = Guid.NewGuid(),
                ChampionName = "Nguyễn Văn A 🥇",
                RunnerUpId = Guid.NewGuid(),
                RunnerUpName = "Trần Văn B 🥈",
                ThirdPlaceIds = new List<Guid> { Guid.NewGuid(), Guid.NewGuid() },
                ThirdPlaceNames = new List<string> { "Lê Văn C 🥉", "Phạm Văn D 🥉" }
            };

            return Ok(new ApiResponse<TournamentResultDto>
            {
                Success = true,
                Message = "Lấy kết quả giải đấu thành công",
                Data = result
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy kết quả giải {TournamentId}", id);
            return StatusCode(500, new ApiResponse<TournamentResultDto>
            {
                Success = false,
                Message = "Lỗi hệ thống"
            });
        }
    }
}

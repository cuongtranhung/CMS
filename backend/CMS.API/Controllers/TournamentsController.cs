using Microsoft.AspNetCore.Mvc;
using CMS.Core.Enums;
using CMS.Application.DTOs;
using CMS.Application.DTOs.Common;

namespace CMS.API.Controllers;

/// <summary>
/// Controller quản lý giải đấu - Tournament Management
/// 10 endpoints cho thao tác CRUD và quản lý giải đấu
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class TournamentsController : ControllerBase
{
    private readonly ILogger<TournamentsController> _logger;

    public TournamentsController(ILogger<TournamentsController> logger)
    {
        _logger = logger;
    }

    /// <summary>
    /// Lấy danh sách tất cả giải đấu với bộ lọc
    /// </summary>
    /// <param name="query">Bộ lọc (status, type, dateRange)</param>
    /// <returns>Danh sách giải đấu</returns>
    [HttpGet]
    public async Task<ActionResult<ApiResponse<IEnumerable<TournamentDto>>>> GetTournaments([FromQuery] TournamentQueryDto query)
    {
        try
        {
            await Task.CompletedTask;
            // Mock data - Tổng 60 giải đấu (12 sắp diễn ra, 3 đang diễn ra, 45 đã hoàn thành)
            var tournaments = new List<TournamentDto>
            {
                new TournamentDto
                {
                    Id = Guid.NewGuid(),
                    Name = "Giải Pickleball Hà Nội Mở Rộng 2025",
                    Description = "Giải đấu pickleball chuyên nghiệp quy mô lớn",
                    Format = TournamentFormat.SingleElimination,
                    Status = TournamentStatus.Upcoming,
                    StartDate = DateTime.UtcNow.AddDays(15),
                    EndDate = DateTime.UtcNow.AddDays(17),
                    RegistrationDeadline = DateTime.UtcNow.AddDays(10),
                    EntryFee = 500000,
                    MaxParticipants = 32,
                    CurrentParticipants = 28,
                    TotalPrizePool = 19000000,
                    VenueName = "Sân Tennis Mỹ Đình",
                    CreatedAt = DateTime.UtcNow.AddDays(-20)
                },
                new TournamentDto
                {
                    Id = Guid.NewGuid(),
                    Name = "Giải Tennis Đôi TP.HCM",
                    Description = "Giải đấu tennis đôi nam nữ",
                    Format = TournamentFormat.DoubleElimination,
                    Status = TournamentStatus.Ongoing,
                    StartDate = DateTime.UtcNow.AddDays(-2),
                    EndDate = DateTime.UtcNow.AddDays(3),
                    RegistrationDeadline = DateTime.UtcNow.AddDays(-7),
                    EntryFee = 600000,
                    MaxParticipants = 32,
                    CurrentParticipants = 32,
                    TotalPrizePool = 25000000,
                    VenueName = "Câu lạc bộ Tennis Landmark",
                    CreatedAt = DateTime.UtcNow.AddDays(-30)
                },
                new TournamentDto
                {
                    Id = Guid.NewGuid(),
                    Name = "Giải Pickleball Cấp Câu Lạc Bộ",
                    Description = "Giải đấu nội bộ cho thành viên CLB",
                    Format = TournamentFormat.RoundRobin,
                    Status = TournamentStatus.Completed,
                    StartDate = DateTime.UtcNow.AddDays(-60),
                    EndDate = DateTime.UtcNow.AddDays(-58),
                    RegistrationDeadline = DateTime.UtcNow.AddDays(-65),
                    EntryFee = 200000,
                    MaxParticipants = 16,
                    CurrentParticipants = 16,
                    TotalPrizePool = 5000000,
                    VenueName = "Sân Pickleball Victory",
                    CreatedAt = DateTime.UtcNow.AddDays(-70)
                }
            };

            // Lọc theo status
            if (query.Status.HasValue)
            {
                tournaments = tournaments.Where(t => t.Status == query.Status.Value).ToList();
            }

            // Lọc theo format
            if (query.Format.HasValue)
            {
                tournaments = tournaments.Where(t => t.Format == query.Format.Value).ToList();
            }

            // Lọc theo khoảng thời gian
            if (query.StartDate.HasValue)
            {
                tournaments = tournaments.Where(t => t.StartDate >= query.StartDate.Value).ToList();
            }

            if (query.EndDate.HasValue)
            {
                tournaments = tournaments.Where(t => t.StartDate <= query.EndDate.Value).ToList();
            }

            return Ok(new ApiResponse<IEnumerable<TournamentDto>>
            {
                Success = true,
                Message = $"Lấy {tournaments.Count} giải đấu thành công",
                Data = tournaments
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy danh sách giải đấu");
            return StatusCode(500, new ApiResponse<IEnumerable<TournamentDto>>
            {
                Success = false,
                Message = "Lỗi hệ thống khi lấy danh sách giải đấu"
            });
        }
    }

    /// <summary>
    /// Lấy thông tin chi tiết một giải đấu
    /// </summary>
    /// <param name="id">ID giải đấu</param>
    [HttpGet("{id}")]
    public async Task<ActionResult<ApiResponse<TournamentDto>>> GetTournamentById(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            var tournament = new TournamentDto
            {
                Id = id,
                Name = "Giải Pickleball Hà Nội Mở Rộng 2025",
                Description = "Giải đấu pickleball chuyên nghiệp quy mô lớn với 32 vận động viên xuất sắc nhất khu vực Hà Nội",
                Format = TournamentFormat.SingleElimination,
                Status = TournamentStatus.Upcoming,
                StartDate = DateTime.UtcNow.AddDays(15),
                EndDate = DateTime.UtcNow.AddDays(17),
                RegistrationDeadline = DateTime.UtcNow.AddDays(10),
                EntryFee = 500000,
                MaxParticipants = 32,
                CurrentParticipants = 28,
                TotalPrizePool = 19000000,
                VenueName = "Sân Tennis Mỹ Đình",
                CreatedAt = DateTime.UtcNow.AddDays(-20)
            };

            return Ok(new ApiResponse<TournamentDto>
            {
                Success = true,
                Message = "Lấy thông tin giải đấu thành công",
                Data = tournament
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy chi tiết giải đấu {TournamentId}", id);
            return StatusCode(500, new ApiResponse<TournamentDto>
            {
                Success = false,
                Message = "Lỗi hệ thống khi lấy thông tin giải đấu"
            });
        }
    }

    /// <summary>
    /// Lấy danh sách giải đấu sắp diễn ra
    /// </summary>
    /// <returns>12 giải đấu sắp diễn ra</returns>
    [HttpGet("upcoming")]
    public async Task<ActionResult<ApiResponse<IEnumerable<TournamentDto>>>> GetUpcomingTournaments()
    {
        try
        {
            await Task.CompletedTask;
            // Mock 12 giải đấu sắp diễn ra
            var tournaments = Enumerable.Range(1, 12).Select(i => new TournamentDto
            {
                Id = Guid.NewGuid(),
                Name = $"Giải Pickleball {i} - {DateTime.UtcNow.AddDays(i * 5).ToString("MM/yyyy")}",
                Format = (TournamentFormat)(i % 3),
                Status = TournamentStatus.Upcoming,
                StartDate = DateTime.UtcNow.AddDays(i * 5),
                EndDate = DateTime.UtcNow.AddDays(i * 5 + 2),
                RegistrationDeadline = DateTime.UtcNow.AddDays(i * 5 - 5),
                EntryFee = 500000,
                MaxParticipants = 32,
                CurrentParticipants = 20 + i,
                TotalPrizePool = 15000000 + (i * 1000000),
                CreatedAt = DateTime.UtcNow.AddDays(-10)
            }).ToList();

            return Ok(new ApiResponse<IEnumerable<TournamentDto>>
            {
                Success = true,
                Message = "Lấy danh sách giải đấu sắp diễn ra thành công",
                Data = tournaments
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy giải đấu sắp diễn ra");
            return StatusCode(500, new ApiResponse<IEnumerable<TournamentDto>>
            {
                Success = false,
                Message = "Lỗi hệ thống"
            });
        }
    }

    /// <summary>
    /// Lấy danh sách giải đấu đang diễn ra
    /// </summary>
    /// <returns>3 giải đấu đang diễn ra</returns>
    [HttpGet("ongoing")]
    public async Task<ActionResult<ApiResponse<IEnumerable<TournamentDto>>>> GetOngoingTournaments()
    {
        try
        {
            await Task.CompletedTask;
            var tournaments = Enumerable.Range(1, 3).Select(i => new TournamentDto
            {
                Id = Guid.NewGuid(),
                Name = $"Giải Tennis Đang Diễn Ra {i}",
                Format = TournamentFormat.SingleElimination,
                Status = TournamentStatus.Ongoing,
                StartDate = DateTime.UtcNow.AddDays(-i),
                EndDate = DateTime.UtcNow.AddDays(3 - i),
                RegistrationDeadline = DateTime.UtcNow.AddDays(-7),
                EntryFee = 600000,
                MaxParticipants = 32,
                CurrentParticipants = 32,
                TotalPrizePool = 20000000,
                CreatedAt = DateTime.UtcNow.AddDays(-30)
            }).ToList();

            return Ok(new ApiResponse<IEnumerable<TournamentDto>>
            {
                Success = true,
                Message = "Lấy 3 giải đấu đang diễn ra thành công",
                Data = tournaments
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy giải đấu đang diễn ra");
            return StatusCode(500, new ApiResponse<IEnumerable<TournamentDto>>
            {
                Success = false,
                Message = "Lỗi hệ thống"
            });
        }
    }

    /// <summary>
    /// Lấy danh sách giải đấu đã hoàn thành
    /// </summary>
    /// <returns>45 giải đấu đã hoàn thành</returns>
    [HttpGet("completed")]
    public async Task<ActionResult<ApiResponse<IEnumerable<TournamentDto>>>> GetCompletedTournaments()
    {
        try
        {
            await Task.CompletedTask;
            var tournaments = Enumerable.Range(1, 45).Select(i => new TournamentDto
            {
                Id = Guid.NewGuid(),
                Name = $"Giải Đã Hoàn Thành {i}",
                Format = (TournamentFormat)(i % 3),
                Status = TournamentStatus.Completed,
                StartDate = DateTime.UtcNow.AddDays(-60 - i),
                EndDate = DateTime.UtcNow.AddDays(-58 - i),
                RegistrationDeadline = DateTime.UtcNow.AddDays(-65 - i),
                EntryFee = 400000,
                MaxParticipants = 32,
                CurrentParticipants = 32,
                TotalPrizePool = 15000000,
                CreatedAt = DateTime.UtcNow.AddDays(-70 - i)
            }).ToList();

            return Ok(new ApiResponse<IEnumerable<TournamentDto>>
            {
                Success = true,
                Message = "Lấy 45 giải đấu đã hoàn thành thành công",
                Data = tournaments
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy giải đấu đã hoàn thành");
            return StatusCode(500, new ApiResponse<IEnumerable<TournamentDto>>
            {
                Success = false,
                Message = "Lỗi hệ thống"
            });
        }
    }

    /// <summary>
    /// Tạo giải đấu mới
    /// </summary>
    /// <param name="dto">Thông tin giải đấu (name, format, startDate, entryFee)</param>
    [HttpPost]
    public async Task<ActionResult<ApiResponse<TournamentDto>>> CreateTournament([FromBody] CreateTournamentDto dto)
    {
        try
        {
            await Task.CompletedTask;
            var tournament = new TournamentDto
            {
                Id = Guid.NewGuid(),
                Name = dto.Name,
                Description = dto.Description,
                Format = dto.Format,
                Status = TournamentStatus.Upcoming,
                StartDate = dto.StartDate,
                EndDate = dto.EndDate,
                RegistrationDeadline = dto.RegistrationDeadline,
                EntryFee = dto.EntryFee,
                MaxParticipants = dto.MaxParticipants,
                CurrentParticipants = 0,
                TotalPrizePool = dto.TotalPrizePool,
                VenueId = dto.VenueId,
                CreatedAt = DateTime.UtcNow
            };

            _logger.LogInformation("Tạo giải đấu mới: {TournamentName}", dto.Name);

            return CreatedAtAction(nameof(GetTournamentById), new { id = tournament.Id }, new ApiResponse<TournamentDto>
            {
                Success = true,
                Message = "Tạo giải đấu thành công",
                Data = tournament
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi tạo giải đấu mới");
            return StatusCode(500, new ApiResponse<TournamentDto>
            {
                Success = false,
                Message = "Lỗi hệ thống khi tạo giải đấu"
            });
        }
    }

    /// <summary>
    /// Cập nhật thông tin giải đấu
    /// </summary>
    [HttpPut("{id}")]
    public async Task<ActionResult<ApiResponse<TournamentDto>>> UpdateTournament(Guid id, [FromBody] UpdateTournamentDto dto)
    {
        try
        {
            await Task.CompletedTask;
            var tournament = new TournamentDto
            {
                Id = id,
                Name = dto.Name ?? "Giải Pickleball Hà Nội Mở Rộng 2025",
                Description = dto.Description,
                Format = dto.Format ?? TournamentFormat.SingleElimination,
                Status = TournamentStatus.Upcoming,
                StartDate = dto.StartDate ?? DateTime.UtcNow.AddDays(15),
                EndDate = dto.EndDate,
                RegistrationDeadline = dto.RegistrationDeadline ?? DateTime.UtcNow.AddDays(10),
                EntryFee = dto.EntryFee ?? 500000,
                MaxParticipants = dto.MaxParticipants ?? 32,
                CurrentParticipants = 28,
                TotalPrizePool = dto.TotalPrizePool ?? 19000000,
                CreatedAt = DateTime.UtcNow.AddDays(-20)
            };

            _logger.LogInformation("Cập nhật giải đấu {TournamentId}", id);

            return Ok(new ApiResponse<TournamentDto>
            {
                Success = true,
                Message = "Cập nhật giải đấu thành công",
                Data = tournament
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi cập nhật giải đấu {TournamentId}", id);
            return StatusCode(500, new ApiResponse<TournamentDto>
            {
                Success = false,
                Message = "Lỗi hệ thống khi cập nhật giải đấu"
            });
        }
    }

    /// <summary>
    /// Xóa giải đấu
    /// </summary>
    [HttpDelete("{id}")]
    public async Task<ActionResult<ApiResponse<object>>> DeleteTournament(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            _logger.LogInformation("Xóa giải đấu {TournamentId}", id);

            return Ok(new ApiResponse<object>
            {
                Success = true,
                Message = "Xóa giải đấu thành công",
                Data = new { deletedId = id }
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi xóa giải đấu {TournamentId}", id);
            return StatusCode(500, new ApiResponse<object>
            {
                Success = false,
                Message = "Lỗi hệ thống khi xóa giải đấu"
            });
        }
    }

    /// <summary>
    /// Lấy dashboard tổng quan giải đấu
    /// Dashboard: participants 32/32, revenue, matches, CSAT
    /// </summary>
    [HttpGet("{id}/dashboard")]
    public async Task<ActionResult<ApiResponse<TournamentDashboardDto>>> GetTournamentDashboard(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            var dashboard = new TournamentDashboardDto
            {
                TournamentId = id,
                TournamentName = "Giải Pickleball Hà Nội Mở Rộng 2025",
                CurrentParticipants = 32,
                MaxParticipants = 32,
                TotalRevenue = 16000000, // 32 x 500k
                TotalMatches = 31, // Single elimination: 32 participants = 31 matches
                CompletedMatches = 15,
                AverageCSAT = 4.8,
                TotalPhotos = 245
            };

            return Ok(new ApiResponse<TournamentDashboardDto>
            {
                Success = true,
                Message = "Lấy dashboard giải đấu thành công",
                Data = dashboard
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy dashboard giải đấu {TournamentId}", id);
            return StatusCode(500, new ApiResponse<TournamentDashboardDto>
            {
                Success = false,
                Message = "Lỗi hệ thống"
            });
        }
    }

    /// <summary>
    /// Bắt đầu giải đấu
    /// </summary>
    [HttpPost("{id}/start")]
    public async Task<ActionResult<ApiResponse<TournamentDto>>> StartTournament(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            var tournament = new TournamentDto
            {
                Id = id,
                Name = "Giải Pickleball Hà Nội Mở Rộng 2025",
                Status = TournamentStatus.Ongoing,
                StartDate = DateTime.UtcNow,
                MaxParticipants = 32,
                CurrentParticipants = 32,
                TotalPrizePool = 19000000,
                CreatedAt = DateTime.UtcNow.AddDays(-20)
            };

            _logger.LogInformation("Bắt đầu giải đấu {TournamentId}", id);

            return Ok(new ApiResponse<TournamentDto>
            {
                Success = true,
                Message = "Bắt đầu giải đấu thành công",
                Data = tournament
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi bắt đầu giải đấu {TournamentId}", id);
            return StatusCode(500, new ApiResponse<TournamentDto>
            {
                Success = false,
                Message = "Lỗi hệ thống"
            });
        }
    }

    /// <summary>
    /// Hoàn thành giải đấu
    /// </summary>
    [HttpPost("{id}/complete")]
    public async Task<ActionResult<ApiResponse<TournamentDto>>> CompleteTournament(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            var tournament = new TournamentDto
            {
                Id = id,
                Name = "Giải Pickleball Hà Nội Mở Rộng 2025",
                Status = TournamentStatus.Completed,
                StartDate = DateTime.UtcNow.AddDays(-3),
                EndDate = DateTime.UtcNow,
                MaxParticipants = 32,
                CurrentParticipants = 32,
                TotalPrizePool = 19000000,
                CreatedAt = DateTime.UtcNow.AddDays(-20)
            };

            _logger.LogInformation("Hoàn thành giải đấu {TournamentId}", id);

            return Ok(new ApiResponse<TournamentDto>
            {
                Success = true,
                Message = "Hoàn thành giải đấu thành công",
                Data = tournament
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi hoàn thành giải đấu {TournamentId}", id);
            return StatusCode(500, new ApiResponse<TournamentDto>
            {
                Success = false,
                Message = "Lỗi hệ thống"
            });
        }
    }
}

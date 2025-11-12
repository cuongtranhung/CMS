using Microsoft.AspNetCore.Mvc;
using CMS.Application.DTOs;
using CMS.Application.DTOs.Common;

namespace CMS.API.Controllers;

/// <summary>
/// Controller quản lý media và phân tích giải đấu
/// 3 endpoints: photo gallery, upload photo, analytics
/// </summary>
[ApiController]
[Route("api/tournaments")]
public class TournamentMediaController : ControllerBase
{
    private readonly ILogger<TournamentMediaController> _logger;

    public TournamentMediaController(ILogger<TournamentMediaController> logger)
    {
        _logger = logger;
    }

    /// <summary>
    /// Lấy thư viện ảnh giải đấu
    /// </summary>
    /// <param name="id">ID giải đấu</param>
    /// <returns>245 photos</returns>
    [HttpGet("{id}/photos")]
    public async Task<ActionResult<ApiResponse<IEnumerable<TournamentPhotoDto>>>> GetPhotos(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            // Mock 245 ảnh
            var photos = Enumerable.Range(1, 245).Select(i => new TournamentPhotoDto
            {
                Id = Guid.NewGuid(),
                TournamentId = id,
                Url = $"https://storage.example.com/tournaments/{id}/photo-{i}.jpg",
                Caption = i % 10 == 0 ? $"Trận chung kết - Ảnh {i}" : $"Hình ảnh giải đấu #{i}",
                UploadedAt = DateTime.UtcNow.AddDays(-10 + (i / 30)),
                UploadedBy = i % 5 == 0 ? "Admin" : "Photographer"
            }).ToList();

            return Ok(new ApiResponse<IEnumerable<TournamentPhotoDto>>
            {
                Success = true,
                Message = "Lấy 245 ảnh giải đấu thành công",
                Data = photos
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy thư viện ảnh giải {TournamentId}", id);
            return StatusCode(500, new ApiResponse<IEnumerable<TournamentPhotoDto>>
            {
                Success = false,
                Message = "Lỗi hệ thống"
            });
        }
    }

    /// <summary>
    /// Upload ảnh giải đấu
    /// </summary>
    /// <param name="id">ID giải đấu</param>
    /// <param name="dto">Thông tin ảnh (url, caption)</param>
    [HttpPost("{id}/photos")]
    public async Task<ActionResult<ApiResponse<TournamentPhotoDto>>> UploadPhoto(Guid id, [FromBody] UploadPhotoDto dto)
    {
        try
        {
            await Task.CompletedTask;
            var photo = new TournamentPhotoDto
            {
                Id = Guid.NewGuid(),
                TournamentId = id,
                Url = dto.Url,
                Caption = dto.Caption,
                UploadedAt = DateTime.UtcNow,
                UploadedBy = "Current User" // Lấy từ context
            };

            _logger.LogInformation("Upload ảnh mới cho giải {TournamentId}", id);

            return CreatedAtAction(nameof(GetPhotos), new { id }, new ApiResponse<TournamentPhotoDto>
            {
                Success = true,
                Message = "Upload ảnh thành công",
                Data = photo
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi upload ảnh cho giải {TournamentId}", id);
            return StatusCode(500, new ApiResponse<TournamentPhotoDto>
            {
                Success = false,
                Message = "Lỗi hệ thống khi upload ảnh"
            });
        }
    }

    /// <summary>
    /// Lấy phân tích chi tiết giải đấu
    /// </summary>
    /// <param name="id">ID giải đấu</param>
    /// <returns>Revenue, CSAT 4.8, participants breakdown, matches by date</returns>
    [HttpGet("{id}/analytics")]
    public async Task<ActionResult<ApiResponse<TournamentAnalyticsDto>>> GetAnalytics(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            var analytics = new TournamentAnalyticsDto
            {
                TournamentId = id,
                TournamentName = "Giải Pickleball Hà Nội Mở Rộng 2025",
                TotalRevenue = 16000000, // 32 VĐV x 500k
                TotalParticipants = 32,
                TotalMatches = 31,
                AverageCSAT = 4.8,
                TotalPhotos = 245,
                ParticipantsBySkillLevel = new Dictionary<string, int>
                {
                    { "Chuyên nghiệp", 8 },
                    { "Nâng cao", 12 },
                    { "Trung bình", 10 },
                    { "Mới bắt đầu", 2 }
                },
                MatchesByDate = new Dictionary<DateTime, int>
                {
                    { DateTime.UtcNow.AddDays(-2).Date, 16 }, // Vòng 1
                    { DateTime.UtcNow.AddDays(-1).Date, 8 },  // Vòng 2
                    { DateTime.UtcNow.Date, 4 },              // Tứ kết
                    { DateTime.UtcNow.AddDays(1).Date, 2 },   // Bán kết
                    { DateTime.UtcNow.AddDays(2).Date, 1 }    // Chung kết
                }
            };

            return Ok(new ApiResponse<TournamentAnalyticsDto>
            {
                Success = true,
                Message = "Lấy phân tích giải đấu thành công",
                Data = analytics
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy phân tích giải {TournamentId}", id);
            return StatusCode(500, new ApiResponse<TournamentAnalyticsDto>
            {
                Success = false,
                Message = "Lỗi hệ thống"
            });
        }
    }
}

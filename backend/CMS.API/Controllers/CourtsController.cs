using Microsoft.AspNetCore.Mvc;
using CMS.Core.Entities;
using CMS.Core.Interfaces;
using CMS.Core.Enums;
using CMS.Application.DTOs;
using CMS.Application.DTOs.Common;

namespace CMS.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CourtsController : ControllerBase
{
    private readonly ICourtRepository _courtRepository;
    private readonly IVenueRepository _venueRepository;
    private readonly ILogger<CourtsController> _logger;

    public CourtsController(
        ICourtRepository courtRepository,
        IVenueRepository venueRepository,
        ILogger<CourtsController> logger)
    {
        _courtRepository = courtRepository;
        _venueRepository = venueRepository;
        _logger = logger;
    }

    /// <summary>
    /// Lấy danh sách tất cả các sân
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<ApiResponse<IEnumerable<CourtDto>>>> GetCourts()
    {
        try
        {
            await Task.CompletedTask;
            var courts = await _courtRepository.GetAllAsync();
            var courtDtos = courts.Select(c => MapToDto(c, null));

            return Ok(ApiResponse<IEnumerable<CourtDto>>.SuccessResponse(courtDtos));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting courts");
            return StatusCode(500, ApiResponse<IEnumerable<CourtDto>>.ErrorResponse("Có lỗi xảy ra khi lấy danh sách sân"));
        }
    }

    /// <summary>
    /// Lấy danh sách sân theo cụm sân
    /// </summary>
    [HttpGet("by-venue/{venueId}")]
    public async Task<ActionResult<ApiResponse<IEnumerable<CourtDto>>>> GetCourtsByVenue(Guid venueId)
    {
        try
        {
            await Task.CompletedTask;
            var venue = await _venueRepository.GetByIdAsync(venueId);
            if (venue == null)
            {
                return NotFound(ApiResponse<IEnumerable<CourtDto>>.ErrorResponse("Không tìm thấy cụm sân"));
            }

            var courts = await _courtRepository.GetCourtsByVenueAsync(venueId);
            var courtDtos = courts.Select(c => MapToDto(c, venue.Name));

            return Ok(ApiResponse<IEnumerable<CourtDto>>.SuccessResponse(courtDtos));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting courts by venue: {VenueId}", venueId);
            return StatusCode(500, ApiResponse<IEnumerable<CourtDto>>.ErrorResponse("Có lỗi xảy ra khi lấy danh sách sân"));
        }
    }

    /// <summary>
    /// Kiểm tra sân trống trong khoảng thời gian
    /// </summary>
    [HttpPost("available")]
    public async Task<ActionResult<ApiResponse<IEnumerable<CourtDto>>>> GetAvailableCourts([FromBody] CourtAvailabilityQueryDto query)
    {
        try
        {
            await Task.CompletedTask;
            var venue = await _venueRepository.GetByIdAsync(query.VenueId);
            if (venue == null)
            {
                return NotFound(ApiResponse<IEnumerable<CourtDto>>.ErrorResponse("Không tìm thấy cụm sân"));
            }

            var courts = await _courtRepository.GetAvailableCourtsAsync(query.VenueId, query.StartTime, query.EndTime);
            var courtDtos = courts.Select(c => MapToDto(c, venue.Name));

            return Ok(ApiResponse<IEnumerable<CourtDto>>.SuccessResponse(courtDtos));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting available courts");
            return StatusCode(500, ApiResponse<IEnumerable<CourtDto>>.ErrorResponse("Có lỗi xảy ra khi kiểm tra sân trống"));
        }
    }

    /// <summary>
    /// Lấy danh sách sân theo trạng thái
    /// </summary>
    [HttpGet("by-status/{status}")]
    public async Task<ActionResult<ApiResponse<IEnumerable<CourtDto>>>> GetCourtsByStatus(CourtStatus status)
    {
        try
        {
            await Task.CompletedTask;
            var courts = await _courtRepository.GetCourtsByStatusAsync(status);
            var courtDtos = courts.Select(c => MapToDto(c, c.Venue?.Name));

            return Ok(ApiResponse<IEnumerable<CourtDto>>.SuccessResponse(courtDtos));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting courts by status: {Status}", status);
            return StatusCode(500, ApiResponse<IEnumerable<CourtDto>>.ErrorResponse("Có lỗi xảy ra khi lấy danh sách sân"));
        }
    }

    /// <summary>
    /// Lấy thông tin chi tiết một sân
    /// </summary>
    [HttpGet("{id}")]
    public async Task<ActionResult<ApiResponse<CourtDto>>> GetCourt(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            var court = await _courtRepository.GetByIdAsync(id);

            if (court == null)
            {
                return NotFound(ApiResponse<CourtDto>.ErrorResponse("Không tìm thấy sân"));
            }

            var venue = await _venueRepository.GetByIdAsync(court.VenueId);

            return Ok(ApiResponse<CourtDto>.SuccessResponse(MapToDto(court, venue?.Name)));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting court: {CourtId}", id);
            return StatusCode(500, ApiResponse<CourtDto>.ErrorResponse("Có lỗi xảy ra khi lấy thông tin sân"));
        }
    }

    /// <summary>
    /// Tạo mới một sân
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<ApiResponse<CourtDto>>> CreateCourt([FromBody] CreateCourtDto createDto)
    {
        try
        {
            await Task.CompletedTask;
            var venue = await _venueRepository.GetByIdAsync(createDto.VenueId);
            if (venue == null)
            {
                return NotFound(ApiResponse<CourtDto>.ErrorResponse("Không tìm thấy cụm sân"));
            }

            var court = new Court
            {
                TenantId = Guid.Parse("11111111-1111-1111-1111-111111111111"), // TODO: Get from user context
                VenueId = createDto.VenueId,
                Name = createDto.Name,
                DisplayOrder = 0, // Auto increment or from DTO
                SportType = createDto.SportType,
                CourtSurface = createDto.CourtSurface,
                Status = "available"
                // Ignored properties not set (CourtNumber, HasLighting, IsIndoor, MaxPlayers, Features)
            };

            var createdCourt = await _courtRepository.AddAsync(court);

            return CreatedAtAction(
                nameof(GetCourt),
                new { id = createdCourt.Id },
                ApiResponse<CourtDto>.SuccessResponse(MapToDto(createdCourt, venue.Name), "Tạo sân thành công")
            );
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating court");
            return StatusCode(500, ApiResponse<CourtDto>.ErrorResponse("Có lỗi xảy ra khi tạo sân"));
        }
    }

    /// <summary>
    /// Cập nhật thông tin sân
    /// </summary>
    [HttpPut("{id}")]
    public async Task<ActionResult<ApiResponse<CourtDto>>> UpdateCourt(Guid id, [FromBody] UpdateCourtDto updateDto)
    {
        try
        {
            await Task.CompletedTask;
            var court = await _courtRepository.GetByIdAsync(id);

            if (court == null)
            {
                return NotFound(ApiResponse<CourtDto>.ErrorResponse("Không tìm thấy sân"));
            }

            // Only update properties that exist in database
            court.Name = updateDto.Name;
            court.SportType = updateDto.SportType;
            court.CourtSurface = updateDto.CourtSurface;
            court.Status = updateDto.Status;

            // Properties below are ignored in CourtConfiguration (not in DB)
            // court.CourtNumber = updateDto.CourtNumber;
            // court.HasLighting = updateDto.HasLighting;
            // court.IsIndoor = updateDto.IsIndoor;
            // court.MaxPlayers = updateDto.MaxPlayers;
            // court.Features = updateDto.Features;

            await _courtRepository.UpdateAsync(court);

            var venue = await _venueRepository.GetByIdAsync(court.VenueId);

            return Ok(ApiResponse<CourtDto>.SuccessResponse(MapToDto(court, venue?.Name), "Cập nhật sân thành công"));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating court: {CourtId}", id);
            return StatusCode(500, ApiResponse<CourtDto>.ErrorResponse("Có lỗi xảy ra khi cập nhật sân"));
        }
    }

    /// <summary>
    /// Cập nhật trạng thái sân
    /// </summary>
    [HttpPatch("{id}/status")]
    public async Task<ActionResult<ApiResponse<CourtDto>>> UpdateCourtStatus(Guid id, [FromBody] CourtStatus status)
    {
        try
        {
            await Task.CompletedTask;
            var court = await _courtRepository.GetByIdAsync(id);

            if (court == null)
            {
                return NotFound(ApiResponse<CourtDto>.ErrorResponse("Không tìm thấy sân"));
            }

            await _courtRepository.UpdateCourtStatusAsync(id, status);

            court.Status = status.ToString().ToLower();
            var venue = await _venueRepository.GetByIdAsync(court.VenueId);

            return Ok(ApiResponse<CourtDto>.SuccessResponse(MapToDto(court, venue?.Name), "Cập nhật trạng thái sân thành công"));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating court status: {CourtId}", id);
            return StatusCode(500, ApiResponse<CourtDto>.ErrorResponse("Có lỗi xảy ra khi cập nhật trạng thái sân"));
        }
    }

    /// <summary>
    /// Xóa sân (soft delete)
    /// </summary>
    [HttpDelete("{id}")]
    public async Task<ActionResult<ApiResponse<bool>>> DeleteCourt(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            var exists = await _courtRepository.ExistsAsync(id);

            if (!exists)
            {
                return NotFound(ApiResponse<bool>.ErrorResponse("Không tìm thấy sân"));
            }

            await _courtRepository.DeleteAsync(id);

            return Ok(ApiResponse<bool>.SuccessResponse(true, "Xóa sân thành công"));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting court: {CourtId}", id);
            return StatusCode(500, ApiResponse<bool>.ErrorResponse("Có lỗi xảy ra khi xóa sân"));
        }
    }

    private static CourtDto MapToDto(Court court, string? venueName)
    {
        return new CourtDto
        {
            Id = court.Id,
            VenueId = court.VenueId,
            VenueName = venueName ?? string.Empty,
            Name = court.Name,
            CourtNumber = court.CourtNumber,
            SportType = court.SportType,
            CourtSurface = court.CourtSurface,
            Status = court.Status,
            HasLighting = court.HasLighting,
            IsIndoor = court.IsIndoor,
            MaxPlayers = court.MaxPlayers,
            Features = court.Features,
            CreatedAt = court.CreatedAt,
            UpdatedAt = court.UpdatedAt
        };
    }
}

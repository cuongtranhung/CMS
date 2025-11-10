using Microsoft.AspNetCore.Mvc;
using CMS.Core.Entities;
using CMS.Core.Interfaces;
using CMS.Application.DTOs;
using CMS.Application.DTOs.Common;

namespace CMS.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class VenuesController : ControllerBase
{
    private readonly IVenueRepository _venueRepository;
    private readonly ILogger<VenuesController> _logger;

    public VenuesController(IVenueRepository venueRepository, ILogger<VenuesController> logger)
    {
        _venueRepository = venueRepository;
        _logger = logger;
    }

    /// <summary>
    /// Lấy danh sách tất cả các cụm sân
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<ApiResponse<IEnumerable<VenueDto>>>> GetVenues()
    {
        try
        {
            var venues = await _venueRepository.GetAllAsync();
            var venueDtos = venues.Select(MapToDto);

            return Ok(ApiResponse<IEnumerable<VenueDto>>.SuccessResponse(venueDtos));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting venues");
            return StatusCode(500, ApiResponse<IEnumerable<VenueDto>>.ErrorResponse("Có lỗi xảy ra khi lấy danh sách cụm sân"));
        }
    }

    /// <summary>
    /// Lấy danh sách cụm sân theo thành phố
    /// </summary>
    [HttpGet("by-city/{city}")]
    public async Task<ActionResult<ApiResponse<IEnumerable<VenueDto>>>> GetVenuesByCity(string city)
    {
        try
        {
            var venues = await _venueRepository.GetVenuesByCityAsync(city);
            var venueDtos = venues.Select(MapToDto);

            return Ok(ApiResponse<IEnumerable<VenueDto>>.SuccessResponse(venueDtos));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting venues by city: {City}", city);
            return StatusCode(500, ApiResponse<IEnumerable<VenueDto>>.ErrorResponse("Có lỗi xảy ra khi lấy danh sách cụm sân"));
        }
    }

    /// <summary>
    /// Lấy danh sách cụm sân đang hoạt động
    /// </summary>
    [HttpGet("active")]
    public async Task<ActionResult<ApiResponse<IEnumerable<VenueDto>>>> GetActiveVenues()
    {
        try
        {
            var venues = await _venueRepository.GetActiveVenuesAsync();
            var venueDtos = venues.Select(MapToDto);

            return Ok(ApiResponse<IEnumerable<VenueDto>>.SuccessResponse(venueDtos));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting active venues");
            return StatusCode(500, ApiResponse<IEnumerable<VenueDto>>.ErrorResponse("Có lỗi xảy ra khi lấy danh sách cụm sân"));
        }
    }

    /// <summary>
    /// Lấy thông tin chi tiết một cụm sân
    /// </summary>
    [HttpGet("{id}")]
    public async Task<ActionResult<ApiResponse<VenueDto>>> GetVenue(Guid id)
    {
        try
        {
            var venue = await _venueRepository.GetByIdAsync(id);

            if (venue == null)
            {
                return NotFound(ApiResponse<VenueDto>.ErrorResponse("Không tìm thấy cụm sân"));
            }

            return Ok(ApiResponse<VenueDto>.SuccessResponse(MapToDto(venue)));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting venue: {VenueId}", id);
            return StatusCode(500, ApiResponse<VenueDto>.ErrorResponse("Có lỗi xảy ra khi lấy thông tin cụm sân"));
        }
    }

    /// <summary>
    /// Lấy thông tin cụm sân kèm danh sách sân
    /// </summary>
    [HttpGet("{id}/with-courts")]
    public async Task<ActionResult<ApiResponse<VenueDto>>> GetVenueWithCourts(Guid id)
    {
        try
        {
            var venue = await _venueRepository.GetVenueWithCourtsAsync(id);

            if (venue == null)
            {
                return NotFound(ApiResponse<VenueDto>.ErrorResponse("Không tìm thấy cụm sân"));
            }

            return Ok(ApiResponse<VenueDto>.SuccessResponse(MapToDto(venue)));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting venue with courts: {VenueId}", id);
            return StatusCode(500, ApiResponse<VenueDto>.ErrorResponse("Có lỗi xảy ra khi lấy thông tin cụm sân"));
        }
    }

    /// <summary>
    /// Tạo mới một cụm sân
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<ApiResponse<VenueDto>>> CreateVenue([FromBody] CreateVenueDto createDto)
    {
        try
        {
            var venue = new Venue
            {
                Name = createDto.Name,
                Address = createDto.Address,
                City = createDto.City,
                District = createDto.District,
                Phone = createDto.Phone,
                Email = createDto.Email,
                Latitude = createDto.Latitude,
                Longitude = createDto.Longitude,
                Description = createDto.Description,
                LogoUrl = createDto.LogoUrl,
                OpeningTime = createDto.OpeningTime,
                ClosingTime = createDto.ClosingTime,
                IsActive = true
            };

            var createdVenue = await _venueRepository.AddAsync(venue);

            return CreatedAtAction(
                nameof(GetVenue),
                new { id = createdVenue.Id },
                ApiResponse<VenueDto>.SuccessResponse(MapToDto(createdVenue), "Tạo cụm sân thành công")
            );
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating venue");
            return StatusCode(500, ApiResponse<VenueDto>.ErrorResponse("Có lỗi xảy ra khi tạo cụm sân"));
        }
    }

    /// <summary>
    /// Cập nhật thông tin cụm sân
    /// </summary>
    [HttpPut("{id}")]
    public async Task<ActionResult<ApiResponse<VenueDto>>> UpdateVenue(Guid id, [FromBody] UpdateVenueDto updateDto)
    {
        try
        {
            var venue = await _venueRepository.GetByIdAsync(id);

            if (venue == null)
            {
                return NotFound(ApiResponse<VenueDto>.ErrorResponse("Không tìm thấy cụm sân"));
            }

            venue.Name = updateDto.Name;
            venue.Address = updateDto.Address;
            venue.City = updateDto.City;
            venue.District = updateDto.District;
            venue.Phone = updateDto.Phone;
            venue.Email = updateDto.Email;
            venue.Latitude = updateDto.Latitude;
            venue.Longitude = updateDto.Longitude;
            venue.Description = updateDto.Description;
            venue.LogoUrl = updateDto.LogoUrl;
            venue.OpeningTime = updateDto.OpeningTime;
            venue.ClosingTime = updateDto.ClosingTime;
            venue.IsActive = updateDto.IsActive;

            await _venueRepository.UpdateAsync(venue);

            return Ok(ApiResponse<VenueDto>.SuccessResponse(MapToDto(venue), "Cập nhật cụm sân thành công"));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating venue: {VenueId}", id);
            return StatusCode(500, ApiResponse<VenueDto>.ErrorResponse("Có lỗi xảy ra khi cập nhật cụm sân"));
        }
    }

    /// <summary>
    /// Xóa cụm sân (soft delete)
    /// </summary>
    [HttpDelete("{id}")]
    public async Task<ActionResult<ApiResponse<bool>>> DeleteVenue(Guid id)
    {
        try
        {
            var exists = await _venueRepository.ExistsAsync(id);

            if (!exists)
            {
                return NotFound(ApiResponse<bool>.ErrorResponse("Không tìm thấy cụm sân"));
            }

            await _venueRepository.DeleteAsync(id);

            return Ok(ApiResponse<bool>.SuccessResponse(true, "Xóa cụm sân thành công"));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting venue: {VenueId}", id);
            return StatusCode(500, ApiResponse<bool>.ErrorResponse("Có lỗi xảy ra khi xóa cụm sân"));
        }
    }

    private static VenueDto MapToDto(Venue venue)
    {
        return new VenueDto
        {
            Id = venue.Id,
            Name = venue.Name,
            Address = venue.Address,
            City = venue.City,
            District = venue.District,
            Phone = venue.Phone,
            Email = venue.Email,
            Latitude = venue.Latitude,
            Longitude = venue.Longitude,
            Description = venue.Description,
            LogoUrl = venue.LogoUrl,
            OpeningTime = venue.OpeningTime,
            ClosingTime = venue.ClosingTime,
            IsActive = venue.IsActive,
            CreatedAt = venue.CreatedAt,
            UpdatedAt = venue.UpdatedAt
        };
    }
}

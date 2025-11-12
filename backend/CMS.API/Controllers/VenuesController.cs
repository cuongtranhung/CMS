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
            await Task.CompletedTask;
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
            await Task.CompletedTask;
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
            await Task.CompletedTask;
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
            await Task.CompletedTask;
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
            await Task.CompletedTask;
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
            await Task.CompletedTask;
            var venue = new Venue
            {
                TenantId = createDto.TenantId,
                Name = createDto.Name,
                Slug = createDto.Slug,
                Description = createDto.Description,
                Phone = createDto.Phone,
                Email = createDto.Email,
                AddressLine1 = createDto.AddressLine1,
                Ward = createDto.Ward,
                District = createDto.District,
                City = createDto.City,
                Latitude = createDto.Latitude,
                Longitude = createDto.Longitude,
                OpeningHours = createDto.OpeningHours,
                Status = createDto.Status,
                IsPubliclyListed = createDto.IsPubliclyListed,
                PrimaryPhotoUrl = createDto.PrimaryPhotoUrl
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
            await Task.CompletedTask;
            var venue = await _venueRepository.GetByIdAsync(id);

            if (venue == null)
            {
                return NotFound(ApiResponse<VenueDto>.ErrorResponse("Không tìm thấy cụm sân"));
            }

            venue.Name = updateDto.Name;
            venue.Slug = updateDto.Slug;
            venue.Description = updateDto.Description;
            venue.Phone = updateDto.Phone;
            venue.Email = updateDto.Email;
            venue.AddressLine1 = updateDto.AddressLine1;
            venue.Ward = updateDto.Ward;
            venue.District = updateDto.District;
            venue.City = updateDto.City;
            venue.Latitude = updateDto.Latitude;
            venue.Longitude = updateDto.Longitude;
            venue.OpeningHours = updateDto.OpeningHours;
            venue.Status = updateDto.Status;
            venue.IsPubliclyListed = updateDto.IsPubliclyListed;
            venue.PrimaryPhotoUrl = updateDto.PrimaryPhotoUrl;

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
            await Task.CompletedTask;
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
            TenantId = venue.TenantId,
            Name = venue.Name,
            Slug = venue.Slug,
            Description = venue.Description,
            Phone = venue.Phone,
            Email = venue.Email,
            AddressLine1 = venue.AddressLine1,
            Ward = venue.Ward,
            District = venue.District,
            City = venue.City,
            Latitude = venue.Latitude,
            Longitude = venue.Longitude,
            OpeningHours = venue.OpeningHours,
            Status = venue.Status,
            IsPubliclyListed = venue.IsPubliclyListed,
            PublicListingId = venue.PublicListingId,
            AvgRating = venue.AvgRating,
            TotalReviews = venue.TotalReviews,
            PrimaryPhotoUrl = venue.PrimaryPhotoUrl,
            CreatedAt = venue.CreatedAt,
            UpdatedAt = venue.UpdatedAt
        };
    }
}

using Microsoft.AspNetCore.Mvc;
using CMS.Core.Entities;
using CMS.Core.Interfaces;
using CMS.Core.Enums;
using CMS.Application.DTOs;
using CMS.Application.DTOs.Common;

namespace CMS.API.Controllers;

[ApiController]
[Route("api/court-pricing")]
public class CourtPricingController : ControllerBase
{
    private readonly ICourtPricingRepository _pricingRepository;
    private readonly ICourtRepository _courtRepository;
    private readonly ILogger<CourtPricingController> _logger;

    public CourtPricingController(
        ICourtPricingRepository pricingRepository,
        ICourtRepository courtRepository,
        ILogger<CourtPricingController> logger)
    {
        _pricingRepository = pricingRepository;
        _courtRepository = courtRepository;
        _logger = logger;
    }

    /// <summary>
    /// Lấy danh sách quy tắc giá cho sân
    /// </summary>
    [HttpGet("{courtId}")]
    public async Task<ActionResult<ApiResponse<IEnumerable<CourtPricingDto>>>> GetPricingByCourtId(Guid courtId)
    {
        try
        {
            var court = await _courtRepository.GetByIdAsync(courtId);
            if (court == null)
            {
                return NotFound(ApiResponse<IEnumerable<CourtPricingDto>>.ErrorResponse("Không tìm thấy sân"));
            }

            var pricings = await _pricingRepository.GetPricingByCourtIdAsync(courtId);
            var pricingDtos = pricings.Select(MapToDto);

            return Ok(ApiResponse<IEnumerable<CourtPricingDto>>.SuccessResponse(pricingDtos));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting pricing for court: {CourtId}", courtId);
            return StatusCode(500, ApiResponse<IEnumerable<CourtPricingDto>>.ErrorResponse("Có lỗi xảy ra khi lấy danh sách giá"));
        }
    }

    /// <summary>
    /// Thêm quy tắc giá mới
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<ApiResponse<CourtPricingDto>>> CreatePricing([FromBody] CreateCourtPricingDto createDto)
    {
        try
        {
            var court = await _courtRepository.GetByIdAsync(createDto.CourtId);
            if (court == null)
            {
                return NotFound(ApiResponse<CourtPricingDto>.ErrorResponse("Không tìm thấy sân"));
            }

            // Validate time range
            if (createDto.StartTime >= createDto.EndTime)
            {
                return BadRequest(ApiResponse<CourtPricingDto>.ErrorResponse("Thời gian kết thúc phải sau thời gian bắt đầu"));
            }

            // Check for overlapping pricing rules
            var hasOverlap = await _pricingRepository.HasOverlappingPricingAsync(
                createDto.CourtId,
                createDto.DayOfWeek,
                createDto.StartTime,
                createDto.EndTime
            );

            if (hasOverlap)
            {
                return BadRequest(ApiResponse<CourtPricingDto>.ErrorResponse("Đã có quy tắc giá trùng thời gian cho sân này"));
            }

            var pricing = new CourtPricing
            {
                CourtId = createDto.CourtId,
                DayOfWeek = createDto.DayOfWeek,
                StartTime = createDto.StartTime,
                EndTime = createDto.EndTime,
                PricePerHour = createDto.PricePerHour,
                PricingType = createDto.PricingType,
                ValidFrom = createDto.ValidFrom,
                ValidTo = createDto.ValidTo,
                IsActive = true,
                Description = createDto.Description
            };

            var createdPricing = await _pricingRepository.AddAsync(pricing);

            return CreatedAtAction(
                nameof(GetPricingByCourtId),
                new { courtId = createdPricing.CourtId },
                ApiResponse<CourtPricingDto>.SuccessResponse(MapToDto(createdPricing), "Tạo quy tắc giá thành công")
            );
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating pricing rule");
            return StatusCode(500, ApiResponse<CourtPricingDto>.ErrorResponse("Có lỗi xảy ra khi tạo quy tắc giá"));
        }
    }

    /// <summary>
    /// Cập nhật quy tắc giá
    /// </summary>
    [HttpPut("{id}")]
    public async Task<ActionResult<ApiResponse<CourtPricingDto>>> UpdatePricing(Guid id, [FromBody] UpdateCourtPricingDto updateDto)
    {
        try
        {
            var pricing = await _pricingRepository.GetByIdAsync(id);
            if (pricing == null)
            {
                return NotFound(ApiResponse<CourtPricingDto>.ErrorResponse("Không tìm thấy quy tắc giá"));
            }

            // Validate time range
            if (updateDto.StartTime >= updateDto.EndTime)
            {
                return BadRequest(ApiResponse<CourtPricingDto>.ErrorResponse("Thời gian kết thúc phải sau thời gian bắt đầu"));
            }

            // Check for overlapping pricing rules (excluding current rule)
            var hasOverlap = await _pricingRepository.HasOverlappingPricingAsync(
                pricing.CourtId,
                updateDto.DayOfWeek,
                updateDto.StartTime,
                updateDto.EndTime,
                id
            );

            if (hasOverlap)
            {
                return BadRequest(ApiResponse<CourtPricingDto>.ErrorResponse("Đã có quy tắc giá trùng thời gian cho sân này"));
            }

            pricing.DayOfWeek = updateDto.DayOfWeek;
            pricing.StartTime = updateDto.StartTime;
            pricing.EndTime = updateDto.EndTime;
            pricing.PricePerHour = updateDto.PricePerHour;
            pricing.PricingType = updateDto.PricingType;
            pricing.ValidFrom = updateDto.ValidFrom;
            pricing.ValidTo = updateDto.ValidTo;
            pricing.IsActive = updateDto.IsActive;
            pricing.Description = updateDto.Description;

            await _pricingRepository.UpdateAsync(pricing);

            return Ok(ApiResponse<CourtPricingDto>.SuccessResponse(MapToDto(pricing), "Cập nhật quy tắc giá thành công"));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating pricing rule: {PricingId}", id);
            return StatusCode(500, ApiResponse<CourtPricingDto>.ErrorResponse("Có lỗi xảy ra khi cập nhật quy tắc giá"));
        }
    }

    /// <summary>
    /// Xóa quy tắc giá (soft delete)
    /// </summary>
    [HttpDelete("{id}")]
    public async Task<ActionResult<ApiResponse<bool>>> DeletePricing(Guid id)
    {
        try
        {
            var exists = await _pricingRepository.ExistsAsync(id);
            if (!exists)
            {
                return NotFound(ApiResponse<bool>.ErrorResponse("Không tìm thấy quy tắc giá"));
            }

            await _pricingRepository.DeleteAsync(id);

            return Ok(ApiResponse<bool>.SuccessResponse(true, "Xóa quy tắc giá thành công"));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting pricing rule: {PricingId}", id);
            return StatusCode(500, ApiResponse<bool>.ErrorResponse("Có lỗi xảy ra khi xóa quy tắc giá"));
        }
    }

    /// <summary>
    /// Tính giá cho booking
    /// </summary>
    [HttpGet("calculate")]
    public async Task<ActionResult<ApiResponse<PriceCalculationResultDto>>> CalculatePrice([FromQuery] CalculatePriceDto calculateDto)
    {
        try
        {
            var court = await _courtRepository.GetByIdAsync(calculateDto.CourtId);
            if (court == null)
            {
                return NotFound(ApiResponse<PriceCalculationResultDto>.ErrorResponse("Không tìm thấy sân"));
            }

            if (calculateDto.StartTime >= calculateDto.EndTime)
            {
                return BadRequest(ApiResponse<PriceCalculationResultDto>.ErrorResponse("Thời gian kết thúc phải sau thời gian bắt đầu"));
            }

            var result = await _pricingRepository.CalculatePriceAsync(
                calculateDto.CourtId,
                calculateDto.StartTime,
                calculateDto.EndTime
            );

            var resultDto = new PriceCalculationResultDto
            {
                TotalAmount = result.TotalAmount,
                DurationHours = result.DurationHours,
                Breakdown = result.Breakdown.Select(b => new PriceBreakdownDto
                {
                    StartTime = b.StartTime,
                    EndTime = b.EndTime,
                    PricePerHour = b.PricePerHour,
                    Hours = b.Hours,
                    Amount = b.Amount,
                    PricingType = b.PricingType
                }).ToList()
            };

            return Ok(ApiResponse<PriceCalculationResultDto>.SuccessResponse(resultDto));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error calculating price");
            return StatusCode(500, ApiResponse<PriceCalculationResultDto>.ErrorResponse("Có lỗi xảy ra khi tính giá"));
        }
    }

    private static CourtPricingDto MapToDto(CourtPricing pricing)
    {
        return new CourtPricingDto
        {
            Id = pricing.Id,
            CourtId = pricing.CourtId,
            CourtName = pricing.Court?.Name ?? string.Empty,
            DayOfWeek = pricing.DayOfWeek,
            StartTime = pricing.StartTime,
            EndTime = pricing.EndTime,
            PricePerHour = pricing.PricePerHour,
            PricingType = pricing.PricingType,
            ValidFrom = pricing.ValidFrom,
            ValidTo = pricing.ValidTo,
            IsActive = pricing.IsActive,
            Description = pricing.Description,
            CreatedAt = pricing.CreatedAt
        };
    }
}

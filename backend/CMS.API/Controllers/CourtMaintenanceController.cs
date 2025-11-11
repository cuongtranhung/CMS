using Microsoft.AspNetCore.Mvc;
using CMS.Core.Entities;
using CMS.Core.Interfaces;
using CMS.Core.Enums;
using CMS.Application.DTOs;
using CMS.Application.DTOs.Common;

namespace CMS.API.Controllers;

[ApiController]
[Route("api/court-maintenance")]
public class CourtMaintenanceController : ControllerBase
{
    private readonly ICourtMaintenanceRepository _maintenanceRepository;
    private readonly ICourtRepository _courtRepository;
    private readonly ILogger<CourtMaintenanceController> _logger;

    public CourtMaintenanceController(
        ICourtMaintenanceRepository maintenanceRepository,
        ICourtRepository courtRepository,
        ILogger<CourtMaintenanceController> logger)
    {
        _maintenanceRepository = maintenanceRepository;
        _courtRepository = courtRepository;
        _logger = logger;
    }

    /// <summary>
    /// Lấy lịch sử bảo trì của sân
    /// </summary>
    [HttpGet("{courtId}")]
    public async Task<ActionResult<ApiResponse<IEnumerable<CourtMaintenanceDto>>>> GetMaintenanceHistory(Guid courtId)
    {
        try
        {
            var court = await _courtRepository.GetByIdAsync(courtId);
            if (court == null)
            {
                return NotFound(ApiResponse<IEnumerable<CourtMaintenanceDto>>.ErrorResponse("Không tìm thấy sân"));
            }

            var maintenanceRecords = await _maintenanceRepository.GetMaintenanceByCourtIdAsync(courtId);
            var maintenanceDtos = maintenanceRecords.Select(MapToDto);

            return Ok(ApiResponse<IEnumerable<CourtMaintenanceDto>>.SuccessResponse(maintenanceDtos));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting maintenance history for court: {CourtId}", courtId);
            return StatusCode(500, ApiResponse<IEnumerable<CourtMaintenanceDto>>.ErrorResponse("Có lỗi xảy ra khi lấy lịch sử bảo trì"));
        }
    }

    /// <summary>
    /// Thêm bản ghi bảo trì mới
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<ApiResponse<CourtMaintenanceDto>>> CreateMaintenance([FromBody] CreateCourtMaintenanceDto createDto)
    {
        try
        {
            var court = await _courtRepository.GetByIdAsync(createDto.CourtId);
            if (court == null)
            {
                return NotFound(ApiResponse<CourtMaintenanceDto>.ErrorResponse("Không tìm thấy sân"));
            }

            var maintenance = new CourtMaintenance
            {
                CourtId = createDto.CourtId,
                Type = createDto.Type,
                ScheduledDate = createDto.ScheduledDate,
                Status = MaintenanceStatus.Scheduled,
                Description = createDto.Description,
                Cost = createDto.Cost,
                PerformedBy = createDto.PerformedBy,
                Notes = createDto.Notes
            };

            var createdMaintenance = await _maintenanceRepository.AddAsync(maintenance);

            // Update court status to Maintenance if scheduled date is today
            if (createDto.ScheduledDate.Date == DateTime.UtcNow.Date)
            {
                await _courtRepository.UpdateCourtStatusAsync(createDto.CourtId, CourtStatus.Maintenance);
            }

            return CreatedAtAction(
                nameof(GetMaintenanceHistory),
                new { courtId = createdMaintenance.CourtId },
                ApiResponse<CourtMaintenanceDto>.SuccessResponse(MapToDto(createdMaintenance), "Tạo bản ghi bảo trì thành công")
            );
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating maintenance record");
            return StatusCode(500, ApiResponse<CourtMaintenanceDto>.ErrorResponse("Có lỗi xảy ra khi tạo bản ghi bảo trì"));
        }
    }

    /// <summary>
    /// Cập nhật bản ghi bảo trì
    /// </summary>
    [HttpPut("{id}")]
    public async Task<ActionResult<ApiResponse<CourtMaintenanceDto>>> UpdateMaintenance(Guid id, [FromBody] UpdateCourtMaintenanceDto updateDto)
    {
        try
        {
            var maintenance = await _maintenanceRepository.GetByIdAsync(id);
            if (maintenance == null)
            {
                return NotFound(ApiResponse<CourtMaintenanceDto>.ErrorResponse("Không tìm thấy bản ghi bảo trì"));
            }

            var oldStatus = maintenance.Status;

            maintenance.Type = updateDto.Type;
            maintenance.ScheduledDate = updateDto.ScheduledDate;
            maintenance.CompletedDate = updateDto.CompletedDate;
            maintenance.Status = updateDto.Status;
            maintenance.Description = updateDto.Description;
            maintenance.Cost = updateDto.Cost;
            maintenance.PerformedBy = updateDto.PerformedBy;
            maintenance.Notes = updateDto.Notes;

            await _maintenanceRepository.UpdateAsync(maintenance);

            // Update court status when maintenance is completed
            if (oldStatus != MaintenanceStatus.Completed && updateDto.Status == MaintenanceStatus.Completed)
            {
                await _courtRepository.UpdateCourtStatusAsync(maintenance.CourtId, CourtStatus.Available);
            }

            return Ok(ApiResponse<CourtMaintenanceDto>.SuccessResponse(MapToDto(maintenance), "Cập nhật bản ghi bảo trì thành công"));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating maintenance record: {MaintenanceId}", id);
            return StatusCode(500, ApiResponse<CourtMaintenanceDto>.ErrorResponse("Có lỗi xảy ra khi cập nhật bản ghi bảo trì"));
        }
    }

    /// <summary>
    /// Xóa bản ghi bảo trì (soft delete)
    /// </summary>
    [HttpDelete("{id}")]
    public async Task<ActionResult<ApiResponse<bool>>> DeleteMaintenance(Guid id)
    {
        try
        {
            var exists = await _maintenanceRepository.ExistsAsync(id);
            if (!exists)
            {
                return NotFound(ApiResponse<bool>.ErrorResponse("Không tìm thấy bản ghi bảo trì"));
            }

            await _maintenanceRepository.DeleteAsync(id);

            return Ok(ApiResponse<bool>.SuccessResponse(true, "Xóa bản ghi bảo trì thành công"));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting maintenance record: {MaintenanceId}", id);
            return StatusCode(500, ApiResponse<bool>.ErrorResponse("Có lỗi xảy ra khi xóa bản ghi bảo trì"));
        }
    }

    /// <summary>
    /// Lấy lịch bảo trì
    /// </summary>
    [HttpGet("schedule")]
    public async Task<ActionResult<ApiResponse<IEnumerable<CourtMaintenanceDto>>>> GetMaintenanceSchedule([FromQuery] MaintenanceScheduleQueryDto query)
    {
        try
        {
            IEnumerable<CourtMaintenance> maintenanceRecords;

            if (query.StartDate.HasValue && query.EndDate.HasValue)
            {
                maintenanceRecords = await _maintenanceRepository.GetMaintenanceByDateRangeAsync(
                    query.StartDate.Value,
                    query.EndDate.Value,
                    query.Status
                );
            }
            else if (query.VenueId.HasValue)
            {
                maintenanceRecords = await _maintenanceRepository.GetMaintenanceByVenueIdAsync(query.VenueId.Value);
            }
            else
            {
                maintenanceRecords = await _maintenanceRepository.GetAllAsync();
            }

            var maintenanceDtos = maintenanceRecords.Select(MapToDto);

            return Ok(ApiResponse<IEnumerable<CourtMaintenanceDto>>.SuccessResponse(maintenanceDtos));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting maintenance schedule");
            return StatusCode(500, ApiResponse<IEnumerable<CourtMaintenanceDto>>.ErrorResponse("Có lỗi xảy ra khi lấy lịch bảo trì"));
        }
    }

    private static CourtMaintenanceDto MapToDto(CourtMaintenance maintenance)
    {
        return new CourtMaintenanceDto
        {
            Id = maintenance.Id,
            CourtId = maintenance.CourtId,
            CourtName = maintenance.Court?.Name ?? string.Empty,
            Type = maintenance.Type,
            ScheduledDate = maintenance.ScheduledDate,
            CompletedDate = maintenance.CompletedDate,
            Status = maintenance.Status,
            Description = maintenance.Description,
            Cost = maintenance.Cost,
            PerformedBy = maintenance.PerformedBy,
            Notes = maintenance.Notes,
            CreatedAt = maintenance.CreatedAt
        };
    }
}

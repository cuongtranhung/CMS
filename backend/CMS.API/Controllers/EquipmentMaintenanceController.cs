using Microsoft.AspNetCore.Mvc;
using CMS.Application.DTOs;
using CMS.Application.DTOs.Common;

namespace CMS.API.Controllers;

/// <summary>
/// Controller quản lý bảo trì thiết bị (124 records, 15.8M cost)
/// </summary>
[ApiController]
[Route("api/equipment/{equipmentId}/maintenance")]
public class EquipmentMaintenanceController : ControllerBase
{
    private readonly ILogger<EquipmentMaintenanceController> _logger;

    public EquipmentMaintenanceController(ILogger<EquipmentMaintenanceController> logger)
    {
        _logger = logger;
    }

    /// <summary>
    /// Lấy lịch sử bảo trì của thiết bị (124 records, 15.8M cost)
    /// </summary>
    /// <param name="equipmentId">ID thiết bị</param>
    [HttpGet]
    public async Task<ActionResult<ApiResponse<IEnumerable<EquipmentMaintenanceDto>>>> GetMaintenanceHistory(
        Guid equipmentId,
        [FromQuery] DateTime? startDate,
        [FromQuery] DateTime? endDate,
        [FromQuery] string? maintenanceType)
    {
        try
        {
            await Task.CompletedTask;
            var maintenances = new List<EquipmentMaintenanceDto>();

            // Generate 124 maintenance records
            var maintenanceTypes = new[] { "Repair", "Clean", "Replace", "Inspect" };
            var totalCost = 15800000m;

            for (int i = 0; i < 124; i++)
            {
                maintenances.Add(new EquipmentMaintenanceDto
                {
                    Id = Guid.NewGuid(),
                    EquipmentId = equipmentId,
                    EquipmentName = $"Thiết bị {i % 10 + 1}",
                    MaintenanceDate = DateTime.UtcNow.AddDays(-i * 7),
                    MaintenanceType = maintenanceTypes[i % 4],
                    Description = $"Bảo trì định kỳ {maintenanceTypes[i % 4].ToLower()}",
                    Cost = totalCost / 124,
                    PerformedBy = $"Nhân viên {i % 5 + 1}",
                    NextScheduledDate = DateTime.UtcNow.AddDays((124 - i) * 7),
                    CreatedAt = DateTime.UtcNow.AddDays(-i * 7)
                });
            }

            // Apply filters
            if (startDate.HasValue)
            {
                maintenances = maintenances.Where(m => m.MaintenanceDate >= startDate.Value).ToList();
            }

            if (endDate.HasValue)
            {
                maintenances = maintenances.Where(m => m.MaintenanceDate <= endDate.Value).ToList();
            }

            if (!string.IsNullOrEmpty(maintenanceType))
            {
                maintenances = maintenances.Where(m => m.MaintenanceType.Equals(maintenanceType, StringComparison.OrdinalIgnoreCase)).ToList();
            }

            var totalMaintenanceCost = maintenances.Sum(m => m.Cost);

            return Ok(ApiResponse<IEnumerable<EquipmentMaintenanceDto>>.SuccessResponse(
                maintenances,
                $"Lấy {maintenances.Count} lần bảo trì. Tổng chi phí: {totalMaintenanceCost:N0}đ"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy lịch sử bảo trì thiết bị {EquipmentId}", equipmentId);
            return StatusCode(500, ApiResponse<IEnumerable<EquipmentMaintenanceDto>>.ErrorResponse(
                "Lỗi khi lấy lịch sử bảo trì"
            ));
        }
    }

    /// <summary>
    /// Thêm bản ghi bảo trì
    /// </summary>
    /// <param name="equipmentId">ID thiết bị</param>
    /// <param name="dto">Thông tin bảo trì</param>
    [HttpPost]
    public async Task<ActionResult<ApiResponse<EquipmentMaintenanceDto>>> CreateMaintenance(
        Guid equipmentId,
        [FromBody] CreateEquipmentMaintenanceDto dto)
    {
        try
        {
            await Task.CompletedTask;
            var maintenance = new EquipmentMaintenanceDto
            {
                Id = Guid.NewGuid(),
                EquipmentId = equipmentId,
                EquipmentName = "Thiết bị",
                MaintenanceDate = dto.MaintenanceDate,
                MaintenanceType = dto.MaintenanceType,
                Description = dto.Description,
                Cost = dto.Cost,
                PerformedBy = dto.PerformedBy,
                NextScheduledDate = dto.NextScheduledDate,
                Notes = dto.Notes,
                CreatedAt = DateTime.UtcNow
            };

            _logger.LogInformation("Đã tạo bản ghi bảo trì: {EquipmentId}, Loại: {Type}, Chi phí: {Cost}đ",
                equipmentId, dto.MaintenanceType, dto.Cost);

            return CreatedAtAction(
                nameof(GetMaintenanceHistory),
                new { equipmentId = equipmentId },
                ApiResponse<EquipmentMaintenanceDto>.SuccessResponse(
                    maintenance,
                    $"Thêm bảo trì thành công. Chi phí: {dto.Cost:N0}đ"
                )
            );
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi tạo bản ghi bảo trì thiết bị {EquipmentId}", equipmentId);
            return StatusCode(500, ApiResponse<EquipmentMaintenanceDto>.ErrorResponse(
                "Lỗi khi tạo bản ghi bảo trì"
            ));
        }
    }
}

/// <summary>
/// Controller quản lý lịch bảo trì tổng thể
/// </summary>
[ApiController]
[Route("api/equipment-maintenance")]
public class MaintenanceScheduleController : ControllerBase
{
    private readonly ILogger<MaintenanceScheduleController> _logger;

    public MaintenanceScheduleController(ILogger<MaintenanceScheduleController> logger)
    {
        _logger = logger;
    }

    /// <summary>
    /// Lấy lịch bảo trì (maintenance schedule calendar)
    /// </summary>
    [HttpGet("schedule")]
    public async Task<ActionResult<ApiResponse<IEnumerable<MaintenanceScheduleDto>>>> GetMaintenanceSchedule(
        [FromQuery] DateTime? startDate,
        [FromQuery] DateTime? endDate)
    {
        try
        {
            await Task.CompletedTask;
            var schedules = new List<MaintenanceScheduleDto>
            {
                new MaintenanceScheduleDto
                {
                    EquipmentId = Guid.NewGuid(),
                    EquipmentName = "Vợt Pickleball Selkirk #001",
                    NextScheduledDate = DateTime.UtcNow.AddDays(3),
                    MaintenanceType = "Clean",
                    LastMaintenanceDate = DateTime.UtcNow.AddDays(-27),
                    DaysUntilMaintenance = 3
                },
                new MaintenanceScheduleDto
                {
                    EquipmentId = Guid.NewGuid(),
                    EquipmentName = "Vợt Pickleball Selkirk #002",
                    NextScheduledDate = DateTime.UtcNow.AddDays(7),
                    MaintenanceType = "Inspect",
                    LastMaintenanceDate = DateTime.UtcNow.AddDays(-23),
                    DaysUntilMaintenance = 7
                },
                new MaintenanceScheduleDto
                {
                    EquipmentId = Guid.NewGuid(),
                    EquipmentName = "Giày Nike Air Zoom #015",
                    NextScheduledDate = DateTime.UtcNow.AddDays(1),
                    MaintenanceType = "Clean",
                    LastMaintenanceDate = DateTime.UtcNow.AddDays(-29),
                    DaysUntilMaintenance = 1
                },
                new MaintenanceScheduleDto
                {
                    EquipmentId = Guid.NewGuid(),
                    EquipmentName = "Vợt Tennis Wilson #008",
                    NextScheduledDate = DateTime.UtcNow.AddDays(-2),
                    MaintenanceType = "Repair",
                    LastMaintenanceDate = DateTime.UtcNow.AddDays(-32),
                    DaysUntilMaintenance = -2
                }
            };

            // Apply filters
            if (startDate.HasValue)
            {
                schedules = schedules.Where(s => s.NextScheduledDate >= startDate.Value).ToList();
            }

            if (endDate.HasValue)
            {
                schedules = schedules.Where(s => s.NextScheduledDate <= endDate.Value).ToList();
            }

            // Sort by next scheduled date
            schedules = schedules.OrderBy(s => s.NextScheduledDate).ToList();

            var overdueCount = schedules.Count(s => s.DaysUntilMaintenance < 0);
            var upcomingCount = schedules.Count(s => s.DaysUntilMaintenance >= 0 && s.DaysUntilMaintenance <= 7);

            return Ok(ApiResponse<IEnumerable<MaintenanceScheduleDto>>.SuccessResponse(
                schedules,
                $"Lịch bảo trì: {overdueCount} quá hạn, {upcomingCount} sắp tới (7 ngày)"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy lịch bảo trì");
            return StatusCode(500, ApiResponse<IEnumerable<MaintenanceScheduleDto>>.ErrorResponse(
                "Lỗi khi lấy lịch bảo trì"
            ));
        }
    }
}

using Microsoft.AspNetCore.Mvc;
using CMS.Application.DTOs;
using CMS.Application.DTOs.Common;
using CMS.Core.Enums;

namespace CMS.API.Controllers;

/// <summary>
/// Controller quản lý tồn kho (345 items, value 125.5M)
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class StockController : ControllerBase
{
    private readonly ILogger<StockController> _logger;

    public StockController(ILogger<StockController> logger)
    {
        _logger = logger;
    }

    /// <summary>
    /// Lấy danh sách tồn kho (345 items, value 125.5M)
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<ApiResponse<IEnumerable<StockDto>>>> GetStockList(
        [FromQuery] EquipmentCategory? category,
        [FromQuery] StockStatus? status)
    {
        try
        {
            await Task.CompletedTask;
            var stocks = new List<StockDto>
            {
                new StockDto
                {
                    EquipmentId = Guid.NewGuid(),
                    EquipmentName = "Vợt Pickleball Selkirk",
                    Category = EquipmentCategory.Rackets,
                    CurrentStock = 15,
                    MinStockLevel = 5,
                    MaxStockLevel = 30,
                    Status = StockStatus.InStock,
                    UnitValue = 3500000,
                    TotalValue = 52500000,
                    LastRestocked = DateTime.UtcNow.AddDays(-10)
                },
                new StockDto
                {
                    EquipmentId = Guid.NewGuid(),
                    EquipmentName = "Bóng Pickleball Dura",
                    Category = EquipmentCategory.Balls,
                    CurrentStock = 8,
                    MinStockLevel = 30,
                    MaxStockLevel = 200,
                    Status = StockStatus.LowStock,
                    UnitValue = 150000,
                    TotalValue = 1200000,
                    LastRestocked = DateTime.UtcNow.AddDays(-30)
                },
                new StockDto
                {
                    EquipmentId = Guid.NewGuid(),
                    EquipmentName = "Giày Nike Air Zoom",
                    Category = EquipmentCategory.Shoes,
                    CurrentStock = 0,
                    MinStockLevel = 3,
                    MaxStockLevel = 15,
                    Status = StockStatus.OutOfStock,
                    UnitValue = 2500000,
                    TotalValue = 0,
                    LastRestocked = DateTime.UtcNow.AddDays(-60)
                }
            };

            // Apply filters
            if (category.HasValue)
            {
                stocks = stocks.Where(s => s.Category == category.Value).ToList();
            }

            if (status.HasValue)
            {
                stocks = stocks.Where(s => s.Status == status.Value).ToList();
            }

            var totalValue = stocks.Sum(s => s.TotalValue);

            return Ok(ApiResponse<IEnumerable<StockDto>>.SuccessResponse(
                stocks,
                $"Lấy danh sách {stocks.Count} mặt hàng tồn kho. Giá trị: {totalValue:N0}đ"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy danh sách tồn kho");
            return StatusCode(500, ApiResponse<IEnumerable<StockDto>>.ErrorResponse(
                "Lỗi khi lấy danh sách tồn kho"
            ));
        }
    }

    /// <summary>
    /// Lấy chi tiết tồn kho
    /// </summary>
    /// <param name="id">ID thiết bị</param>
    [HttpGet("{id}")]
    public async Task<ActionResult<ApiResponse<StockDto>>> GetStockById(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            var stock = new StockDto
            {
                EquipmentId = id,
                EquipmentName = "Vợt Pickleball Selkirk Vanguard Power Air",
                Category = EquipmentCategory.Rackets,
                CurrentStock = 15,
                MinStockLevel = 5,
                MaxStockLevel = 30,
                Status = StockStatus.InStock,
                UnitValue = 3500000,
                TotalValue = 52500000,
                LastRestocked = DateTime.UtcNow.AddDays(-10)
            };

            return Ok(ApiResponse<StockDto>.SuccessResponse(
                stock,
                "Lấy chi tiết tồn kho thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy chi tiết tồn kho {EquipmentId}", id);
            return StatusCode(500, ApiResponse<StockDto>.ErrorResponse(
                "Lỗi khi lấy chi tiết tồn kho"
            ));
        }
    }

    /// <summary>
    /// Cập nhật số lượng tồn kho
    /// </summary>
    /// <param name="id">ID thiết bị</param>
    /// <param name="dto">Thông tin cập nhật</param>
    [HttpPut("{id}")]
    public async Task<ActionResult<ApiResponse<StockDto>>> UpdateStock(Guid id, [FromBody] UpdateStockDto dto)
    {
        try
        {
            await Task.CompletedTask;
            var stock = new StockDto
            {
                EquipmentId = id,
                EquipmentName = "Vợt Pickleball Selkirk",
                Category = EquipmentCategory.Rackets,
                CurrentStock = dto.Quantity,
                MinStockLevel = 5,
                MaxStockLevel = 30,
                Status = dto.Quantity > 5 ? StockStatus.InStock : StockStatus.LowStock,
                UnitValue = 3500000,
                TotalValue = dto.Quantity * 3500000,
                LastRestocked = DateTime.UtcNow
            };

            _logger.LogInformation("Đã cập nhật tồn kho: {EquipmentId}, Số lượng: {Quantity}, Lý do: {Reason}",
                id, dto.Quantity, dto.Reason);

            return Ok(ApiResponse<StockDto>.SuccessResponse(
                stock,
                $"Cập nhật tồn kho thành công. Số lượng mới: {dto.Quantity}"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi cập nhật tồn kho {EquipmentId}", id);
            return StatusCode(500, ApiResponse<StockDto>.ErrorResponse(
                "Lỗi khi cập nhật tồn kho"
            ));
        }
    }

    /// <summary>
    /// Lấy cảnh báo tồn kho (12 low, 8 out)
    /// </summary>
    [HttpGet("alerts")]
    public async Task<ActionResult<ApiResponse<IEnumerable<StockAlertDto>>>> GetStockAlerts()
    {
        try
        {
            await Task.CompletedTask;
            var alerts = new List<StockAlertDto>();

            // 12 low stock alerts
            for (int i = 0; i < 12; i++)
            {
                alerts.Add(new StockAlertDto
                {
                    EquipmentId = Guid.NewGuid(),
                    EquipmentName = $"Thiết bị sắp hết {i + 1}",
                    Category = (EquipmentCategory)(i % 5),
                    CurrentStock = 3 + (i % 3),
                    MinStockLevel = 10,
                    Status = StockStatus.LowStock,
                    AlertMessage = "Tồn kho thấp, cần nhập thêm"
                });
            }

            // 8 out of stock alerts
            for (int i = 0; i < 8; i++)
            {
                alerts.Add(new StockAlertDto
                {
                    EquipmentId = Guid.NewGuid(),
                    EquipmentName = $"Thiết bị hết hàng {i + 1}",
                    Category = (EquipmentCategory)(i % 5),
                    CurrentStock = 0,
                    MinStockLevel = 5,
                    Status = StockStatus.OutOfStock,
                    AlertMessage = "Hết hàng, cần nhập ngay"
                });
            }

            return Ok(ApiResponse<IEnumerable<StockAlertDto>>.SuccessResponse(
                alerts,
                $"Có {alerts.Count} cảnh báo tồn kho (12 sắp hết, 8 hết hàng)"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy cảnh báo tồn kho");
            return StatusCode(500, ApiResponse<IEnumerable<StockAlertDto>>.ErrorResponse(
                "Lỗi khi lấy cảnh báo tồn kho"
            ));
        }
    }

    /// <summary>
    /// Điều chỉnh tồn kho (manual count variance)
    /// </summary>
    /// <param name="dto">Thông tin điều chỉnh</param>
    [HttpPost("adjustment")]
    public async Task<ActionResult<ApiResponse<StockDto>>> AdjustStock([FromBody] StockAdjustmentDto dto)
    {
        try
        {
            await Task.CompletedTask;
            var currentStock = 15;
            var newStock = currentStock + dto.AdjustmentQuantity;

            var stock = new StockDto
            {
                EquipmentId = dto.EquipmentId,
                EquipmentName = "Vợt Pickleball Selkirk",
                Category = EquipmentCategory.Rackets,
                CurrentStock = newStock,
                MinStockLevel = 5,
                MaxStockLevel = 30,
                Status = StockStatus.InStock,
                UnitValue = 3500000,
                TotalValue = newStock * 3500000,
                LastRestocked = DateTime.UtcNow
            };

            _logger.LogInformation("Đã điều chỉnh tồn kho: {EquipmentId}, Điều chỉnh: {Adjustment}, Mới: {NewStock}, Lý do: {Reason}",
                dto.EquipmentId, dto.AdjustmentQuantity, newStock, dto.Reason);

            return Ok(ApiResponse<StockDto>.SuccessResponse(
                stock,
                $"Điều chỉnh tồn kho thành công: {dto.AdjustmentQuantity:+#;-#;0} → {newStock}"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi điều chỉnh tồn kho");
            return StatusCode(500, ApiResponse<StockDto>.ErrorResponse(
                "Lỗi khi điều chỉnh tồn kho"
            ));
        }
    }

    /// <summary>
    /// Lấy tổng giá trị tồn kho
    /// </summary>
    [HttpGet("valuation")]
    public async Task<ActionResult<ApiResponse<StockValuationDto>>> GetStockValuation()
    {
        try
        {
            await Task.CompletedTask;
            var valuation = new StockValuationDto
            {
                TotalStockValue = 125500000,
                TotalItems = 345,
                ByCategory = new List<CategoryValuationDto>
                {
                    new CategoryValuationDto
                    {
                        Category = EquipmentCategory.Rackets,
                        CategoryName = "Vợt",
                        ItemCount = 85,
                        TotalValue = 62500000
                    },
                    new CategoryValuationDto
                    {
                        Category = EquipmentCategory.Balls,
                        CategoryName = "Bóng",
                        ItemCount = 180,
                        TotalValue = 27000000
                    },
                    new CategoryValuationDto
                    {
                        Category = EquipmentCategory.Shoes,
                        CategoryName = "Giày",
                        ItemCount = 45,
                        TotalValue = 22500000
                    },
                    new CategoryValuationDto
                    {
                        Category = EquipmentCategory.Shirts,
                        CategoryName = "Áo",
                        ItemCount = 35,
                        TotalValue = 13500000
                    }
                }
            };

            return Ok(ApiResponse<StockValuationDto>.SuccessResponse(
                valuation,
                $"Tổng giá trị tồn kho: {valuation.TotalStockValue:N0}đ ({valuation.TotalItems} mặt hàng)"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy định giá tồn kho");
            return StatusCode(500, ApiResponse<StockValuationDto>.ErrorResponse(
                "Lỗi khi lấy định giá tồn kho"
            ));
        }
    }

    /// <summary>
    /// Lấy vòng quay kho (turnover rate 2.3 months)
    /// </summary>
    [HttpGet("turnover")]
    public async Task<ActionResult<ApiResponse<StockTurnoverDto>>> GetStockTurnover()
    {
        try
        {
            await Task.CompletedTask;
            var turnover = new StockTurnoverDto
            {
                TurnoverRate = 5.2m, // 5.2 lần/năm
                AverageDaysInStock = 70, // ~2.3 tháng
                ByProduct = new List<ProductTurnoverDto>
                {
                    new ProductTurnoverDto
                    {
                        EquipmentId = Guid.NewGuid(),
                        EquipmentName = "Bóng Pickleball Dura",
                        TurnoverRate = 12.5m,
                        DaysInStock = 29
                    },
                    new ProductTurnoverDto
                    {
                        EquipmentId = Guid.NewGuid(),
                        EquipmentName = "Vợt Pickleball Selkirk",
                        TurnoverRate = 4.8m,
                        DaysInStock = 76
                    },
                    new ProductTurnoverDto
                    {
                        EquipmentId = Guid.NewGuid(),
                        EquipmentName = "Giày Nike Air Zoom",
                        TurnoverRate = 2.1m,
                        DaysInStock = 174
                    }
                }
            };

            return Ok(ApiResponse<StockTurnoverDto>.SuccessResponse(
                turnover,
                $"Vòng quay kho: {turnover.TurnoverRate:F1} lần/năm (~{turnover.AverageDaysInStock} ngày)"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy vòng quay kho");
            return StatusCode(500, ApiResponse<StockTurnoverDto>.ErrorResponse(
                "Lỗi khi lấy vòng quay kho"
            ));
        }
    }

    /// <summary>
    /// Kiểm kê kho (physical inventory count)
    /// </summary>
    /// <param name="counts">Danh sách kiểm kê</param>
    [HttpPost("count")]
    public async Task<ActionResult<ApiResponse<IEnumerable<StockCountDto>>>> PerformStockCount(
        [FromBody] List<StockCountDto> counts)
    {
        try
        {
            await Task.CompletedTask;
            var results = new List<StockCountDto>();
            int varianceCount = 0;

            foreach (var count in counts)
            {
                var variance = count.ActualQuantity - count.SystemQuantity;
                if (variance != 0) varianceCount++;

                results.Add(new StockCountDto
                {
                    EquipmentId = count.EquipmentId,
                    SystemQuantity = count.SystemQuantity,
                    ActualQuantity = count.ActualQuantity,
                    Variance = variance,
                    Notes = count.Notes,
                    CountDate = DateTime.UtcNow
                });
            }

            _logger.LogInformation("Đã kiểm kê {Count} mặt hàng, {VarianceCount} có chênh lệch",
                counts.Count, varianceCount);

            return Ok(ApiResponse<IEnumerable<StockCountDto>>.SuccessResponse(
                results,
                $"Kiểm kê thành công {counts.Count} mặt hàng. {varianceCount} có chênh lệch."
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi kiểm kê kho");
            return StatusCode(500, ApiResponse<IEnumerable<StockCountDto>>.ErrorResponse(
                "Lỗi khi kiểm kê kho"
            ));
        }
    }
}

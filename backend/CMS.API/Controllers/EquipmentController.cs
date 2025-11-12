using Microsoft.AspNetCore.Mvc;
using CMS.Application.DTOs;
using CMS.Application.DTOs.Common;
using CMS.Core.Entities;
using CMS.Core.Enums;

namespace CMS.API.Controllers;

/// <summary>
/// Controller quản lý thiết bị (Vợt, Bóng, Giày, Áo)
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class EquipmentController : ControllerBase
{
    private readonly ILogger<EquipmentController> _logger;

    public EquipmentController(ILogger<EquipmentController> logger)
    {
        _logger = logger;
    }

    /// <summary>
    /// Lấy danh sách tất cả thiết bị
    /// </summary>
    /// <param name="query">Bộ lọc (category, status, available)</param>
    [HttpGet]
    public async Task<ActionResult<ApiResponse<IEnumerable<EquipmentDto>>>> GetAllEquipment([FromQuery] EquipmentQueryDto query)
    {
        try
        {
            await Task.CompletedTask;
            // Mock data - 345 items
            var equipment = new List<EquipmentDto>
            {
                new EquipmentDto
                {
                    Id = Guid.NewGuid(),
                    Name = "Vợt Pickleball Selkirk Vanguard Power Air",
                    Description = "Vợt chuyên nghiệp với công nghệ Power Air",
                    Category = EquipmentCategory.Rackets,
                    Brand = "Selkirk",
                    Model = "Vanguard Power Air",
                    Size = "Standard",
                    PurchasePrice = 3500000,
                    RentalPricePerHour = 50000,
                    SalePrice = 4200000,
                    Condition = EquipmentCondition.New,
                    IsAvailableForRental = true,
                    IsAvailableForSale = true,
                    QRCode = "EQ-001-QR",
                    Barcode = "8934567890123",
                    PhotoUrl = "https://example.com/racket1.jpg",
                    StockQuantity = 15,
                    MinStockLevel = 5,
                    MaxStockLevel = 30,
                    VenueId = Guid.NewGuid(),
                    CreatedAt = DateTime.UtcNow.AddMonths(-3),
                    UpdatedAt = DateTime.UtcNow
                },
                new EquipmentDto
                {
                    Id = Guid.NewGuid(),
                    Name = "Bóng Pickleball Dura Fast 40",
                    Description = "Bóng thi đấu chính thức",
                    Category = EquipmentCategory.Balls,
                    Brand = "Dura",
                    Model = "Fast 40",
                    Size = "Standard",
                    PurchasePrice = 150000,
                    RentalPricePerHour = 10000,
                    SalePrice = 200000,
                    Condition = EquipmentCondition.New,
                    IsAvailableForRental = true,
                    IsAvailableForSale = true,
                    QRCode = "EQ-002-QR",
                    Barcode = "8934567890124",
                    PhotoUrl = "https://example.com/ball1.jpg",
                    StockQuantity = 120,
                    MinStockLevel = 30,
                    MaxStockLevel = 200,
                    VenueId = Guid.NewGuid(),
                    CreatedAt = DateTime.UtcNow.AddMonths(-2),
                    UpdatedAt = DateTime.UtcNow
                },
                new EquipmentDto
                {
                    Id = Guid.NewGuid(),
                    Name = "Giày Court Nike Air Zoom Vapor Pro",
                    Description = "Giày chuyên dụng cho sân pickleball",
                    Category = EquipmentCategory.Shoes,
                    Brand = "Nike",
                    Model = "Air Zoom Vapor Pro",
                    Size = "42",
                    PurchasePrice = 2500000,
                    RentalPricePerHour = 30000,
                    SalePrice = 3200000,
                    Condition = EquipmentCondition.Good,
                    IsAvailableForRental = true,
                    IsAvailableForSale = true,
                    StockQuantity = 8,
                    MinStockLevel = 3,
                    MaxStockLevel = 15,
                    VenueId = Guid.NewGuid(),
                    CreatedAt = DateTime.UtcNow.AddMonths(-1),
                    UpdatedAt = DateTime.UtcNow
                }
            };

            // Apply filters
            if (query.Category.HasValue)
            {
                equipment = equipment.Where(e => e.Category == query.Category.Value).ToList();
            }

            if (query.Condition.HasValue)
            {
                equipment = equipment.Where(e => e.Condition == query.Condition.Value).ToList();
            }

            if (query.IsAvailableForRental.HasValue)
            {
                equipment = equipment.Where(e => e.IsAvailableForRental == query.IsAvailableForRental.Value).ToList();
            }

            if (query.IsAvailableForSale.HasValue)
            {
                equipment = equipment.Where(e => e.IsAvailableForSale == query.IsAvailableForSale.Value).ToList();
            }

            return Ok(ApiResponse<IEnumerable<EquipmentDto>>.SuccessResponse(
                equipment,
                $"Lấy danh sách {equipment.Count} thiết bị thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy danh sách thiết bị");
            return StatusCode(500, ApiResponse<IEnumerable<EquipmentDto>>.ErrorResponse(
                "Lỗi khi lấy danh sách thiết bị"
            ));
        }
    }

    /// <summary>
    /// Lấy chi tiết thiết bị (QR code, 156 rental history)
    /// </summary>
    /// <param name="id">ID thiết bị</param>
    [HttpGet("{id}")]
    public async Task<ActionResult<ApiResponse<EquipmentDetailDto>>> GetEquipmentById(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            var equipment = new EquipmentDetailDto
            {
                Id = id,
                Name = "Vợt Pickleball Selkirk Vanguard Power Air",
                Description = "Vợt chuyên nghiệp với công nghệ Power Air",
                Category = EquipmentCategory.Rackets,
                Brand = "Selkirk",
                Model = "Vanguard Power Air",
                Size = "Standard",
                PurchasePrice = 3500000,
                RentalPricePerHour = 50000,
                SalePrice = 4200000,
                Condition = EquipmentCondition.New,
                IsAvailableForRental = true,
                IsAvailableForSale = true,
                QRCode = "EQ-001-QR",
                Barcode = "8934567890123",
                PhotoUrl = "https://example.com/racket1.jpg",
                StockQuantity = 15,
                MinStockLevel = 5,
                MaxStockLevel = 30,
                VenueId = Guid.NewGuid(),
                TotalRentals = 156,
                ActiveRentals = 3,
                TotalRentalRevenue = 7800000,
                RecentRentals = new List<RentalDto>
                {
                    new RentalDto
                    {
                        Id = Guid.NewGuid(),
                        CustomerName = "Nguyễn Văn A",
                        EquipmentName = "Vợt Pickleball Selkirk",
                        RentalDate = DateTime.UtcNow.AddDays(-2),
                        ExpectedReturnDate = DateTime.UtcNow.AddDays(1),
                        Status = RentalStatus.Active,
                        RentalPrice = 150000,
                        DepositAmount = 300000
                    }
                },
                MaintenanceHistory = new List<EquipmentMaintenanceDto>
                {
                    new EquipmentMaintenanceDto
                    {
                        Id = Guid.NewGuid(),
                        EquipmentName = "Vợt Pickleball Selkirk",
                        MaintenanceDate = DateTime.UtcNow.AddMonths(-1),
                        MaintenanceType = "Clean",
                        Description = "Vệ sinh và bảo dưỡng định kỳ",
                        Cost = 50000,
                        PerformedBy = "Nguyễn Văn B"
                    }
                },
                CreatedAt = DateTime.UtcNow.AddMonths(-3),
                UpdatedAt = DateTime.UtcNow
            };

            return Ok(ApiResponse<EquipmentDetailDto>.SuccessResponse(
                equipment,
                "Lấy chi tiết thiết bị thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy chi tiết thiết bị {EquipmentId}", id);
            return StatusCode(500, ApiResponse<EquipmentDetailDto>.ErrorResponse(
                "Lỗi khi lấy chi tiết thiết bị"
            ));
        }
    }

    /// <summary>
    /// Lấy thiết bị theo danh mục
    /// </summary>
    /// <param name="category">Danh mục (Rackets/Balls/Shoes/Shirts/Accessories)</param>
    [HttpGet("by-category/{category}")]
    public async Task<ActionResult<ApiResponse<IEnumerable<EquipmentDto>>>> GetEquipmentByCategory(EquipmentCategory category)
    {
        try
        {
            await Task.CompletedTask;
            var equipment = new List<EquipmentDto>
            {
                new EquipmentDto
                {
                    Id = Guid.NewGuid(),
                    Name = "Vợt Pickleball Selkirk",
                    Category = category,
                    Brand = "Selkirk",
                    PurchasePrice = 3500000,
                    RentalPricePerHour = 50000,
                    SalePrice = 4200000,
                    Condition = EquipmentCondition.New,
                    IsAvailableForRental = true,
                    IsAvailableForSale = true,
                    StockQuantity = 15,
                    VenueId = Guid.NewGuid(),
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                }
            };

            return Ok(ApiResponse<IEnumerable<EquipmentDto>>.SuccessResponse(
                equipment,
                $"Lấy danh sách thiết bị danh mục {category} thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy thiết bị theo danh mục {Category}", category);
            return StatusCode(500, ApiResponse<IEnumerable<EquipmentDto>>.ErrorResponse(
                "Lỗi khi lấy thiết bị theo danh mục"
            ));
        }
    }

    /// <summary>
    /// Lấy thiết bị có sẵn cho thuê
    /// </summary>
    [HttpGet("available")]
    public async Task<ActionResult<ApiResponse<IEnumerable<EquipmentDto>>>> GetAvailableEquipment()
    {
        try
        {
            await Task.CompletedTask;
            var equipment = new List<EquipmentDto>
            {
                new EquipmentDto
                {
                    Id = Guid.NewGuid(),
                    Name = "Vợt Pickleball Selkirk",
                    Category = EquipmentCategory.Rackets,
                    IsAvailableForRental = true,
                    StockQuantity = 15,
                    RentalPricePerHour = 50000,
                    VenueId = Guid.NewGuid(),
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                }
            };

            return Ok(ApiResponse<IEnumerable<EquipmentDto>>.SuccessResponse(
                equipment,
                $"Lấy danh sách {equipment.Count} thiết bị có sẵn"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy thiết bị có sẵn");
            return StatusCode(500, ApiResponse<IEnumerable<EquipmentDto>>.ErrorResponse(
                "Lỗi khi lấy thiết bị có sẵn"
            ));
        }
    }

    /// <summary>
    /// Thêm thiết bị mới (3-step: Info, Pricing, QR/Photos)
    /// </summary>
    /// <param name="dto">Thông tin thiết bị</param>
    [HttpPost]
    public async Task<ActionResult<ApiResponse<EquipmentDto>>> CreateEquipment([FromBody] CreateEquipmentDto dto)
    {
        try
        {
            await Task.CompletedTask;
            var equipment = new EquipmentDto
            {
                Id = Guid.NewGuid(),
                Name = dto.Name,
                Description = dto.Description,
                Category = dto.Category,
                Brand = dto.Brand,
                Model = dto.Model,
                Size = dto.Size,
                PurchasePrice = dto.PurchasePrice,
                RentalPricePerHour = dto.RentalPricePerHour,
                SalePrice = dto.SalePrice,
                Condition = dto.Condition,
                IsAvailableForRental = dto.IsAvailableForRental,
                IsAvailableForSale = dto.IsAvailableForSale,
                QRCode = dto.QRCode,
                Barcode = dto.Barcode,
                PhotoUrl = dto.PhotoUrl,
                StockQuantity = dto.StockQuantity,
                MinStockLevel = dto.MinStockLevel,
                MaxStockLevel = dto.MaxStockLevel,
                VenueId = dto.VenueId,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _logger.LogInformation("Đã tạo thiết bị mới: {EquipmentName}", dto.Name);

            return CreatedAtAction(
                nameof(GetEquipmentById),
                new { id = equipment.Id },
                ApiResponse<EquipmentDto>.SuccessResponse(
                    equipment,
                    "Thêm thiết bị mới thành công"
                )
            );
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi tạo thiết bị mới");
            return StatusCode(500, ApiResponse<EquipmentDto>.ErrorResponse(
                "Lỗi khi tạo thiết bị mới"
            ));
        }
    }

    /// <summary>
    /// Cập nhật thiết bị
    /// </summary>
    /// <param name="id">ID thiết bị</param>
    /// <param name="dto">Thông tin cập nhật</param>
    [HttpPut("{id}")]
    public async Task<ActionResult<ApiResponse<EquipmentDto>>> UpdateEquipment(Guid id, [FromBody] UpdateEquipmentDto dto)
    {
        try
        {
            await Task.CompletedTask;
            var equipment = new EquipmentDto
            {
                Id = id,
                Name = dto.Name ?? "Vợt Pickleball Selkirk",
                Category = dto.Category ?? EquipmentCategory.Rackets,
                PurchasePrice = dto.PurchasePrice ?? 3500000,
                RentalPricePerHour = dto.RentalPricePerHour ?? 50000,
                SalePrice = dto.SalePrice ?? 4200000,
                Condition = dto.Condition ?? EquipmentCondition.Good,
                IsAvailableForRental = dto.IsAvailableForRental ?? true,
                IsAvailableForSale = dto.IsAvailableForSale ?? true,
                StockQuantity = dto.StockQuantity ?? 15,
                VenueId = Guid.NewGuid(),
                CreatedAt = DateTime.UtcNow.AddMonths(-3),
                UpdatedAt = DateTime.UtcNow
            };

            _logger.LogInformation("Đã cập nhật thiết bị: {EquipmentId}", id);

            return Ok(ApiResponse<EquipmentDto>.SuccessResponse(
                equipment,
                "Cập nhật thiết bị thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi cập nhật thiết bị {EquipmentId}", id);
            return StatusCode(500, ApiResponse<EquipmentDto>.ErrorResponse(
                "Lỗi khi cập nhật thiết bị"
            ));
        }
    }

    /// <summary>
    /// Xóa thiết bị
    /// </summary>
    /// <param name="id">ID thiết bị</param>
    [HttpDelete("{id}")]
    public async Task<ActionResult<ApiResponse<bool>>> DeleteEquipment(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            _logger.LogInformation("Đã xóa thiết bị: {EquipmentId}", id);

            return Ok(ApiResponse<bool>.SuccessResponse(
                true,
                "Xóa thiết bị thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi xóa thiết bị {EquipmentId}", id);
            return StatusCode(500, ApiResponse<bool>.ErrorResponse(
                "Lỗi khi xóa thiết bị"
            ));
        }
    }
}

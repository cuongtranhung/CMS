using Microsoft.AspNetCore.Mvc;
using CMS.Application.DTOs;
using CMS.Application.DTOs.Common;
using CMS.Core.Enums;

namespace CMS.API.Controllers;

/// <summary>
/// Controller quản lý bán hàng thiết bị
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class SalesController : ControllerBase
{
    private readonly ILogger<SalesController> _logger;

    public SalesController(ILogger<SalesController> logger)
    {
        _logger = logger;
    }

    /// <summary>
    /// Lấy danh sách tất cả giao dịch bán hàng
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<ApiResponse<IEnumerable<SaleDto>>>> GetAllSales(
        [FromQuery] DateTime? startDate,
        [FromQuery] DateTime? endDate,
        [FromQuery] Guid? customerId)
    {
        try
        {
            await Task.CompletedTask;
            var sales = new List<SaleDto>
            {
                new SaleDto
                {
                    Id = Guid.NewGuid(),
                    SaleNumber = "SALE-2024-001",
                    CustomerId = Guid.NewGuid(),
                    CustomerName = "Nguyễn Văn A",
                    SaleDate = DateTime.UtcNow.AddDays(-1),
                    TotalAmount = 4200000,
                    DiscountAmount = 200000,
                    FinalAmount = 4000000,
                    PaymentMethod = "MoMo",
                    IsRefunded = false,
                    VenueId = Guid.NewGuid(),
                    Items = new List<SaleItemDto>
                    {
                        new SaleItemDto
                        {
                            EquipmentId = Guid.NewGuid(),
                            EquipmentName = "Vợt Pickleball Selkirk",
                            Quantity = 1,
                            UnitPrice = 4200000,
                            DiscountAmount = 200000,
                            TotalAmount = 4000000
                        }
                    },
                    CreatedAt = DateTime.UtcNow.AddDays(-1)
                },
                new SaleDto
                {
                    Id = Guid.NewGuid(),
                    SaleNumber = "SALE-2024-002",
                    CustomerId = Guid.NewGuid(),
                    CustomerName = "Trần Thị B",
                    SaleDate = DateTime.UtcNow,
                    TotalAmount = 600000,
                    DiscountAmount = 0,
                    FinalAmount = 600000,
                    PaymentMethod = "VNPay",
                    IsRefunded = false,
                    VenueId = Guid.NewGuid(),
                    Items = new List<SaleItemDto>
                    {
                        new SaleItemDto
                        {
                            EquipmentId = Guid.NewGuid(),
                            EquipmentName = "Bóng Pickleball Dura",
                            Quantity = 3,
                            UnitPrice = 200000,
                            DiscountAmount = 0,
                            TotalAmount = 600000
                        }
                    },
                    CreatedAt = DateTime.UtcNow
                }
            };

            // Apply filters
            if (startDate.HasValue)
            {
                sales = sales.Where(s => s.SaleDate >= startDate.Value).ToList();
            }

            if (endDate.HasValue)
            {
                sales = sales.Where(s => s.SaleDate <= endDate.Value).ToList();
            }

            if (customerId.HasValue)
            {
                sales = sales.Where(s => s.CustomerId == customerId.Value).ToList();
            }

            return Ok(ApiResponse<IEnumerable<SaleDto>>.SuccessResponse(
                sales,
                $"Lấy danh sách {sales.Count} giao dịch bán hàng thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy danh sách bán hàng");
            return StatusCode(500, ApiResponse<IEnumerable<SaleDto>>.ErrorResponse(
                "Lỗi khi lấy danh sách bán hàng"
            ));
        }
    }

    /// <summary>
    /// Lấy chi tiết giao dịch bán hàng (receipt)
    /// </summary>
    /// <param name="id">ID giao dịch</param>
    [HttpGet("{id}")]
    public async Task<ActionResult<ApiResponse<SaleDto>>> GetSaleById(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            var sale = new SaleDto
            {
                Id = id,
                SaleNumber = "SALE-2024-001",
                CustomerId = Guid.NewGuid(),
                CustomerName = "Nguyễn Văn A",
                SaleDate = DateTime.UtcNow.AddDays(-1),
                TotalAmount = 4200000,
                DiscountAmount = 200000,
                FinalAmount = 4000000,
                PaymentMethod = "MoMo",
                IsRefunded = false,
                Notes = "Khách hàng VIP",
                VenueId = Guid.NewGuid(),
                Items = new List<SaleItemDto>
                {
                    new SaleItemDto
                    {
                        EquipmentId = Guid.NewGuid(),
                        EquipmentName = "Vợt Pickleball Selkirk Vanguard Power Air",
                        Quantity = 1,
                        UnitPrice = 4200000,
                        DiscountAmount = 200000,
                        TotalAmount = 4000000
                    }
                },
                CreatedAt = DateTime.UtcNow.AddDays(-1)
            };

            return Ok(ApiResponse<SaleDto>.SuccessResponse(
                sale,
                "Lấy chi tiết giao dịch thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy chi tiết bán hàng {SaleId}", id);
            return StatusCode(500, ApiResponse<SaleDto>.ErrorResponse(
                "Lỗi khi lấy chi tiết bán hàng"
            ));
        }
    }

    /// <summary>
    /// Tạo giao dịch bán hàng (POS transaction, multi-items)
    /// </summary>
    /// <param name="dto">Thông tin bán hàng</param>
    [HttpPost]
    public async Task<ActionResult<ApiResponse<SaleDto>>> CreateSale([FromBody] CreateSaleDto dto)
    {
        try
        {
            await Task.CompletedTask;
            // Calculate totals
            decimal totalAmount = dto.Items.Sum(i => i.UnitPrice * i.Quantity);
            decimal totalItemDiscount = dto.Items.Sum(i => i.DiscountAmount);
            decimal finalAmount = totalAmount - totalItemDiscount - dto.DiscountAmount;

            var saleNumber = $"SALE-{DateTime.UtcNow:yyyyMMdd}-{new Random().Next(1000, 9999)}";

            var sale = new SaleDto
            {
                Id = Guid.NewGuid(),
                SaleNumber = saleNumber,
                CustomerId = dto.CustomerId,
                CustomerName = "Khách hàng",
                SaleDate = dto.SaleDate,
                TotalAmount = totalAmount,
                DiscountAmount = dto.DiscountAmount + totalItemDiscount,
                FinalAmount = finalAmount,
                PaymentMethod = dto.PaymentMethod,
                IsRefunded = false,
                Notes = dto.Notes,
                VenueId = dto.VenueId,
                Items = dto.Items.Select(i => new SaleItemDto
                {
                    EquipmentId = i.EquipmentId,
                    EquipmentName = "Thiết bị",
                    Quantity = i.Quantity,
                    UnitPrice = i.UnitPrice,
                    DiscountAmount = i.DiscountAmount,
                    TotalAmount = (i.UnitPrice * i.Quantity) - i.DiscountAmount
                }).ToList(),
                CreatedAt = DateTime.UtcNow
            };

            _logger.LogInformation("Đã tạo giao dịch bán hàng: {SaleNumber}, Tổng: {FinalAmount}đ, Phương thức: {PaymentMethod}",
                saleNumber, finalAmount, dto.PaymentMethod);

            return CreatedAtAction(
                nameof(GetSaleById),
                new { id = sale.Id },
                ApiResponse<SaleDto>.SuccessResponse(
                    sale,
                    $"Tạo giao dịch bán hàng thành công. Tổng: {finalAmount:N0}đ"
                )
            );
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi tạo giao dịch bán hàng");
            return StatusCode(500, ApiResponse<SaleDto>.ErrorResponse(
                "Lỗi khi tạo giao dịch bán hàng"
            ));
        }
    }

    /// <summary>
    /// Xử lý hoàn trả
    /// </summary>
    /// <param name="id">ID giao dịch</param>
    /// <param name="dto">Thông tin hoàn trả</param>
    [HttpPost("{id}/refund")]
    public async Task<ActionResult<ApiResponse<SaleDto>>> RefundSale(Guid id, [FromBody] RefundSaleDto dto)
    {
        try
        {
            await Task.CompletedTask;
            var sale = new SaleDto
            {
                Id = id,
                SaleNumber = "SALE-2024-001",
                CustomerId = Guid.NewGuid(),
                CustomerName = "Nguyễn Văn A",
                SaleDate = DateTime.UtcNow.AddDays(-5),
                TotalAmount = 4200000,
                DiscountAmount = 200000,
                FinalAmount = 4000000,
                PaymentMethod = "MoMo",
                IsRefunded = true,
                RefundDate = dto.RefundDate,
                RefundAmount = dto.RefundAmount,
                RefundReason = dto.RefundReason,
                VenueId = Guid.NewGuid(),
                Items = new List<SaleItemDto>(),
                CreatedAt = DateTime.UtcNow.AddDays(-5)
            };

            _logger.LogInformation("Đã hoàn trả giao dịch: {SaleId}, Số tiền: {RefundAmount}đ, Lý do: {Reason}",
                id, dto.RefundAmount, dto.RefundReason);

            return Ok(ApiResponse<SaleDto>.SuccessResponse(
                sale,
                $"Hoàn trả thành công. Số tiền: {dto.RefundAmount:N0}đ"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi hoàn trả giao dịch {SaleId}", id);
            return StatusCode(500, ApiResponse<SaleDto>.ErrorResponse(
                "Lỗi khi hoàn trả giao dịch"
            ));
        }
    }

    /// <summary>
    /// Lấy phân tích bán hàng (33.1M revenue)
    /// </summary>
    [HttpGet("analytics")]
    public async Task<ActionResult<ApiResponse<SalesAnalyticsDto>>> GetSalesAnalytics(
        [FromQuery] DateTime? startDate,
        [FromQuery] DateTime? endDate)
    {
        try
        {
            await Task.CompletedTask;
            var analytics = new SalesAnalyticsDto
            {
                TotalRevenue = 33100000,
                TotalSales = 156,
                AverageOrderValue = 212179,
                TotalRefunds = 8,
                TotalRefundAmount = 2400000,
                SalesByCategory = new List<CategorySalesDto>
                {
                    new CategorySalesDto
                    {
                        Category = "Rackets",
                        Revenue = 18500000,
                        Units = 42
                    },
                    new CategorySalesDto
                    {
                        Category = "Balls",
                        Revenue = 6200000,
                        Units = 310
                    },
                    new CategorySalesDto
                    {
                        Category = "Shoes",
                        Revenue = 5800000,
                        Units = 18
                    },
                    new CategorySalesDto
                    {
                        Category = "Shirts",
                        Revenue = 2600000,
                        Units = 52
                    }
                },
                TopSellingProducts = new List<TopSellingProductDto>
                {
                    new TopSellingProductDto
                    {
                        EquipmentId = Guid.NewGuid(),
                        EquipmentName = "Vợt Pickleball Selkirk Vanguard",
                        UnitsSold = 28,
                        Revenue = 11760000
                    },
                    new TopSellingProductDto
                    {
                        EquipmentId = Guid.NewGuid(),
                        EquipmentName = "Bóng Dura Fast 40",
                        UnitsSold = 180,
                        Revenue = 3600000
                    },
                    new TopSellingProductDto
                    {
                        EquipmentId = Guid.NewGuid(),
                        EquipmentName = "Giày Nike Air Zoom",
                        UnitsSold = 15,
                        Revenue = 4800000
                    }
                }
            };

            return Ok(ApiResponse<SalesAnalyticsDto>.SuccessResponse(
                analytics,
                $"Phân tích bán hàng: Doanh thu {analytics.TotalRevenue:N0}đ, {analytics.TotalSales} đơn"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy phân tích bán hàng");
            return StatusCode(500, ApiResponse<SalesAnalyticsDto>.ErrorResponse(
                "Lỗi khi lấy phân tích bán hàng"
            ));
        }
    }
}

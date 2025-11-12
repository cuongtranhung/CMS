using Microsoft.AspNetCore.Mvc;
using CMS.Application.DTOs;
using CMS.Application.DTOs.Common;

namespace CMS.API.Controllers;

/// <summary>
/// Controller quản lý đơn đặt hàng từ nhà cung cấp
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class PurchaseOrdersController : ControllerBase
{
    private readonly ILogger<PurchaseOrdersController> _logger;

    public PurchaseOrdersController(ILogger<PurchaseOrdersController> logger)
    {
        _logger = logger;
    }

    /// <summary>
    /// Lấy danh sách tất cả đơn đặt hàng
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<ApiResponse<IEnumerable<PurchaseOrderDto>>>> GetAllPurchaseOrders(
        [FromQuery] string? status,
        [FromQuery] DateTime? startDate,
        [FromQuery] DateTime? endDate)
    {
        try
        {
            await Task.CompletedTask;
            var purchaseOrders = new List<PurchaseOrderDto>
            {
                new PurchaseOrderDto
                {
                    Id = Guid.NewGuid(),
                    PONumber = "PO-2024-001",
                    VendorName = "Công ty TNHH Thiết bị Thể thao Việt",
                    VendorContact = "0901234567",
                    OrderDate = DateTime.UtcNow.AddDays(-15),
                    ExpectedDeliveryDate = DateTime.UtcNow.AddDays(-5),
                    ActualDeliveryDate = DateTime.UtcNow.AddDays(-3),
                    SubTotal = 35000000,
                    VATAmount = 3500000, // 10%
                    TotalAmount = 38500000,
                    Status = "Received",
                    IsReceived = true,
                    VenueId = Guid.NewGuid(),
                    Items = new List<PurchaseOrderItemDto>
                    {
                        new PurchaseOrderItemDto
                        {
                            EquipmentId = Guid.NewGuid(),
                            EquipmentName = "Vợt Pickleball Selkirk",
                            OrderedQuantity = 10,
                            ReceivedQuantity = 10,
                            UnitPrice = 3500000,
                            TotalAmount = 35000000,
                            QualityNotes = "Tình trạng tốt"
                        }
                    },
                    CreatedAt = DateTime.UtcNow.AddDays(-15)
                },
                new PurchaseOrderDto
                {
                    Id = Guid.NewGuid(),
                    PONumber = "PO-2024-002",
                    VendorName = "Nhà phân phối Dura Việt Nam",
                    VendorContact = "0912345678",
                    OrderDate = DateTime.UtcNow.AddDays(-5),
                    ExpectedDeliveryDate = DateTime.UtcNow.AddDays(5),
                    SubTotal = 15000000,
                    VATAmount = 1500000,
                    TotalAmount = 16500000,
                    Status = "Pending",
                    IsReceived = false,
                    VenueId = Guid.NewGuid(),
                    Items = new List<PurchaseOrderItemDto>
                    {
                        new PurchaseOrderItemDto
                        {
                            EquipmentId = Guid.NewGuid(),
                            EquipmentName = "Bóng Pickleball Dura Fast 40",
                            OrderedQuantity = 100,
                            UnitPrice = 150000,
                            TotalAmount = 15000000
                        }
                    },
                    CreatedAt = DateTime.UtcNow.AddDays(-5)
                }
            };

            // Apply filters
            if (!string.IsNullOrEmpty(status))
            {
                purchaseOrders = purchaseOrders.Where(po => po.Status.Equals(status, StringComparison.OrdinalIgnoreCase)).ToList();
            }

            if (startDate.HasValue)
            {
                purchaseOrders = purchaseOrders.Where(po => po.OrderDate >= startDate.Value).ToList();
            }

            if (endDate.HasValue)
            {
                purchaseOrders = purchaseOrders.Where(po => po.OrderDate <= endDate.Value).ToList();
            }

            return Ok(ApiResponse<IEnumerable<PurchaseOrderDto>>.SuccessResponse(
                purchaseOrders,
                $"Lấy danh sách {purchaseOrders.Count} đơn đặt hàng thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy danh sách đơn đặt hàng");
            return StatusCode(500, ApiResponse<IEnumerable<PurchaseOrderDto>>.ErrorResponse(
                "Lỗi khi lấy danh sách đơn đặt hàng"
            ));
        }
    }

    /// <summary>
    /// Tạo đơn đặt hàng (vendor, items, VAT 10%)
    /// </summary>
    /// <param name="dto">Thông tin đơn đặt hàng</param>
    [HttpPost]
    public async Task<ActionResult<ApiResponse<PurchaseOrderDto>>> CreatePurchaseOrder([FromBody] CreatePurchaseOrderDto dto)
    {
        try
        {
            await Task.CompletedTask;
            // Calculate totals
            decimal subTotal = dto.Items.Sum(i => i.UnitPrice * i.OrderedQuantity);
            decimal vatAmount = subTotal * 0.1m; // VAT 10%
            decimal totalAmount = subTotal + vatAmount;

            var poNumber = $"PO-{DateTime.UtcNow:yyyyMMdd}-{new Random().Next(1000, 9999)}";

            var purchaseOrder = new PurchaseOrderDto
            {
                Id = Guid.NewGuid(),
                PONumber = poNumber,
                VendorName = dto.VendorName,
                VendorContact = dto.VendorContact,
                OrderDate = dto.OrderDate,
                ExpectedDeliveryDate = dto.ExpectedDeliveryDate,
                SubTotal = subTotal,
                VATAmount = vatAmount,
                TotalAmount = totalAmount,
                Status = "Pending",
                IsReceived = false,
                Notes = dto.Notes,
                VenueId = dto.VenueId,
                Items = dto.Items.Select(i => new PurchaseOrderItemDto
                {
                    EquipmentId = i.EquipmentId,
                    EquipmentName = "Thiết bị",
                    OrderedQuantity = i.OrderedQuantity,
                    UnitPrice = i.UnitPrice,
                    TotalAmount = i.UnitPrice * i.OrderedQuantity
                }).ToList(),
                CreatedAt = DateTime.UtcNow
            };

            _logger.LogInformation("Đã tạo đơn đặt hàng: {PONumber}, Nhà cung cấp: {Vendor}, Tổng: {TotalAmount}đ (VAT 10%: {VATAmount}đ)",
                poNumber, dto.VendorName, totalAmount, vatAmount);

            return CreatedAtAction(
                nameof(GetAllPurchaseOrders),
                new { id = purchaseOrder.Id },
                ApiResponse<PurchaseOrderDto>.SuccessResponse(
                    purchaseOrder,
                    $"Tạo đơn đặt hàng thành công. Tổng: {totalAmount:N0}đ (VAT 10%: {vatAmount:N0}đ)"
                )
            );
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi tạo đơn đặt hàng");
            return StatusCode(500, ApiResponse<PurchaseOrderDto>.ErrorResponse(
                "Lỗi khi tạo đơn đặt hàng"
            ));
        }
    }

    /// <summary>
    /// Nhận hàng (quality check, variance)
    /// </summary>
    /// <param name="id">ID đơn đặt hàng</param>
    /// <param name="dto">Thông tin nhận hàng</param>
    [HttpPost("{id}/receive")]
    public async Task<ActionResult<ApiResponse<PurchaseOrderDto>>> ReceivePurchaseOrder(
        Guid id,
        [FromBody] ReceivePurchaseOrderDto dto)
    {
        try
        {
            await Task.CompletedTask;
            var purchaseOrder = new PurchaseOrderDto
            {
                Id = id,
                PONumber = "PO-2024-001",
                VendorName = "Công ty TNHH Thiết bị Thể thao Việt",
                VendorContact = "0901234567",
                OrderDate = DateTime.UtcNow.AddDays(-15),
                ExpectedDeliveryDate = DateTime.UtcNow.AddDays(-5),
                ActualDeliveryDate = dto.ActualDeliveryDate,
                SubTotal = 35000000,
                VATAmount = 3500000,
                TotalAmount = 38500000,
                Status = "Received",
                IsReceived = true,
                Notes = dto.Notes,
                VenueId = Guid.NewGuid(),
                Items = dto.Items.Select(i => new PurchaseOrderItemDto
                {
                    EquipmentId = Guid.NewGuid(),
                    EquipmentName = "Thiết bị",
                    OrderedQuantity = 10,
                    ReceivedQuantity = i.ReceivedQuantity,
                    UnitPrice = 3500000,
                    TotalAmount = 35000000,
                    QualityNotes = i.QualityNotes
                }).ToList(),
                CreatedAt = DateTime.UtcNow.AddDays(-15)
            };

            // Check for variances
            var variances = dto.Items.Where(i => i.ReceivedQuantity != 10).ToList();

            _logger.LogInformation("Đã nhận đơn hàng: {PONumber}, Ngày nhận: {ActualDate}, Chênh lệch: {VarianceCount}",
                purchaseOrder.PONumber, dto.ActualDeliveryDate, variances.Count);

            var message = variances.Any()
                ? $"Nhận hàng thành công. Có {variances.Count} mặt hàng có chênh lệch số lượng."
                : "Nhận hàng thành công. Đầy đủ theo đơn đặt.";

            return Ok(ApiResponse<PurchaseOrderDto>.SuccessResponse(
                purchaseOrder,
                message
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi nhận đơn hàng {POId}", id);
            return StatusCode(500, ApiResponse<PurchaseOrderDto>.ErrorResponse(
                "Lỗi khi nhận đơn hàng"
            ));
        }
    }
}

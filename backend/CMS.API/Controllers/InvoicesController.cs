using Microsoft.AspNetCore.Mvc;
using CMS.Application.DTOs;
using CMS.Application.DTOs.Common;

namespace CMS.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class InvoicesController : ControllerBase
{
    private readonly ILogger<InvoicesController> _logger;

    public InvoicesController(ILogger<InvoicesController> logger)
    {
        _logger = logger;
    }

    /// <summary>
    /// Lấy danh sách invoices với bộ lọc
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<ApiResponse<IEnumerable<InvoiceDto>>>> GetInvoices([FromQuery] InvoiceQueryDto query)
    {
        try
        {
            // TODO: Implement repository call
            var invoices = GenerateMockInvoices(query);

            return Ok(ApiResponse<IEnumerable<InvoiceDto>>.SuccessResponse(
                invoices,
                $"Lấy danh sách {invoices.Count} invoices thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy danh sách invoices");
            return StatusCode(500, ApiResponse<IEnumerable<InvoiceDto>>.ErrorResponse(
                "Có lỗi xảy ra khi lấy danh sách invoices",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Lấy chi tiết invoice theo ID với line items
    /// </summary>
    [HttpGet("{id}")]
    public async Task<ActionResult<ApiResponse<InvoiceDto>>> GetInvoice(Guid id)
    {
        try
        {
            // TODO: Implement repository call
            var invoice = new InvoiceDto
            {
                Id = id,
                InvoiceNumber = $"INV-{DateTime.UtcNow:yyyyMMdd}-001",
                CustomerId = Guid.NewGuid(),
                CustomerName = "Nguyễn Văn A",
                CustomerEmail = "nguyenvana@example.com",
                CustomerPhone = "+84912345678",
                InvoiceDate = DateTime.UtcNow,
                DueDate = DateTime.UtcNow.AddDays(7),
                SubTotal = 1500000,
                VatRate = 0.10m,
                VatAmount = 150000,
                TotalAmount = 1650000,
                PaidAmount = 0,
                BalanceAmount = 1650000,
                Status = "Sent",
                SentAt = DateTime.UtcNow,
                CreatedAt = DateTime.UtcNow,
                LineItems = new List<InvoiceLineItemDto>
                {
                    new InvoiceLineItemDto
                    {
                        Id = Guid.NewGuid(),
                        InvoiceId = id,
                        Description = "Đặt sân Pickleball - Court 1",
                        Quantity = 2,
                        UnitPrice = 500000,
                        Amount = 1000000,
                        BookingId = Guid.NewGuid(),
                        BookingCode = "BK20250111001"
                    },
                    new InvoiceLineItemDto
                    {
                        Id = Guid.NewGuid(),
                        InvoiceId = id,
                        Description = "Thuê vợt Pickleball",
                        Quantity = 2,
                        UnitPrice = 250000,
                        Amount = 500000
                    }
                }
            };

            return Ok(ApiResponse<InvoiceDto>.SuccessResponse(
                invoice,
                "Lấy thông tin invoice thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy chi tiết invoice {InvoiceId}", id);
            return StatusCode(500, ApiResponse<InvoiceDto>.ErrorResponse(
                "Có lỗi xảy ra khi lấy thông tin invoice",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Lấy invoices theo customer ID
    /// </summary>
    [HttpGet("by-customer/{customerId}")]
    public async Task<ActionResult<ApiResponse<IEnumerable<InvoiceDto>>>> GetInvoicesByCustomer(Guid customerId)
    {
        try
        {
            // TODO: Implement repository call
            var invoices = new List<InvoiceDto>();

            return Ok(ApiResponse<IEnumerable<InvoiceDto>>.SuccessResponse(
                invoices,
                $"Lấy {invoices.Count} invoices của khách hàng thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy invoices cho customer {CustomerId}", customerId);
            return StatusCode(500, ApiResponse<IEnumerable<InvoiceDto>>.ErrorResponse(
                "Có lỗi xảy ra khi lấy invoices",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Tạo invoice mới từ bookings
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<ApiResponse<InvoiceDto>>> CreateInvoice([FromBody] CreateInvoiceDto dto)
    {
        try
        {
            // TODO: Validate customer exists
            // TODO: Validate all bookings exist and belong to customer
            // TODO: Calculate totals
            // TODO: Save to database

            var subTotal = dto.BookingIds.Count * 500000m; // Mock calculation
            var vatAmount = subTotal * dto.VatRate;
            var totalAmount = subTotal + vatAmount;

            var invoice = new InvoiceDto
            {
                Id = Guid.NewGuid(),
                InvoiceNumber = GenerateInvoiceNumber(),
                CustomerId = dto.CustomerId,
                CustomerName = "Nguyễn Văn A", // TODO: Get from customer
                InvoiceDate = DateTime.UtcNow,
                DueDate = dto.DueDate,
                SubTotal = subTotal,
                VatRate = dto.VatRate,
                VatAmount = vatAmount,
                TotalAmount = totalAmount,
                PaidAmount = 0,
                BalanceAmount = totalAmount,
                Status = "Draft",
                Notes = dto.Notes,
                CreatedAt = DateTime.UtcNow,
                LineItems = dto.BookingIds.Select((bookingId, index) => new InvoiceLineItemDto
                {
                    Id = Guid.NewGuid(),
                    InvoiceId = Guid.NewGuid(),
                    Description = $"Đặt sân - Booking {index + 1}",
                    Quantity = 1,
                    UnitPrice = 500000,
                    Amount = 500000,
                    BookingId = bookingId,
                    BookingCode = $"BK2025011100{index + 1}"
                }).ToList()
            };

            return Ok(ApiResponse<InvoiceDto>.SuccessResponse(
                invoice,
                $"Tạo invoice thành công. Tổng tiền: {totalAmount:N0}đ"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi tạo invoice");
            return StatusCode(500, ApiResponse<InvoiceDto>.ErrorResponse(
                "Có lỗi xảy ra khi tạo invoice",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Cập nhật invoice
    /// </summary>
    [HttpPut("{id}")]
    public async Task<ActionResult<ApiResponse<InvoiceDto>>> UpdateInvoice(Guid id, [FromBody] UpdateInvoiceDto dto)
    {
        try
        {
            // TODO: Validate invoice exists and status allows update
            // TODO: Update invoice
            // TODO: Recalculate totals if line items changed

            var invoice = new InvoiceDto
            {
                Id = id,
                UpdatedAt = DateTime.UtcNow
            };

            return Ok(ApiResponse<InvoiceDto>.SuccessResponse(
                invoice,
                "Cập nhật invoice thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi cập nhật invoice {InvoiceId}", id);
            return StatusCode(500, ApiResponse<InvoiceDto>.ErrorResponse(
                "Có lỗi xảy ra khi cập nhật invoice",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Gửi invoice qua email (kèm PDF)
    /// </summary>
    [HttpPost("{id}/send")]
    public async Task<ActionResult<ApiResponse<object>>> SendInvoice(Guid id, [FromBody] SendInvoiceDto dto)
    {
        try
        {
            // TODO: Validate invoice exists
            // TODO: Generate PDF
            // TODO: Send email with attachment
            // TODO: Update invoice status and sent date

            var result = new
            {
                InvoiceId = id,
                SentTo = dto.EmailOverride ?? "customer@example.com",
                SentAt = DateTime.UtcNow,
                Subject = dto.Subject ?? "Hóa đơn thanh toán",
                Status = "Sent"
            };

            return Ok(ApiResponse<object>.SuccessResponse(
                result,
                "Gửi invoice qua email thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi gửi invoice {InvoiceId}", id);
            return StatusCode(500, ApiResponse<object>.ErrorResponse(
                "Có lỗi xảy ra khi gửi invoice",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Đánh dấu invoice đã thanh toán
    /// </summary>
    [HttpPost("{id}/mark-paid")]
    public async Task<ActionResult<ApiResponse<InvoiceDto>>> MarkInvoicePaid(Guid id, [FromBody] MarkInvoicePaidDto dto)
    {
        try
        {
            // TODO: Validate invoice exists
            // TODO: Validate payment exists
            // TODO: Update invoice status

            var invoice = new InvoiceDto
            {
                Id = id,
                Status = "Paid",
                PaidAmount = 1650000,
                BalanceAmount = 0,
                PaidAt = dto.PaidDate ?? DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            return Ok(ApiResponse<InvoiceDto>.SuccessResponse(
                invoice,
                "Đánh dấu invoice đã thanh toán thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi đánh dấu invoice paid {InvoiceId}", id);
            return StatusCode(500, ApiResponse<InvoiceDto>.ErrorResponse(
                "Có lỗi xảy ra khi cập nhật invoice",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Tải PDF của invoice
    /// </summary>
    [HttpGet("{id}/pdf")]
    public async Task<IActionResult> DownloadInvoicePdf(Guid id)
    {
        try
        {
            // TODO: Validate invoice exists
            // TODO: Generate PDF
            // TODO: Return PDF file

            // Mock: Return a text file as placeholder
            var content = $"Invoice PDF for ID: {id}\nGenerated at: {DateTime.UtcNow}";
            var bytes = System.Text.Encoding.UTF8.GetBytes(content);

            return File(bytes, "application/pdf", $"invoice-{id}.pdf");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi tải PDF invoice {InvoiceId}", id);
            return StatusCode(500);
        }
    }

    #region Private Methods

    private List<InvoiceDto> GenerateMockInvoices(InvoiceQueryDto query)
    {
        var invoices = new List<InvoiceDto>();

        for (int i = 0; i < 3; i++)
        {
            var subTotal = 1500000m + (i * 500000);
            var vatAmount = subTotal * 0.10m;
            var totalAmount = subTotal + vatAmount;

            invoices.Add(new InvoiceDto
            {
                Id = Guid.NewGuid(),
                InvoiceNumber = $"INV-{DateTime.UtcNow:yyyyMMdd}-00{i + 1}",
                CustomerId = Guid.NewGuid(),
                CustomerName = $"Khách hàng {i + 1}",
                CustomerEmail = $"customer{i + 1}@example.com",
                CustomerPhone = $"+8491234567{i}",
                InvoiceDate = DateTime.UtcNow.AddDays(-i * 3),
                DueDate = DateTime.UtcNow.AddDays(7 - (i * 3)),
                SubTotal = subTotal,
                VatRate = 0.10m,
                VatAmount = vatAmount,
                TotalAmount = totalAmount,
                PaidAmount = i == 0 ? totalAmount : 0,
                BalanceAmount = i == 0 ? 0 : totalAmount,
                Status = i == 0 ? "Paid" : i == 1 ? "Sent" : "Draft",
                CreatedAt = DateTime.UtcNow.AddDays(-i * 3),
                LineItems = new List<InvoiceLineItemDto>
                {
                    new InvoiceLineItemDto
                    {
                        Id = Guid.NewGuid(),
                        Description = "Đặt sân Pickleball",
                        Quantity = 1,
                        UnitPrice = subTotal,
                        Amount = subTotal
                    }
                }
            });
        }

        // Apply filters
        if (query.CustomerId.HasValue)
            invoices = invoices.Where(i => i.CustomerId == query.CustomerId.Value).ToList();

        if (!string.IsNullOrEmpty(query.Status))
            invoices = invoices.Where(i => i.Status == query.Status).ToList();

        if (query.Overdue.HasValue && query.Overdue.Value)
            invoices = invoices.Where(i => i.DueDate < DateTime.UtcNow && i.BalanceAmount > 0).ToList();

        return invoices;
    }

    private string GenerateInvoiceNumber()
    {
        return $"INV-{DateTime.UtcNow:yyyyMMdd}-{new Random().Next(1000, 9999)}";
    }

    #endregion
}

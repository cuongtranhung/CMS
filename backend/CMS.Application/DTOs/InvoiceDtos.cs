using CMS.Core.Enums;

namespace CMS.Application.DTOs;

/// <summary>
/// DTO cho Invoice entity
/// </summary>
public class InvoiceDto
{
    public Guid Id { get; set; }
    public string InvoiceNumber { get; set; } = string.Empty;
    public Guid CustomerId { get; set; }
    public string CustomerName { get; set; } = string.Empty;
    public string? CustomerEmail { get; set; }
    public string? CustomerPhone { get; set; }
    public DateTime InvoiceDate { get; set; }
    public DateTime DueDate { get; set; }
    public decimal SubTotal { get; set; }
    public decimal VatRate { get; set; } = 0.10m; // 10% VAT
    public decimal VatAmount { get; set; }
    public decimal TotalAmount { get; set; }
    public decimal PaidAmount { get; set; }
    public decimal BalanceAmount { get; set; }
    public InvoiceStatus Status { get; set; }
    public string StatusName { get; set; } = string.Empty;
    public string? Notes { get; set; }
    public DateTime? SentAt { get; set; }
    public DateTime? PaidAt { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }

    public List<InvoiceLineItemDto> LineItems { get; set; } = new();
}

/// <summary>
/// DTO cho Invoice Line Item
/// </summary>
public class InvoiceLineItemDto
{
    public Guid Id { get; set; }
    public Guid InvoiceId { get; set; }
    public string Description { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal Amount { get; set; }
    public Guid? BookingId { get; set; }
    public string? BookingCode { get; set; }
}

/// <summary>
/// DTO để tạo invoice mới
/// </summary>
public class CreateInvoiceDto
{
    public Guid CustomerId { get; set; }
    public List<Guid> BookingIds { get; set; } = new();
    public DateTime DueDate { get; set; }
    public decimal VatRate { get; set; } = 0.10m;
    public string? Notes { get; set; }
}

/// <summary>
/// DTO để update invoice
/// </summary>
public class UpdateInvoiceDto
{
    public DateTime? DueDate { get; set; }
    public string? Notes { get; set; }
    public List<UpdateInvoiceLineItemDto>? LineItems { get; set; }
}

/// <summary>
/// DTO để update line item
/// </summary>
public class UpdateInvoiceLineItemDto
{
    public Guid? Id { get; set; }
    public string Description { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }
    public Guid? BookingId { get; set; }
}

/// <summary>
/// Query filters cho invoice
/// </summary>
public class InvoiceQueryDto
{
    public Guid? CustomerId { get; set; }
    public InvoiceStatus? Status { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public bool? Overdue { get; set; }
    public int PageIndex { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}

/// <summary>
/// DTO cho sending invoice
/// </summary>
public class SendInvoiceDto
{
    public string? EmailOverride { get; set; }
    public string? Subject { get; set; }
    public string? Message { get; set; }
}

/// <summary>
/// DTO cho mark invoice as paid
/// </summary>
public class MarkInvoicePaidDto
{
    public Guid PaymentId { get; set; }
    public DateTime? PaidDate { get; set; }
    public string? Notes { get; set; }
}

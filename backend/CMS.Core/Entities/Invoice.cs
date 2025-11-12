using CMS.Core.Enums;

namespace CMS.Core.Entities;

/// <summary>
/// Represents an invoice for billing customers
/// Table name: Invoices
/// </summary>
public class Invoice : BaseEntity
{
    public string InvoiceNumber { get; set; } = string.Empty;
    public Guid CustomerId { get; set; }
    public DateTime InvoiceDate { get; set; }
    public DateTime DueDate { get; set; }
    public decimal SubTotal { get; set; }
    public decimal VatRate { get; set; } = 0.10m; // 10% VAT
    public decimal VatAmount { get; set; }
    public decimal TotalAmount { get; set; }
    public decimal PaidAmount { get; set; }
    public InvoiceStatus Status { get; set; }
    public string? Notes { get; set; }
    public DateTime? SentAt { get; set; }
    public DateTime? PaidAt { get; set; }

    // Navigation properties
    public User Customer { get; set; } = null!;
    public ICollection<InvoiceItem> LineItems { get; set; } = new List<InvoiceItem>();
    public ICollection<Payment> Payments { get; set; } = new List<Payment>();
}

/// <summary>
/// Represents a line item in an invoice
/// Table name: InvoiceItems
/// </summary>
public class InvoiceItem : BaseEntity
{
    public Guid InvoiceId { get; set; }
    public string Description { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal Amount { get; set; }
    public Guid? BookingId { get; set; }

    // Navigation properties
    public Invoice Invoice { get; set; } = null!;
    public Booking? Booking { get; set; }
}

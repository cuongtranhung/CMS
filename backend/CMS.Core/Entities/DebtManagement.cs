using CMS.Core.Enums;

namespace CMS.Core.Entities;

/// <summary>
/// Represents customer debt/receivables management
/// Table name: DebtManagement
/// </summary>
public class DebtManagement : BaseEntity
{
    public Guid CustomerId { get; set; }
    public Guid? InvoiceId { get; set; }
    public decimal Amount { get; set; }
    public decimal PaidAmount { get; set; }
    public DateTime DueDate { get; set; }
    public DebtStatus Status { get; set; }
    public string? Notes { get; set; }
    public DateTime? LastReminderSent { get; set; }
    public int ReminderCount { get; set; }
    public string? PaymentPlanId { get; set; } // Reference to payment plan if applicable
    public int? NumberOfInstallments { get; set; }
    public decimal? InstallmentAmount { get; set; }
    public string? InstallmentFrequency { get; set; } // Weekly, Monthly

    // Navigation properties
    public User Customer { get; set; } = null!;
    public Invoice? Invoice { get; set; }
    public ICollection<PaymentReminder> Reminders { get; set; } = new List<PaymentReminder>();
}

using CMS.Core.Enums;

namespace CMS.Core.Entities;

/// <summary>
/// Represents payment reminder logs for debt management
/// Table name: PaymentReminders
/// </summary>
public class PaymentReminder : BaseEntity
{
    public Guid DebtManagementId { get; set; }
    public ReminderChannel Channel { get; set; }
    public DateTime ScheduledAt { get; set; }
    public DateTime? SentAt { get; set; }
    public bool IsSent { get; set; }
    public string? RecipientEmail { get; set; }
    public string? RecipientPhone { get; set; }
    public string? Subject { get; set; }
    public string? Message { get; set; }
    public string? ResponseStatus { get; set; }
    public string? ErrorMessage { get; set; }
    public int RetryCount { get; set; }

    // Navigation properties
    public DebtManagement DebtManagement { get; set; } = null!;
}

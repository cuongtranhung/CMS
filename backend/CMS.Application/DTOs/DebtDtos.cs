namespace CMS.Application.DTOs;

/// <summary>
/// DTO cho Debt/Receivable
/// </summary>
public class DebtDto
{
    public Guid Id { get; set; }
    public Guid CustomerId { get; set; }
    public string CustomerName { get; set; } = string.Empty;
    public string? CustomerEmail { get; set; }
    public string? CustomerPhone { get; set; }
    public Guid? InvoiceId { get; set; }
    public string? InvoiceNumber { get; set; }
    public decimal Amount { get; set; }
    public decimal PaidAmount { get; set; }
    public decimal BalanceAmount { get; set; }
    public DateTime DueDate { get; set; }
    public int DaysOverdue { get; set; }
    public bool IsOverdue { get; set; }
    public string Status { get; set; } = string.Empty; // Pending, PartialPaid, Paid, Overdue
    public DateTime CreatedAt { get; set; }
    public DateTime? LastReminderSent { get; set; }
    public int ReminderCount { get; set; }
}

/// <summary>
/// Query filters cho debt
/// </summary>
public class DebtQueryDto
{
    public Guid? CustomerId { get; set; }
    public bool? IsOverdue { get; set; }
    public string? Status { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public int PageIndex { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}

/// <summary>
/// DTO cho aging report
/// </summary>
public class AgingReportDto
{
    public decimal TotalDebt { get; set; }
    public int TotalCount { get; set; }
    public AgingBucketDto Current { get; set; } = new(); // 0-30 days
    public AgingBucketDto Bucket30 { get; set; } = new(); // 31-60 days
    public AgingBucketDto Bucket60 { get; set; } = new(); // 61-90 days
    public AgingBucketDto Bucket90Plus { get; set; } = new(); // 90+ days
    public List<CustomerDebtSummaryDto> TopDebtors { get; set; } = new();
}

/// <summary>
/// DTO cho aging bucket
/// </summary>
public class AgingBucketDto
{
    public string Range { get; set; } = string.Empty; // "0-30", "31-60", etc.
    public decimal Amount { get; set; }
    public int Count { get; set; }
    public double Percentage { get; set; }
}

/// <summary>
/// DTO cho customer debt summary
/// </summary>
public class CustomerDebtSummaryDto
{
    public Guid CustomerId { get; set; }
    public string CustomerName { get; set; } = string.Empty;
    public string? CustomerPhone { get; set; }
    public decimal TotalDebt { get; set; }
    public int InvoiceCount { get; set; }
    public int DaysOverdue { get; set; }
}

/// <summary>
/// DTO để gửi reminder
/// </summary>
public class SendReminderDto
{
    public string Channel { get; set; } = "Email"; // Email, SMS, Both
    public string? CustomMessage { get; set; }
}

/// <summary>
/// DTO cho payment plan (trả góp)
/// </summary>
public class PaymentPlanDto
{
    public Guid DebtId { get; set; }
    public int NumberOfInstallments { get; set; }
    public DateTime FirstPaymentDate { get; set; }
    public string Frequency { get; set; } = "Monthly"; // Weekly, Monthly
    public decimal InstallmentAmount { get; set; }
    public string? Notes { get; set; }
}

/// <summary>
/// DTO cho payment plan result
/// </summary>
public class PaymentPlanResultDto
{
    public Guid PlanId { get; set; }
    public decimal TotalAmount { get; set; }
    public int NumberOfInstallments { get; set; }
    public decimal InstallmentAmount { get; set; }
    public List<InstallmentScheduleDto> Schedule { get; set; } = new();
}

/// <summary>
/// DTO cho installment schedule
/// </summary>
public class InstallmentScheduleDto
{
    public int InstallmentNumber { get; set; }
    public DateTime DueDate { get; set; }
    public decimal Amount { get; set; }
    public string Status { get; set; } = "Pending"; // Pending, Paid, Overdue
}

/// <summary>
/// DTO cho reminder result
/// </summary>
public class ReminderResultDto
{
    public bool Success { get; set; }
    public string Channel { get; set; } = string.Empty;
    public DateTime SentAt { get; set; }
    public string? Message { get; set; }
}

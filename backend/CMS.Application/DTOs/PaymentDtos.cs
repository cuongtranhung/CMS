using CMS.Core.Enums;

namespace CMS.Application.DTOs;

/// <summary>
/// DTO cho Payment entity
/// </summary>
public class PaymentDto
{
    public Guid Id { get; set; }
    public Guid BookingId { get; set; }
    public Guid UserId { get; set; }
    public decimal Amount { get; set; }
    public PaymentMethod Method { get; set; }
    public string MethodName { get; set; } = string.Empty;
    public PaymentStatus Status { get; set; }
    public string StatusName { get; set; } = string.Empty;
    public string? TransactionId { get; set; }
    public string? GatewayResponse { get; set; }
    public DateTime? PaidAt { get; set; }
    public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }

    // Navigation properties
    public string? UserName { get; set; }
    public string? BookingCode { get; set; }
}

/// <summary>
/// DTO để tạo payment mới
/// </summary>
public class CreatePaymentDto
{
    public Guid BookingId { get; set; }
    public Guid UserId { get; set; }
    public decimal Amount { get; set; }
    public PaymentMethod Method { get; set; }
    public string? TransactionId { get; set; }
    public string? Notes { get; set; }
}

/// <summary>
/// DTO để hoàn tiền
/// </summary>
public class RefundDto
{
    public decimal Amount { get; set; }
    public string Reason { get; set; } = string.Empty;
    public bool ApplyFee { get; set; } = true; // Phí hoàn tiền 2%
}

/// <summary>
/// DTO cho bulk payment
/// </summary>
public class BulkPaymentDto
{
    public List<Guid> BookingIds { get; set; } = new();
    public Guid UserId { get; set; }
    public PaymentMethod Method { get; set; }
    public string? TransactionId { get; set; }
    public string? Notes { get; set; }
}

/// <summary>
/// Query filters cho payment
/// </summary>
public class PaymentQueryDto
{
    public PaymentMethod? Method { get; set; }
    public PaymentStatus? Status { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public Guid? UserId { get; set; }
    public Guid? BookingId { get; set; }
    public int PageIndex { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}

/// <summary>
/// DTO cho thống kê payment
/// </summary>
public class PaymentStatisticsDto
{
    public decimal TotalAmount { get; set; }
    public decimal TotalCompleted { get; set; }
    public decimal TotalPending { get; set; }
    public decimal TotalRefunded { get; set; }
    public int TotalPayments { get; set; }
    public int CompletedPayments { get; set; }
    public int PendingPayments { get; set; }
    public int FailedPayments { get; set; }
    public int RefundedPayments { get; set; }
    public double SuccessRate { get; set; }
    public decimal AverageAmount { get; set; }
    public Dictionary<string, decimal> ByMethod { get; set; } = new();
    public Dictionary<string, int> CountByMethod { get; set; } = new();
}

/// <summary>
/// DTO cho refund result
/// </summary>
public class RefundResultDto
{
    public Guid PaymentId { get; set; }
    public decimal OriginalAmount { get; set; }
    public decimal RefundFee { get; set; }
    public decimal RefundAmount { get; set; }
    public string Reason { get; set; } = string.Empty;
    public DateTime RefundedAt { get; set; }
}

/// <summary>
/// DTO cho Refund entity
/// </summary>
public class RefundEntityDto
{
    public Guid Id { get; set; }
    public Guid PaymentId { get; set; }
    public decimal OriginalAmount { get; set; }
    public decimal RefundAmount { get; set; }
    public decimal RefundFee { get; set; }
    public string Reason { get; set; } = string.Empty;
    public string? ApprovedBy { get; set; }
    public DateTime? ApprovedAt { get; set; }
    public string? ProcessedBy { get; set; }
    public DateTime? ProcessedAt { get; set; }
    public string? TransactionId { get; set; }
    public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; }
}

/// <summary>
/// DTO để tạo refund mới
/// </summary>
public class CreateRefundEntityDto
{
    public Guid PaymentId { get; set; }
    public decimal RefundAmount { get; set; }
    public decimal RefundFee { get; set; }
    public string Reason { get; set; } = string.Empty;
    public string? Notes { get; set; }
}

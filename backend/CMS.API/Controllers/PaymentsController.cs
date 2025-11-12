using Microsoft.AspNetCore.Mvc;
using CMS.Core.Entities;
using CMS.Core.Enums;
using CMS.Application.DTOs;
using CMS.Application.DTOs.Common;

namespace CMS.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PaymentsController : ControllerBase
{
    private readonly ILogger<PaymentsController> _logger;
    private const decimal RefundFeePercentage = 0.02m; // 2% phí hoàn tiền

    public PaymentsController(ILogger<PaymentsController> logger)
    {
        _logger = logger;
    }

    /// <summary>
    /// Lấy danh sách payments với bộ lọc
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<ApiResponse<IEnumerable<PaymentDto>>>> GetPayments([FromQuery] PaymentQueryDto query)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var payments = new List<PaymentDto>();

            // Giả lập dữ liệu
            payments = GenerateMockPayments(query);

            return Ok(ApiResponse<IEnumerable<PaymentDto>>.SuccessResponse(
                payments,
                $"Lấy danh sách {payments.Count} payments thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy danh sách payments");
            return StatusCode(500, ApiResponse<IEnumerable<PaymentDto>>.ErrorResponse(
                "Có lỗi xảy ra khi lấy danh sách payments",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Lấy chi tiết payment theo ID
    /// </summary>
    [HttpGet("{id}")]
    public async Task<ActionResult<ApiResponse<PaymentDto>>> GetPayment(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var payment = new PaymentDto
            {
                Id = id,
                BookingId = Guid.NewGuid(),
                UserId = Guid.NewGuid(),
                Amount = 500000,
                Method = PaymentMethod.MoMo,
                MethodName = "MoMo E-Wallet",
                Status = PaymentStatus.Completed,
                StatusName = "Đã thanh toán",
                TransactionId = "MOMO123456789",
                PaidAt = DateTime.UtcNow,
                CreatedAt = DateTime.UtcNow.AddHours(-1),
                UserName = "Nguyễn Văn A",
                BookingCode = "BK20250111001"
            };

            if (payment == null)
            {
                return NotFound(ApiResponse<PaymentDto>.ErrorResponse("Không tìm thấy payment"));
            }

            return Ok(ApiResponse<PaymentDto>.SuccessResponse(payment, "Lấy thông tin payment thành công"));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy chi tiết payment {PaymentId}", id);
            return StatusCode(500, ApiResponse<PaymentDto>.ErrorResponse(
                "Có lỗi xảy ra khi lấy thông tin payment",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Lấy payments theo booking ID
    /// </summary>
    [HttpGet("by-booking/{bookingId}")]
    public async Task<ActionResult<ApiResponse<IEnumerable<PaymentDto>>>> GetPaymentsByBooking(Guid bookingId)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var payments = new List<PaymentDto>
            {
                new PaymentDto
                {
                    Id = Guid.NewGuid(),
                    BookingId = bookingId,
                    UserId = Guid.NewGuid(),
                    Amount = 500000,
                    Method = PaymentMethod.MoMo,
                    MethodName = "MoMo E-Wallet",
                    Status = PaymentStatus.Completed,
                    StatusName = "Đã thanh toán",
                    CreatedAt = DateTime.UtcNow
                }
            };

            return Ok(ApiResponse<IEnumerable<PaymentDto>>.SuccessResponse(
                payments,
                $"Lấy {payments.Count} payments cho booking thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy payments cho booking {BookingId}", bookingId);
            return StatusCode(500, ApiResponse<IEnumerable<PaymentDto>>.ErrorResponse(
                "Có lỗi xảy ra khi lấy payments",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Lấy lịch sử thanh toán của user
    /// </summary>
    [HttpGet("by-user/{userId}")]
    public async Task<ActionResult<ApiResponse<IEnumerable<PaymentDto>>>> GetPaymentsByUser(Guid userId)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var payments = new List<PaymentDto>();

            return Ok(ApiResponse<IEnumerable<PaymentDto>>.SuccessResponse(
                payments,
                $"Lấy lịch sử thanh toán thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy lịch sử thanh toán user {UserId}", userId);
            return StatusCode(500, ApiResponse<IEnumerable<PaymentDto>>.ErrorResponse(
                "Có lỗi xảy ra khi lấy lịch sử thanh toán",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Lấy danh sách payments đang chờ xử lý
    /// </summary>
    [HttpGet("pending")]
    public async Task<ActionResult<ApiResponse<IEnumerable<PaymentDto>>>> GetPendingPayments()
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var payments = new List<PaymentDto>();

            return Ok(ApiResponse<IEnumerable<PaymentDto>>.SuccessResponse(
                payments,
                $"Lấy {payments.Count} payments đang chờ thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy pending payments");
            return StatusCode(500, ApiResponse<IEnumerable<PaymentDto>>.ErrorResponse(
                "Có lỗi xảy ra khi lấy danh sách payments đang chờ",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Lấy thống kê payments
    /// </summary>
    [HttpGet("statistics")]
    public async Task<ActionResult<ApiResponse<PaymentStatisticsDto>>> GetPaymentStatistics(
        [FromQuery] DateTime? startDate,
        [FromQuery] DateTime? endDate)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var stats = new PaymentStatisticsDto
            {
                TotalAmount = 50000000,
                TotalCompleted = 45000000,
                TotalPending = 3000000,
                TotalRefunded = 2000000,
                TotalPayments = 120,
                CompletedPayments = 108,
                PendingPayments = 8,
                FailedPayments = 2,
                RefundedPayments = 2,
                SuccessRate = 90.0,
                AverageAmount = 416666.67m,
                ByMethod = new Dictionary<string, decimal>
                {
                    { "MoMo", 20000000 },
                    { "VNPay", 15000000 },
                    { "Cash", 10000000 },
                    { "BankTransfer", 5000000 }
                },
                CountByMethod = new Dictionary<string, int>
                {
                    { "MoMo", 50 },
                    { "VNPay", 35 },
                    { "Cash", 25 },
                    { "BankTransfer", 10 }
                }
            };

            return Ok(ApiResponse<PaymentStatisticsDto>.SuccessResponse(
                stats,
                "Lấy thống kê payments thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy thống kê payments");
            return StatusCode(500, ApiResponse<PaymentStatisticsDto>.ErrorResponse(
                "Có lỗi xảy ra khi lấy thống kê",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Xử lý thanh toán
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<ApiResponse<PaymentDto>>> CreatePayment([FromBody] CreatePaymentDto dto)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Validate booking exists and amount
            // TODO: Process payment with gateway
            // TODO: Save to database

            var payment = new PaymentDto
            {
                Id = Guid.NewGuid(),
                BookingId = dto.BookingId,
                UserId = dto.UserId,
                Amount = dto.Amount,
                Method = dto.Method,
                MethodName = GetPaymentMethodName(dto.Method),
                Status = PaymentStatus.Completed,
                StatusName = "Đã thanh toán",
                TransactionId = dto.TransactionId ?? GenerateTransactionId(),
                PaidAt = DateTime.UtcNow,
                Notes = dto.Notes,
                CreatedAt = DateTime.UtcNow
            };

            return Ok(ApiResponse<PaymentDto>.SuccessResponse(
                payment,
                "Thanh toán thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi xử lý thanh toán");
            return StatusCode(500, ApiResponse<PaymentDto>.ErrorResponse(
                "Có lỗi xảy ra khi xử lý thanh toán",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Hoàn tiền
    /// </summary>
    [HttpPost("{id}/refund")]
    public async Task<ActionResult<ApiResponse<RefundResultDto>>> RefundPayment(Guid id, [FromBody] RefundDto dto)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Validate payment exists and can be refunded
            // TODO: Process refund with gateway
            // TODO: Update payment status

            var refundFee = dto.ApplyFee ? dto.Amount * RefundFeePercentage : 0;
            var refundAmount = dto.Amount - refundFee;

            var result = new RefundResultDto
            {
                PaymentId = id,
                OriginalAmount = dto.Amount,
                RefundFee = refundFee,
                RefundAmount = refundAmount,
                Reason = dto.Reason,
                RefundedAt = DateTime.UtcNow
            };

            return Ok(ApiResponse<RefundResultDto>.SuccessResponse(
                result,
                $"Hoàn tiền thành công. Số tiền hoàn: {refundAmount:N0}đ (phí: {refundFee:N0}đ)"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi hoàn tiền payment {PaymentId}", id);
            return StatusCode(500, ApiResponse<RefundResultDto>.ErrorResponse(
                "Có lỗi xảy ra khi hoàn tiền",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Hủy payment
    /// </summary>
    [HttpPost("{id}/cancel")]
    public async Task<ActionResult<ApiResponse<PaymentDto>>> CancelPayment(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Validate payment exists and can be cancelled
            // TODO: Update payment status

            var payment = new PaymentDto
            {
                Id = id,
                Status = PaymentStatus.Cancelled,
                StatusName = "Đã hủy",
                UpdatedAt = DateTime.UtcNow
            };

            return Ok(ApiResponse<PaymentDto>.SuccessResponse(
                payment,
                "Hủy payment thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi hủy payment {PaymentId}", id);
            return StatusCode(500, ApiResponse<PaymentDto>.ErrorResponse(
                "Có lỗi xảy ra khi hủy payment",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Thanh toán hàng loạt cho nhiều bookings
    /// </summary>
    [HttpPost("bulk")]
    public async Task<ActionResult<ApiResponse<IEnumerable<PaymentDto>>>> BulkPayment([FromBody] BulkPaymentDto dto)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Validate all bookings exist
            // TODO: Calculate total amount
            // TODO: Process bulk payment

            var payments = new List<PaymentDto>();

            foreach (var bookingId in dto.BookingIds)
            {
                payments.Add(new PaymentDto
                {
                    Id = Guid.NewGuid(),
                    BookingId = bookingId,
                    UserId = dto.UserId,
                    Amount = 500000, // TODO: Get from booking
                    Method = dto.Method,
                    MethodName = GetPaymentMethodName(dto.Method),
                    Status = PaymentStatus.Completed,
                    StatusName = "Đã thanh toán",
                    TransactionId = dto.TransactionId ?? GenerateTransactionId(),
                    PaidAt = DateTime.UtcNow,
                    Notes = dto.Notes,
                    CreatedAt = DateTime.UtcNow
                });
            }

            var totalAmount = payments.Sum(p => p.Amount);

            return Ok(ApiResponse<IEnumerable<PaymentDto>>.SuccessResponse(
                payments,
                $"Thanh toán hàng loạt thành công {payments.Count} bookings. Tổng: {totalAmount:N0}đ"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi xử lý bulk payment");
            return StatusCode(500, ApiResponse<IEnumerable<PaymentDto>>.ErrorResponse(
                "Có lỗi xảy ra khi xử lý thanh toán hàng loạt",
                new List<string> { ex.Message }
            ));
        }
    }

    #region Private Methods

    private List<PaymentDto> GenerateMockPayments(PaymentQueryDto query)
    {
        var payments = new List<PaymentDto>();

        // Giả lập một số payments
        for (int i = 0; i < 5; i++)
        {
            payments.Add(new PaymentDto
            {
                Id = Guid.NewGuid(),
                BookingId = Guid.NewGuid(),
                UserId = Guid.NewGuid(),
                Amount = 500000 + (i * 100000),
                Method = (PaymentMethod)((i % 5) + 1),
                MethodName = GetPaymentMethodName((PaymentMethod)((i % 5) + 1)),
                Status = (PaymentStatus)((i % 3) + 1),
                StatusName = GetPaymentStatusName((PaymentStatus)((i % 3) + 1)),
                TransactionId = $"TXN{DateTime.UtcNow.Ticks}{i}",
                CreatedAt = DateTime.UtcNow.AddDays(-i),
                UserName = $"User {i + 1}",
                BookingCode = $"BK2025011100{i + 1}"
            });
        }

        // Apply filters
        if (query.Method.HasValue)
            payments = payments.Where(p => p.Method == query.Method.Value).ToList();

        if (query.Status.HasValue)
            payments = payments.Where(p => p.Status == query.Status.Value).ToList();

        if (query.UserId.HasValue)
            payments = payments.Where(p => p.UserId == query.UserId.Value).ToList();

        if (query.BookingId.HasValue)
            payments = payments.Where(p => p.BookingId == query.BookingId.Value).ToList();

        return payments;
    }

    private string GetPaymentMethodName(PaymentMethod method)
    {
        return method switch
        {
            PaymentMethod.Cash => "Tiền mặt",
            PaymentMethod.BankTransfer => "Chuyển khoản ngân hàng",
            PaymentMethod.MoMo => "Ví MoMo",
            PaymentMethod.VNPay => "VNPay",
            PaymentMethod.ZaloPay => "ZaloPay",
            PaymentMethod.CreditCard => "Thẻ tín dụng",
            _ => "Không xác định"
        };
    }

    private string GetPaymentStatusName(PaymentStatus status)
    {
        return status switch
        {
            PaymentStatus.Pending => "Đang chờ",
            PaymentStatus.Completed => "Đã thanh toán",
            PaymentStatus.Failed => "Thất bại",
            PaymentStatus.Refunded => "Đã hoàn tiền",
            PaymentStatus.Cancelled => "Đã hủy",
            _ => "Không xác định"
        };
    }

    private string GenerateTransactionId()
    {
        return $"TXN{DateTime.UtcNow:yyyyMMddHHmmss}{new Random().Next(1000, 9999)}";
    }

    #endregion
}

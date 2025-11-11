using Microsoft.AspNetCore.Mvc;
using CMS.Application.DTOs;
using CMS.Application.DTOs.Common;

namespace CMS.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DebtController : ControllerBase
{
    private readonly ILogger<DebtController> _logger;

    public DebtController(ILogger<DebtController> logger)
    {
        _logger = logger;
    }

    /// <summary>
    /// Lấy danh sách công nợ (Accounts Receivable)
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<ApiResponse<IEnumerable<DebtDto>>>> GetDebts([FromQuery] DebtQueryDto query)
    {
        try
        {
            // TODO: Implement repository call
            var debts = GenerateMockDebts(query);

            return Ok(ApiResponse<IEnumerable<DebtDto>>.SuccessResponse(
                debts,
                $"Lấy danh sách {debts.Count} công nợ thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy danh sách công nợ");
            return StatusCode(500, ApiResponse<IEnumerable<DebtDto>>.ErrorResponse(
                "Có lỗi xảy ra khi lấy danh sách công nợ",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Lấy danh sách công nợ quá hạn
    /// </summary>
    [HttpGet("overdue")]
    public async Task<ActionResult<ApiResponse<IEnumerable<DebtDto>>>> GetOverdueDebts()
    {
        try
        {
            // TODO: Implement repository call
            var debts = GenerateMockDebts(new DebtQueryDto { IsOverdue = true });

            return Ok(ApiResponse<IEnumerable<DebtDto>>.SuccessResponse(
                debts,
                $"Lấy danh sách {debts.Count} công nợ quá hạn thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy danh sách công nợ quá hạn");
            return StatusCode(500, ApiResponse<IEnumerable<DebtDto>>.ErrorResponse(
                "Có lỗi xảy ra khi lấy danh sách công nợ quá hạn",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Lấy báo cáo phân tích tuổi nợ (Aging Report)
    /// </summary>
    [HttpGet("aging-report")]
    public async Task<ActionResult<ApiResponse<AgingReportDto>>> GetAgingReport()
    {
        try
        {
            // TODO: Implement repository call with complex aging calculation

            var report = new AgingReportDto
            {
                TotalDebt = 50000000,
                TotalCount = 45,
                Current = new AgingBucketDto
                {
                    Range = "0-30 ngày",
                    Amount = 20000000,
                    Count = 20,
                    Percentage = 40.0
                },
                Bucket30 = new AgingBucketDto
                {
                    Range = "31-60 ngày",
                    Amount = 15000000,
                    Count = 12,
                    Percentage = 30.0
                },
                Bucket60 = new AgingBucketDto
                {
                    Range = "61-90 ngày",
                    Amount = 10000000,
                    Count = 8,
                    Percentage = 20.0
                },
                Bucket90Plus = new AgingBucketDto
                {
                    Range = "90+ ngày",
                    Amount = 5000000,
                    Count = 5,
                    Percentage = 10.0
                },
                TopDebtors = new List<CustomerDebtSummaryDto>
                {
                    new CustomerDebtSummaryDto
                    {
                        CustomerId = Guid.NewGuid(),
                        CustomerName = "Nguyễn Văn A",
                        CustomerPhone = "+84912345678",
                        TotalDebt = 8000000,
                        InvoiceCount = 4,
                        DaysOverdue = 65
                    },
                    new CustomerDebtSummaryDto
                    {
                        CustomerId = Guid.NewGuid(),
                        CustomerName = "Trần Thị B",
                        CustomerPhone = "+84987654321",
                        TotalDebt = 5000000,
                        InvoiceCount = 3,
                        DaysOverdue = 45
                    },
                    new CustomerDebtSummaryDto
                    {
                        CustomerId = Guid.NewGuid(),
                        CustomerName = "Lê Văn C",
                        CustomerPhone = "+84901234567",
                        TotalDebt = 3000000,
                        InvoiceCount = 2,
                        DaysOverdue = 30
                    }
                }
            };

            return Ok(ApiResponse<AgingReportDto>.SuccessResponse(
                report,
                "Lấy báo cáo phân tích tuổi nợ thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi tạo báo cáo phân tích tuổi nợ");
            return StatusCode(500, ApiResponse<AgingReportDto>.ErrorResponse(
                "Có lỗi xảy ra khi tạo báo cáo",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Gửi nhắc nở thanh toán (SMS/Email)
    /// </summary>
    [HttpPost("{id}/reminder")]
    public async Task<ActionResult<ApiResponse<ReminderResultDto>>> SendReminder(Guid id, [FromBody] SendReminderDto dto)
    {
        try
        {
            // TODO: Validate debt exists
            // TODO: Get customer contact info
            // TODO: Send reminder via SMS/Email
            // TODO: Update reminder count and last sent date

            var result = new ReminderResultDto
            {
                Success = true,
                Channel = dto.Channel,
                SentAt = DateTime.UtcNow,
                Message = "Nhắc nhở thanh toán đã được gửi thành công"
            };

            return Ok(ApiResponse<ReminderResultDto>.SuccessResponse(
                result,
                $"Gửi nhắc nhở qua {dto.Channel} thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi gửi nhắc nhở thanh toán {DebtId}", id);
            return StatusCode(500, ApiResponse<ReminderResultDto>.ErrorResponse(
                "Có lỗi xảy ra khi gửi nhắc nhở",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Tạo kế hoạch trả góp
    /// </summary>
    [HttpPost("{id}/payment-plan")]
    public async Task<ActionResult<ApiResponse<PaymentPlanResultDto>>> CreatePaymentPlan(Guid id, [FromBody] PaymentPlanDto dto)
    {
        try
        {
            // TODO: Validate debt exists
            // TODO: Calculate installment schedule
            // TODO: Save payment plan

            var schedule = new List<InstallmentScheduleDto>();
            var installmentAmount = dto.InstallmentAmount;
            var currentDate = dto.FirstPaymentDate;

            for (int i = 1; i <= dto.NumberOfInstallments; i++)
            {
                schedule.Add(new InstallmentScheduleDto
                {
                    InstallmentNumber = i,
                    DueDate = currentDate,
                    Amount = installmentAmount,
                    Status = "Pending"
                });

                // Calculate next payment date
                currentDate = dto.Frequency switch
                {
                    "Weekly" => currentDate.AddDays(7),
                    "Monthly" => currentDate.AddMonths(1),
                    _ => currentDate.AddMonths(1)
                };
            }

            var result = new PaymentPlanResultDto
            {
                PlanId = Guid.NewGuid(),
                TotalAmount = installmentAmount * dto.NumberOfInstallments,
                NumberOfInstallments = dto.NumberOfInstallments,
                InstallmentAmount = installmentAmount,
                Schedule = schedule
            };

            return Ok(ApiResponse<PaymentPlanResultDto>.SuccessResponse(
                result,
                $"Tạo kế hoạch trả góp thành công. {dto.NumberOfInstallments} kỳ x {installmentAmount:N0}đ"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi tạo kế hoạch trả góp {DebtId}", id);
            return StatusCode(500, ApiResponse<PaymentPlanResultDto>.ErrorResponse(
                "Có lỗi xảy ra khi tạo kế hoạch trả góp",
                new List<string> { ex.Message }
            ));
        }
    }

    #region Private Methods

    private List<DebtDto> GenerateMockDebts(DebtQueryDto query)
    {
        var debts = new List<DebtDto>();

        // Generate mock data
        for (int i = 0; i < 5; i++)
        {
            var dueDate = DateTime.UtcNow.AddDays(-(i * 15));
            var daysOverdue = (DateTime.UtcNow - dueDate).Days;
            var isOverdue = daysOverdue > 0;

            var debt = new DebtDto
            {
                Id = Guid.NewGuid(),
                CustomerId = Guid.NewGuid(),
                CustomerName = $"Khách hàng {i + 1}",
                CustomerEmail = $"customer{i + 1}@example.com",
                CustomerPhone = $"+8491234567{i}",
                InvoiceId = Guid.NewGuid(),
                InvoiceNumber = $"INV-{DateTime.UtcNow:yyyyMMdd}-00{i + 1}",
                Amount = 2000000 + (i * 500000),
                PaidAmount = i % 2 == 0 ? 500000 : 0,
                BalanceAmount = (2000000 + (i * 500000)) - (i % 2 == 0 ? 500000 : 0),
                DueDate = dueDate,
                DaysOverdue = isOverdue ? daysOverdue : 0,
                IsOverdue = isOverdue,
                Status = i % 2 == 0 ? "PartialPaid" : isOverdue ? "Overdue" : "Pending",
                CreatedAt = DateTime.UtcNow.AddDays(-(i * 20)),
                LastReminderSent = isOverdue && i % 2 == 1 ? DateTime.UtcNow.AddDays(-3) : null,
                ReminderCount = isOverdue && i % 2 == 1 ? 2 : 0
            };

            debts.Add(debt);
        }

        // Apply filters
        if (query.CustomerId.HasValue)
            debts = debts.Where(d => d.CustomerId == query.CustomerId.Value).ToList();

        if (query.IsOverdue.HasValue)
            debts = debts.Where(d => d.IsOverdue == query.IsOverdue.Value).ToList();

        if (!string.IsNullOrEmpty(query.Status))
            debts = debts.Where(d => d.Status == query.Status).ToList();

        return debts;
    }

    #endregion
}

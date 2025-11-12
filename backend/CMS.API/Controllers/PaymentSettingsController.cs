using Microsoft.AspNetCore.Mvc;
using CMS.Application.DTOs.Common;

namespace CMS.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PaymentSettingsController : ControllerBase
{
    private readonly ILogger<PaymentSettingsController> _logger;

    public PaymentSettingsController(ILogger<PaymentSettingsController> logger)
    {
        _logger = logger;
    }

    /// <summary>
    /// Lấy cấu hình payment settings
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<ApiResponse<PaymentSettingsDto>>> GetPaymentSettings()
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var settings = new PaymentSettingsDto
            {
                // Payment Gateway Configuration
                Gateways = new List<PaymentGatewayConfigDto>
                {
                    new PaymentGatewayConfigDto
                    {
                        Name = "MoMo",
                        Enabled = true,
                        DisplayName = "Ví MoMo",
                        LogoUrl = "/images/momo-logo.png",
                        FeePercentage = 0.015m, // 1.5%
                        FixedFee = 0,
                        MinAmount = 10000,
                        MaxAmount = 50000000,
                        SupportedCurrencies = new List<string> { "VND" }
                    },
                    new PaymentGatewayConfigDto
                    {
                        Name = "VNPay",
                        Enabled = true,
                        DisplayName = "VNPay",
                        LogoUrl = "/images/vnpay-logo.png",
                        FeePercentage = 0.022m, // 2.2%
                        FixedFee = 0,
                        MinAmount = 5000,
                        MaxAmount = 100000000,
                        SupportedCurrencies = new List<string> { "VND" }
                    },
                    new PaymentGatewayConfigDto
                    {
                        Name = "ZaloPay",
                        Enabled = true,
                        DisplayName = "ZaloPay",
                        LogoUrl = "/images/zalopay-logo.png",
                        FeePercentage = 0.018m, // 1.8%
                        FixedFee = 0,
                        MinAmount = 1000,
                        MaxAmount = 50000000,
                        SupportedCurrencies = new List<string> { "VND" }
                    },
                    new PaymentGatewayConfigDto
                    {
                        Name = "Cash",
                        Enabled = true,
                        DisplayName = "Tiền mặt",
                        LogoUrl = "/images/cash-icon.png",
                        FeePercentage = 0,
                        FixedFee = 0,
                        MinAmount = 0,
                        MaxAmount = 999999999,
                        SupportedCurrencies = new List<string> { "VND" }
                    },
                    new PaymentGatewayConfigDto
                    {
                        Name = "BankTransfer",
                        Enabled = true,
                        DisplayName = "Chuyển khoản ngân hàng",
                        LogoUrl = "/images/bank-icon.png",
                        FeePercentage = 0,
                        FixedFee = 0,
                        MinAmount = 0,
                        MaxAmount = 999999999,
                        SupportedCurrencies = new List<string> { "VND" }
                    }
                },

                // General Settings
                DefaultCurrency = "VND",
                VatRate = 0.10m, // 10% VAT
                RefundFeePercentage = 0.02m, // 2% refund fee
                AllowPartialPayments = true,
                AllowRefunds = true,
                RefundDeadlineDays = 30,
                AutoCancelUnpaidBookingsDays = 3,

                // Invoice Settings
                InvoicePrefix = "INV",
                InvoiceStartNumber = 1000,
                InvoiceDueDays = 7,
                EnableAutoInvoiceGeneration = true,

                // Reminder Settings
                EnablePaymentReminders = true,
                ReminderFrequencyDays = 3,
                MaxReminderCount = 5,
                ReminderChannels = new List<string> { "Email", "SMS" },

                // Debt Settings
                AllowPaymentPlans = true,
                MinimumPaymentPlanAmount = 1000000,
                MaximumInstallments = 12,
                PaymentPlanFrequencies = new List<string> { "Weekly", "Monthly" },

                // Bank Account Info
                BankAccounts = new List<BankAccountDto>
                {
                    new BankAccountDto
                    {
                        BankName = "Vietcombank",
                        AccountNumber = "0123456789",
                        AccountName = "CONG TY TNHH ABC",
                        BankBranch = "Chi nhánh Hà Nội",
                        SwiftCode = "BFTVVNVX"
                    },
                    new BankAccountDto
                    {
                        BankName = "Techcombank",
                        AccountNumber = "9876543210",
                        AccountName = "CONG TY TNHH ABC",
                        BankBranch = "Chi nhánh TPHCM",
                        SwiftCode = "VTCBVNVX"
                    }
                },

                UpdatedAt = DateTime.UtcNow
            };

            return Ok(ApiResponse<PaymentSettingsDto>.SuccessResponse(
                settings,
                "Lấy cấu hình payment settings thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy payment settings");
            return StatusCode(500, ApiResponse<PaymentSettingsDto>.ErrorResponse(
                "Có lỗi xảy ra khi lấy cấu hình",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Cập nhật payment settings
    /// </summary>
    [HttpPut]
    public async Task<ActionResult<ApiResponse<PaymentSettingsDto>>> UpdatePaymentSettings([FromBody] PaymentSettingsDto dto)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Validate settings
            // TODO: Update in database

            dto.UpdatedAt = DateTime.UtcNow;

            return Ok(ApiResponse<PaymentSettingsDto>.SuccessResponse(
                dto,
                "Cập nhật payment settings thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi cập nhật payment settings");
            return StatusCode(500, ApiResponse<PaymentSettingsDto>.ErrorResponse(
                "Có lỗi xảy ra khi cập nhật cấu hình",
                new List<string> { ex.Message }
            ));
        }
    }
}

/// <summary>
/// DTO cho Payment Settings
/// </summary>
public class PaymentSettingsDto
{
    // Payment Gateway Configuration
    public List<PaymentGatewayConfigDto> Gateways { get; set; } = new();

    // General Settings
    public string DefaultCurrency { get; set; } = "VND";
    public decimal VatRate { get; set; } = 0.10m;
    public decimal RefundFeePercentage { get; set; } = 0.02m;
    public bool AllowPartialPayments { get; set; } = true;
    public bool AllowRefunds { get; set; } = true;
    public int RefundDeadlineDays { get; set; } = 30;
    public int AutoCancelUnpaidBookingsDays { get; set; } = 3;

    // Invoice Settings
    public string InvoicePrefix { get; set; } = "INV";
    public int InvoiceStartNumber { get; set; } = 1000;
    public int InvoiceDueDays { get; set; } = 7;
    public bool EnableAutoInvoiceGeneration { get; set; } = true;

    // Reminder Settings
    public bool EnablePaymentReminders { get; set; } = true;
    public int ReminderFrequencyDays { get; set; } = 3;
    public int MaxReminderCount { get; set; } = 5;
    public List<string> ReminderChannels { get; set; } = new();

    // Debt Settings
    public bool AllowPaymentPlans { get; set; } = true;
    public decimal MinimumPaymentPlanAmount { get; set; } = 1000000;
    public int MaximumInstallments { get; set; } = 12;
    public List<string> PaymentPlanFrequencies { get; set; } = new();

    // Bank Account Info
    public List<BankAccountDto> BankAccounts { get; set; } = new();

    public DateTime? UpdatedAt { get; set; }
}

/// <summary>
/// DTO cho Payment Gateway Config
/// </summary>
public class PaymentGatewayConfigDto
{
    public string Name { get; set; } = string.Empty;
    public bool Enabled { get; set; }
    public string DisplayName { get; set; } = string.Empty;
    public string LogoUrl { get; set; } = string.Empty;
    public decimal FeePercentage { get; set; }
    public decimal FixedFee { get; set; }
    public decimal MinAmount { get; set; }
    public decimal MaxAmount { get; set; }
    public List<string> SupportedCurrencies { get; set; } = new();
    public string? ApiKey { get; set; }
    public string? SecretKey { get; set; }
    public string? MerchantId { get; set; }
    public string? WebhookUrl { get; set; }
}

/// <summary>
/// DTO cho Bank Account
/// </summary>
public class BankAccountDto
{
    public string BankName { get; set; } = string.Empty;
    public string AccountNumber { get; set; } = string.Empty;
    public string AccountName { get; set; } = string.Empty;
    public string? BankBranch { get; set; }
    public string? SwiftCode { get; set; }
    public string? QrCodeUrl { get; set; }
}

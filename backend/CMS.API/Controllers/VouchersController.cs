using Microsoft.AspNetCore.Mvc;
using CMS.Application.DTOs;
using CMS.Application.DTOs.Common;

namespace CMS.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class VouchersController : ControllerBase
{
    private readonly ILogger<VouchersController> _logger;

    public VouchersController(ILogger<VouchersController> logger)
    {
        _logger = logger;
    }

    /// <summary>
    /// Lấy danh sách vouchers (WEEKEND50, WELCOME2025, etc.)
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<ApiResponse<IEnumerable<VoucherDto>>>> GetVouchers()
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var vouchers = GenerateMockVouchers();

            return Ok(ApiResponse<IEnumerable<VoucherDto>>.SuccessResponse(
                vouchers,
                $"Lấy danh sách {vouchers.Count} voucher thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy danh sách vouchers");
            return StatusCode(500, ApiResponse<IEnumerable<VoucherDto>>.ErrorResponse(
                "Có lỗi xảy ra khi lấy danh sách vouchers",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Lấy chi tiết voucher theo ID
    /// </summary>
    [HttpGet("{id}")]
    public async Task<ActionResult<ApiResponse<VoucherDto>>> GetVoucher(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var voucher = new VoucherDto
            {
                Id = id,
                Code = "WEEKEND50",
                Name = "Giảm 50% cuối tuần",
                Description = "Giảm 50% cho mọi booking vào thứ 7, chủ nhật",
                Type = VoucherType.Percentage,
                DiscountValue = 50,
                MaxDiscount = 200000,
                MinPurchase = 200000,
                MaxUsage = 1000,
                UsageCount = 234,
                MaxUsagePerCustomer = 2,
                StartDate = DateTime.UtcNow.AddDays(-30),
                ExpiryDate = DateTime.UtcNow.AddDays(30),
                IsActive = true,
                ApplicableCourtTypes = "Pickleball,Tennis",
                CreatedAt = DateTime.UtcNow.AddDays(-30),
                UpdatedAt = DateTime.UtcNow
            };

            return Ok(ApiResponse<VoucherDto>.SuccessResponse(
                voucher,
                "Lấy thông tin voucher thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy chi tiết voucher {VoucherId}", id);
            return StatusCode(500, ApiResponse<VoucherDto>.ErrorResponse(
                "Có lỗi xảy ra khi lấy thông tin voucher",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Validate voucher code (check expiry, usage limits, conditions)
    /// </summary>
    [HttpGet("validate/{code}")]
    public async Task<ActionResult<ApiResponse<VoucherValidationDto>>> ValidateVoucher(
        string code,
        [FromQuery] ValidateVoucherDto request)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement voucher validation logic
            var voucher = new VoucherDto
            {
                Id = Guid.NewGuid(),
                Code = code.ToUpper(),
                Name = "Voucher hợp lệ",
                Type = VoucherType.Percentage,
                DiscountValue = 25,
                MaxDiscount = 150000,
                IsActive = true
            };

            var discountAmount = Math.Min(
                request.OrderAmount * (voucher.DiscountValue / 100),
                voucher.MaxDiscount ?? decimal.MaxValue
            );

            var validation = new VoucherValidationDto
            {
                IsValid = true,
                Message = "Voucher hợp lệ! Bạn được giảm " + discountAmount.ToString("N0") + "đ",
                Voucher = voucher,
                DiscountAmount = discountAmount,
                FinalAmount = request.OrderAmount - discountAmount
            };

            return Ok(ApiResponse<VoucherValidationDto>.SuccessResponse(
                validation,
                "Voucher hợp lệ"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi validate voucher {Code}", code);
            return StatusCode(500, ApiResponse<VoucherValidationDto>.ErrorResponse(
                "Có lỗi xảy ra khi kiểm tra voucher",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Tạo voucher mới (type: percentage/fixed/freeHours, conditions, limits)
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<ApiResponse<VoucherDto>>> CreateVoucher([FromBody] CreateVoucherDto request)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var voucher = new VoucherDto
            {
                Id = Guid.NewGuid(),
                Code = request.Code.ToUpper(),
                Name = request.Name,
                Description = request.Description,
                Type = request.Type,
                DiscountValue = request.DiscountValue,
                MaxDiscount = request.MaxDiscount,
                MinPurchase = request.MinPurchase,
                MaxUsage = request.MaxUsage,
                UsageCount = 0,
                MaxUsagePerCustomer = request.MaxUsagePerCustomer,
                StartDate = request.StartDate,
                ExpiryDate = request.ExpiryDate,
                IsActive = true,
                ApplicableCourtTypes = request.ApplicableCourtTypes,
                ApplicableVenues = request.ApplicableVenues,
                CreatedAt = DateTime.UtcNow
            };

            return CreatedAtAction(
                nameof(GetVoucher),
                new { id = voucher.Id },
                ApiResponse<VoucherDto>.SuccessResponse(voucher, "Tạo voucher thành công")
            );
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi tạo voucher");
            return StatusCode(500, ApiResponse<VoucherDto>.ErrorResponse(
                "Có lỗi xảy ra khi tạo voucher",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Cập nhật voucher
    /// </summary>
    [HttpPut("{id}")]
    public async Task<ActionResult<ApiResponse<VoucherDto>>> UpdateVoucher(Guid id, [FromBody] UpdateVoucherDto request)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var voucher = new VoucherDto
            {
                Id = id,
                Code = "UPDATED",
                Name = request.Name ?? "Voucher đã cập nhật",
                Description = request.Description ?? "Mô tả đã cập nhật",
                StartDate = request.StartDate ?? DateTime.UtcNow,
                ExpiryDate = request.ExpiryDate ?? DateTime.UtcNow.AddDays(30),
                MaxUsage = request.MaxUsage,
                IsActive = request.IsActive ?? true,
                UpdatedAt = DateTime.UtcNow
            };

            return Ok(ApiResponse<VoucherDto>.SuccessResponse(
                voucher,
                "Cập nhật voucher thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi cập nhật voucher {VoucherId}", id);
            return StatusCode(500, ApiResponse<VoucherDto>.ErrorResponse(
                "Có lỗi xảy ra khi cập nhật voucher",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Xóa voucher
    /// </summary>
    [HttpDelete("{id}")]
    public async Task<ActionResult<ApiResponse<object>>> DeleteVoucher(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call (soft delete)
            return Ok(ApiResponse<object>.SuccessResponse(
                new { id, deletedAt = DateTime.UtcNow },
                "Xóa voucher thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi xóa voucher {VoucherId}", id);
            return StatusCode(500, ApiResponse<object>.ErrorResponse(
                "Có lỗi xảy ra khi xóa voucher",
                new List<string> { ex.Message }
            ));
        }
    }

    #region Mock Data Generators

    private List<VoucherDto> GenerateMockVouchers()
    {
        return new List<VoucherDto>
        {
            new VoucherDto
            {
                Id = Guid.NewGuid(),
                Code = "WEEKEND50",
                Name = "Giảm 50% cuối tuần",
                Description = "Giảm 50% cho booking vào thứ 7, chủ nhật",
                Type = VoucherType.Percentage,
                DiscountValue = 50,
                MaxDiscount = 200000,
                MinPurchase = 200000,
                MaxUsage = 1000,
                UsageCount = 234,
                MaxUsagePerCustomer = 2,
                StartDate = DateTime.UtcNow.AddDays(-30),
                ExpiryDate = DateTime.UtcNow.AddDays(30),
                IsActive = true,
                CreatedAt = DateTime.UtcNow.AddDays(-30)
            },
            new VoucherDto
            {
                Id = Guid.NewGuid(),
                Code = "WELCOME2025",
                Name = "Chào mừng khách hàng mới",
                Description = "Giảm 25% cho booking đầu tiên",
                Type = VoucherType.Percentage,
                DiscountValue = 25,
                MaxDiscount = 150000,
                MinPurchase = 100000,
                MaxUsage = 500,
                UsageCount = 127,
                MaxUsagePerCustomer = 1,
                StartDate = DateTime.UtcNow.AddDays(-60),
                ExpiryDate = DateTime.UtcNow.AddDays(305),
                IsActive = true,
                CreatedAt = DateTime.UtcNow.AddDays(-60)
            },
            new VoucherDto
            {
                Id = Guid.NewGuid(),
                Code = "FREEHOUR",
                Name = "Tặng 1 giờ miễn phí",
                Description = "Nhận 1 giờ chơi miễn phí khi mua gói 10 giờ",
                Type = VoucherType.FreeHours,
                DiscountValue = 1,
                MaxUsage = 200,
                UsageCount = 45,
                MaxUsagePerCustomer = 1,
                StartDate = DateTime.UtcNow.AddDays(-15),
                ExpiryDate = DateTime.UtcNow.AddDays(45),
                IsActive = true,
                CreatedAt = DateTime.UtcNow.AddDays(-15)
            },
            new VoucherDto
            {
                Id = Guid.NewGuid(),
                Code = "TET2025",
                Name = "Khuyến mãi Tết",
                Description = "Giảm 100,000đ cho mọi booking dịp Tết",
                Type = VoucherType.Fixed,
                DiscountValue = 100000,
                MinPurchase = 300000,
                MaxUsage = 1000,
                UsageCount = 356,
                MaxUsagePerCustomer = 3,
                StartDate = DateTime.UtcNow.AddDays(-5),
                ExpiryDate = DateTime.UtcNow.AddDays(10),
                IsActive = true,
                CreatedAt = DateTime.UtcNow.AddDays(-5)
            }
        };
    }

    #endregion
}

using Microsoft.AspNetCore.Mvc;
using CMS.Core.Entities;
using CMS.Core.Interfaces;
using CMS.Core.Enums;
using CMS.Application.DTOs;
using CMS.Application.DTOs.Common;
using CMS.Application.Services;

namespace CMS.API.Controllers;

[ApiController]
[Route("api/memberships")]
public class MembershipsController : ControllerBase
{
    private readonly IMembershipRepository _membershipRepository;
    private readonly IMembershipPlanRepository _planRepository;
    private readonly MembershipProratedService _proratedService;
    private readonly ILogger<MembershipsController> _logger;

    public MembershipsController(
        IMembershipRepository membershipRepository,
        IMembershipPlanRepository planRepository,
        MembershipProratedService proratedService,
        ILogger<MembershipsController> logger)
    {
        _membershipRepository = membershipRepository;
        _planRepository = planRepository;
        _proratedService = proratedService;
        _logger = logger;
    }

    #region CRUD Operations

    /// <summary>
    /// Lấy tất cả memberships với bộ lọc
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<ApiResponse<IEnumerable<MembershipDto>>>> GetMemberships([FromQuery] MembershipQueryDto query)
    {
        try
        {
            IEnumerable<Membership> memberships;

            if (query.UserId.HasValue)
            {
                var userMembership = await _membershipRepository.GetCurrentMembershipByUserAsync(query.UserId.Value);
                memberships = userMembership != null ? new[] { userMembership } : Array.Empty<Membership>();
            }
            else if (query.PlanId.HasValue)
            {
                memberships = await _membershipRepository.GetMembershipsByPlanAsync(query.PlanId.Value);
            }
            else if (query.Status.HasValue)
            {
                memberships = await _membershipRepository.GetMembershipsByStatusAsync(query.Status.Value);
            }
            else if (query.ExpiringSoon.HasValue && query.ExpiringSoon.Value)
            {
                memberships = await _membershipRepository.GetExpiringMembershipsAsync(query.ExpiryDays);
            }
            else
            {
                memberships = await _membershipRepository.GetAllAsync();
            }

            // Apply additional filters
            if (query.Type.HasValue)
            {
                memberships = memberships.Where(m => m.Plan.Type == query.Type.Value);
            }
            if (query.Tier.HasValue)
            {
                memberships = memberships.Where(m => m.Plan.Tier == query.Tier.Value);
            }
            if (query.StartDate.HasValue)
            {
                memberships = memberships.Where(m => m.StartDate >= query.StartDate.Value);
            }
            if (query.EndDate.HasValue)
            {
                memberships = memberships.Where(m => m.EndDate <= query.EndDate.Value);
            }

            var membershipDtos = memberships.Select(MapToDto).ToList();

            return Ok(ApiResponse<IEnumerable<MembershipDto>>.SuccessResponse(membershipDtos));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy danh sách memberships");
            return StatusCode(500, ApiResponse<IEnumerable<MembershipDto>>.ErrorResponse("Có lỗi xảy ra khi lấy danh sách memberships"));
        }
    }

    /// <summary>
    /// Lấy chi tiết một membership
    /// </summary>
    [HttpGet("{id}")]
    public async Task<ActionResult<ApiResponse<MembershipDto>>> GetMembership(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            var membership = await _membershipRepository.GetMembershipWithDetailsAsync(id);
            if (membership == null)
            {
                return NotFound(ApiResponse<MembershipDto>.ErrorResponse("Không tìm thấy membership"));
            }

            var membershipDto = MapToDto(membership);
            return Ok(ApiResponse<MembershipDto>.SuccessResponse(membershipDto));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy chi tiết membership: {MembershipId}", id);
            return StatusCode(500, ApiResponse<MembershipDto>.ErrorResponse("Có lỗi xảy ra khi lấy chi tiết membership"));
        }
    }

    /// <summary>
    /// Lấy membership hiện tại của user
    /// </summary>
    [HttpGet("by-user/{userId}")]
    public async Task<ActionResult<ApiResponse<MembershipDto>>> GetMembershipByUser(Guid userId)
    {
        try
        {
            await Task.CompletedTask;
            var membership = await _membershipRepository.GetCurrentMembershipByUserAsync(userId);
            if (membership == null)
            {
                return NotFound(ApiResponse<MembershipDto>.ErrorResponse("User chưa có membership"));
            }

            var membershipDto = MapToDto(membership);
            return Ok(ApiResponse<MembershipDto>.SuccessResponse(membershipDto));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy membership của user: {UserId}", userId);
            return StatusCode(500, ApiResponse<MembershipDto>.ErrorResponse("Có lỗi xảy ra khi lấy membership"));
        }
    }

    /// <summary>
    /// Tạo/Mua membership mới
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<ApiResponse<MembershipDto>>> CreateMembership(CreateMembershipDto createDto)
    {
        try
        {
            await Task.CompletedTask;
            // Kiểm tra xem user đã có membership active chưa
            var existingMembership = await _membershipRepository.GetCurrentMembershipByUserAsync(createDto.UserId);
            if (existingMembership != null && existingMembership.Status == MembershipStatus.Active)
            {
                return BadRequest(ApiResponse<MembershipDto>.ErrorResponse("User đã có membership đang hoạt động"));
            }

            // Lấy plan
            var plan = await _planRepository.GetByIdAsync(createDto.MembershipPlanId);
            if (plan == null)
            {
                return NotFound(ApiResponse<MembershipDto>.ErrorResponse("Không tìm thấy gói membership"));
            }

            if (!plan.IsActive)
            {
                return BadRequest(ApiResponse<MembershipDto>.ErrorResponse("Gói membership không còn hoạt động"));
            }

            var now = DateTime.UtcNow;
            var membership = new Membership
            {
                UserId = createDto.UserId,
                MembershipPlanId = createDto.MembershipPlanId,
                StartDate = now,
                EndDate = now.AddDays(plan.DurationDays),
                Status = MembershipStatus.Active,
                AutoRenew = createDto.AutoRenew,
                LoyaltyPoints = 0,
                TotalSpent = plan.Price,
                TotalFreezeDaysUsed = 0,
                GuestPassesUsed = 0,
                BookingsMade = 0,
                TotalSavings = 0
            };

            var createdMembership = await _membershipRepository.AddAsync(membership);
            var membershipDto = MapToDto(createdMembership);

            _logger.LogInformation("Đã tạo membership mới: {MembershipId} cho user: {UserId}", createdMembership.Id, createDto.UserId);
            return CreatedAtAction(nameof(GetMembership), new { id = createdMembership.Id },
                ApiResponse<MembershipDto>.SuccessResponse(membershipDto, "Tạo membership thành công"));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi tạo membership");
            return StatusCode(500, ApiResponse<MembershipDto>.ErrorResponse("Có lỗi xảy ra khi tạo membership"));
        }
    }

    /// <summary>
    /// Cập nhật membership
    /// </summary>
    [HttpPut("{id}")]
    public async Task<ActionResult<ApiResponse<MembershipDto>>> UpdateMembership(Guid id, UpdateMembershipDto updateDto)
    {
        try
        {
            await Task.CompletedTask;
            var membership = await _membershipRepository.GetMembershipWithDetailsAsync(id);
            if (membership == null)
            {
                return NotFound(ApiResponse<MembershipDto>.ErrorResponse("Không tìm thấy membership"));
            }

            membership.AutoRenew = updateDto.AutoRenew;
            await _membershipRepository.UpdateAsync(membership);

            var membershipDto = MapToDto(membership);

            _logger.LogInformation("Đã cập nhật membership: {MembershipId}", id);
            return Ok(ApiResponse<MembershipDto>.SuccessResponse(membershipDto, "Cập nhật membership thành công"));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi cập nhật membership: {MembershipId}", id);
            return StatusCode(500, ApiResponse<MembershipDto>.ErrorResponse("Có lỗi xảy ra khi cập nhật membership"));
        }
    }

    #endregion

    #region Action Operations

    /// <summary>
    /// Đóng băng membership
    /// </summary>
    [HttpPost("{id}/freeze")]
    public async Task<ActionResult<ApiResponse<MembershipDto>>> FreezeMembership(Guid id, FreezeMembershipDto freezeDto)
    {
        try
        {
            await Task.CompletedTask;
            var membership = await _membershipRepository.GetMembershipWithDetailsAsync(id);
            if (membership == null)
            {
                return NotFound(ApiResponse<MembershipDto>.ErrorResponse("Không tìm thấy membership"));
            }

            if (membership.Status != MembershipStatus.Active)
            {
                return BadRequest(ApiResponse<MembershipDto>.ErrorResponse("Chỉ có thể đóng băng membership đang hoạt động"));
            }

            if (membership.FreezeStartDate.HasValue)
            {
                return BadRequest(ApiResponse<MembershipDto>.ErrorResponse("Membership đang trong trạng thái đóng băng"));
            }

            // Kiểm tra số ngày đóng băng còn lại
            var maxFreezeDays = membership.Plan.MaxFreezeDays;
            var remainingFreezeDays = maxFreezeDays - membership.TotalFreezeDaysUsed;

            if (freezeDto.FreezeDays > remainingFreezeDays)
            {
                return BadRequest(ApiResponse<MembershipDto>.ErrorResponse(
                    $"Số ngày đóng băng vượt quá giới hạn. Còn lại: {remainingFreezeDays} ngày"));
            }

            var now = DateTime.UtcNow;
            membership.Status = MembershipStatus.Frozen;
            membership.FreezeStartDate = now;
            membership.FreezeEndDate = now.AddDays(freezeDto.FreezeDays);
            membership.FreezeReason = freezeDto.Reason;
            membership.TotalFreezeDaysUsed += freezeDto.FreezeDays;

            // Gia hạn thời gian membership thêm số ngày đóng băng
            membership.EndDate = membership.EndDate.AddDays(freezeDto.FreezeDays);

            await _membershipRepository.UpdateAsync(membership);

            var membershipDto = MapToDto(membership);

            _logger.LogInformation("Đã đóng băng membership: {MembershipId} trong {Days} ngày", id, freezeDto.FreezeDays);
            return Ok(ApiResponse<MembershipDto>.SuccessResponse(membershipDto, "Đóng băng membership thành công"));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi đóng băng membership: {MembershipId}", id);
            return StatusCode(500, ApiResponse<MembershipDto>.ErrorResponse("Có lỗi xảy ra khi đóng băng membership"));
        }
    }

    /// <summary>
    /// Mở băng membership
    /// </summary>
    [HttpPost("{id}/unfreeze")]
    public async Task<ActionResult<ApiResponse<MembershipDto>>> UnfreezeMembership(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            var membership = await _membershipRepository.GetMembershipWithDetailsAsync(id);
            if (membership == null)
            {
                return NotFound(ApiResponse<MembershipDto>.ErrorResponse("Không tìm thấy membership"));
            }

            if (membership.Status != MembershipStatus.Frozen)
            {
                return BadRequest(ApiResponse<MembershipDto>.ErrorResponse("Membership không ở trạng thái đóng băng"));
            }

            membership.Status = MembershipStatus.Active;
            membership.FreezeStartDate = null;
            membership.FreezeEndDate = null;
            membership.FreezeReason = null;

            await _membershipRepository.UpdateAsync(membership);

            var membershipDto = MapToDto(membership);

            _logger.LogInformation("Đã mở băng membership: {MembershipId}", id);
            return Ok(ApiResponse<MembershipDto>.SuccessResponse(membershipDto, "Mở băng membership thành công"));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi mở băng membership: {MembershipId}", id);
            return StatusCode(500, ApiResponse<MembershipDto>.ErrorResponse("Có lỗi xảy ra khi mở băng membership"));
        }
    }

    /// <summary>
    /// Nâng cấp membership
    /// </summary>
    [HttpPost("{id}/upgrade")]
    public async Task<ActionResult<ApiResponse<object>>> UpgradeMembership(Guid id, UpgradeMembershipDto upgradeDto)
    {
        try
        {
            await Task.CompletedTask;
            var membership = await _membershipRepository.GetMembershipWithDetailsAsync(id);
            if (membership == null)
            {
                return NotFound(ApiResponse<object>.ErrorResponse("Không tìm thấy membership"));
            }

            if (membership.Status != MembershipStatus.Active)
            {
                return BadRequest(ApiResponse<object>.ErrorResponse("Chỉ có thể nâng cấp membership đang hoạt động"));
            }

            var newPlan = await _planRepository.GetByIdAsync(upgradeDto.NewPlanId);
            if (newPlan == null)
            {
                return NotFound(ApiResponse<object>.ErrorResponse("Không tìm thấy gói membership mới"));
            }

            var currentPlan = membership.Plan;

            // Kiểm tra xem có phải là nâng cấp không (giá cao hơn)
            if (newPlan.Price <= currentPlan.Price)
            {
                return BadRequest(ApiResponse<object>.ErrorResponse("Gói mới phải có giá cao hơn gói hiện tại"));
            }

            // Tính toán prorated
            var prorationCalc = _proratedService.CalculateUpgradeProration(membership, currentPlan, newPlan);

            if (!upgradeDto.ApplyProration)
            {
                // Trả về thông tin tính toán để user xem trước
                return Ok(ApiResponse<object>.SuccessResponse(prorationCalc, "Thông tin nâng cấp membership"));
            }

            // Áp dụng nâng cấp
            var now = DateTime.UtcNow;
            membership.MembershipPlanId = upgradeDto.NewPlanId;
            membership.EndDate = now.AddDays(prorationCalc.DaysRemaining);
            membership.TotalSpent += prorationCalc.AmountDue;

            await _membershipRepository.UpdateAsync(membership);

            var membershipDto = MapToDto(membership);

            _logger.LogInformation("Đã nâng cấp membership: {MembershipId} từ {OldPlan} lên {NewPlan}",
                id, currentPlan.Name, newPlan.Name);

            return Ok(ApiResponse<object>.SuccessResponse(new
            {
                membership = membershipDto,
                proration = prorationCalc
            }, "Nâng cấp membership thành công"));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi nâng cấp membership: {MembershipId}", id);
            return StatusCode(500, ApiResponse<object>.ErrorResponse("Có lỗi xảy ra khi nâng cấp membership"));
        }
    }

    /// <summary>
    /// Hạ cấp membership
    /// </summary>
    [HttpPost("{id}/downgrade")]
    public async Task<ActionResult<ApiResponse<object>>> DowngradeMembership(Guid id, DowngradeMembershipDto downgradeDto)
    {
        try
        {
            await Task.CompletedTask;
            var membership = await _membershipRepository.GetMembershipWithDetailsAsync(id);
            if (membership == null)
            {
                return NotFound(ApiResponse<object>.ErrorResponse("Không tìm thấy membership"));
            }

            if (membership.Status != MembershipStatus.Active)
            {
                return BadRequest(ApiResponse<object>.ErrorResponse("Chỉ có thể hạ cấp membership đang hoạt động"));
            }

            var newPlan = await _planRepository.GetByIdAsync(downgradeDto.NewPlanId);
            if (newPlan == null)
            {
                return NotFound(ApiResponse<object>.ErrorResponse("Không tìm thấy gói membership mới"));
            }

            var currentPlan = membership.Plan;

            // Kiểm tra xem có phải là hạ cấp không (giá thấp hơn)
            if (newPlan.Price >= currentPlan.Price)
            {
                return BadRequest(ApiResponse<object>.ErrorResponse("Gói mới phải có giá thấp hơn gói hiện tại"));
            }

            // Tính toán prorated
            var prorationCalc = _proratedService.CalculateDowngradeProration(membership, currentPlan, newPlan);

            if (!downgradeDto.ApplyProration)
            {
                // Trả về thông tin tính toán để user xem trước
                return Ok(ApiResponse<object>.SuccessResponse(prorationCalc, "Thông tin hạ cấp membership"));
            }

            // Áp dụng hạ cấp
            var now = DateTime.UtcNow;
            membership.MembershipPlanId = downgradeDto.NewPlanId;
            membership.EndDate = now.AddDays(prorationCalc.DaysRemaining);
            // Credit amount sẽ được xử lý bởi payment system

            await _membershipRepository.UpdateAsync(membership);

            var membershipDto = MapToDto(membership);

            _logger.LogInformation("Đã hạ cấp membership: {MembershipId} từ {OldPlan} xuống {NewPlan}",
                id, currentPlan.Name, newPlan.Name);

            return Ok(ApiResponse<object>.SuccessResponse(new
            {
                membership = membershipDto,
                proration = prorationCalc
            }, "Hạ cấp membership thành công"));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi hạ cấp membership: {MembershipId}", id);
            return StatusCode(500, ApiResponse<object>.ErrorResponse("Có lỗi xảy ra khi hạ cấp membership"));
        }
    }

    /// <summary>
    /// Hủy membership
    /// </summary>
    [HttpPost("{id}/cancel")]
    public async Task<ActionResult<ApiResponse<MembershipDto>>> CancelMembership(Guid id, CancelMembershipDto cancelDto)
    {
        try
        {
            await Task.CompletedTask;
            var membership = await _membershipRepository.GetMembershipWithDetailsAsync(id);
            if (membership == null)
            {
                return NotFound(ApiResponse<MembershipDto>.ErrorResponse("Không tìm thấy membership"));
            }

            if (membership.Status == MembershipStatus.Cancelled)
            {
                return BadRequest(ApiResponse<MembershipDto>.ErrorResponse("Membership đã bị hủy trước đó"));
            }

            membership.Status = MembershipStatus.Cancelled;
            membership.AutoRenew = false;

            await _membershipRepository.UpdateAsync(membership);

            var membershipDto = MapToDto(membership);

            _logger.LogInformation("Đã hủy membership: {MembershipId}. Lý do: {Reason}", id, cancelDto.Reason);
            return Ok(ApiResponse<MembershipDto>.SuccessResponse(membershipDto, "Hủy membership thành công"));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi hủy membership: {MembershipId}", id);
            return StatusCode(500, ApiResponse<MembershipDto>.ErrorResponse("Có lỗi xảy ra khi hủy membership"));
        }
    }

    /// <summary>
    /// Gia hạn membership thủ công
    /// </summary>
    [HttpPost("{id}/renew")]
    public async Task<ActionResult<ApiResponse<MembershipDto>>> RenewMembership(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            var membership = await _membershipRepository.GetMembershipWithDetailsAsync(id);
            if (membership == null)
            {
                return NotFound(ApiResponse<MembershipDto>.ErrorResponse("Không tìm thấy membership"));
            }

            var plan = membership.Plan;
            var renewalAmount = _proratedService.CalculateRenewalAmount(plan, true);

            // Gia hạn thêm duration của plan
            var now = DateTime.UtcNow;
            if (membership.EndDate < now)
            {
                // Nếu đã hết hạn, bắt đầu từ hiện tại
                membership.StartDate = now;
                membership.EndDate = now.AddDays(plan.DurationDays);
            }
            else
            {
                // Nếu chưa hết hạn, gia hạn thêm
                membership.EndDate = membership.EndDate.AddDays(plan.DurationDays);
            }

            membership.Status = MembershipStatus.Active;
            membership.TotalSpent += renewalAmount;

            await _membershipRepository.UpdateAsync(membership);

            var membershipDto = MapToDto(membership);

            _logger.LogInformation("Đã gia hạn membership: {MembershipId}", id);
            return Ok(ApiResponse<MembershipDto>.SuccessResponse(membershipDto, "Gia hạn membership thành công"));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi gia hạn membership: {MembershipId}", id);
            return StatusCode(500, ApiResponse<MembershipDto>.ErrorResponse("Có lỗi xảy ra khi gia hạn membership"));
        }
    }

    #endregion

    #region Analytics & Reports

    /// <summary>
    /// Lấy thống kê memberships
    /// </summary>
    [HttpGet("analytics")]
    public async Task<ActionResult<ApiResponse<MembershipStatisticsDto>>> GetMembershipAnalytics()
    {
        try
        {
            await Task.CompletedTask;
            var totalCount = await _membershipRepository.GetTotalMembershipsCountAsync();
            var activeCount = await _membershipRepository.GetActiveMembershipsCountAsync();
            var totalRevenue = await _membershipRepository.GetTotalRevenueAsync();
            var membershipsByType = await _membershipRepository.GetMembershipsByTypeAsync();
            var membershipsByTier = await _membershipRepository.GetMembershipsByTierAsync();

            var expiredMemberships = await _membershipRepository.GetMembershipsByStatusAsync(MembershipStatus.Expired);
            var frozenMemberships = await _membershipRepository.GetFrozenMembershipsAsync();
            var cancelledMemberships = await _membershipRepository.GetMembershipsByStatusAsync(MembershipStatus.Cancelled);
            var expiringMemberships = await _membershipRepository.GetExpiringMembershipsAsync(30);

            // Tính churn rate và renewal rate
            var churnRate = totalCount > 0 ? (double)cancelledMemberships.Count() / totalCount * 100 : 0;
            var renewalRate = totalCount > 0 ? (double)activeCount / totalCount * 100 : 0;

            // Tính average lifetime value
            var avgLTV = totalCount > 0 ? totalRevenue / totalCount : 0;

            // Tính MRR (Monthly Recurring Revenue) - ước tính
            var allMemberships = await _membershipRepository.GetAllAsync();
            var mrr = allMemberships
                .Where(m => m.Status == MembershipStatus.Active && m.AutoRenew)
                .Sum(m => m.Plan.Price / (m.Plan.DurationDays / 30m));

            var statistics = new MembershipStatisticsDto
            {
                TotalMemberships = totalCount,
                ActiveMemberships = activeCount,
                ExpiredMemberships = expiredMemberships.Count(),
                FrozenMemberships = frozenMemberships.Count(),
                CancelledMemberships = cancelledMemberships.Count(),
                ExpiringSoonCount = expiringMemberships.Count(),
                TotalRevenue = totalRevenue,
                MonthlyRecurringRevenue = Math.Round(mrr, 0),
                AverageLifetimeValue = Math.Round(avgLTV, 0),
                ChurnRate = Math.Round(churnRate, 2),
                RenewalRate = Math.Round(renewalRate, 2),
                MembershipsByType = membershipsByType,
                MembershipsByTier = membershipsByTier,
                RevenueByMonth = new Dictionary<string, decimal>() // TODO: Implement monthly revenue breakdown
            };

            return Ok(ApiResponse<MembershipStatisticsDto>.SuccessResponse(statistics));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy thống kê memberships");
            return StatusCode(500, ApiResponse<MembershipStatisticsDto>.ErrorResponse("Có lỗi xảy ra khi lấy thống kê"));
        }
    }

    /// <summary>
    /// Lấy danh sách memberships sắp hết hạn
    /// </summary>
    [HttpGet("expiring")]
    public async Task<ActionResult<ApiResponse<IEnumerable<MembershipDto>>>> GetExpiringMemberships([FromQuery] int days = 30)
    {
        try
        {
            await Task.CompletedTask;
            var memberships = await _membershipRepository.GetExpiringMembershipsAsync(days);
            var membershipDtos = memberships.Select(MapToDto).ToList();

            return Ok(ApiResponse<IEnumerable<MembershipDto>>.SuccessResponse(membershipDtos));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy danh sách memberships sắp hết hạn");
            return StatusCode(500, ApiResponse<IEnumerable<MembershipDto>>.ErrorResponse("Có lỗi xảy ra khi lấy danh sách"));
        }
    }

    /// <summary>
    /// Lấy thống kê sử dụng của membership
    /// </summary>
    [HttpGet("usage/{id}")]
    public async Task<ActionResult<ApiResponse<MembershipUsageStatsDto>>> GetMembershipUsage(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            var membership = await _membershipRepository.GetMembershipWithDetailsAsync(id);
            if (membership == null)
            {
                return NotFound(ApiResponse<MembershipUsageStatsDto>.ErrorResponse("Không tìm thấy membership"));
            }

            var now = DateTime.UtcNow;
            var totalDays = (membership.EndDate - membership.StartDate).Days;
            var daysUsed = (now - membership.StartDate).Days;
            var daysRemaining = (membership.EndDate - now).Days;

            if (daysRemaining < 0) daysRemaining = 0;
            if (daysUsed > totalDays) daysUsed = totalDays;

            var usageRate = totalDays > 0 ? (double)daysUsed / totalDays * 100 : 0;
            var avgSavingsPerBooking = membership.BookingsMade > 0
                ? membership.TotalSavings / membership.BookingsMade
                : 0;

            var usageStats = new MembershipUsageStatsDto
            {
                MembershipId = membership.Id,
                TotalDays = totalDays,
                DaysUsed = daysUsed,
                DaysRemaining = daysRemaining,
                FreezeDaysUsed = membership.TotalFreezeDaysUsed,
                BookingsMade = membership.BookingsMade,
                GuestPassesUsed = membership.GuestPassesUsed,
                TotalSavings = membership.TotalSavings,
                AverageSavingsPerBooking = Math.Round(avgSavingsPerBooking, 0),
                UsageRate = Math.Round(usageRate, 2),
                RecentBookings = new List<MembershipBookingDto>() // TODO: Load from booking history
            };

            return Ok(ApiResponse<MembershipUsageStatsDto>.SuccessResponse(usageStats));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy thống kê sử dụng membership: {MembershipId}", id);
            return StatusCode(500, ApiResponse<MembershipUsageStatsDto>.ErrorResponse("Có lỗi xảy ra khi lấy thống kê sử dụng"));
        }
    }

    #endregion

    #region Helper Methods

    private MembershipDto MapToDto(Membership membership)
    {
        var now = DateTime.UtcNow;
        var daysRemaining = (membership.EndDate - now).Days;
        if (daysRemaining < 0) daysRemaining = 0;

        var isExpiringSoon = daysRemaining > 0 && daysRemaining <= 30;

        var remainingFreezeDays = membership.Plan.MaxFreezeDays - membership.TotalFreezeDaysUsed;
        if (remainingFreezeDays < 0) remainingFreezeDays = 0;

        var remainingGuestPasses = membership.Plan.MaxGuestPasses - membership.GuestPassesUsed;
        if (remainingGuestPasses < 0) remainingGuestPasses = 0;

        return new MembershipDto
        {
            Id = membership.Id,
            UserId = membership.UserId,
            UserName = membership.User?.FullName ?? "",
            UserEmail = membership.User?.Email ?? "",
            MembershipPlanId = membership.MembershipPlanId,
            PlanName = membership.Plan.Name,
            PlanType = membership.Plan.Type,
            PlanTier = membership.Plan.Tier,
            StartDate = membership.StartDate,
            EndDate = membership.EndDate,
            Status = membership.Status,
            StatusName = GetStatusName(membership.Status),
            LoyaltyPoints = membership.LoyaltyPoints,
            TotalSpent = membership.TotalSpent,
            AutoRenew = membership.AutoRenew,
            TotalFreezeDaysUsed = membership.TotalFreezeDaysUsed,
            RemainingFreezeDays = remainingFreezeDays,
            FreezeStartDate = membership.FreezeStartDate,
            FreezeEndDate = membership.FreezeEndDate,
            FreezeReason = membership.FreezeReason,
            GuestPassesUsed = membership.GuestPassesUsed,
            RemainingGuestPasses = remainingGuestPasses,
            BookingsMade = membership.BookingsMade,
            TotalSavings = membership.TotalSavings,
            DaysRemaining = daysRemaining,
            IsExpiringSoon = isExpiringSoon,
            CreatedAt = membership.CreatedAt
        };
    }

    private string GetStatusName(MembershipStatus status)
    {
        return status switch
        {
            MembershipStatus.Active => "Đang hoạt động",
            MembershipStatus.Expired => "Đã hết hạn",
            MembershipStatus.Suspended => "Đã tạm ngưng",
            MembershipStatus.Cancelled => "Đã hủy",
            MembershipStatus.Frozen => "Đang đóng băng",
            _ => status.ToString()
        };
    }

    #endregion
}

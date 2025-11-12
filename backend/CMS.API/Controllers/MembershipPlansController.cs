using Microsoft.AspNetCore.Mvc;
using CMS.Core.Entities;
using CMS.Core.Interfaces;
using CMS.Core.Enums;
using CMS.Application.DTOs;
using CMS.Application.DTOs.Common;
using System.Text.Json;

namespace CMS.API.Controllers;

[ApiController]
[Route("api/membership-plans")]
public class MembershipPlansController : ControllerBase
{
    private readonly IMembershipPlanRepository _planRepository;
    private readonly ILogger<MembershipPlansController> _logger;

    public MembershipPlansController(
        IMembershipPlanRepository planRepository,
        ILogger<MembershipPlansController> logger)
    {
        _planRepository = planRepository;
        _logger = logger;
    }

    /// <summary>
    /// Lấy tất cả các gói membership với bộ lọc
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<ApiResponse<IEnumerable<MembershipPlanDto>>>> GetMembershipPlans([FromQuery] MembershipPlanQueryDto query)
    {
        try
        {
            IEnumerable<MembershipPlan> plans;

            if (query.PublicOnly)
            {
                plans = await _planRepository.GetPublicPlansAsync();
            }
            else if (query.IsActive.HasValue)
            {
                plans = query.IsActive.Value
                    ? await _planRepository.GetActivePlansAsync()
                    : (await _planRepository.GetAllAsync()).Where(p => !p.IsActive);
            }
            else if (query.Type.HasValue)
            {
                plans = await _planRepository.GetPlansByTypeAsync(query.Type.Value);
            }
            else if (query.Tier.HasValue)
            {
                plans = await _planRepository.GetPlansByTierAsync(query.Tier.Value);
            }
            else
            {
                plans = await _planRepository.GetAllAsync();
            }

            var planDtos = new List<MembershipPlanDto>();
            foreach (var plan in plans.OrderBy(p => p.DisplayOrder))
            {
                var activeCount = await _planRepository.GetActiveMembersCountAsync(plan.Id);
                planDtos.Add(MapToDto(plan, activeCount));
            }

            return Ok(ApiResponse<IEnumerable<MembershipPlanDto>>.SuccessResponse(planDtos));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy danh sách gói membership");
            return StatusCode(500, ApiResponse<IEnumerable<MembershipPlanDto>>.ErrorResponse("Có lỗi xảy ra khi lấy danh sách gói membership"));
        }
    }

    /// <summary>
    /// Lấy chi tiết một gói membership
    /// </summary>
    [HttpGet("{id}")]
    public async Task<ActionResult<ApiResponse<MembershipPlanDto>>> GetMembershipPlan(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            var plan = await _planRepository.GetByIdAsync(id);
            if (plan == null)
            {
                return NotFound(ApiResponse<MembershipPlanDto>.ErrorResponse("Không tìm thấy gói membership"));
            }

            var activeCount = await _planRepository.GetActiveMembersCountAsync(plan.Id);
            var planDto = MapToDto(plan, activeCount);

            return Ok(ApiResponse<MembershipPlanDto>.SuccessResponse(planDto));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy chi tiết gói membership: {PlanId}", id);
            return StatusCode(500, ApiResponse<MembershipPlanDto>.ErrorResponse("Có lỗi xảy ra khi lấy chi tiết gói membership"));
        }
    }

    /// <summary>
    /// Lấy tất cả gói membership đang hoạt động
    /// </summary>
    [HttpGet("active")]
    public async Task<ActionResult<ApiResponse<IEnumerable<MembershipPlanDto>>>> GetActivePlans()
    {
        try
        {
            await Task.CompletedTask;
            var plans = await _planRepository.GetActivePlansAsync();
            var planDtos = new List<MembershipPlanDto>();

            foreach (var plan in plans.OrderBy(p => p.DisplayOrder))
            {
                var activeCount = await _planRepository.GetActiveMembersCountAsync(plan.Id);
                planDtos.Add(MapToDto(plan, activeCount));
            }

            return Ok(ApiResponse<IEnumerable<MembershipPlanDto>>.SuccessResponse(planDtos));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy danh sách gói membership đang hoạt động");
            return StatusCode(500, ApiResponse<IEnumerable<MembershipPlanDto>>.ErrorResponse("Có lỗi xảy ra khi lấy danh sách gói membership"));
        }
    }

    /// <summary>
    /// Lấy gói membership cho khách hàng (public-facing)
    /// </summary>
    [HttpGet("public")]
    public async Task<ActionResult<ApiResponse<IEnumerable<MembershipPlanDto>>>> GetPublicPlans()
    {
        try
        {
            await Task.CompletedTask;
            var plans = await _planRepository.GetPublicPlansAsync();
            var planDtos = new List<MembershipPlanDto>();

            foreach (var plan in plans.OrderBy(p => p.DisplayOrder))
            {
                var activeCount = await _planRepository.GetActiveMembersCountAsync(plan.Id);
                planDtos.Add(MapToDto(plan, activeCount));
            }

            return Ok(ApiResponse<IEnumerable<MembershipPlanDto>>.SuccessResponse(planDtos));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy danh sách gói membership công khai");
            return StatusCode(500, ApiResponse<IEnumerable<MembershipPlanDto>>.ErrorResponse("Có lỗi xảy ra khi lấy danh sách gói membership"));
        }
    }

    /// <summary>
    /// Tạo gói membership mới
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<ApiResponse<MembershipPlanDto>>> CreateMembershipPlan(CreateMembershipPlanDto createDto)
    {
        try
        {
            await Task.CompletedTask;
            var plan = new MembershipPlan
            {
                Name = createDto.Name,
                Description = createDto.Description,
                Type = createDto.Type,
                Tier = createDto.Tier,
                Price = createDto.Price,
                DurationDays = createDto.DurationDays,
                DiscountPercentage = createDto.DiscountPercentage,
                MaxGuestPasses = createDto.MaxGuestPasses,
                MaxFreezeDays = createDto.MaxFreezeDays,
                Benefits = JsonSerializer.Serialize(createDto.Benefits),
                IsActive = true,
                DisplayOrder = createDto.DisplayOrder
            };

            var createdPlan = await _planRepository.AddAsync(plan);
            var planDto = MapToDto(createdPlan, 0);

            _logger.LogInformation("Đã tạo gói membership mới: {PlanId} - {PlanName}", createdPlan.Id, createdPlan.Name);
            return CreatedAtAction(nameof(GetMembershipPlan), new { id = createdPlan.Id },
                ApiResponse<MembershipPlanDto>.SuccessResponse(planDto, "Tạo gói membership thành công"));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi tạo gói membership mới");
            return StatusCode(500, ApiResponse<MembershipPlanDto>.ErrorResponse("Có lỗi xảy ra khi tạo gói membership"));
        }
    }

    /// <summary>
    /// Cập nhật gói membership
    /// </summary>
    [HttpPut("{id}")]
    public async Task<ActionResult<ApiResponse<MembershipPlanDto>>> UpdateMembershipPlan(Guid id, UpdateMembershipPlanDto updateDto)
    {
        try
        {
            await Task.CompletedTask;
            var plan = await _planRepository.GetByIdAsync(id);
            if (plan == null)
            {
                return NotFound(ApiResponse<MembershipPlanDto>.ErrorResponse("Không tìm thấy gói membership"));
            }

            plan.Name = updateDto.Name;
            plan.Description = updateDto.Description;
            plan.Price = updateDto.Price;
            plan.DurationDays = updateDto.DurationDays;
            plan.DiscountPercentage = updateDto.DiscountPercentage;
            plan.MaxGuestPasses = updateDto.MaxGuestPasses;
            plan.MaxFreezeDays = updateDto.MaxFreezeDays;
            plan.Benefits = JsonSerializer.Serialize(updateDto.Benefits);
            plan.DisplayOrder = updateDto.DisplayOrder;

            await _planRepository.UpdateAsync(plan);

            var activeCount = await _planRepository.GetActiveMembersCountAsync(plan.Id);
            var planDto = MapToDto(plan, activeCount);

            _logger.LogInformation("Đã cập nhật gói membership: {PlanId} - {PlanName}", plan.Id, plan.Name);
            return Ok(ApiResponse<MembershipPlanDto>.SuccessResponse(planDto, "Cập nhật gói membership thành công"));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi cập nhật gói membership: {PlanId}", id);
            return StatusCode(500, ApiResponse<MembershipPlanDto>.ErrorResponse("Có lỗi xảy ra khi cập nhật gói membership"));
        }
    }

    /// <summary>
    /// Xóa gói membership (soft delete)
    /// </summary>
    [HttpDelete("{id}")]
    public async Task<ActionResult<ApiResponse<bool>>> DeleteMembershipPlan(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            var plan = await _planRepository.GetByIdAsync(id);
            if (plan == null)
            {
                return NotFound(ApiResponse<bool>.ErrorResponse("Không tìm thấy gói membership"));
            }

            // Kiểm tra xem có membership nào đang dùng plan này không
            var activeCount = await _planRepository.GetActiveMembersCountAsync(id);
            if (activeCount > 0)
            {
                return BadRequest(ApiResponse<bool>.ErrorResponse(
                    $"Không thể xóa gói membership có {activeCount} thành viên đang hoạt động"));
            }

            await _planRepository.DeleteAsync(id);

            _logger.LogInformation("Đã xóa gói membership: {PlanId} - {PlanName}", plan.Id, plan.Name);
            return Ok(ApiResponse<bool>.SuccessResponse(true, "Xóa gói membership thành công"));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi xóa gói membership: {PlanId}", id);
            return StatusCode(500, ApiResponse<bool>.ErrorResponse("Có lỗi xảy ra khi xóa gói membership"));
        }
    }

    /// <summary>
    /// Bật/tắt gói membership
    /// </summary>
    [HttpPatch("{id}/toggle")]
    public async Task<ActionResult<ApiResponse<MembershipPlanDto>>> ToggleMembershipPlan(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            var plan = await _planRepository.GetByIdAsync(id);
            if (plan == null)
            {
                return NotFound(ApiResponse<MembershipPlanDto>.ErrorResponse("Không tìm thấy gói membership"));
            }

            plan.IsActive = !plan.IsActive;
            await _planRepository.UpdateAsync(plan);

            var activeCount = await _planRepository.GetActiveMembersCountAsync(plan.Id);
            var planDto = MapToDto(plan, activeCount);

            var status = plan.IsActive ? "kích hoạt" : "vô hiệu hóa";
            _logger.LogInformation("Đã {Status} gói membership: {PlanId} - {PlanName}", status, plan.Id, plan.Name);

            return Ok(ApiResponse<MembershipPlanDto>.SuccessResponse(planDto, $"Đã {status} gói membership thành công"));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi bật/tắt gói membership: {PlanId}", id);
            return StatusCode(500, ApiResponse<MembershipPlanDto>.ErrorResponse("Có lỗi xảy ra khi thay đổi trạng thái gói membership"));
        }
    }

    private MembershipPlanDto MapToDto(MembershipPlan plan, int activeCount)
    {
        var benefits = new List<string>();
        if (!string.IsNullOrEmpty(plan.Benefits))
        {
            try
            {
                benefits = JsonSerializer.Deserialize<List<string>>(plan.Benefits) ?? new List<string>();
            }
            catch
            {
                benefits = new List<string> { plan.Benefits };
            }
        }

        return new MembershipPlanDto
        {
            Id = plan.Id,
            Name = plan.Name,
            Description = plan.Description,
            Type = plan.Type,
            TypeName = GetTypeName(plan.Type),
            Tier = plan.Tier,
            TierName = GetTierName(plan.Tier),
            Price = plan.Price,
            DurationDays = plan.DurationDays,
            DiscountPercentage = plan.DiscountPercentage,
            MaxGuestPasses = plan.MaxGuestPasses,
            MaxFreezeDays = plan.MaxFreezeDays,
            Benefits = benefits,
            IsActive = plan.IsActive,
            DisplayOrder = plan.DisplayOrder,
            ActiveMembersCount = activeCount,
            CreatedAt = plan.CreatedAt
        };
    }

    private string GetTypeName(MembershipType type)
    {
        return type switch
        {
            MembershipType.Hourly => "Gói theo giờ",
            MembershipType.Monthly => "Gói theo tháng",
            MembershipType.Annual => "Gói theo năm",
            MembershipType.Family => "Gói gia đình",
            MembershipType.Corporate => "Gói doanh nghiệp",
            MembershipType.VIP => "Gói VIP",
            _ => type.ToString()
        };
    }

    private string GetTierName(MembershipTier tier)
    {
        return tier switch
        {
            MembershipTier.Bronze => "Đồng",
            MembershipTier.Silver => "Bạc",
            MembershipTier.Gold => "Vàng",
            MembershipTier.Platinum => "Bạch kim",
            _ => tier.ToString()
        };
    }
}

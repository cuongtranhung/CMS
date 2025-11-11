using CMS.Core.Entities;
using CMS.Application.DTOs;

namespace CMS.Application.Services;

/// <summary>
/// Service xử lý tính toán prorated cho việc nâng cấp/hạ cấp membership
/// </summary>
public class MembershipProratedService
{
    /// <summary>
    /// Tính toán prorated cho việc nâng cấp membership
    /// </summary>
    public ProratedCalculationDto CalculateUpgradeProration(
        Membership currentMembership,
        MembershipPlan currentPlan,
        MembershipPlan newPlan)
    {
        var now = DateTime.UtcNow;
        var totalDays = (currentMembership.EndDate - currentMembership.StartDate).Days;
        var daysRemaining = (currentMembership.EndDate - now).Days;

        if (daysRemaining <= 0)
        {
            // Membership đã hết hạn, trả toàn bộ giá gói mới
            return new ProratedCalculationDto
            {
                CurrentPlanPrice = currentPlan.Price,
                NewPlanPrice = newPlan.Price,
                DaysRemaining = 0,
                TotalDays = totalDays,
                UnusedAmount = 0,
                AmountDue = newPlan.Price,
                CreditAmount = 0,
                IsUpgrade = true,
                Description = $"Membership đã hết hạn. Thanh toán toàn bộ giá gói {newPlan.Name}: {newPlan.Price:N0}đ"
            };
        }

        // Tính giá trị chưa sử dụng của gói hiện tại
        var dailyRateOldPlan = currentPlan.Price / totalDays;
        var unusedAmount = dailyRateOldPlan * daysRemaining;

        // Tính giá trị theo tỷ lệ của gói mới
        var dailyRateNewPlan = newPlan.Price / newPlan.DurationDays;
        var proratedNewPlanCost = dailyRateNewPlan * daysRemaining;

        // Số tiền cần thanh toán thêm
        var amountDue = proratedNewPlanCost - unusedAmount;

        return new ProratedCalculationDto
        {
            CurrentPlanPrice = currentPlan.Price,
            NewPlanPrice = newPlan.Price,
            DaysRemaining = daysRemaining,
            TotalDays = totalDays,
            UnusedAmount = Math.Round(unusedAmount, 0),
            AmountDue = Math.Round(Math.Max(0, amountDue), 0),
            CreditAmount = 0,
            IsUpgrade = true,
            Description = GenerateUpgradeDescription(currentPlan, newPlan, daysRemaining, unusedAmount, amountDue)
        };
    }

    /// <summary>
    /// Tính toán prorated cho việc hạ cấp membership
    /// </summary>
    public ProratedCalculationDto CalculateDowngradeProration(
        Membership currentMembership,
        MembershipPlan currentPlan,
        MembershipPlan newPlan)
    {
        var now = DateTime.UtcNow;
        var totalDays = (currentMembership.EndDate - currentMembership.StartDate).Days;
        var daysRemaining = (currentMembership.EndDate - now).Days;

        if (daysRemaining <= 0)
        {
            // Membership đã hết hạn
            return new ProratedCalculationDto
            {
                CurrentPlanPrice = currentPlan.Price,
                NewPlanPrice = newPlan.Price,
                DaysRemaining = 0,
                TotalDays = totalDays,
                UnusedAmount = 0,
                AmountDue = newPlan.Price,
                CreditAmount = 0,
                IsUpgrade = false,
                Description = $"Membership đã hết hạn. Thanh toán toàn bộ giá gói {newPlan.Name}: {newPlan.Price:N0}đ"
            };
        }

        // Tính giá trị chưa sử dụng của gói hiện tại
        var dailyRateOldPlan = currentPlan.Price / totalDays;
        var unusedAmount = dailyRateOldPlan * daysRemaining;

        // Tính giá trị theo tỷ lệ của gói mới
        var dailyRateNewPlan = newPlan.Price / newPlan.DurationDays;
        var proratedNewPlanCost = dailyRateNewPlan * daysRemaining;

        // Số tiền được hoàn lại (credit)
        var creditAmount = unusedAmount - proratedNewPlanCost;

        return new ProratedCalculationDto
        {
            CurrentPlanPrice = currentPlan.Price,
            NewPlanPrice = newPlan.Price,
            DaysRemaining = daysRemaining,
            TotalDays = totalDays,
            UnusedAmount = Math.Round(unusedAmount, 0),
            AmountDue = 0,
            CreditAmount = Math.Round(Math.Max(0, creditAmount), 0),
            IsUpgrade = false,
            Description = GenerateDowngradeDescription(currentPlan, newPlan, daysRemaining, unusedAmount, creditAmount)
        };
    }

    /// <summary>
    /// Tính toán gia hạn membership
    /// </summary>
    public decimal CalculateRenewalAmount(MembershipPlan plan, bool applyDiscount = false)
    {
        var renewalPrice = plan.Price;

        if (applyDiscount && plan.DiscountPercentage > 0)
        {
            renewalPrice = plan.Price * (1 - plan.DiscountPercentage / 100m);
        }

        return Math.Round(renewalPrice, 0);
    }

    private string GenerateUpgradeDescription(
        MembershipPlan currentPlan,
        MembershipPlan newPlan,
        int daysRemaining,
        decimal unusedAmount,
        decimal amountDue)
    {
        var description = $"Nâng cấp từ '{currentPlan.Name}' lên '{newPlan.Name}'\n";
        description += $"- Số ngày còn lại: {daysRemaining} ngày\n";
        description += $"- Giá trị chưa sử dụng gói hiện tại: {unusedAmount:N0}đ\n";
        description += $"- Giá trị gói mới (theo tỷ lệ): {unusedAmount + amountDue:N0}đ\n";
        description += $"- Số tiền cần thanh toán thêm: {amountDue:N0}đ";

        return description;
    }

    private string GenerateDowngradeDescription(
        MembershipPlan currentPlan,
        MembershipPlan newPlan,
        int daysRemaining,
        decimal unusedAmount,
        decimal creditAmount)
    {
        var description = $"Hạ cấp từ '{currentPlan.Name}' xuống '{newPlan.Name}'\n";
        description += $"- Số ngày còn lại: {daysRemaining} ngày\n";
        description += $"- Giá trị chưa sử dụng gói hiện tại: {unusedAmount:N0}đ\n";
        description += $"- Giá trị gói mới (theo tỷ lệ): {unusedAmount - creditAmount:N0}đ\n";
        description += $"- Số tiền được hoàn lại (credit): {creditAmount:N0}đ";

        return description;
    }
}

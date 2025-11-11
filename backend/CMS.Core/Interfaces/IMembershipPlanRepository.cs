using CMS.Core.Entities;
using CMS.Core.Enums;

namespace CMS.Core.Interfaces;

public interface IMembershipPlanRepository : IRepository<MembershipPlan>
{
    Task<IEnumerable<MembershipPlan>> GetActivePlansAsync();
    Task<IEnumerable<MembershipPlan>> GetPlansByTypeAsync(MembershipType type);
    Task<IEnumerable<MembershipPlan>> GetPlansByTierAsync(MembershipTier tier);
    Task<IEnumerable<MembershipPlan>> GetPublicPlansAsync();
    Task<int> GetActiveMembersCountAsync(Guid planId);
}

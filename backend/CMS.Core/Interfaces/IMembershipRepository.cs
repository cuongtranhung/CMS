using CMS.Core.Entities;
using CMS.Core.Enums;

namespace CMS.Core.Interfaces;

public interface IMembershipRepository : IRepository<Membership>
{
    Task<Membership?> GetMembershipWithDetailsAsync(Guid id);
    Task<Membership?> GetCurrentMembershipByUserAsync(Guid userId);
    Task<IEnumerable<Membership>> GetMembershipsByPlanAsync(Guid planId);
    Task<IEnumerable<Membership>> GetMembershipsByStatusAsync(MembershipStatus status);
    Task<IEnumerable<Membership>> GetExpiringMembershipsAsync(int daysThreshold);
    Task<IEnumerable<Membership>> GetFrozenMembershipsAsync();
    Task<int> GetTotalMembershipsCountAsync();
    Task<int> GetActiveMembershipsCountAsync();
    Task<decimal> GetTotalRevenueAsync();
    Task<Dictionary<MembershipType, int>> GetMembershipsByTypeAsync();
    Task<Dictionary<MembershipTier, int>> GetMembershipsByTierAsync();
}

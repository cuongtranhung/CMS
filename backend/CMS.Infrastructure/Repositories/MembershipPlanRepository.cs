using CMS.Core.Entities;
using CMS.Core.Interfaces;
using CMS.Infrastructure.Data;

namespace CMS.Infrastructure.Repositories;

public class MembershipPlanRepository : Repository<MembershipPlan>, IMembershipPlanRepository
{
    public MembershipPlanRepository(ApplicationDbContext context) : base(context)
    {
    }
}

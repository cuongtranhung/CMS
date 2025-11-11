using CMS.Core.Enums;

namespace CMS.Application.DTOs;

public class MembershipPlanDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public MembershipType Type { get; set; }
    public string TypeName { get; set; } = string.Empty;
    public MembershipTier Tier { get; set; }
    public string TierName { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public int DurationDays { get; set; }
    public int DiscountPercentage { get; set; }
    public int MaxGuestPasses { get; set; }
    public int MaxFreezeDays { get; set; }
    public List<string> Benefits { get; set; } = new();
    public bool IsActive { get; set; }
    public int DisplayOrder { get; set; }
    public int ActiveMembersCount { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class CreateMembershipPlanDto
{
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public MembershipType Type { get; set; }
    public MembershipTier Tier { get; set; }
    public decimal Price { get; set; }
    public int DurationDays { get; set; }
    public int DiscountPercentage { get; set; }
    public int MaxGuestPasses { get; set; } = 5;
    public int MaxFreezeDays { get; set; } = 30;
    public List<string> Benefits { get; set; } = new();
    public int DisplayOrder { get; set; }
}

public class UpdateMembershipPlanDto
{
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public int DurationDays { get; set; }
    public int DiscountPercentage { get; set; }
    public int MaxGuestPasses { get; set; }
    public int MaxFreezeDays { get; set; }
    public List<string> Benefits { get; set; } = new();
    public int DisplayOrder { get; set; }
}

public class MembershipPlanBenefitDto
{
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Icon { get; set; } = string.Empty;
}

public class MembershipPlanQueryDto
{
    public MembershipType? Type { get; set; }
    public MembershipTier? Tier { get; set; }
    public bool? IsActive { get; set; }
    public bool PublicOnly { get; set; } = false;
}

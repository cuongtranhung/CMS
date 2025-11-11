namespace CMS.Core.Enums;

public enum UserRole
{
    Customer = 1,
    Receptionist = 2,
    Coach = 3,
    Manager = 4,
    Admin = 5
}

public enum SkillLevel
{
    Beginner = 1,
    Intermediate = 2,
    Advanced = 3,
    Professional = 4
}

public enum Gender
{
    Male = 1,
    Female = 2,
    Other = 3
}

public enum MembershipStatus
{
    Active = 1,
    Expired = 2,
    Suspended = 3,
    Cancelled = 4,
    Frozen = 5
}

public enum MembershipTier
{
    Bronze = 1,
    Silver = 2,
    Gold = 3,
    Platinum = 4
}

public enum MembershipType
{
    Hourly = 1,      // Gói theo giờ
    Monthly = 2,     // Gói theo tháng
    Annual = 3,      // Gói theo năm
    Family = 4,      // Gói gia đình
    Corporate = 5,   // Gói doanh nghiệp
    VIP = 6          // Gói VIP
}

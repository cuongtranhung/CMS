namespace CMS.Core.Enums;

/// <summary>
/// Staff roles in the system
/// </summary>
public enum StaffRole
{
    Admin = 1,
    Manager = 2,
    Receptionist = 3,
    Coach = 4,
    Maintenance = 5
}

/// <summary>
/// Shift types
/// </summary>
public enum ShiftType
{
    Morning = 1,      // 6:00 - 12:00
    Afternoon = 2,    // 12:00 - 18:00
    Evening = 3,      // 18:00 - 22:00
    Night = 4         // 22:00 - 6:00
}

/// <summary>
/// Attendance status
/// </summary>
public enum AttendanceStatus
{
    Present = 1,
    Absent = 2,
    Late = 3,
    EarlyDeparture = 4
}

/// <summary>
/// Time off request types
/// </summary>
public enum TimeOffType
{
    Vacation = 1,
    Sick = 2,
    Personal = 3,
    Unpaid = 4
}

/// <summary>
/// Time off request status
/// </summary>
public enum TimeOffStatus
{
    Pending = 1,
    Approved = 2,
    Rejected = 3,
    Cancelled = 4
}

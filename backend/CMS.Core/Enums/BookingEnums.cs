namespace CMS.Core.Enums;

public enum BookingStatus
{
    Pending = 1,
    Confirmed = 2,
    Completed = 3,
    Cancelled = 4,
    NoShow = 5
}

public enum BookingType
{
    Single = 1,
    Recurring = 2,
    Group = 3
}

public enum RecurrencePattern
{
    Daily = 1,
    Weekly = 2,
    BiWeekly = 3,
    Monthly = 4
}

public enum WaitlistStatus
{
    Active = 1,
    Notified = 2,
    Converted = 3,
    Expired = 4,
    Cancelled = 5
}

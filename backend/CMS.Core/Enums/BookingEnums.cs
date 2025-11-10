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

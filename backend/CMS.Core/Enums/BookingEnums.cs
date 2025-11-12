namespace CMS.Core.Enums;

/// <summary>
/// Booking status matching database check constraint
/// Values: pending, confirmed, checked_in, completed, cancelled, no_show
/// </summary>
public enum BookingStatus
{
    Pending = 1,
    Confirmed = 2,
    CheckedIn = 3,
    Completed = 4,
    Cancelled = 5,
    NoShow = 6
}

/// <summary>
/// Booking source matching database check constraint
/// Values: admin, public_website, mobile_app, phone, walk_in, api
/// </summary>
public enum BookingSource
{
    Admin = 1,
    PublicWebsite = 2,
    MobileApp = 3,
    Phone = 4,
    WalkIn = 5,
    Api = 6
}

/// <summary>
/// Recurrence pattern for recurring bookings (stored in recurring_bookings table)
/// </summary>
public enum RecurrencePattern
{
    Daily = 1,
    Weekly = 2,
    BiWeekly = 3,
    Monthly = 4
}

/// <summary>
/// Waitlist status (stored in separate waitlist table)
/// </summary>
public enum WaitlistStatus
{
    Active = 1,
    Notified = 2,
    Converted = 3,
    Expired = 4,
    Cancelled = 5
}

using CMS.Core.Enums;

namespace CMS.Application.DTOs;

public class WaitlistDto
{
    public Guid Id { get; set; }
    public Guid CourtId { get; set; }
    public string CourtName { get; set; } = string.Empty;
    public Guid UserId { get; set; }
    public string UserName { get; set; } = string.Empty;
    public string UserPhone { get; set; } = string.Empty;
    public DateTime PreferredDate { get; set; }
    public TimeSpan? PreferredStartTime { get; set; }
    public TimeSpan? PreferredEndTime { get; set; }
    public WaitlistStatus Status { get; set; }
    public int Priority { get; set; }
    public string? Notes { get; set; }
    public DateTime? NotifiedAt { get; set; }
    public DateTime? ConvertedToBookingAt { get; set; }
    public Guid? BookingId { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class CreateWaitlistDto
{
    public Guid CourtId { get; set; }
    public Guid UserId { get; set; }
    public DateTime PreferredDate { get; set; }
    public TimeSpan? PreferredStartTime { get; set; }
    public TimeSpan? PreferredEndTime { get; set; }
    public string? Notes { get; set; }
}

public class UpdateWaitlistDto
{
    public DateTime PreferredDate { get; set; }
    public TimeSpan? PreferredStartTime { get; set; }
    public TimeSpan? PreferredEndTime { get; set; }
    public WaitlistStatus Status { get; set; }
    public int Priority { get; set; }
    public string? Notes { get; set; }
}

public class NotifyWaitlistDto
{
    public string Message { get; set; } = string.Empty;
    public string NotificationMethod { get; set; } = "SMS"; // SMS, Email, Push
}

public class ConvertWaitlistDto
{
    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }
    public string? BookingNotes { get; set; }
}

using CMS.Core.Enums;

namespace CMS.Application.DTOs;

public class BookingDto
{
    public Guid Id { get; set; }
    public Guid CourtId { get; set; }
    public string CourtName { get; set; } = string.Empty;
    public string VenueName { get; set; } = string.Empty;
    public Guid UserId { get; set; }
    public string UserName { get; set; } = string.Empty;
    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }
    public BookingStatus Status { get; set; }
    public BookingType Type { get; set; }
    public decimal TotalAmount { get; set; }
    public decimal PaidAmount { get; set; }
    public decimal RemainingAmount { get; set; }
    public string? Notes { get; set; }
    public int NumberOfPlayers { get; set; }
    public bool IsRecurring { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class CreateBookingDto
{
    public Guid CourtId { get; set; }
    public Guid UserId { get; set; }
    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }
    public BookingType Type { get; set; }
    public int NumberOfPlayers { get; set; }
    public string? Notes { get; set; }
    public bool IsRecurring { get; set; }
    public string? RecurrencePattern { get; set; }
}

public class UpdateBookingDto
{
    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }
    public int NumberOfPlayers { get; set; }
    public string? Notes { get; set; }
}

public class CancelBookingDto
{
    public string Reason { get; set; } = string.Empty;
}

public class BookingQueryDto
{
    public Guid? CourtId { get; set; }
    public Guid? UserId { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public BookingStatus? Status { get; set; }
    public int PageNumber { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}

public class BookingCalendarQueryDto
{
    public Guid? CourtId { get; set; }
    public Guid? VenueId { get; set; }
    public DateTime Date { get; set; }
}

public class CreateRecurringBookingDto
{
    public Guid CourtId { get; set; }
    public Guid UserId { get; set; }
    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }
    public BookingType Type { get; set; }
    public int NumberOfPlayers { get; set; }
    public string? Notes { get; set; }
    public RecurrencePattern Pattern { get; set; }
    public int Occurrences { get; set; }
    public DateTime? RecurrenceEndDate { get; set; }
}

public class CreateGroupBookingDto
{
    public Guid CourtId { get; set; }
    public Guid MainUserId { get; set; }
    public List<Guid> ParticipantUserIds { get; set; } = new();
    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }
    public int NumberOfPlayers { get; set; }
    public string? Notes { get; set; }
}

public class CheckInDto
{
    public string? Notes { get; set; }
}

public class CheckOutDto
{
    public string? Notes { get; set; }
    public int? ActualPlayers { get; set; }
}

public class BookingConflictDto
{
    public Guid BookingId1 { get; set; }
    public Guid BookingId2 { get; set; }
    public string ConflictType { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DateTime ConflictStartTime { get; set; }
    public DateTime ConflictEndTime { get; set; }
}

public class ResolveConflictDto
{
    public string Resolution { get; set; } = string.Empty; // "cancel_first", "cancel_second", "modify_first", "modify_second"
    public DateTime? NewStartTime { get; set; }
    public DateTime? NewEndTime { get; set; }
}

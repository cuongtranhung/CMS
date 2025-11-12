using CMS.Core.Enums;

namespace CMS.Application.DTOs;

public class BookingDto
{
    public Guid Id { get; set; }
    public Guid TenantId { get; set; }
    public Guid VenueId { get; set; }
    public Guid CourtId { get; set; }
    public string CourtName { get; set; } = string.Empty;
    public string VenueName { get; set; } = string.Empty;
    public Guid UserId { get; set; }
    public string UserName { get; set; } = string.Empty;

    // Booking date and time
    public DateOnly BookingDate { get; set; }
    public TimeOnly StartTime { get; set; }
    public TimeOnly EndTime { get; set; }
    public int DurationMinutes { get; set; }

    // Pricing
    public decimal BasePrice { get; set; }
    public decimal DiscountAmount { get; set; }
    public decimal FinalPrice { get; set; }

    // Status and source
    public string Status { get; set; } = string.Empty;
    public string? QrCode { get; set; }
    public string BookingSource { get; set; } = string.Empty;

    // Public booking
    public bool IsPublicBooking { get; set; }
    public string? PublicBookingSessionId { get; set; }

    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

public class CreateBookingDto
{
    public Guid VenueId { get; set; }
    public Guid CourtId { get; set; }
    public Guid UserId { get; set; }

    // Booking date and time
    public DateOnly BookingDate { get; set; }
    public TimeOnly StartTime { get; set; }
    public TimeOnly EndTime { get; set; }

    // Optional fields
    public string BookingSource { get; set; } = "admin";
    public bool IsPublicBooking { get; set; }
    public string? PublicBookingSessionId { get; set; }
}

public class UpdateBookingDto
{
    public DateOnly? BookingDate { get; set; }
    public TimeOnly? StartTime { get; set; }
    public TimeOnly? EndTime { get; set; }
}

public class CancelBookingDto
{
    public string Reason { get; set; } = string.Empty;
}

public class BookingQueryDto
{
    public Guid? VenueId { get; set; }
    public Guid? CourtId { get; set; }
    public Guid? UserId { get; set; }
    public DateOnly? StartDate { get; set; }
    public DateOnly? EndDate { get; set; }
    public string? Status { get; set; }
    public string? BookingSource { get; set; }
    public bool? IsPublicBooking { get; set; }
    public int PageNumber { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}

public class BookingCalendarQueryDto
{
    public Guid? CourtId { get; set; }
    public Guid? VenueId { get; set; }
    public DateOnly Date { get; set; }
}

public class CheckInDto
{
    public Guid BookingId { get; set; }
    public string? Notes { get; set; }
}

public class CheckOutDto
{
    public Guid BookingId { get; set; }
    public string? Notes { get; set; }
}

public class CreateRecurringBookingDto
{
    public Guid CourtId { get; set; }
    public string RecurrencePattern { get; set; } = string.Empty;
}

public class CreateGroupBookingDto
{
    public List<Guid> CourtIds { get; set; } = new();
    public DateTime StartTime { get; set; }
}

public class BookingConflictDto
{
    public Guid BookingId { get; set; }
    public string ConflictReason { get; set; } = string.Empty;
}

public class ResolveConflictDto
{
    public string Resolution { get; set; } = string.Empty;
}

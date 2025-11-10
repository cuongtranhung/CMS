using CMS.Core.Enums;

namespace CMS.Core.Entities;

/// <summary>
/// Represents a court booking/reservation
/// </summary>
public class Booking : BaseEntity
{
    public Guid CourtId { get; set; }
    public Guid UserId { get; set; }
    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }
    public BookingStatus Status { get; set; }
    public BookingType Type { get; set; } // Single, Recurring, Group
    public decimal TotalAmount { get; set; }
    public decimal PaidAmount { get; set; }
    public decimal RemainingAmount { get; set; }
    public string? Notes { get; set; }
    public string? CancellationReason { get; set; }
    public DateTime? CancelledAt { get; set; }
    public int NumberOfPlayers { get; set; }
    public bool IsRecurring { get; set; }
    public string? RecurrencePattern { get; set; } // JSON for recurrence rules

    // Navigation properties
    public Court Court { get; set; } = null!;
    public User User { get; set; } = null!;
    public ICollection<Payment> Payments { get; set; } = new List<Payment>();
}

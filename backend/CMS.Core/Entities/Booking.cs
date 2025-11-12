using CMS.Core.Enums;

namespace CMS.Core.Entities;

/// <summary>
/// Represents a court booking/reservation
/// Aligned with production database schema (bookings table)
/// </summary>
public class Booking : BaseEntity
{
    // Multi-tenancy
    public Guid TenantId { get; set; }

    // Core booking relationships
    public Guid VenueId { get; set; }
    public Guid CourtId { get; set; }
    public Guid UserId { get; set; }

    // Booking date and time (stored as separate date and time fields in DB)
    public DateOnly BookingDate { get; set; }
    public TimeOnly StartTime { get; set; }
    public TimeOnly EndTime { get; set; }
    public int DurationMinutes { get; set; }

    // Pricing
    public decimal BasePrice { get; set; }
    public decimal DiscountAmount { get; set; }
    public decimal FinalPrice { get; set; }

    // Status and source tracking
    public string Status { get; set; } = "pending"; // pending, confirmed, checked_in, completed, cancelled, no_show
    public string? QrCode { get; set; }
    public string BookingSource { get; set; } = "admin"; // admin, public_website, mobile_app, phone, walk_in, api

    // Public booking support
    public bool IsPublicBooking { get; set; }
    public string? PublicBookingSessionId { get; set; }

    // Navigation properties
    public Tenant Tenant { get; set; } = null!;
    public Venue Venue { get; set; } = null!;
    public Court Court { get; set; } = null!;
    public User User { get; set; } = null!;

    // Collections
    public ICollection<PaymentTransaction> PaymentTransactions { get; set; } = new List<PaymentTransaction>();
    public ICollection<VoucherUsage> VoucherUsages { get; set; } = new List<VoucherUsage>();
}

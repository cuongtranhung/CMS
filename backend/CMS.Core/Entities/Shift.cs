using CMS.Core.Enums;

namespace CMS.Core.Entities;

/// <summary>
/// Represents a work shift for staff members
/// </summary>
public class Shift : BaseEntity
{
    public Guid TenantId { get; set; }
    public Guid VenueId { get; set; }
    public Guid? StaffId { get; set; }

    public DateTime ShiftDate { get; set; }
    public ShiftType ShiftType { get; set; }
    public TimeSpan StartTime { get; set; }
    public TimeSpan EndTime { get; set; }

    public string? Notes { get; set; }

    // Navigation properties
    public Venue? Venue { get; set; }
    public Staff? Staff { get; set; }
}

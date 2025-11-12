using CMS.Core.Enums;

namespace CMS.Core.Entities;

/// <summary>
/// Represents staff attendance tracking
/// </summary>
public class Attendance : BaseEntity
{
    public Guid TenantId { get; set; }
    public Guid StaffId { get; set; }
    public Guid? VenueId { get; set; }
    public Guid? ShiftId { get; set; }

    public DateTime AttendanceDate { get; set; }
    public DateTime? CheckInTime { get; set; }
    public DateTime? CheckOutTime { get; set; }

    public AttendanceStatus Status { get; set; }

    // GPS tracking
    public double? CheckInLat { get; set; }
    public double? CheckInLng { get; set; }
    public double? CheckOutLat { get; set; }
    public double? CheckOutLng { get; set; }

    public string? Notes { get; set; }

    // Navigation properties
    public Staff? Staff { get; set; }
    public Venue? Venue { get; set; }
    public Shift? Shift { get; set; }
}

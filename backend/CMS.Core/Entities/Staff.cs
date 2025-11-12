using CMS.Core.Enums;

namespace CMS.Core.Entities;

/// <summary>
/// Represents a staff member (employee) in the system
/// </summary>
public class Staff : BaseEntity
{
    public Guid TenantId { get; set; }
    public Guid? UserId { get; set; }  // Link to User entity for authentication
    public Guid? VenueId { get; set; }  // Primary venue assignment

    public string EmployeeCode { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;

    public StaffRole Role { get; set; }
    public string Status { get; set; } = "active"; // active, inactive, suspended

    public DateTime HireDate { get; set; }
    public DateTime? TerminationDate { get; set; }

    // Salary & Compensation
    public decimal BaseSalary { get; set; }
    public decimal CommissionRate { get; set; } = 0.02m; // Default 2%
    public string PaymentMethod { get; set; } = "bank_transfer"; // bank_transfer, cash

    // Personal Information
    public DateTime? DateOfBirth { get; set; }
    public string? Gender { get; set; }
    public string? Address { get; set; }
    public string? EmergencyContact { get; set; }
    public string? EmergencyPhone { get; set; }

    // Permissions (JSON string)
    public string? Permissions { get; set; }

    // Performance Tracking
    public decimal? PerformanceRating { get; set; }  // 0-5 scale
    public DateTime? LastReviewDate { get; set; }

    // GPS Location for attendance
    public double? LastLocationLat { get; set; }
    public double? LastLocationLng { get; set; }

    // Computed property
    public string FullName => $"{FirstName} {LastName}";

    // Navigation properties
    public User? User { get; set; }
    public Venue? Venue { get; set; }
    public ICollection<Shift> Shifts { get; set; } = new List<Shift>();
    public ICollection<Attendance> Attendances { get; set; } = new List<Attendance>();
    public ICollection<TimeOff> TimeOffs { get; set; } = new List<TimeOff>();
    public ICollection<Payroll> Payrolls { get; set; } = new List<Payroll>();
}

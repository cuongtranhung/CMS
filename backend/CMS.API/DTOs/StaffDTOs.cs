using CMS.Core.Enums;

namespace CMS.API.DTOs;

// Staff DTOs
public class StaffDto
{
    public Guid Id { get; set; }
    public Guid TenantId { get; set; }
    public Guid? UserId { get; set; }
    public Guid? VenueId { get; set; }

    public string EmployeeCode { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;

    public string Role { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;

    public DateTime HireDate { get; set; }
    public DateTime? TerminationDate { get; set; }

    public decimal BaseSalary { get; set; }
    public decimal CommissionRate { get; set; }
    public string PaymentMethod { get; set; } = string.Empty;

    public DateTime? DateOfBirth { get; set; }
    public string? Gender { get; set; }
    public string? Address { get; set; }
    public string? EmergencyContact { get; set; }
    public string? EmergencyPhone { get; set; }

    public string? Permissions { get; set; }
    public decimal? PerformanceRating { get; set; }
    public DateTime? LastReviewDate { get; set; }

    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

public class CreateStaffRequest
{
    public Guid? VenueId { get; set; }
    public string EmployeeCode { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public StaffRole Role { get; set; }
    public DateTime HireDate { get; set; }
    public decimal BaseSalary { get; set; }
    public decimal CommissionRate { get; set; } = 0.02m;
    public string PaymentMethod { get; set; } = "bank_transfer";
    public DateTime? DateOfBirth { get; set; }
    public string? Gender { get; set; }
    public string? Address { get; set; }
    public string? EmergencyContact { get; set; }
    public string? EmergencyPhone { get; set; }
}

public class UpdateStaffRequest
{
    public Guid? VenueId { get; set; }
    public string? FirstName { get; set; }
    public string? LastName { get; set; }
    public string? Email { get; set; }
    public string? Phone { get; set; }
    public StaffRole? Role { get; set; }
    public string? Status { get; set; }
    public decimal? BaseSalary { get; set; }
    public decimal? CommissionRate { get; set; }
    public string? PaymentMethod { get; set; }
    public DateTime? DateOfBirth { get; set; }
    public string? Gender { get; set; }
    public string? Address { get; set; }
    public string? EmergencyContact { get; set; }
    public string? EmergencyPhone { get; set; }
    public decimal? PerformanceRating { get; set; }
}

public class UpdatePermissionsRequest
{
    public string Permissions { get; set; } = string.Empty;
}

public class StaffPerformanceDto
{
    public Guid StaffId { get; set; }
    public string StaffName { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;

    // Performance Metrics
    public decimal KPIScore { get; set; }
    public int TotalBookings { get; set; }
    public decimal TotalRevenue { get; set; }
    public decimal Commission { get; set; }
    public decimal AttendanceRate { get; set; }
    public decimal PunctualityRate { get; set; }
    public decimal? CustomerRating { get; set; }

    // Period
    public DateTime FromDate { get; set; }
    public DateTime ToDate { get; set; }
}

// Shift DTOs
public class ShiftDto
{
    public Guid Id { get; set; }
    public Guid TenantId { get; set; }
    public Guid VenueId { get; set; }
    public Guid? StaffId { get; set; }

    public DateTime ShiftDate { get; set; }
    public string ShiftType { get; set; } = string.Empty;
    public TimeSpan StartTime { get; set; }
    public TimeSpan EndTime { get; set; }

    public string? StaffName { get; set; }
    public string? VenueName { get; set; }
    public string? Notes { get; set; }

    public DateTime CreatedAt { get; set; }
}

public class CreateShiftRequest
{
    public Guid VenueId { get; set; }
    public Guid? StaffId { get; set; }
    public DateTime ShiftDate { get; set; }
    public ShiftType ShiftType { get; set; }
    public TimeSpan StartTime { get; set; }
    public TimeSpan EndTime { get; set; }
    public string? Notes { get; set; }
}

public class UpdateShiftRequest
{
    public Guid? StaffId { get; set; }
    public DateTime? ShiftDate { get; set; }
    public ShiftType? ShiftType { get; set; }
    public TimeSpan? StartTime { get; set; }
    public TimeSpan? EndTime { get; set; }
    public string? Notes { get; set; }
}

public class AssignShiftRequest
{
    public Guid StaffId { get; set; }
}

public class BulkAssignShiftsRequest
{
    public List<ShiftAssignment> Assignments { get; set; } = new();
}

public class ShiftAssignment
{
    public Guid ShiftId { get; set; }
    public Guid StaffId { get; set; }
}

// Attendance DTOs
public class AttendanceDto
{
    public Guid Id { get; set; }
    public Guid TenantId { get; set; }
    public Guid StaffId { get; set; }
    public Guid? VenueId { get; set; }
    public Guid? ShiftId { get; set; }

    public DateTime AttendanceDate { get; set; }
    public DateTime? CheckInTime { get; set; }
    public DateTime? CheckOutTime { get; set; }

    public string Status { get; set; } = string.Empty;

    public string? StaffName { get; set; }
    public string? VenueName { get; set; }
    public string? Notes { get; set; }

    public DateTime CreatedAt { get; set; }
}

public class CheckInRequest
{
    public Guid StaffId { get; set; }
    public Guid? VenueId { get; set; }
    public Guid? ShiftId { get; set; }
    public double? Latitude { get; set; }
    public double? Longitude { get; set; }
}

public class CheckOutRequest
{
    public Guid AttendanceId { get; set; }
    public double? Latitude { get; set; }
    public double? Longitude { get; set; }
}

public class AttendanceSummaryDto
{
    public Guid StaffId { get; set; }
    public string StaffName { get; set; } = string.Empty;
    public int Year { get; set; }
    public int Month { get; set; }

    public int TotalWorkingDays { get; set; }
    public int PresentDays { get; set; }
    public int AbsentDays { get; set; }
    public int LateDays { get; set; }
    public int EarlyDepartureDays { get; set; }

    public decimal AttendanceRate { get; set; }
    public decimal PunctualityRate { get; set; }
}

// Time Off DTOs
public class TimeOffDto
{
    public Guid Id { get; set; }
    public Guid TenantId { get; set; }
    public Guid StaffId { get; set; }

    public string Type { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;

    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public int TotalDays { get; set; }

    public string Reason { get; set; } = string.Empty;

    public Guid? ApprovedBy { get; set; }
    public string? ApproverName { get; set; }
    public DateTime? ApprovedAt { get; set; }
    public string? RejectionReason { get; set; }

    public string? StaffName { get; set; }

    public DateTime CreatedAt { get; set; }
}

public class CreateTimeOffRequest
{
    public Guid StaffId { get; set; }
    public TimeOffType Type { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public string Reason { get; set; } = string.Empty;
}

public class ApproveTimeOffRequest
{
    public Guid ApprovedBy { get; set; }
}

public class RejectTimeOffRequest
{
    public Guid RejectedBy { get; set; }
    public string Reason { get; set; } = string.Empty;
}

// Payroll DTOs
public class PayrollDto
{
    public Guid Id { get; set; }
    public Guid TenantId { get; set; }
    public Guid StaffId { get; set; }

    public int Year { get; set; }
    public int Month { get; set; }

    public decimal BaseSalary { get; set; }
    public decimal Commission { get; set; }
    public decimal Bonus { get; set; }
    public decimal Deductions { get; set; }
    public decimal TotalSalary { get; set; }

    public int TotalWorkingDays { get; set; }
    public int ActualWorkingDays { get; set; }
    public int AbsentDays { get; set; }
    public int LateDays { get; set; }

    public decimal? KPIScore { get; set; }
    public int TotalBookings { get; set; }
    public decimal TotalRevenue { get; set; }
    public decimal? CustomerRating { get; set; }

    public string Status { get; set; } = string.Empty;
    public DateTime? PaidAt { get; set; }

    public string? StaffName { get; set; }
    public string? Notes { get; set; }

    public DateTime CreatedAt { get; set; }
}

public class GeneratePayrollRequest
{
    public int Year { get; set; }
    public int Month { get; set; }
    public List<Guid>? StaffIds { get; set; }  // null = all staff
}

public class KPIDto
{
    public Guid StaffId { get; set; }
    public string StaffName { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;

    public decimal KPIScore { get; set; }

    // Booking Metrics
    public int TotalBookings { get; set; }
    public int CompletedBookings { get; set; }
    public int CancelledBookings { get; set; }
    public decimal BookingCompletionRate { get; set; }

    // Revenue Metrics
    public decimal TotalRevenue { get; set; }
    public decimal Commission { get; set; }

    // Attendance Metrics
    public decimal AttendanceRate { get; set; }
    public decimal PunctualityRate { get; set; }

    // Customer Satisfaction
    public decimal? CustomerRating { get; set; }
    public int TotalReviews { get; set; }
}

public class CommissionDto
{
    public Guid StaffId { get; set; }
    public string StaffName { get; set; } = string.Empty;
    public decimal CommissionRate { get; set; }

    public int Year { get; set; }
    public int Month { get; set; }

    public decimal TotalRevenue { get; set; }
    public decimal CalculatedCommission { get; set; }
    public decimal Adjustments { get; set; }
    public decimal FinalCommission { get; set; }

    public string? Notes { get; set; }
}

public class AdjustCommissionRequest
{
    public decimal AdjustmentAmount { get; set; }
    public string Reason { get; set; } = string.Empty;
}

public class StaffAnalyticsDto
{
    public int TotalStaff { get; set; }
    public int ActiveStaff { get; set; }
    public int InactiveStaff { get; set; }

    public Dictionary<string, int> StaffByRole { get; set; } = new();

    public List<TopPerformerDto> TopPerformers { get; set; } = new();

    public decimal AverageAttendanceRate { get; set; }
    public decimal AveragePunctualityRate { get; set; }
    public decimal AverageKPIScore { get; set; }

    public DateTime FromDate { get; set; }
    public DateTime ToDate { get; set; }
}

public class TopPerformerDto
{
    public Guid StaffId { get; set; }
    public string StaffName { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
    public decimal KPIScore { get; set; }
    public decimal TotalRevenue { get; set; }
    public decimal CustomerRating { get; set; }
}

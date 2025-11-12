namespace CMS.Core.Entities;

/// <summary>
/// Represents monthly payroll for staff
/// </summary>
public class Payroll : BaseEntity
{
    public Guid TenantId { get; set; }
    public Guid StaffId { get; set; }

    public int Year { get; set; }
    public int Month { get; set; }

    // Salary Components
    public decimal BaseSalary { get; set; }
    public decimal Commission { get; set; }
    public decimal Bonus { get; set; }
    public decimal Deductions { get; set; }
    public decimal TotalSalary { get; set; }

    // Working Days
    public int TotalWorkingDays { get; set; }
    public int ActualWorkingDays { get; set; }
    public int AbsentDays { get; set; }
    public int LateDays { get; set; }

    // KPI Metrics
    public decimal? KPIScore { get; set; }  // 0-100
    public int TotalBookings { get; set; }
    public decimal TotalRevenue { get; set; }
    public decimal? CustomerRating { get; set; }

    public string Status { get; set; } = "pending"; // pending, paid, cancelled
    public DateTime? PaidAt { get; set; }

    public string? Notes { get; set; }

    // Navigation properties
    public Staff? Staff { get; set; }
}

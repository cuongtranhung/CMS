using CMS.Core.Enums;

namespace CMS.Application.DTOs;

// Custom Report DTOs
public class CustomReportDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string ReportType { get; set; } = string.Empty;
    public List<ReportFieldDto> Fields { get; set; } = new();
    public List<ReportFilterDto> Filters { get; set; } = new();
    public ReportSortDto? Sort { get; set; }
    public Guid CreatedBy { get; set; }
    public string CreatedByName { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}

public class ReportFieldDto
{
    public string FieldName { get; set; } = string.Empty;
    public string DisplayName { get; set; } = string.Empty;
    public string DisplayNameVi { get; set; } = string.Empty;
    public string DataType { get; set; } = string.Empty;
    public bool IsVisible { get; set; } = true;
    public int Order { get; set; }
    public string AggregateFunction { get; set; } = string.Empty; // sum, avg, count, min, max
}

public class ReportFilterDto
{
    public string FieldName { get; set; } = string.Empty;
    public string Operator { get; set; } = string.Empty; // equals, contains, greaterThan, lessThan, between
    public object? Value { get; set; }
    public object? ValueTo { get; set; }
}

public class ReportSortDto
{
    public string FieldName { get; set; } = string.Empty;
    public string Direction { get; set; } = "asc"; // asc, desc
}

public class CreateCustomReportDto
{
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string ReportType { get; set; } = string.Empty;
    public List<ReportFieldDto> Fields { get; set; } = new();
    public List<ReportFilterDto> Filters { get; set; } = new();
    public ReportSortDto? Sort { get; set; }
}

public class ReportResultDto
{
    public CustomReportDto Report { get; set; } = new();
    public List<Dictionary<string, object>> Data { get; set; } = new();
    public int TotalRecords { get; set; }
    public DateTime GeneratedAt { get; set; }
    public TimeSpan ExecutionTime { get; set; }
}

// Export DTOs
public class ExportRequestDto
{
    public string ReportType { get; set; } = string.Empty;
    public string Format { get; set; } = "Excel"; // Excel, PDF, CSV
    public Dictionary<string, object>? Parameters { get; set; }
    public Guid? CustomReportId { get; set; }
}

public class ExportResultDto
{
    public string FileName { get; set; } = string.Empty;
    public string FileUrl { get; set; } = string.Empty;
    public string Format { get; set; } = string.Empty;
    public long FileSizeBytes { get; set; }
    public DateTime GeneratedAt { get; set; }
    public DateTime ExpiresAt { get; set; }
}

// Scheduled Report DTOs
public class ScheduledReportDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public Guid? CustomReportId { get; set; }
    public string ReportType { get; set; } = string.Empty;
    public string Frequency { get; set; } = string.Empty; // daily, weekly, monthly
    public string DayOfWeek { get; set; } = string.Empty; // Monday, Tuesday, etc
    public int DayOfMonth { get; set; }
    public TimeSpan ExecutionTime { get; set; }
    public List<string> EmailRecipients { get; set; } = new();
    public string Format { get; set; } = "Excel";
    public bool IsActive { get; set; }
    public DateTime? LastRunAt { get; set; }
    public DateTime? NextRunAt { get; set; }
    public Guid CreatedBy { get; set; }
    public string CreatedByName { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}

public class CreateScheduledReportDto
{
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public Guid? CustomReportId { get; set; }
    public string ReportType { get; set; } = string.Empty;
    public string Frequency { get; set; } = string.Empty;
    public string? DayOfWeek { get; set; }
    public int? DayOfMonth { get; set; }
    public TimeSpan ExecutionTime { get; set; }
    public List<string> EmailRecipients { get; set; } = new();
    public string Format { get; set; } = "Excel";
}

public class UpdateScheduledReportDto
{
    public string? Name { get; set; }
    public string? Description { get; set; }
    public string? Frequency { get; set; }
    public string? DayOfWeek { get; set; }
    public int? DayOfMonth { get; set; }
    public TimeSpan? ExecutionTime { get; set; }
    public List<string>? EmailRecipients { get; set; }
    public string? Format { get; set; }
    public bool? IsActive { get; set; }
}

public class ScheduledReportExecutionDto
{
    public Guid Id { get; set; }
    public Guid ScheduledReportId { get; set; }
    public DateTime ExecutedAt { get; set; }
    public string Status { get; set; } = string.Empty; // success, failed
    public string? ErrorMessage { get; set; }
    public string? FileUrl { get; set; }
    public TimeSpan ExecutionTime { get; set; }
}

// Available Report Types
public class ReportTypeDto
{
    public string Type { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string NameVi { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string DescriptionVi { get; set; } = string.Empty;
    public List<AvailableFieldDto> AvailableFields { get; set; } = new();
}

public class AvailableFieldDto
{
    public string FieldName { get; set; } = string.Empty;
    public string DisplayName { get; set; } = string.Empty;
    public string DisplayNameVi { get; set; } = string.Empty;
    public string DataType { get; set; } = string.Empty;
    public bool IsFilterable { get; set; }
    public bool IsSortable { get; set; }
    public bool SupportsAggregation { get; set; }
    public List<string> AvailableOperators { get; set; } = new();
}

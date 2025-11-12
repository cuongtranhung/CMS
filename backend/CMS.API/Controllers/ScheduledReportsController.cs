using Microsoft.AspNetCore.Mvc;
using CMS.Application.DTOs;
using CMS.Application.DTOs.Common;

namespace CMS.API.Controllers;

[ApiController]
[Route("api/reports/scheduled")]
public class ScheduledReportsController : ControllerBase
{
    private readonly ILogger<ScheduledReportsController> _logger;

    public ScheduledReportsController(ILogger<ScheduledReportsController> logger)
    {
        _logger = logger;
    }

    /// <summary>
    /// Lấy danh sách scheduled reports
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<ApiResponse<IEnumerable<ScheduledReportDto>>>> GetScheduledReports()
    {
        try
        {
            await Task.CompletedTask;
            var scheduledReports = new List<ScheduledReportDto>
            {
                new ScheduledReportDto
                {
                    Id = Guid.NewGuid(),
                    Name = "Daily Revenue Summary",
                    Description = "Báo cáo tổng hợp doanh thu hàng ngày gửi vào lúc 8:00 sáng",
                    CustomReportId = Guid.NewGuid(),
                    ReportType = "Revenue",
                    Frequency = "daily",
                    DayOfWeek = string.Empty,
                    DayOfMonth = 0,
                    ExecutionTime = new TimeSpan(8, 0, 0),
                    EmailRecipients = new List<string>
                    {
                        "manager@sportscourt.vn",
                        "accounting@sportscourt.vn"
                    },
                    Format = "Excel",
                    IsActive = true,
                    LastRunAt = DateTime.UtcNow.AddHours(-4),
                    NextRunAt = DateTime.UtcNow.Date.AddDays(1).AddHours(8),
                    CreatedBy = Guid.NewGuid(),
                    CreatedByName = "Admin User",
                    CreatedAt = DateTime.UtcNow.AddDays(-30),
                    UpdatedAt = DateTime.UtcNow.AddDays(-5)
                },
                new ScheduledReportDto
                {
                    Id = Guid.NewGuid(),
                    Name = "Weekly Performance Report",
                    Description = "Báo cáo hiệu suất kinh doanh hàng tuần gửi vào thứ 2",
                    CustomReportId = Guid.NewGuid(),
                    ReportType = "Performance",
                    Frequency = "weekly",
                    DayOfWeek = "Monday",
                    DayOfMonth = 0,
                    ExecutionTime = new TimeSpan(9, 0, 0),
                    EmailRecipients = new List<string>
                    {
                        "owner@sportscourt.vn",
                        "manager@sportscourt.vn"
                    },
                    Format = "PDF",
                    IsActive = true,
                    LastRunAt = DateTime.UtcNow.AddDays(-7),
                    NextRunAt = GetNextMonday().AddHours(9),
                    CreatedBy = Guid.NewGuid(),
                    CreatedByName = "Admin User",
                    CreatedAt = DateTime.UtcNow.AddDays(-60)
                },
                new ScheduledReportDto
                {
                    Id = Guid.NewGuid(),
                    Name = "Monthly P&L Statement",
                    Description = "Báo cáo lãi lỗ hàng tháng gửi vào ngày 1 mỗi tháng",
                    ReportType = "Financial",
                    Frequency = "monthly",
                    DayOfWeek = string.Empty,
                    DayOfMonth = 1,
                    ExecutionTime = new TimeSpan(10, 0, 0),
                    EmailRecipients = new List<string>
                    {
                        "owner@sportscourt.vn",
                        "cfo@sportscourt.vn",
                        "accounting@sportscourt.vn"
                    },
                    Format = "Excel",
                    IsActive = true,
                    LastRunAt = DateTime.UtcNow.AddDays(-31),
                    NextRunAt = GetFirstDayOfNextMonth().AddHours(10),
                    CreatedBy = Guid.NewGuid(),
                    CreatedByName = "Admin User",
                    CreatedAt = DateTime.UtcNow.AddDays(-180)
                },
                new ScheduledReportDto
                {
                    Id = Guid.NewGuid(),
                    Name = "Customer Engagement Report",
                    Description = "Báo cáo phân tích hành vi khách hàng hàng tuần",
                    CustomReportId = Guid.NewGuid(),
                    ReportType = "Customer",
                    Frequency = "weekly",
                    DayOfWeek = "Friday",
                    DayOfMonth = 0,
                    ExecutionTime = new TimeSpan(16, 0, 0),
                    EmailRecipients = new List<string>
                    {
                        "marketing@sportscourt.vn",
                        "manager@sportscourt.vn"
                    },
                    Format = "PDF",
                    IsActive = false, // Inactive
                    LastRunAt = DateTime.UtcNow.AddDays(-21),
                    NextRunAt = null,
                    CreatedBy = Guid.NewGuid(),
                    CreatedByName = "Marketing Manager",
                    CreatedAt = DateTime.UtcNow.AddDays(-90),
                    UpdatedAt = DateTime.UtcNow.AddDays(-21)
                }
            };

            return Ok(ApiResponse<IEnumerable<ScheduledReportDto>>.SuccessResponse(
                scheduledReports,
                $"Lấy danh sách {scheduledReports.Count} scheduled reports thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy danh sách scheduled reports");
            return StatusCode(500, ApiResponse<IEnumerable<ScheduledReportDto>>.ErrorResponse(
                "Có lỗi xảy ra khi lấy danh sách scheduled reports",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Tạo scheduled report mới
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<ApiResponse<ScheduledReportDto>>> CreateScheduledReport([FromBody] CreateScheduledReportDto dto)
    {
        try
        {
            await Task.CompletedTask;
            // Validation
            if (string.IsNullOrEmpty(dto.Name))
            {
                return BadRequest(ApiResponse<ScheduledReportDto>.ErrorResponse(
                    "Tên scheduled report không được để trống",
                    new List<string> { "Name is required" }
                ));
            }

            var allowedFrequencies = new[] { "daily", "weekly", "monthly" };
            if (!allowedFrequencies.Contains(dto.Frequency.ToLower()))
            {
                return BadRequest(ApiResponse<ScheduledReportDto>.ErrorResponse(
                    $"Frequency không hợp lệ. Chỉ cho phép: {string.Join(", ", allowedFrequencies)}",
                    new List<string> { "Invalid frequency" }
                ));
            }

            if (dto.Frequency.ToLower() == "weekly" && string.IsNullOrEmpty(dto.DayOfWeek))
            {
                return BadRequest(ApiResponse<ScheduledReportDto>.ErrorResponse(
                    "DayOfWeek là bắt buộc với frequency 'weekly'",
                    new List<string> { "DayOfWeek is required for weekly frequency" }
                ));
            }

            if (dto.Frequency.ToLower() == "monthly" && (!dto.DayOfMonth.HasValue || dto.DayOfMonth < 1 || dto.DayOfMonth > 31))
            {
                return BadRequest(ApiResponse<ScheduledReportDto>.ErrorResponse(
                    "DayOfMonth phải từ 1-31 với frequency 'monthly'",
                    new List<string> { "DayOfMonth must be between 1-31 for monthly frequency" }
                ));
            }

            if (dto.EmailRecipients == null || dto.EmailRecipients.Count == 0)
            {
                return BadRequest(ApiResponse<ScheduledReportDto>.ErrorResponse(
                    "Phải có ít nhất 1 email recipient",
                    new List<string> { "EmailRecipients is required" }
                ));
            }

            var allowedFormats = new[] { "Excel", "PDF", "CSV" };
            if (!allowedFormats.Contains(dto.Format))
            {
                return BadRequest(ApiResponse<ScheduledReportDto>.ErrorResponse(
                    $"Format không hợp lệ. Chỉ cho phép: {string.Join(", ", allowedFormats)}",
                    new List<string> { "Invalid format" }
                ));
            }

            // Calculate next run time
            var nextRun = CalculateNextRunTime(dto.Frequency, dto.DayOfWeek, dto.DayOfMonth, dto.ExecutionTime);

            var scheduledReport = new ScheduledReportDto
            {
                Id = Guid.NewGuid(),
                Name = dto.Name,
                Description = dto.Description,
                CustomReportId = dto.CustomReportId,
                ReportType = dto.ReportType,
                Frequency = dto.Frequency.ToLower(),
                DayOfWeek = dto.DayOfWeek ?? string.Empty,
                DayOfMonth = dto.DayOfMonth ?? 0,
                ExecutionTime = dto.ExecutionTime,
                EmailRecipients = dto.EmailRecipients,
                Format = dto.Format,
                IsActive = true,
                LastRunAt = null,
                NextRunAt = nextRun,
                CreatedBy = Guid.NewGuid(), // TODO: Get from authenticated user
                CreatedByName = "Current User",
                CreatedAt = DateTime.UtcNow
            };

            // TODO: Save to database
            // TODO: Schedule with Hangfire/Quartz

            return Ok(ApiResponse<ScheduledReportDto>.SuccessResponse(
                scheduledReport,
                $"Tạo scheduled report thành công. Lần chạy tiếp theo: {nextRun:dd/MM/yyyy HH:mm}"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi tạo scheduled report");
            return StatusCode(500, ApiResponse<ScheduledReportDto>.ErrorResponse(
                "Có lỗi xảy ra khi tạo scheduled report",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Cập nhật scheduled report
    /// </summary>
    [HttpPut("{id}")]
    public async Task<ActionResult<ApiResponse<ScheduledReportDto>>> UpdateScheduledReport(Guid id, [FromBody] UpdateScheduledReportDto dto)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Get existing report from database
            var existingReport = new ScheduledReportDto
            {
                Id = id,
                Name = "Daily Revenue Summary",
                Description = "Báo cáo tổng hợp doanh thu hàng ngày",
                CustomReportId = Guid.NewGuid(),
                ReportType = "Revenue",
                Frequency = "daily",
                DayOfWeek = string.Empty,
                DayOfMonth = 0,
                ExecutionTime = new TimeSpan(8, 0, 0),
                EmailRecipients = new List<string> { "manager@sportscourt.vn" },
                Format = "Excel",
                IsActive = true,
                LastRunAt = DateTime.UtcNow.AddHours(-4),
                NextRunAt = DateTime.UtcNow.Date.AddDays(1).AddHours(8),
                CreatedBy = Guid.NewGuid(),
                CreatedByName = "Admin User",
                CreatedAt = DateTime.UtcNow.AddDays(-30)
            };

            // Update fields
            if (!string.IsNullOrEmpty(dto.Name))
                existingReport.Name = dto.Name;

            if (!string.IsNullOrEmpty(dto.Description))
                existingReport.Description = dto.Description;

            if (!string.IsNullOrEmpty(dto.Frequency))
            {
                var allowedFrequencies = new[] { "daily", "weekly", "monthly" };
                if (!allowedFrequencies.Contains(dto.Frequency.ToLower()))
                {
                    return BadRequest(ApiResponse<ScheduledReportDto>.ErrorResponse(
                        $"Frequency không hợp lệ. Chỉ cho phép: {string.Join(", ", allowedFrequencies)}",
                        new List<string> { "Invalid frequency" }
                    ));
                }
                existingReport.Frequency = dto.Frequency.ToLower();
            }

            if (!string.IsNullOrEmpty(dto.DayOfWeek))
                existingReport.DayOfWeek = dto.DayOfWeek;

            if (dto.DayOfMonth.HasValue)
                existingReport.DayOfMonth = dto.DayOfMonth.Value;

            if (dto.ExecutionTime.HasValue)
                existingReport.ExecutionTime = dto.ExecutionTime.Value;

            if (dto.EmailRecipients != null && dto.EmailRecipients.Count > 0)
                existingReport.EmailRecipients = dto.EmailRecipients;

            if (!string.IsNullOrEmpty(dto.Format))
            {
                var allowedFormats = new[] { "Excel", "PDF", "CSV" };
                if (!allowedFormats.Contains(dto.Format))
                {
                    return BadRequest(ApiResponse<ScheduledReportDto>.ErrorResponse(
                        $"Format không hợp lệ. Chỉ cho phép: {string.Join(", ", allowedFormats)}",
                        new List<string> { "Invalid format" }
                    ));
                }
                existingReport.Format = dto.Format;
            }

            if (dto.IsActive.HasValue)
            {
                existingReport.IsActive = dto.IsActive.Value;
                if (dto.IsActive.Value)
                {
                    // Recalculate next run time if reactivating
                    existingReport.NextRunAt = CalculateNextRunTime(
                        existingReport.Frequency,
                        existingReport.DayOfWeek,
                        existingReport.DayOfMonth,
                        existingReport.ExecutionTime
                    );
                }
                else
                {
                    existingReport.NextRunAt = null;
                }
            }

            existingReport.UpdatedAt = DateTime.UtcNow;

            // TODO: Update in database
            // TODO: Update Hangfire/Quartz schedule

            return Ok(ApiResponse<ScheduledReportDto>.SuccessResponse(
                existingReport,
                "Cập nhật scheduled report thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi cập nhật scheduled report");
            return StatusCode(500, ApiResponse<ScheduledReportDto>.ErrorResponse(
                "Có lỗi xảy ra khi cập nhật scheduled report",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Xóa scheduled report
    /// </summary>
    [HttpDelete("{id}")]
    public async Task<ActionResult<ApiResponse<bool>>> DeleteScheduledReport(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Delete from database
            // TODO: Remove from Hangfire/Quartz

            return Ok(ApiResponse<bool>.SuccessResponse(
                true,
                "Xóa scheduled report thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi xóa scheduled report");
            return StatusCode(500, ApiResponse<bool>.ErrorResponse(
                "Có lỗi xảy ra khi xóa scheduled report",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Chạy scheduled report ngay lập tức (manual trigger)
    /// </summary>
    [HttpPost("{id}/run")]
    public async Task<ActionResult<ApiResponse<ScheduledReportExecutionDto>>> RunScheduledReportNow(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Get report from database
            // TODO: Execute report generation
            // TODO: Send email to recipients

            var execution = new ScheduledReportExecutionDto
            {
                Id = Guid.NewGuid(),
                ScheduledReportId = id,
                ExecutedAt = DateTime.UtcNow,
                Status = "success",
                ErrorMessage = null,
                FileUrl = $"/downloads/reports/{Guid.NewGuid()}.xlsx",
                ExecutionTime = TimeSpan.FromSeconds(3.5)
            };

            return Ok(ApiResponse<ScheduledReportExecutionDto>.SuccessResponse(
                execution,
                "Chạy scheduled report thành công và đã gửi email"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi chạy scheduled report");

            var execution = new ScheduledReportExecutionDto
            {
                Id = Guid.NewGuid(),
                ScheduledReportId = id,
                ExecutedAt = DateTime.UtcNow,
                Status = "failed",
                ErrorMessage = ex.Message,
                FileUrl = null,
                ExecutionTime = TimeSpan.FromSeconds(0)
            };

            return StatusCode(500, ApiResponse<ScheduledReportExecutionDto>.ErrorResponse(
                "Có lỗi xảy ra khi chạy scheduled report",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Lấy execution history của scheduled report
    /// </summary>
    [HttpGet("{id}/executions")]
    public async Task<ActionResult<ApiResponse<IEnumerable<ScheduledReportExecutionDto>>>> GetExecutionHistory(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            var executions = new List<ScheduledReportExecutionDto>
            {
                new ScheduledReportExecutionDto
                {
                    Id = Guid.NewGuid(),
                    ScheduledReportId = id,
                    ExecutedAt = DateTime.UtcNow.AddHours(-4),
                    Status = "success",
                    ErrorMessage = null,
                    FileUrl = $"/downloads/reports/{Guid.NewGuid()}.xlsx",
                    ExecutionTime = TimeSpan.FromSeconds(2.8)
                },
                new ScheduledReportExecutionDto
                {
                    Id = Guid.NewGuid(),
                    ScheduledReportId = id,
                    ExecutedAt = DateTime.UtcNow.AddDays(-1).AddHours(-4),
                    Status = "success",
                    ErrorMessage = null,
                    FileUrl = $"/downloads/reports/{Guid.NewGuid()}.xlsx",
                    ExecutionTime = TimeSpan.FromSeconds(3.2)
                },
                new ScheduledReportExecutionDto
                {
                    Id = Guid.NewGuid(),
                    ScheduledReportId = id,
                    ExecutedAt = DateTime.UtcNow.AddDays(-2).AddHours(-4),
                    Status = "failed",
                    ErrorMessage = "Database connection timeout",
                    FileUrl = null,
                    ExecutionTime = TimeSpan.FromSeconds(30)
                },
                new ScheduledReportExecutionDto
                {
                    Id = Guid.NewGuid(),
                    ScheduledReportId = id,
                    ExecutedAt = DateTime.UtcNow.AddDays(-3).AddHours(-4),
                    Status = "success",
                    ErrorMessage = null,
                    FileUrl = $"/downloads/reports/{Guid.NewGuid()}.xlsx",
                    ExecutionTime = TimeSpan.FromSeconds(2.5)
                }
            };

            return Ok(ApiResponse<IEnumerable<ScheduledReportExecutionDto>>.SuccessResponse(
                executions,
                $"Lấy execution history thành công với {executions.Count} records"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy execution history");
            return StatusCode(500, ApiResponse<IEnumerable<ScheduledReportExecutionDto>>.ErrorResponse(
                "Có lỗi xảy ra khi lấy execution history",
                new List<string> { ex.Message }
            ));
        }
    }

    // Helper methods
    private DateTime CalculateNextRunTime(string frequency, string? dayOfWeek, int? dayOfMonth, TimeSpan executionTime)
    {
        var now = DateTime.UtcNow;
        var today = now.Date;

        switch (frequency.ToLower())
        {
            case "daily":
                var nextDaily = today.Add(executionTime);
                if (nextDaily <= now)
                    nextDaily = nextDaily.AddDays(1);
                return nextDaily;

            case "weekly":
                if (string.IsNullOrEmpty(dayOfWeek))
                    throw new ArgumentException("DayOfWeek is required for weekly frequency");

                var targetDay = Enum.Parse<DayOfWeek>(dayOfWeek);
                var daysUntilTarget = ((int)targetDay - (int)today.DayOfWeek + 7) % 7;
                if (daysUntilTarget == 0 && now.TimeOfDay > executionTime)
                    daysUntilTarget = 7;

                return today.AddDays(daysUntilTarget).Add(executionTime);

            case "monthly":
                if (!dayOfMonth.HasValue || dayOfMonth < 1 || dayOfMonth > 31)
                    throw new ArgumentException("DayOfMonth must be between 1-31 for monthly frequency");

                var nextMonth = new DateTime(today.Year, today.Month, 1).AddMonths(1);
                var targetDate = new DateTime(nextMonth.Year, nextMonth.Month, Math.Min(dayOfMonth.Value, DateTime.DaysInMonth(nextMonth.Year, nextMonth.Month)));

                if (today.Day < dayOfMonth.Value && dayOfMonth.Value <= DateTime.DaysInMonth(today.Year, today.Month))
                {
                    targetDate = new DateTime(today.Year, today.Month, dayOfMonth.Value);
                    if (targetDate.Add(executionTime) <= now)
                        targetDate = targetDate.AddMonths(1);
                }

                return targetDate.Add(executionTime);

            default:
                throw new ArgumentException($"Invalid frequency: {frequency}");
        }
    }

    private DateTime GetNextMonday()
    {
        var today = DateTime.UtcNow.Date;
        var daysUntilMonday = ((int)DayOfWeek.Monday - (int)today.DayOfWeek + 7) % 7;
        if (daysUntilMonday == 0)
            daysUntilMonday = 7;
        return today.AddDays(daysUntilMonday);
    }

    private DateTime GetFirstDayOfNextMonth()
    {
        var today = DateTime.UtcNow.Date;
        return new DateTime(today.Year, today.Month, 1).AddMonths(1);
    }
}

using Microsoft.AspNetCore.Mvc;
using CMS.Application.DTOs;
using CMS.Application.DTOs.Common;

namespace CMS.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ReportsController : ControllerBase
{
    private readonly ILogger<ReportsController> _logger;

    public ReportsController(ILogger<ReportsController> logger)
    {
        _logger = logger;
    }

    /// <summary>
    /// Lấy danh sách custom reports đã lưu
    /// </summary>
    [HttpGet("custom")]
    public async Task<ActionResult<ApiResponse<IEnumerable<CustomReportDto>>>> GetCustomReports()
    {
        try
        {
            await Task.CompletedTask;
            var reports = new List<CustomReportDto>
            {
                new CustomReportDto
                {
                    Id = Guid.NewGuid(),
                    Name = "Daily Revenue Summary",
                    Description = "Báo cáo tổng hợp doanh thu hàng ngày theo sân và khung giờ",
                    ReportType = "Revenue",
                    Fields = new List<ReportFieldDto>
                    {
                        new ReportFieldDto { FieldName = "date", DisplayName = "Date", DisplayNameVi = "Ngày", DataType = "date", IsVisible = true, Order = 1 },
                        new ReportFieldDto { FieldName = "courtName", DisplayName = "Court", DisplayNameVi = "Sân", DataType = "string", IsVisible = true, Order = 2 },
                        new ReportFieldDto { FieldName = "timeSlot", DisplayName = "Time Slot", DisplayNameVi = "Khung giờ", DataType = "string", IsVisible = true, Order = 3 },
                        new ReportFieldDto { FieldName = "revenue", DisplayName = "Revenue", DisplayNameVi = "Doanh thu", DataType = "decimal", IsVisible = true, Order = 4, AggregateFunction = "sum" },
                        new ReportFieldDto { FieldName = "bookingCount", DisplayName = "Bookings", DisplayNameVi = "Số lượt đặt", DataType = "int", IsVisible = true, Order = 5, AggregateFunction = "count" }
                    },
                    Filters = new List<ReportFilterDto>
                    {
                        new ReportFilterDto { FieldName = "date", Operator = "greaterThan", Value = DateTime.UtcNow.AddDays(-7) }
                    },
                    Sort = new ReportSortDto { FieldName = "date", Direction = "desc" },
                    CreatedBy = Guid.NewGuid(),
                    CreatedByName = "Admin User",
                    CreatedAt = DateTime.UtcNow.AddDays(-10),
                    UpdatedAt = DateTime.UtcNow.AddDays(-2)
                },
                new CustomReportDto
                {
                    Id = Guid.NewGuid(),
                    Name = "Customer Booking History",
                    Description = "Lịch sử đặt sân của khách hàng với thông tin chi tiết",
                    ReportType = "Booking",
                    Fields = new List<ReportFieldDto>
                    {
                        new ReportFieldDto { FieldName = "customerName", DisplayName = "Customer", DisplayNameVi = "Khách hàng", DataType = "string", IsVisible = true, Order = 1 },
                        new ReportFieldDto { FieldName = "totalBookings", DisplayName = "Total Bookings", DisplayNameVi = "Tổng số lượt", DataType = "int", IsVisible = true, Order = 2, AggregateFunction = "count" },
                        new ReportFieldDto { FieldName = "totalSpent", DisplayName = "Total Spent", DisplayNameVi = "Tổng chi tiêu", DataType = "decimal", IsVisible = true, Order = 3, AggregateFunction = "sum" },
                        new ReportFieldDto { FieldName = "lastBooking", DisplayName = "Last Booking", DisplayNameVi = "Lần đặt cuối", DataType = "date", IsVisible = true, Order = 4 }
                    },
                    Filters = new List<ReportFilterDto>(),
                    Sort = new ReportSortDto { FieldName = "totalSpent", Direction = "desc" },
                    CreatedBy = Guid.NewGuid(),
                    CreatedByName = "Manager User",
                    CreatedAt = DateTime.UtcNow.AddDays(-15)
                },
                new CustomReportDto
                {
                    Id = Guid.NewGuid(),
                    Name = "Court Utilization Analysis",
                    Description = "Phân tích tỷ lệ sử dụng sân theo thời gian",
                    ReportType = "Utilization",
                    Fields = new List<ReportFieldDto>
                    {
                        new ReportFieldDto { FieldName = "courtName", DisplayName = "Court", DisplayNameVi = "Sân", DataType = "string", IsVisible = true, Order = 1 },
                        new ReportFieldDto { FieldName = "courtType", DisplayName = "Type", DisplayNameVi = "Loại", DataType = "string", IsVisible = true, Order = 2 },
                        new ReportFieldDto { FieldName = "totalSlots", DisplayName = "Total Slots", DisplayNameVi = "Tổng slot", DataType = "int", IsVisible = true, Order = 3 },
                        new ReportFieldDto { FieldName = "bookedSlots", DisplayName = "Booked Slots", DisplayNameVi = "Slot đã đặt", DataType = "int", IsVisible = true, Order = 4 },
                        new ReportFieldDto { FieldName = "utilization", DisplayName = "Utilization %", DisplayNameVi = "Tỷ lệ (%)", DataType = "decimal", IsVisible = true, Order = 5 }
                    },
                    Filters = new List<ReportFilterDto>(),
                    Sort = new ReportSortDto { FieldName = "utilization", Direction = "desc" },
                    CreatedBy = Guid.NewGuid(),
                    CreatedByName = "Admin User",
                    CreatedAt = DateTime.UtcNow.AddDays(-5)
                }
            };

            return Ok(ApiResponse<IEnumerable<CustomReportDto>>.SuccessResponse(
                reports,
                $"Lấy danh sách {reports.Count} custom reports thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy danh sách custom reports");
            return StatusCode(500, ApiResponse<IEnumerable<CustomReportDto>>.ErrorResponse(
                "Có lỗi xảy ra khi lấy danh sách custom reports",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Tạo custom report mới (drag-drop fields)
    /// </summary>
    [HttpPost("custom")]
    public async Task<ActionResult<ApiResponse<CustomReportDto>>> CreateCustomReport([FromBody] CreateCustomReportDto dto)
    {
        try
        {
            await Task.CompletedTask;
            if (string.IsNullOrEmpty(dto.Name))
            {
                return BadRequest(ApiResponse<CustomReportDto>.ErrorResponse(
                    "Tên report không được để trống",
                    new List<string> { "Name is required" }
                ));
            }

            if (dto.Fields == null || dto.Fields.Count == 0)
            {
                return BadRequest(ApiResponse<CustomReportDto>.ErrorResponse(
                    "Phải có ít nhất 1 field trong report",
                    new List<string> { "Fields are required" }
                ));
            }

            var report = new CustomReportDto
            {
                Id = Guid.NewGuid(),
                Name = dto.Name,
                Description = dto.Description,
                ReportType = dto.ReportType,
                Fields = dto.Fields,
                Filters = dto.Filters,
                Sort = dto.Sort,
                CreatedBy = Guid.NewGuid(), // TODO: Get from authenticated user
                CreatedByName = "Current User",
                CreatedAt = DateTime.UtcNow
            };

            // TODO: Save to database

            return Ok(ApiResponse<CustomReportDto>.SuccessResponse(
                report,
                "Tạo custom report thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi tạo custom report");
            return StatusCode(500, ApiResponse<CustomReportDto>.ErrorResponse(
                "Có lỗi xảy ra khi tạo custom report",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Chạy custom report và lấy kết quả
    /// </summary>
    [HttpPost("custom/{id}/run")]
    public async Task<ActionResult<ApiResponse<ReportResultDto>>> RunCustomReport(Guid id, [FromBody] Dictionary<string, object>? parameters = null)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Get report from database
            var report = new CustomReportDto
            {
                Id = id,
                Name = "Daily Revenue Summary",
                Description = "Báo cáo tổng hợp doanh thu hàng ngày",
                ReportType = "Revenue",
                Fields = new List<ReportFieldDto>
                {
                    new ReportFieldDto { FieldName = "date", DisplayName = "Date", DisplayNameVi = "Ngày", DataType = "date", IsVisible = true, Order = 1 },
                    new ReportFieldDto { FieldName = "courtName", DisplayName = "Court", DisplayNameVi = "Sân", DataType = "string", IsVisible = true, Order = 2 },
                    new ReportFieldDto { FieldName = "revenue", DisplayName = "Revenue", DisplayNameVi = "Doanh thu", DataType = "decimal", IsVisible = true, Order = 3, AggregateFunction = "sum" }
                },
                Filters = new List<ReportFilterDto>(),
                Sort = new ReportSortDto { FieldName = "date", Direction = "desc" },
                CreatedBy = Guid.NewGuid(),
                CreatedByName = "Admin User",
                CreatedAt = DateTime.UtcNow.AddDays(-10)
            };

            // Generate mock data
            var startTime = DateTime.UtcNow;
            var data = new List<Dictionary<string, object>>();

            for (int i = 0; i < 7; i++)
            {
                data.Add(new Dictionary<string, object>
                {
                    { "date", DateTime.UtcNow.AddDays(-i).ToString("dd/MM/yyyy") },
                    { "courtName", "Sân Pickleball 1" },
                    { "revenue", 3_500_000 + (i * 100_000) }
                });
                data.Add(new Dictionary<string, object>
                {
                    { "date", DateTime.UtcNow.AddDays(-i).ToString("dd/MM/yyyy") },
                    { "courtName", "Sân Tennis 2" },
                    { "revenue", 2_800_000 + (i * 150_000) }
                });
            }

            var result = new ReportResultDto
            {
                Report = report,
                Data = data,
                TotalRecords = data.Count,
                GeneratedAt = DateTime.UtcNow,
                ExecutionTime = DateTime.UtcNow - startTime
            };

            return Ok(ApiResponse<ReportResultDto>.SuccessResponse(
                result,
                $"Chạy report thành công với {result.TotalRecords} records"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi chạy custom report");
            return StatusCode(500, ApiResponse<ReportResultDto>.ErrorResponse(
                "Có lỗi xảy ra khi chạy custom report",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Xóa custom report
    /// </summary>
    [HttpDelete("custom/{id}")]
    public async Task<ActionResult<ApiResponse<bool>>> DeleteCustomReport(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Delete from database

            return Ok(ApiResponse<bool>.SuccessResponse(
                true,
                "Xóa custom report thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi xóa custom report");
            return StatusCode(500, ApiResponse<bool>.ErrorResponse(
                "Có lỗi xảy ra khi xóa custom report",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Export report (Excel/PDF/CSV)
    /// </summary>
    [HttpPost("export")]
    public async Task<ActionResult<ApiResponse<ExportResultDto>>> ExportReport([FromBody] ExportRequestDto dto)
    {
        try
        {
            await Task.CompletedTask;
            if (string.IsNullOrEmpty(dto.ReportType) && !dto.CustomReportId.HasValue)
            {
                return BadRequest(ApiResponse<ExportResultDto>.ErrorResponse(
                    "Phải chỉ định ReportType hoặc CustomReportId",
                    new List<string> { "ReportType or CustomReportId is required" }
                ));
            }

            // Validate format
            var allowedFormats = new[] { "Excel", "PDF", "CSV" };
            if (!allowedFormats.Contains(dto.Format))
            {
                return BadRequest(ApiResponse<ExportResultDto>.ErrorResponse(
                    $"Format không hợp lệ. Chỉ cho phép: {string.Join(", ", allowedFormats)}",
                    new List<string> { "Invalid format" }
                ));
            }

            // TODO: Generate actual file
            // For Excel: Use EPPlus library
            // For PDF: Use iTextSharp library
            // For CSV: Simple string builder

            var result = new ExportResultDto
            {
                FileName = $"{dto.ReportType}_{DateTime.UtcNow:yyyyMMdd_HHmmss}.{dto.Format.ToLower()}",
                FileUrl = $"/downloads/reports/{Guid.NewGuid()}.{dto.Format.ToLower()}",
                Format = dto.Format,
                FileSizeBytes = 245_760, // ~240 KB
                GeneratedAt = DateTime.UtcNow,
                ExpiresAt = DateTime.UtcNow.AddHours(24)
            };

            return Ok(ApiResponse<ExportResultDto>.SuccessResponse(
                result,
                $"Export report thành công dưới dạng {dto.Format}"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi export report");
            return StatusCode(500, ApiResponse<ExportResultDto>.ErrorResponse(
                "Có lỗi xảy ra khi export report",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Lấy danh sách available report types và fields
    /// </summary>
    [HttpGet("types")]
    public async Task<ActionResult<ApiResponse<IEnumerable<ReportTypeDto>>>> GetReportTypes()
    {
        try
        {
            await Task.CompletedTask;
            var types = new List<ReportTypeDto>
            {
                new ReportTypeDto
                {
                    Type = "Revenue",
                    Name = "Revenue Report",
                    NameVi = "Báo cáo Doanh thu",
                    Description = "Detailed revenue analysis by various dimensions",
                    DescriptionVi = "Phân tích doanh thu chi tiết theo nhiều chiều",
                    AvailableFields = new List<AvailableFieldDto>
                    {
                        new AvailableFieldDto { FieldName = "date", DisplayName = "Date", DisplayNameVi = "Ngày", DataType = "date", IsFilterable = true, IsSortable = true, SupportsAggregation = false, AvailableOperators = new List<string> { "equals", "between", "greaterThan", "lessThan" } },
                        new AvailableFieldDto { FieldName = "courtName", DisplayName = "Court", DisplayNameVi = "Sân", DataType = "string", IsFilterable = true, IsSortable = true, SupportsAggregation = false, AvailableOperators = new List<string> { "equals", "contains" } },
                        new AvailableFieldDto { FieldName = "revenue", DisplayName = "Revenue", DisplayNameVi = "Doanh thu", DataType = "decimal", IsFilterable = true, IsSortable = true, SupportsAggregation = true, AvailableOperators = new List<string> { "equals", "greaterThan", "lessThan", "between" } },
                        new AvailableFieldDto { FieldName = "bookingCount", DisplayName = "Bookings", DisplayNameVi = "Số lượt đặt", DataType = "int", IsFilterable = true, IsSortable = true, SupportsAggregation = true, AvailableOperators = new List<string> { "equals", "greaterThan", "lessThan" } }
                    }
                },
                new ReportTypeDto
                {
                    Type = "Booking",
                    Name = "Booking Report",
                    NameVi = "Báo cáo Đặt sân",
                    Description = "Booking history and analysis",
                    DescriptionVi = "Lịch sử và phân tích đặt sân",
                    AvailableFields = new List<AvailableFieldDto>
                    {
                        new AvailableFieldDto { FieldName = "bookingDate", DisplayName = "Booking Date", DisplayNameVi = "Ngày đặt", DataType = "date", IsFilterable = true, IsSortable = true, SupportsAggregation = false, AvailableOperators = new List<string> { "equals", "between" } },
                        new AvailableFieldDto { FieldName = "customerName", DisplayName = "Customer", DisplayNameVi = "Khách hàng", DataType = "string", IsFilterable = true, IsSortable = true, SupportsAggregation = false, AvailableOperators = new List<string> { "equals", "contains" } },
                        new AvailableFieldDto { FieldName = "status", DisplayName = "Status", DisplayNameVi = "Trạng thái", DataType = "string", IsFilterable = true, IsSortable = true, SupportsAggregation = false, AvailableOperators = new List<string> { "equals" } },
                        new AvailableFieldDto { FieldName = "totalAmount", DisplayName = "Amount", DisplayNameVi = "Số tiền", DataType = "decimal", IsFilterable = true, IsSortable = true, SupportsAggregation = true, AvailableOperators = new List<string> { "equals", "greaterThan", "lessThan" } }
                    }
                },
                new ReportTypeDto
                {
                    Type = "Customer",
                    Name = "Customer Report",
                    NameVi = "Báo cáo Khách hàng",
                    Description = "Customer behavior and analysis",
                    DescriptionVi = "Phân tích hành vi khách hàng",
                    AvailableFields = new List<AvailableFieldDto>
                    {
                        new AvailableFieldDto { FieldName = "customerName", DisplayName = "Name", DisplayNameVi = "Tên", DataType = "string", IsFilterable = true, IsSortable = true, SupportsAggregation = false, AvailableOperators = new List<string> { "equals", "contains" } },
                        new AvailableFieldDto { FieldName = "totalBookings", DisplayName = "Total Bookings", DisplayNameVi = "Tổng lượt đặt", DataType = "int", IsFilterable = true, IsSortable = true, SupportsAggregation = true, AvailableOperators = new List<string> { "greaterThan", "lessThan" } },
                        new AvailableFieldDto { FieldName = "totalSpent", DisplayName = "Total Spent", DisplayNameVi = "Tổng chi tiêu", DataType = "decimal", IsFilterable = true, IsSortable = true, SupportsAggregation = true, AvailableOperators = new List<string> { "greaterThan", "lessThan" } },
                        new AvailableFieldDto { FieldName = "membershipType", DisplayName = "Membership", DisplayNameVi = "Loại thành viên", DataType = "string", IsFilterable = true, IsSortable = true, SupportsAggregation = false, AvailableOperators = new List<string> { "equals" } }
                    }
                },
                new ReportTypeDto
                {
                    Type = "Utilization",
                    Name = "Utilization Report",
                    NameVi = "Báo cáo Tỷ lệ sử dụng",
                    Description = "Court utilization analysis",
                    DescriptionVi = "Phân tích tỷ lệ sử dụng sân",
                    AvailableFields = new List<AvailableFieldDto>
                    {
                        new AvailableFieldDto { FieldName = "courtName", DisplayName = "Court", DisplayNameVi = "Sân", DataType = "string", IsFilterable = true, IsSortable = true, SupportsAggregation = false, AvailableOperators = new List<string> { "equals", "contains" } },
                        new AvailableFieldDto { FieldName = "courtType", DisplayName = "Type", DisplayNameVi = "Loại sân", DataType = "string", IsFilterable = true, IsSortable = true, SupportsAggregation = false, AvailableOperators = new List<string> { "equals" } },
                        new AvailableFieldDto { FieldName = "utilization", DisplayName = "Utilization %", DisplayNameVi = "Tỷ lệ (%)", DataType = "decimal", IsFilterable = true, IsSortable = true, SupportsAggregation = true, AvailableOperators = new List<string> { "greaterThan", "lessThan" } },
                        new AvailableFieldDto { FieldName = "bookedSlots", DisplayName = "Booked Slots", DisplayNameVi = "Slot đã đặt", DataType = "int", IsFilterable = true, IsSortable = true, SupportsAggregation = true, AvailableOperators = new List<string> { "greaterThan", "lessThan" } }
                    }
                }
            };

            return Ok(ApiResponse<IEnumerable<ReportTypeDto>>.SuccessResponse(
                types,
                $"Lấy danh sách {types.Count} report types thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy report types");
            return StatusCode(500, ApiResponse<IEnumerable<ReportTypeDto>>.ErrorResponse(
                "Có lỗi xảy ra khi lấy report types",
                new List<string> { ex.Message }
            ));
        }
    }
}

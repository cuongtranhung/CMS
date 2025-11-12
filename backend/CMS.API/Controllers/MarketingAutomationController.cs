using Microsoft.AspNetCore.Mvc;
using CMS.Application.DTOs;
using CMS.Application.DTOs.Common;

namespace CMS.API.Controllers;

[ApiController]
[Route("api/automation")]
public class MarketingAutomationController : ControllerBase
{
    private readonly ILogger<MarketingAutomationController> _logger;

    public MarketingAutomationController(ILogger<MarketingAutomationController> logger)
    {
        _logger = logger;
    }

    /// <summary>
    /// Lấy danh sách workflows (triggers, actions, sequences)
    /// </summary>
    [HttpGet("workflows")]
    public async Task<ActionResult<ApiResponse<IEnumerable<WorkflowDto>>>> GetWorkflows()
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var workflows = GenerateMockWorkflows();

            return Ok(ApiResponse<IEnumerable<WorkflowDto>>.SuccessResponse(
                workflows,
                $"Lấy danh sách {workflows.Count} workflow thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy danh sách workflows");
            return StatusCode(500, ApiResponse<IEnumerable<WorkflowDto>>.ErrorResponse(
                "Có lỗi xảy ra khi lấy danh sách workflows",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Tạo workflow mới (trigger: event, conditions, actions)
    /// </summary>
    [HttpPost("workflows")]
    public async Task<ActionResult<ApiResponse<WorkflowDto>>> CreateWorkflow([FromBody] CreateWorkflowDto request)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var workflow = new WorkflowDto
            {
                Id = Guid.NewGuid(),
                Name = request.Name,
                Description = request.Description,
                IsActive = false,
                TriggerEvent = request.TriggerEvent,
                TriggerConditions = request.TriggerConditions,
                Actions = request.Actions.Select((a, index) => new WorkflowActionDto
                {
                    Id = Guid.NewGuid(),
                    ActionType = a.ActionType,
                    Sequence = a.Sequence,
                    DelayMinutes = a.DelayMinutes,
                    Configuration = a.Configuration
                }).ToList(),
                ExecutionCount = 0,
                SuccessCount = 0,
                FailureCount = 0,
                SuccessRate = 0,
                CreatedAt = DateTime.UtcNow
            };

            return CreatedAtAction(
                nameof(GetWorkflows),
                new { id = workflow.Id },
                ApiResponse<WorkflowDto>.SuccessResponse(workflow, "Tạo workflow thành công")
            );
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi tạo workflow");
            return StatusCode(500, ApiResponse<WorkflowDto>.ErrorResponse(
                "Có lỗi xảy ra khi tạo workflow",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Cập nhật workflow
    /// </summary>
    [HttpPut("workflows/{id}")]
    public async Task<ActionResult<ApiResponse<WorkflowDto>>> UpdateWorkflow(Guid id, [FromBody] UpdateWorkflowDto request)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var workflow = new WorkflowDto
            {
                Id = id,
                Name = request.Name ?? "Workflow đã cập nhật",
                Description = request.Description ?? "Mô tả đã cập nhật",
                IsActive = false,
                TriggerConditions = request.TriggerConditions ?? "{}",
                UpdatedAt = DateTime.UtcNow
            };

            return Ok(ApiResponse<WorkflowDto>.SuccessResponse(
                workflow,
                "Cập nhật workflow thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi cập nhật workflow {WorkflowId}", id);
            return StatusCode(500, ApiResponse<WorkflowDto>.ErrorResponse(
                "Có lỗi xảy ra khi cập nhật workflow",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Kích hoạt workflow
    /// </summary>
    [HttpPost("workflows/{id}/activate")]
    public async Task<ActionResult<ApiResponse<WorkflowDto>>> ActivateWorkflow(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var workflow = new WorkflowDto
            {
                Id = id,
                Name = "Workflow đã kích hoạt",
                IsActive = true,
                UpdatedAt = DateTime.UtcNow
            };

            return Ok(ApiResponse<WorkflowDto>.SuccessResponse(
                workflow,
                "Kích hoạt workflow thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi activate workflow {WorkflowId}", id);
            return StatusCode(500, ApiResponse<WorkflowDto>.ErrorResponse(
                "Có lỗi xảy ra khi kích hoạt workflow",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Vô hiệu hóa workflow
    /// </summary>
    [HttpPost("workflows/{id}/deactivate")]
    public async Task<ActionResult<ApiResponse<WorkflowDto>>> DeactivateWorkflow(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var workflow = new WorkflowDto
            {
                Id = id,
                Name = "Workflow đã vô hiệu hóa",
                IsActive = false,
                UpdatedAt = DateTime.UtcNow
            };

            return Ok(ApiResponse<WorkflowDto>.SuccessResponse(
                workflow,
                "Vô hiệu hóa workflow thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi deactivate workflow {WorkflowId}", id);
            return StatusCode(500, ApiResponse<WorkflowDto>.ErrorResponse(
                "Có lỗi xảy ra khi vô hiệu hóa workflow",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Lấy hiệu suất workflow (execution stats, success rate)
    /// </summary>
    [HttpGet("workflows/{id}/performance")]
    public async Task<ActionResult<ApiResponse<WorkflowPerformanceDto>>> GetWorkflowPerformance(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var performance = new WorkflowPerformanceDto
            {
                WorkflowId = id,
                WorkflowName = "Welcome Email Series",
                TotalExecutions = 523,
                SuccessfulExecutions = 512,
                FailedExecutions = 11,
                SuccessRate = 97.9m,
                AverageExecutionTime = 1245,
                RecentExecutions = new List<WorkflowExecutionLog>
                {
                    new WorkflowExecutionLog
                    {
                        Id = Guid.NewGuid(),
                        ExecutedAt = DateTime.UtcNow.AddMinutes(-15),
                        Status = "success",
                        ExecutionTimeMs = 1123
                    },
                    new WorkflowExecutionLog
                    {
                        Id = Guid.NewGuid(),
                        ExecutedAt = DateTime.UtcNow.AddMinutes(-45),
                        Status = "success",
                        ExecutionTimeMs = 1456
                    },
                    new WorkflowExecutionLog
                    {
                        Id = Guid.NewGuid(),
                        ExecutedAt = DateTime.UtcNow.AddHours(-2),
                        Status = "failed",
                        ErrorMessage = "SMTP connection timeout",
                        ExecutionTimeMs = 5000
                    }
                }
            };

            return Ok(ApiResponse<WorkflowPerformanceDto>.SuccessResponse(
                performance,
                "Lấy hiệu suất workflow thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy performance của workflow {WorkflowId}", id);
            return StatusCode(500, ApiResponse<WorkflowPerformanceDto>.ErrorResponse(
                "Có lỗi xảy ra khi lấy hiệu suất workflow",
                new List<string> { ex.Message }
            ));
        }
    }

    #region Mock Data Generators

    private List<WorkflowDto> GenerateMockWorkflows()
    {
        return new List<WorkflowDto>
        {
            new WorkflowDto
            {
                Id = Guid.NewGuid(),
                Name = "Welcome Email Series",
                Description = "Email tự động cho khách hàng mới đăng ký",
                IsActive = true,
                TriggerEvent = TriggerEvent.NewUser,
                TriggerConditions = "{\"userType\":\"new\",\"registrationComplete\":true}",
                Actions = new List<WorkflowActionDto>
                {
                    new WorkflowActionDto
                    {
                        Id = Guid.NewGuid(),
                        ActionType = "SendEmail",
                        Sequence = 1,
                        DelayMinutes = 0,
                        Configuration = "{\"template\":\"welcome_email\",\"subject\":\"Chào mừng đến 911SD\"}"
                    },
                    new WorkflowActionDto
                    {
                        Id = Guid.NewGuid(),
                        ActionType = "SendEmail",
                        Sequence = 2,
                        DelayMinutes = 1440, // 24 hours
                        Configuration = "{\"template\":\"getting_started\",\"subject\":\"Hướng dẫn đặt sân\"}"
                    },
                    new WorkflowActionDto
                    {
                        Id = Guid.NewGuid(),
                        ActionType = "SendVoucher",
                        Sequence = 3,
                        DelayMinutes = 2880, // 48 hours
                        Configuration = "{\"voucherCode\":\"WELCOME2025\"}"
                    }
                },
                ExecutionCount = 523,
                SuccessCount = 512,
                FailureCount = 11,
                SuccessRate = 97.9m,
                LastExecutedAt = DateTime.UtcNow.AddMinutes(-15),
                CreatedAt = DateTime.UtcNow.AddMonths(-2)
            },
            new WorkflowDto
            {
                Id = Guid.NewGuid(),
                Name = "Abandoned Booking Recovery",
                Description = "Nhắc nhở khách hàng hoàn tất booking",
                IsActive = true,
                TriggerEvent = TriggerEvent.BookingCancelled,
                TriggerConditions = "{\"reason\":\"abandoned\",\"minutesSinceAbandonment\":60}",
                Actions = new List<WorkflowActionDto>
                {
                    new WorkflowActionDto
                    {
                        Id = Guid.NewGuid(),
                        ActionType = "SendEmail",
                        Sequence = 1,
                        DelayMinutes = 60,
                        Configuration = "{\"template\":\"cart_reminder\",\"includeDiscount\":true}"
                    },
                    new WorkflowActionDto
                    {
                        Id = Guid.NewGuid(),
                        ActionType = "SendSMS",
                        Sequence = 2,
                        DelayMinutes = 180,
                        Configuration = "{\"message\":\"Bạn còn booking chưa hoàn tất. Nhận ngay 10% off!\"}"
                    }
                },
                ExecutionCount = 234,
                SuccessCount = 198,
                FailureCount = 36,
                SuccessRate = 84.6m,
                LastExecutedAt = DateTime.UtcNow.AddHours(-3),
                CreatedAt = DateTime.UtcNow.AddMonths(-1)
            },
            new WorkflowDto
            {
                Id = Guid.NewGuid(),
                Name = "Birthday Campaign",
                Description = "Gửi voucher sinh nhật tự động",
                IsActive = true,
                TriggerEvent = TriggerEvent.Birthday,
                TriggerConditions = "{\"daysBefore\":3}",
                Actions = new List<WorkflowActionDto>
                {
                    new WorkflowActionDto
                    {
                        Id = Guid.NewGuid(),
                        ActionType = "SendEmail",
                        Sequence = 1,
                        DelayMinutes = 0,
                        Configuration = "{\"template\":\"birthday_email\",\"includeVoucher\":true}"
                    },
                    new WorkflowActionDto
                    {
                        Id = Guid.NewGuid(),
                        ActionType = "AddLoyaltyPoints",
                        Sequence = 2,
                        DelayMinutes = 0,
                        Configuration = "{\"points\":500,\"reason\":\"Birthday bonus\"}"
                    }
                },
                ExecutionCount = 89,
                SuccessCount = 89,
                FailureCount = 0,
                SuccessRate = 100.0m,
                LastExecutedAt = DateTime.UtcNow.AddDays(-1),
                CreatedAt = DateTime.UtcNow.AddMonths(-3)
            }
        };
    }

    #endregion
}

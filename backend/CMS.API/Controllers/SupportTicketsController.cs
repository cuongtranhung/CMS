using Microsoft.AspNetCore.Mvc;
using CMS.Application.DTOs;
using CMS.Application.DTOs.Common;

namespace CMS.API.Controllers;

[ApiController]
[Route("api/tickets")]
public class SupportTicketsController : ControllerBase
{
    private readonly ILogger<SupportTicketsController> _logger;

    public SupportTicketsController(ILogger<SupportTicketsController> logger)
    {
        _logger = logger;
    }

    /// <summary>
    /// Lấy danh sách tickets với bộ lọc
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<ApiResponse<IEnumerable<SupportTicketDto>>>> GetTickets([FromQuery] TicketQueryDto query)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var tickets = GenerateMockTickets(query);

            return Ok(ApiResponse<IEnumerable<SupportTicketDto>>.SuccessResponse(
                tickets,
                $"Lấy danh sách {tickets.Count} tickets thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy danh sách tickets");
            return StatusCode(500, ApiResponse<IEnumerable<SupportTicketDto>>.ErrorResponse(
                "Có lỗi xảy ra khi lấy danh sách tickets",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Lấy chi tiết ticket với conversation
    /// </summary>
    [HttpGet("{id}")]
    public async Task<ActionResult<ApiResponse<SupportTicketDto>>> GetTicket(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var ticket = new SupportTicketDto
            {
                Id = id,
                TicketNumber = "TK20250111001",
                CustomerId = Guid.NewGuid(),
                CustomerName = "Nguyễn Văn An",
                CustomerEmail = "nguyenvanan@example.com",
                Subject = "Không thể đặt sân vào cuối tuần",
                Description = "Tôi đã thử đặt sân nhiều lần nhưng hệ thống báo lỗi. Vui lòng kiểm tra giúp tôi.",
                Status = "in_progress",
                Priority = "high",
                Category = "booking",
                AssignedTo = Guid.NewGuid(),
                AssignedToName = "Trần Thị B",
                Conversation = GenerateMockConversation(),
                ResponseTime = TimeSpan.FromMinutes(15),
                CreatedAt = DateTime.UtcNow.AddHours(-2),
                UpdatedAt = DateTime.UtcNow.AddMinutes(-30)
            };

            return Ok(ApiResponse<SupportTicketDto>.SuccessResponse(
                ticket,
                "Lấy thông tin ticket thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy chi tiết ticket {TicketId}", id);
            return StatusCode(500, ApiResponse<SupportTicketDto>.ErrorResponse(
                "Có lỗi xảy ra khi lấy thông tin ticket",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Tạo mới ticket
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<ApiResponse<SupportTicketDto>>> CreateTicket([FromBody] CreateTicketDto request)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var ticket = new SupportTicketDto
            {
                Id = Guid.NewGuid(),
                TicketNumber = $"TK{DateTime.UtcNow:yyyyMMdd}{Random.Shared.Next(1000, 9999)}",
                CustomerId = request.CustomerId,
                CustomerName = "Nguyễn Văn An",
                CustomerEmail = "nguyenvanan@example.com",
                Subject = request.Subject,
                Description = request.Description,
                Status = "open",
                Priority = request.Priority,
                Category = request.Category,
                Conversation = new List<TicketReplyDto>
                {
                    new TicketReplyDto
                    {
                        Id = Guid.NewGuid(),
                        TicketId = Guid.NewGuid(),
                        Content = request.Description,
                        SenderType = "customer",
                        SenderId = request.CustomerId,
                        SenderName = "Nguyễn Văn An",
                        IsInternal = false,
                        Attachments = request.Attachments,
                        CreatedAt = DateTime.UtcNow
                    }
                },
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            return CreatedAtAction(
                nameof(GetTicket),
                new { id = ticket.Id },
                ApiResponse<SupportTicketDto>.SuccessResponse(ticket, "Tạo ticket thành công")
            );
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi tạo ticket");
            return StatusCode(500, ApiResponse<SupportTicketDto>.ErrorResponse(
                "Có lỗi xảy ra khi tạo ticket",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Cập nhật ticket
    /// </summary>
    [HttpPut("{id}")]
    public async Task<ActionResult<ApiResponse<SupportTicketDto>>> UpdateTicket(Guid id, [FromBody] UpdateTicketDto request)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var ticket = new SupportTicketDto
            {
                Id = id,
                TicketNumber = "TK20250111001",
                Status = request.Status ?? "in_progress",
                Priority = request.Priority ?? "medium",
                Category = request.Category ?? "general",
                AssignedTo = request.AssignedTo,
                AssignedToName = request.AssignedTo.HasValue ? "Trần Thị B" : null,
                UpdatedAt = DateTime.UtcNow
            };

            return Ok(ApiResponse<SupportTicketDto>.SuccessResponse(
                ticket,
                "Cập nhật ticket thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi cập nhật ticket {TicketId}", id);
            return StatusCode(500, ApiResponse<SupportTicketDto>.ErrorResponse(
                "Có lỗi xảy ra khi cập nhật ticket",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Trả lời ticket
    /// </summary>
    [HttpPost("{id}/reply")]
    public async Task<ActionResult<ApiResponse<TicketReplyDto>>> ReplyToTicket(Guid id, [FromBody] ReplyTicketDto request)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var reply = new TicketReplyDto
            {
                Id = Guid.NewGuid(),
                TicketId = id,
                Content = request.Content,
                SenderType = "staff",
                SenderId = Guid.NewGuid(),
                SenderName = "Trần Thị B",
                IsInternal = request.IsInternal,
                Attachments = request.Attachments,
                CreatedAt = DateTime.UtcNow
            };

            return Ok(ApiResponse<TicketReplyDto>.SuccessResponse(
                reply,
                "Trả lời ticket thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi trả lời ticket {TicketId}", id);
            return StatusCode(500, ApiResponse<TicketReplyDto>.ErrorResponse(
                "Có lỗi xảy ra khi trả lời ticket",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Đóng ticket với resolution và CSAT
    /// </summary>
    [HttpPost("{id}/close")]
    public async Task<ActionResult<ApiResponse<SupportTicketDto>>> CloseTicket(Guid id, [FromBody] CloseTicketDto request)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var ticket = new SupportTicketDto
            {
                Id = id,
                TicketNumber = "TK20250111001",
                Status = "closed",
                Resolution = request.Resolution,
                CsatScore = request.CsatScore,
                CsatFeedback = request.CsatFeedback,
                ResolvedAt = DateTime.UtcNow,
                ResolutionTime = TimeSpan.FromHours(2.5),
                UpdatedAt = DateTime.UtcNow
            };

            return Ok(ApiResponse<SupportTicketDto>.SuccessResponse(
                ticket,
                "Đóng ticket thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi đóng ticket {TicketId}", id);
            return StatusCode(500, ApiResponse<SupportTicketDto>.ErrorResponse(
                "Có lỗi xảy ra khi đóng ticket",
                new List<string> { ex.Message }
            ));
        }
    }

    #region Mock Data Generators

    private List<SupportTicketDto> GenerateMockTickets(TicketQueryDto query)
    {
        var tickets = new List<SupportTicketDto>();
        var statuses = new[] { "open", "in_progress", "waiting_customer", "resolved", "closed" };
        var priorities = new[] { "low", "medium", "high", "urgent" };
        var categories = new[] { "general", "booking", "payment", "technical", "complaint" };

        for (int i = 0; i < query.PageSize; i++)
        {
            tickets.Add(new SupportTicketDto
            {
                Id = Guid.NewGuid(),
                TicketNumber = $"TK{DateTime.UtcNow:yyyyMMdd}{1000 + i}",
                CustomerId = Guid.NewGuid(),
                CustomerName = $"Khách hàng {i + 1}",
                CustomerEmail = $"customer{i + 1}@example.com",
                Subject = $"Vấn đề {i + 1}",
                Description = $"Mô tả chi tiết vấn đề {i + 1}",
                Status = statuses[i % statuses.Length],
                Priority = priorities[i % priorities.Length],
                Category = categories[i % categories.Length],
                AssignedTo = i % 2 == 0 ? Guid.NewGuid() : null,
                AssignedToName = i % 2 == 0 ? $"Nhân viên {i % 5 + 1}" : null,
                ResponseTime = TimeSpan.FromMinutes(Random.Shared.Next(5, 120)),
                ResolutionTime = statuses[i % statuses.Length] == "closed" ? TimeSpan.FromHours(Random.Shared.Next(1, 48)) : null,
                CsatScore = statuses[i % statuses.Length] == "closed" ? Random.Shared.Next(3, 6) : null,
                CreatedAt = DateTime.UtcNow.AddHours(-Random.Shared.Next(1, 720)),
                UpdatedAt = DateTime.UtcNow.AddMinutes(-Random.Shared.Next(1, 60))
            });
        }

        return tickets;
    }

    private List<TicketReplyDto> GenerateMockConversation()
    {
        return new List<TicketReplyDto>
        {
            new TicketReplyDto
            {
                Id = Guid.NewGuid(),
                TicketId = Guid.NewGuid(),
                Content = "Tôi đã thử đặt sân nhiều lần nhưng hệ thống báo lỗi.",
                SenderType = "customer",
                SenderId = Guid.NewGuid(),
                SenderName = "Nguyễn Văn An",
                IsInternal = false,
                CreatedAt = DateTime.UtcNow.AddHours(-2)
            },
            new TicketReplyDto
            {
                Id = Guid.NewGuid(),
                TicketId = Guid.NewGuid(),
                Content = "Chào anh An, chúng tôi đã nhận được yêu cầu của anh. Vui lòng cho biết anh đặt sân vào thời gian nào ạ?",
                SenderType = "staff",
                SenderId = Guid.NewGuid(),
                SenderName = "Trần Thị B",
                IsInternal = false,
                CreatedAt = DateTime.UtcNow.AddMinutes(-105)
            },
            new TicketReplyDto
            {
                Id = Guid.NewGuid(),
                TicketId = Guid.NewGuid(),
                Content = "Tôi muốn đặt vào Chủ nhật tuần này, 18h-20h ạ.",
                SenderType = "customer",
                SenderId = Guid.NewGuid(),
                SenderName = "Nguyễn Văn An",
                IsInternal = false,
                CreatedAt = DateTime.UtcNow.AddMinutes(-90)
            },
            new TicketReplyDto
            {
                Id = Guid.NewGuid(),
                TicketId = Guid.NewGuid(),
                Content = "Customer đang gặp lỗi validation khi đặt sân cuối tuần. Cần check rules.",
                SenderType = "staff",
                SenderId = Guid.NewGuid(),
                SenderName = "Trần Thị B",
                IsInternal = true,
                CreatedAt = DateTime.UtcNow.AddMinutes(-85)
            },
            new TicketReplyDto
            {
                Id = Guid.NewGuid(),
                TicketId = Guid.NewGuid(),
                Content = "Anh ơi, chúng tôi đã kiểm tra và sửa lỗi. Anh thử đặt lại xem nhé. Xin lỗi vì sự bất tiện này!",
                SenderType = "staff",
                SenderId = Guid.NewGuid(),
                SenderName = "Trần Thị B",
                IsInternal = false,
                CreatedAt = DateTime.UtcNow.AddMinutes(-30)
            }
        };
    }

    #endregion
}

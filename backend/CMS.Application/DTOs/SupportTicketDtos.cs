namespace CMS.Application.DTOs;

/// <summary>
/// Support ticket DTO
/// </summary>
public class SupportTicketDto
{
    public Guid Id { get; set; }
    public string TicketNumber { get; set; } = string.Empty;
    public Guid CustomerId { get; set; }
    public string CustomerName { get; set; } = string.Empty;
    public string CustomerEmail { get; set; } = string.Empty;
    public string Subject { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Status { get; set; } = "open"; // "open", "in_progress", "waiting_customer", "resolved", "closed"
    public string Priority { get; set; } = "medium"; // "low", "medium", "high", "urgent"
    public string Category { get; set; } = "general"; // "general", "booking", "payment", "technical", "complaint"
    public Guid? AssignedTo { get; set; }
    public string? AssignedToName { get; set; }
    public List<TicketReplyDto> Conversation { get; set; } = new();
    public DateTime? ResolvedAt { get; set; }
    public string? Resolution { get; set; }
    public decimal? CsatScore { get; set; }
    public string? CsatFeedback { get; set; }
    public TimeSpan? ResponseTime { get; set; }
    public TimeSpan? ResolutionTime { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

/// <summary>
/// Ticket reply DTO
/// </summary>
public class TicketReplyDto
{
    public Guid Id { get; set; }
    public Guid TicketId { get; set; }
    public string Content { get; set; } = string.Empty;
    public string SenderType { get; set; } = "staff"; // "customer", "staff", "system"
    public Guid? SenderId { get; set; }
    public string SenderName { get; set; } = string.Empty;
    public bool IsInternal { get; set; } = false;
    public List<string>? Attachments { get; set; }
    public DateTime CreatedAt { get; set; }
}

/// <summary>
/// Create ticket request
/// </summary>
public class CreateTicketDto
{
    public Guid CustomerId { get; set; }
    public string Subject { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Priority { get; set; } = "medium";
    public string Category { get; set; } = "general";
    public List<string>? Attachments { get; set; }
}

/// <summary>
/// Update ticket request
/// </summary>
public class UpdateTicketDto
{
    public string? Status { get; set; }
    public string? Priority { get; set; }
    public string? Category { get; set; }
    public Guid? AssignedTo { get; set; }
}

/// <summary>
/// Reply to ticket request
/// </summary>
public class ReplyTicketDto
{
    public string Content { get; set; } = string.Empty;
    public bool IsInternal { get; set; } = false;
    public List<string>? Attachments { get; set; }
}

/// <summary>
/// Close ticket request
/// </summary>
public class CloseTicketDto
{
    public string Resolution { get; set; } = string.Empty;
    public decimal? CsatScore { get; set; }
    public string? CsatFeedback { get; set; }
}

/// <summary>
/// Ticket query filters
/// </summary>
public class TicketQueryDto
{
    public string? Status { get; set; }
    public string? Priority { get; set; }
    public string? Category { get; set; }
    public Guid? AssignedTo { get; set; }
    public Guid? CustomerId { get; set; }
    public DateTime? DateFrom { get; set; }
    public DateTime? DateTo { get; set; }
    public string? SortBy { get; set; } = "createdAt";
    public string? SortOrder { get; set; } = "desc";
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}

/// <summary>
/// Ticket statistics
/// </summary>
public class TicketStatsDto
{
    public int TotalTickets { get; set; }
    public int OpenTickets { get; set; }
    public int InProgressTickets { get; set; }
    public int ResolvedTickets { get; set; }
    public int ClosedTickets { get; set; }
    public decimal AverageCsatScore { get; set; }
    public TimeSpan AverageResponseTime { get; set; }
    public TimeSpan AverageResolutionTime { get; set; }
    public Dictionary<string, int> TicketsByPriority { get; set; } = new();
    public Dictionary<string, int> TicketsByCategory { get; set; } = new();
}

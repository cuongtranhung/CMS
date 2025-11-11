namespace CMS.Application.DTOs;

/// <summary>
/// Send email request
/// </summary>
public class SendEmailDto
{
    public List<string> To { get; set; } = new();
    public List<string>? Cc { get; set; }
    public List<string>? Bcc { get; set; }
    public string Subject { get; set; } = string.Empty;
    public string Body { get; set; } = string.Empty;
    public string? TemplateName { get; set; }
    public Dictionary<string, string>? TemplateData { get; set; }
    public bool IsHtml { get; set; } = true;
}

/// <summary>
/// Send SMS request
/// </summary>
public class SendSmsDto
{
    public string To { get; set; } = string.Empty; // Phone number
    public string Message { get; set; } = string.Empty;
    public string? BrandName { get; set; }
    public bool IsUnicode { get; set; } = true;
}

/// <summary>
/// Send push notification request
/// </summary>
public class SendPushNotificationDto
{
    public Guid UserId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Body { get; set; } = string.Empty;
    public Dictionary<string, string>? Data { get; set; }
    public string? Icon { get; set; }
    public string? Image { get; set; }
    public string? ClickAction { get; set; }
}

/// <summary>
/// Bulk communication request
/// </summary>
public class BulkCommunicationDto
{
    public string Channel { get; set; } = "email"; // "email", "sms", "push"
    public List<Guid> UserIds { get; set; } = new();
    public string? SegmentId { get; set; }
    public string Subject { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public string? TemplateName { get; set; }
    public Dictionary<string, string>? TemplateData { get; set; }
    public DateTime? ScheduledAt { get; set; }
}

/// <summary>
/// Communication history DTO
/// </summary>
public class CommunicationHistoryDto
{
    public Guid Id { get; set; }
    public string Channel { get; set; } = string.Empty; // "email", "sms", "push"
    public string Recipient { get; set; } = string.Empty;
    public Guid? UserId { get; set; }
    public string Subject { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty; // "sent", "delivered", "failed", "pending"
    public string? ErrorMessage { get; set; }
    public DateTime? SentAt { get; set; }
    public DateTime? DeliveredAt { get; set; }
    public DateTime? OpenedAt { get; set; }
    public DateTime? ClickedAt { get; set; }
    public DateTime CreatedAt { get; set; }
}

/// <summary>
/// Communication query filters
/// </summary>
public class CommunicationQueryDto
{
    public string? Channel { get; set; }
    public string? Status { get; set; }
    public Guid? UserId { get; set; }
    public DateTime? DateFrom { get; set; }
    public DateTime? DateTo { get; set; }
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}

/// <summary>
/// Communication result DTO
/// </summary>
public class CommunicationResultDto
{
    public bool Success { get; set; }
    public string Message { get; set; } = string.Empty;
    public Guid? CommunicationId { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTime? SentAt { get; set; }
    public string? ErrorMessage { get; set; }
}

/// <summary>
/// Bulk communication result
/// </summary>
public class BulkCommunicationResultDto
{
    public int TotalRecipients { get; set; }
    public int SuccessCount { get; set; }
    public int FailureCount { get; set; }
    public List<CommunicationResultDto> Results { get; set; } = new();
    public DateTime ProcessedAt { get; set; }
}

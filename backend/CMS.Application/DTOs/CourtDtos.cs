using CMS.Core.Enums;

namespace CMS.Application.DTOs;

public class CourtDto
{
    public Guid Id { get; set; }
    public Guid VenueId { get; set; }
    public string VenueName { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string CourtNumber { get; set; } = string.Empty;
    public CourtType Type { get; set; }
    public SurfaceType Surface { get; set; }
    public CourtStatus Status { get; set; }
    public bool HasLighting { get; set; }
    public bool IsIndoor { get; set; }
    public int MaxPlayers { get; set; }
    public string? Features { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

public class CreateCourtDto
{
    public Guid VenueId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string CourtNumber { get; set; } = string.Empty;
    public CourtType Type { get; set; }
    public SurfaceType Surface { get; set; }
    public bool HasLighting { get; set; }
    public bool IsIndoor { get; set; }
    public int MaxPlayers { get; set; }
    public string? Features { get; set; }
}

public class UpdateCourtDto
{
    public string Name { get; set; } = string.Empty;
    public string CourtNumber { get; set; } = string.Empty;
    public CourtType Type { get; set; }
    public SurfaceType Surface { get; set; }
    public CourtStatus Status { get; set; }
    public bool HasLighting { get; set; }
    public bool IsIndoor { get; set; }
    public int MaxPlayers { get; set; }
    public string? Features { get; set; }
}

public class CourtAvailabilityQueryDto
{
    public Guid VenueId { get; set; }
    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }
}

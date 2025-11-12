namespace CMS.Application.DTOs;

public class CourtDto
{
    public Guid Id { get; set; }
    public Guid TenantId { get; set; }
    public Guid VenueId { get; set; }
    public string VenueName { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public int DisplayOrder { get; set; }
    public string SportType { get; set; } = string.Empty; // "pickleball", "tennis", "badminton"
    public string? CourtSurface { get; set; }
    public string Status { get; set; } = string.Empty; // "available", "occupied", "maintenance", "reserved"
    public decimal? BasePricePeak { get; set; }
    public decimal? BasePriceOffPeak { get; set; }
    public bool IsPubliclyBookable { get; set; }
    public string? PublicDisplayName { get; set; }
    public string? PublicDescription { get; set; }

    // Legacy fields
    public string? CourtNumber { get; set; }
    public bool? HasLighting { get; set; }
    public bool? IsIndoor { get; set; }
    public int? MaxPlayers { get; set; }
    public string? Features { get; set; }

    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

public class CreateCourtDto
{
    public Guid TenantId { get; set; }
    public Guid VenueId { get; set; }
    public string Name { get; set; } = string.Empty;
    public int DisplayOrder { get; set; }
    public string SportType { get; set; } = "pickleball"; // "pickleball", "tennis", "badminton"
    public string? CourtSurface { get; set; }
    public decimal? BasePricePeak { get; set; }
    public decimal? BasePriceOffPeak { get; set; }
    public bool IsPubliclyBookable { get; set; } = true;
    public string? PublicDisplayName { get; set; }
    public string? PublicDescription { get; set; }

    // Legacy fields (optional)
    public string? CourtNumber { get; set; }
    public bool? HasLighting { get; set; }
    public bool? IsIndoor { get; set; }
    public int? MaxPlayers { get; set; }
    public string? Features { get; set; }
}

public class UpdateCourtDto
{
    public string Name { get; set; } = string.Empty;
    public int DisplayOrder { get; set; }
    public string SportType { get; set; } = string.Empty;
    public string? CourtSurface { get; set; }
    public string Status { get; set; } = string.Empty;
    public decimal? BasePricePeak { get; set; }
    public decimal? BasePriceOffPeak { get; set; }
    public bool IsPubliclyBookable { get; set; }
    public string? PublicDisplayName { get; set; }
    public string? PublicDescription { get; set; }

    // Legacy fields
    public string? CourtNumber { get; set; }
    public bool? HasLighting { get; set; }
    public bool? IsIndoor { get; set; }
    public int? MaxPlayers { get; set; }
    public string? Features { get; set; }
}

public class CourtAvailabilityQueryDto
{
    public Guid VenueId { get; set; }
    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }
}

namespace CMS.Application.DTOs;

public class VenueDto
{
    public Guid Id { get; set; }
    public Guid TenantId { get; set; }

    // Basic information
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string? Description { get; set; }

    // Contact information
    public string Phone { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;

    // Address fields
    public string AddressLine1 { get; set; } = string.Empty;
    public string? Ward { get; set; }
    public string District { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;

    // Geographic coordinates
    public decimal? Latitude { get; set; }
    public decimal? Longitude { get; set; }

    // Operating hours (JSON string)
    public string? OpeningHours { get; set; }

    // Status and visibility
    public string Status { get; set; } = "active";
    public bool IsPubliclyListed { get; set; }
    public Guid? PublicListingId { get; set; }

    // Reviews and ratings
    public decimal AvgRating { get; set; }
    public int TotalReviews { get; set; }

    // Media
    public string? PrimaryPhotoUrl { get; set; }

    // Audit fields
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

public class CreateVenueDto
{
    public Guid TenantId { get; set; }

    // Basic information
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string? Description { get; set; }

    // Contact information
    public string Phone { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;

    // Address fields
    public string AddressLine1 { get; set; } = string.Empty;
    public string? Ward { get; set; }
    public string District { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;

    // Geographic coordinates
    public decimal? Latitude { get; set; }
    public decimal? Longitude { get; set; }

    // Operating hours (JSON string)
    public string? OpeningHours { get; set; }

    // Status and visibility
    public string Status { get; set; } = "active";
    public bool IsPubliclyListed { get; set; } = false;

    // Media
    public string? PrimaryPhotoUrl { get; set; }
}

public class UpdateVenueDto
{
    // Basic information
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string? Description { get; set; }

    // Contact information
    public string Phone { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;

    // Address fields
    public string AddressLine1 { get; set; } = string.Empty;
    public string? Ward { get; set; }
    public string District { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;

    // Geographic coordinates
    public decimal? Latitude { get; set; }
    public decimal? Longitude { get; set; }

    // Operating hours (JSON string)
    public string? OpeningHours { get; set; }

    // Status and visibility
    public string Status { get; set; } = "active";
    public bool IsPubliclyListed { get; set; }

    // Media
    public string? PrimaryPhotoUrl { get; set; }
}

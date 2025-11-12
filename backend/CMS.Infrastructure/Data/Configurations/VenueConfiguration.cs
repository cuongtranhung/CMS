using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using CMS.Core.Entities;

namespace CMS.Infrastructure.Data.Configurations;

public class VenueConfiguration : IEntityTypeConfiguration<Venue>
{
    public void Configure(EntityTypeBuilder<Venue> builder)
    {
        builder.ToTable("venues");

        // Primary key
        builder.HasKey(v => v.Id);
        builder.Property(v => v.Id).HasColumnName("id");

        // Tenant identification
        builder.Property(v => v.TenantId).HasColumnName("tenant_id").IsRequired();

        // Basic information
        builder.Property(v => v.Name).HasColumnName("name").HasMaxLength(255).IsRequired();
        builder.Property(v => v.Slug).HasColumnName("slug").HasMaxLength(255).IsRequired();
        builder.Property(v => v.Description).HasColumnName("description").HasColumnType("text");

        // Contact information
        builder.Property(v => v.Phone).HasColumnName("phone").HasMaxLength(20).IsRequired();
        builder.Property(v => v.Email).HasColumnName("email").HasMaxLength(255);

        // Address fields
        builder.Property(v => v.AddressLine1).HasColumnName("address_line1").HasMaxLength(255).IsRequired();
        builder.Property(v => v.Ward).HasColumnName("ward").HasMaxLength(100);
        builder.Property(v => v.District).HasColumnName("district").HasMaxLength(100).IsRequired();
        builder.Property(v => v.City).HasColumnName("city").HasMaxLength(100).IsRequired();

        // Geographic coordinates
        builder.Property(v => v.Latitude).HasColumnName("latitude").HasColumnType("decimal(10,8)");
        builder.Property(v => v.Longitude).HasColumnName("longitude").HasColumnType("decimal(11,8)");

        // Operating hours (JSONB in database, stored as string)
        builder.Property(v => v.OpeningHours).HasColumnName("opening_hours").HasColumnType("jsonb");

        // Status and visibility
        builder.Property(v => v.Status).HasColumnName("status").HasMaxLength(20).HasDefaultValue("active");
        builder.Property(v => v.IsPubliclyListed).HasColumnName("is_publicly_listed").HasDefaultValue(false);
        builder.Property(v => v.PublicListingId).HasColumnName("public_listing_id");

        // Reviews and ratings
        builder.Property(v => v.AvgRating).HasColumnName("avg_rating").HasColumnType("decimal(3,2)").HasDefaultValue(0);
        builder.Property(v => v.TotalReviews).HasColumnName("total_reviews").HasDefaultValue(0);

        // Media
        builder.Property(v => v.PrimaryPhotoUrl).HasColumnName("primary_photo_url").HasMaxLength(500);

        // Base entity columns
        builder.Property(v => v.CreatedAt).HasColumnName("created_at").IsRequired();
        builder.Property(v => v.UpdatedAt).HasColumnName("updated_at").IsRequired();
        builder.Property(v => v.DeletedAt).HasColumnName("deleted_at");

        // Ignore columns not in database
        builder.Ignore(v => v.CreatedBy);
        builder.Ignore(v => v.UpdatedBy);
        builder.Ignore(v => v.IsDeleted);

        // Indexes
        builder.HasIndex(v => v.TenantId).HasDatabaseName("idx_venues_tenant");
        builder.HasIndex(v => new { v.TenantId, v.Slug }).IsUnique().HasDatabaseName("idx_venues_tenant_slug");
        builder.HasIndex(v => v.Status).HasDatabaseName("idx_venues_status");
        builder.HasIndex(v => v.City).HasDatabaseName("idx_venues_city");
        builder.HasIndex(v => v.IsPubliclyListed).HasDatabaseName("idx_venues_publicly_listed");

        // Soft delete query filter
        builder.HasQueryFilter(v => v.DeletedAt == null);

        // Relationships
        builder.HasMany(v => v.Courts)
            .WithOne(c => c.Venue)
            .HasForeignKey(c => c.VenueId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

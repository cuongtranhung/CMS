using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using CMS.Core.Entities;

namespace CMS.Infrastructure.Data.Configurations;

public class CourtConfiguration : IEntityTypeConfiguration<Court>
{
    public void Configure(EntityTypeBuilder<Court> builder)
    {
        builder.ToTable("courts");

        // Primary key
        builder.HasKey(c => c.Id);
        builder.Property(c => c.Id).HasColumnName("id");

        // Properties mapping to database columns (snake_case)
        builder.Property(c => c.TenantId).HasColumnName("tenant_id").IsRequired();
        builder.Property(c => c.VenueId).HasColumnName("venue_id").IsRequired();
        builder.Property(c => c.Name).HasColumnName("name").HasMaxLength(100).IsRequired();
        builder.Property(c => c.DisplayOrder).HasColumnName("display_order");

        builder.Property(c => c.SportType).HasColumnName("sport_type").HasMaxLength(20).IsRequired();
        builder.Property(c => c.CourtSurface).HasColumnName("court_surface").HasMaxLength(50);
        builder.Property(c => c.Status).HasColumnName("status").HasMaxLength(20).HasDefaultValue("available");

        // Pricing
        builder.Property(c => c.BasePricePeak).HasColumnName("base_price_peak").HasColumnType("decimal(10,2)");
        builder.Property(c => c.BasePriceOffPeak).HasColumnName("base_price_offpeak").HasColumnType("decimal(10,2)");

        // Public booking
        builder.Property(c => c.IsPubliclyBookable).HasColumnName("is_publicly_bookable");
        builder.Property(c => c.PublicDisplayName).HasColumnName("public_display_name").HasMaxLength(255);
        builder.Property(c => c.PublicDescription).HasColumnName("public_description");

        // Optional fields - not in current database schema, ignore for now
        builder.Ignore(c => c.CourtNumber);
        builder.Ignore(c => c.HasLighting);
        builder.Ignore(c => c.IsIndoor);
        builder.Ignore(c => c.MaxPlayers);
        builder.Ignore(c => c.Features);

        // Base entity columns
        builder.Property(c => c.CreatedAt).HasColumnName("created_at").IsRequired();
        builder.Property(c => c.UpdatedAt).HasColumnName("updated_at").IsRequired();
        builder.Property(c => c.DeletedAt).HasColumnName("deleted_at");

        // Ignore columns not in database
        builder.Ignore(c => c.CreatedBy);
        builder.Ignore(c => c.UpdatedBy);
        builder.Ignore(c => c.IsDeleted);

        // Indexes
        builder.HasIndex(c => c.VenueId).HasDatabaseName("idx_courts_venue");
        builder.HasIndex(c => c.Status).HasDatabaseName("idx_courts_status");

        // Relationships
        builder.HasOne(c => c.Venue)
            .WithMany()
            .HasForeignKey(c => c.VenueId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

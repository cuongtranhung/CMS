using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using CMS.Core.Entities;

namespace CMS.Infrastructure.Data.Configurations;

public class BookingConfiguration : IEntityTypeConfiguration<Booking>
{
    public void Configure(EntityTypeBuilder<Booking> builder)
    {
        builder.ToTable("bookings", t =>
        {
            // Check constraints (matching database)
            t.HasCheckConstraint(
                "bookings_status_check",
                "status IN ('pending', 'confirmed', 'checked_in', 'completed', 'cancelled', 'no_show')"
            );

            t.HasCheckConstraint(
                "bookings_booking_source_check",
                "booking_source IN ('admin', 'public_website', 'mobile_app', 'phone', 'walk_in', 'api')"
            );
        });

        // Primary key
        builder.HasKey(b => b.Id);
        builder.Property(b => b.Id)
            .HasColumnName("id")
            .HasDefaultValueSql("gen_random_uuid()");

        // Multi-tenancy
        builder.Property(b => b.TenantId)
            .HasColumnName("tenant_id")
            .IsRequired();

        // Core relationships
        builder.Property(b => b.VenueId)
            .HasColumnName("venue_id")
            .IsRequired();

        builder.Property(b => b.CourtId)
            .HasColumnName("court_id")
            .IsRequired();

        builder.Property(b => b.UserId)
            .HasColumnName("user_id")
            .IsRequired();

        // Booking date and time
        builder.Property(b => b.BookingDate)
            .HasColumnName("booking_date")
            .HasColumnType("date")
            .IsRequired();

        builder.Property(b => b.StartTime)
            .HasColumnName("start_time")
            .HasColumnType("time without time zone")
            .IsRequired();

        builder.Property(b => b.EndTime)
            .HasColumnName("end_time")
            .HasColumnType("time without time zone")
            .IsRequired();

        builder.Property(b => b.DurationMinutes)
            .HasColumnName("duration_minutes")
            .IsRequired();

        // Pricing
        builder.Property(b => b.BasePrice)
            .HasColumnName("base_price")
            .HasColumnType("decimal(10,2)")
            .IsRequired();

        builder.Property(b => b.DiscountAmount)
            .HasColumnName("discount_amount")
            .HasColumnType("decimal(10,2)")
            .HasDefaultValue(0);

        builder.Property(b => b.FinalPrice)
            .HasColumnName("final_price")
            .HasColumnType("decimal(10,2)")
            .IsRequired();

        // Status and tracking
        builder.Property(b => b.Status)
            .HasColumnName("status")
            .HasMaxLength(20)
            .HasDefaultValue("pending");

        builder.Property(b => b.QrCode)
            .HasColumnName("qr_code")
            .HasMaxLength(255);

        builder.Property(b => b.BookingSource)
            .HasColumnName("booking_source")
            .HasMaxLength(50)
            .HasDefaultValue("admin");

        // Public booking support
        builder.Property(b => b.IsPublicBooking)
            .HasColumnName("is_public_booking")
            .HasDefaultValue(false);

        builder.Property(b => b.PublicBookingSessionId)
            .HasColumnName("public_booking_session_id")
            .HasMaxLength(100);

        // Base entity columns
        builder.Property(b => b.CreatedAt)
            .HasColumnName("created_at")
            .HasDefaultValueSql("CURRENT_TIMESTAMP")
            .IsRequired();

        builder.Property(b => b.UpdatedAt)
            .HasColumnName("updated_at")
            .HasDefaultValueSql("CURRENT_TIMESTAMP")
            .IsRequired();

        builder.Property(b => b.DeletedAt)
            .HasColumnName("deleted_at");

        // Ignore columns not in database
        builder.Ignore(b => b.CreatedBy);
        builder.Ignore(b => b.UpdatedBy);
        builder.Ignore(b => b.IsDeleted);

        // Indexes
        builder.HasIndex(b => new { b.CourtId, b.BookingDate })
            .HasDatabaseName("idx_bookings_court_date");

        builder.HasIndex(b => b.Status)
            .HasDatabaseName("idx_bookings_status");

        builder.HasIndex(b => b.UserId)
            .HasDatabaseName("idx_bookings_user");

        builder.HasIndex(b => new { b.VenueId, b.IsPublicBooking, b.BookingDate })
            .HasDatabaseName("idx_bookings_public_source")
            .HasFilter("is_public_booking = true");

        builder.HasIndex(b => b.QrCode)
            .HasDatabaseName("bookings_qr_code_key")
            .IsUnique();

        // Relationships
        builder.HasOne(b => b.Tenant)
            .WithMany()
            .HasForeignKey(b => b.TenantId)
            .OnDelete(DeleteBehavior.Cascade)
            .HasConstraintName("bookings_tenant_id_fkey");

        builder.HasOne(b => b.Venue)
            .WithMany()
            .HasForeignKey(b => b.VenueId)
            .OnDelete(DeleteBehavior.Restrict)
            .HasConstraintName("bookings_venue_id_fkey");

        builder.HasOne(b => b.Court)
            .WithMany()
            .HasForeignKey(b => b.CourtId)
            .OnDelete(DeleteBehavior.Restrict)
            .HasConstraintName("bookings_court_id_fkey");

        builder.HasOne(b => b.User)
            .WithMany()
            .HasForeignKey(b => b.UserId)
            .OnDelete(DeleteBehavior.Restrict)
            .HasConstraintName("bookings_user_id_fkey");
    }
}

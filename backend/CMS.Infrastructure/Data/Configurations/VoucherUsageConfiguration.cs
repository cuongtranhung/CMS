using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using CMS.Core.Entities;

namespace CMS.Infrastructure.Data.Configurations;

public class VoucherUsageConfiguration : IEntityTypeConfiguration<VoucherUsage>
{
    public void Configure(EntityTypeBuilder<VoucherUsage> builder)
    {
        builder.ToTable("voucher_usage");

        // Primary key
        builder.HasKey(vu => vu.Id);
        builder.Property(vu => vu.Id).HasColumnName("id");

        // Properties mapping to database columns (snake_case)
        builder.Property(vu => vu.TenantId).HasColumnName("tenant_id").IsRequired();
        builder.Property(vu => vu.VoucherId).HasColumnName("voucher_id").IsRequired();
        builder.Property(vu => vu.UserId).HasColumnName("user_id").IsRequired();
        builder.Property(vu => vu.BookingId).HasColumnName("booking_id");
        builder.Property(vu => vu.DiscountAmount).HasColumnName("discount_amount").HasColumnType("decimal(10,2)").IsRequired();
        builder.Property(vu => vu.UsedAt).HasColumnName("used_at").IsRequired();

        // Base entity columns
        builder.Property(vu => vu.CreatedAt).HasColumnName("created_at").IsRequired();
        builder.Property(vu => vu.UpdatedAt).HasColumnName("updated_at").IsRequired();
        builder.Property(vu => vu.DeletedAt).HasColumnName("deleted_at");

        // Ignore columns not in database
        builder.Ignore(vu => vu.CreatedBy);
        builder.Ignore(vu => vu.UpdatedBy);
        builder.Ignore(vu => vu.IsDeleted);

        // Indexes
        builder.HasIndex(vu => vu.TenantId).HasDatabaseName("idx_voucher_usage_tenant");
        builder.HasIndex(vu => vu.VoucherId).HasDatabaseName("idx_voucher_usage_voucher");
        builder.HasIndex(vu => vu.UserId).HasDatabaseName("idx_voucher_usage_user");
        builder.HasIndex(vu => vu.BookingId).HasDatabaseName("idx_voucher_usage_booking");

        // Relationships
        builder.HasOne(vu => vu.User)
            .WithMany()
            .HasForeignKey(vu => vu.UserId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(vu => vu.Booking)
            .WithMany()
            .HasForeignKey(vu => vu.BookingId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

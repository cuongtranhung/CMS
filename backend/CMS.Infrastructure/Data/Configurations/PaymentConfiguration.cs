using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using CMS.Core.Entities;
using CMS.Core.Enums;

namespace CMS.Infrastructure.Data.Configurations;

public class PaymentConfiguration : IEntityTypeConfiguration<Payment>
{
    public void Configure(EntityTypeBuilder<Payment> builder)
    {
        builder.ToTable("Payments");

        // Primary key
        builder.HasKey(p => p.Id);

        // Properties
        builder.Property(p => p.BookingId).IsRequired(false);
        builder.Property(p => p.InvoiceId).IsRequired(false);
        builder.Property(p => p.UserId).IsRequired();
        builder.Property(p => p.Amount).HasColumnType("decimal(18,2)").IsRequired();
        builder.Property(p => p.Method).HasConversion<int>().IsRequired();
        builder.Property(p => p.Status).HasConversion<int>().IsRequired();
        builder.Property(p => p.TransactionId).HasMaxLength(255);
        builder.Property(p => p.GatewayResponse).HasMaxLength(1000);
        builder.Property(p => p.PaidAt);
        builder.Property(p => p.Notes).HasMaxLength(500);

        // BaseEntity properties
        builder.Property(p => p.CreatedAt).IsRequired();
        builder.Property(p => p.UpdatedAt).IsRequired();
        builder.Property(p => p.CreatedBy);
        builder.Property(p => p.UpdatedBy);
        builder.Property(p => p.DeletedAt);
        builder.Property(p => p.IsDeleted).IsRequired().HasDefaultValue(false);

        // Relationships
        builder.HasOne(p => p.Booking)
            .WithMany()
            .HasForeignKey(p => p.BookingId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(p => p.Invoice)
            .WithMany(i => i.Payments)
            .HasForeignKey(p => p.InvoiceId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(p => p.User)
            .WithMany()
            .HasForeignKey(p => p.UserId)
            .OnDelete(DeleteBehavior.Restrict);

        // Indexes
        builder.HasIndex(p => p.BookingId);
        builder.HasIndex(p => p.InvoiceId);
        builder.HasIndex(p => p.UserId);
        builder.HasIndex(p => p.TransactionId);
        builder.HasIndex(p => p.Status);
        builder.HasIndex(p => p.CreatedAt);
        builder.HasIndex(p => new { p.IsDeleted, p.Status });
    }
}

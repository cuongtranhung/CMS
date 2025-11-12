using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using CMS.Core.Entities;

namespace CMS.Infrastructure.Data.Configurations;

public class RefundConfiguration : IEntityTypeConfiguration<Refund>
{
    public void Configure(EntityTypeBuilder<Refund> builder)
    {
        builder.ToTable("Refunds");

        // Primary key
        builder.HasKey(r => r.Id);

        // Properties
        builder.Property(r => r.PaymentId).IsRequired();
        builder.Property(r => r.OriginalAmount).HasColumnType("decimal(18,2)").IsRequired();
        builder.Property(r => r.RefundAmount).HasColumnType("decimal(18,2)").IsRequired();
        builder.Property(r => r.RefundFee).HasColumnType("decimal(18,2)").IsRequired().HasDefaultValue(0);
        builder.Property(r => r.Reason).HasMaxLength(500).IsRequired();
        builder.Property(r => r.ApprovedBy).HasMaxLength(255);
        builder.Property(r => r.ApprovedAt);
        builder.Property(r => r.ProcessedBy).HasMaxLength(255);
        builder.Property(r => r.ProcessedAt);
        builder.Property(r => r.TransactionId).HasMaxLength(255);
        builder.Property(r => r.GatewayResponse).HasMaxLength(1000);
        builder.Property(r => r.Notes).HasMaxLength(500);

        // BaseEntity properties
        builder.Property(r => r.CreatedAt).IsRequired();
        builder.Property(r => r.UpdatedAt).IsRequired();
        builder.Property(r => r.CreatedBy);
        builder.Property(r => r.UpdatedBy);
        builder.Property(r => r.DeletedAt);
        builder.Property(r => r.IsDeleted).IsRequired().HasDefaultValue(false);

        // Relationships
        builder.HasOne(r => r.Payment)
            .WithMany(p => p.Refunds)
            .HasForeignKey(r => r.PaymentId)
            .OnDelete(DeleteBehavior.Restrict);

        // Indexes
        builder.HasIndex(r => r.PaymentId);
        builder.HasIndex(r => r.TransactionId);
        builder.HasIndex(r => r.CreatedAt);
        builder.HasIndex(r => new { r.IsDeleted, r.ProcessedAt });
    }
}

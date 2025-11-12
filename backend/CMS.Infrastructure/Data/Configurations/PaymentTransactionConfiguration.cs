using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using CMS.Core.Entities;

namespace CMS.Infrastructure.Data.Configurations;

public class PaymentTransactionConfiguration : IEntityTypeConfiguration<PaymentTransaction>
{
    public void Configure(EntityTypeBuilder<PaymentTransaction> builder)
    {
        builder.ToTable("payment_transactions");

        // Primary key
        builder.HasKey(pt => pt.Id);
        builder.Property(pt => pt.Id).HasColumnName("id");

        // Properties mapping to database columns (snake_case)
        builder.Property(pt => pt.TenantId).HasColumnName("tenant_id").IsRequired();
        builder.Property(pt => pt.UserId).HasColumnName("user_id").IsRequired();
        builder.Property(pt => pt.BookingId).HasColumnName("booking_id");
        builder.Property(pt => pt.TransactionCode).HasColumnName("transaction_code").HasMaxLength(50).IsRequired();
        builder.Property(pt => pt.Amount).HasColumnName("amount").HasColumnType("decimal(12,2)").IsRequired();
        builder.Property(pt => pt.PaymentMethod).HasColumnName("payment_method").HasMaxLength(50).IsRequired();
        builder.Property(pt => pt.GatewayTransactionId).HasColumnName("gateway_transaction_id").HasMaxLength(255);
        builder.Property(pt => pt.Status).HasColumnName("status").HasMaxLength(20).HasDefaultValue("pending");

        // Base entity columns
        builder.Property(pt => pt.CreatedAt).HasColumnName("created_at").IsRequired();
        builder.Property(pt => pt.UpdatedAt).HasColumnName("updated_at").IsRequired();
        builder.Property(pt => pt.DeletedAt).HasColumnName("deleted_at");

        // Ignore columns not in database
        builder.Ignore(pt => pt.CreatedBy);
        builder.Ignore(pt => pt.UpdatedBy);
        builder.Ignore(pt => pt.IsDeleted);

        // Indexes
        builder.HasIndex(pt => pt.TransactionCode).HasDatabaseName("payment_transactions_transaction_code_key").IsUnique();
        builder.HasIndex(pt => pt.TenantId).HasDatabaseName("idx_payment_transactions_tenant");
        builder.HasIndex(pt => pt.UserId).HasDatabaseName("idx_payment_transactions_user");
        builder.HasIndex(pt => pt.BookingId).HasDatabaseName("idx_payment_transactions_booking");

        // Relationships
        builder.HasOne(pt => pt.User)
            .WithMany()
            .HasForeignKey(pt => pt.UserId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(pt => pt.Booking)
            .WithMany()
            .HasForeignKey(pt => pt.BookingId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

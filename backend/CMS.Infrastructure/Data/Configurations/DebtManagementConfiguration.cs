using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using CMS.Core.Entities;

namespace CMS.Infrastructure.Data.Configurations;

public class DebtManagementConfiguration : IEntityTypeConfiguration<DebtManagement>
{
    public void Configure(EntityTypeBuilder<DebtManagement> builder)
    {
        builder.ToTable("DebtManagement");

        // Primary key
        builder.HasKey(d => d.Id);

        // Properties
        builder.Property(d => d.CustomerId).IsRequired();
        builder.Property(d => d.InvoiceId);
        builder.Property(d => d.Amount).HasColumnType("decimal(18,2)").IsRequired();
        builder.Property(d => d.PaidAmount).HasColumnType("decimal(18,2)").IsRequired().HasDefaultValue(0);
        builder.Property(d => d.DueDate).IsRequired();
        builder.Property(d => d.Status).HasConversion<int>().IsRequired();
        builder.Property(d => d.Notes).HasMaxLength(1000);
        builder.Property(d => d.LastReminderSent);
        builder.Property(d => d.ReminderCount).IsRequired().HasDefaultValue(0);
        builder.Property(d => d.PaymentPlanId).HasMaxLength(100);
        builder.Property(d => d.NumberOfInstallments);
        builder.Property(d => d.InstallmentAmount).HasColumnType("decimal(18,2)");
        builder.Property(d => d.InstallmentFrequency).HasMaxLength(50);

        // BaseEntity properties
        builder.Property(d => d.CreatedAt).IsRequired();
        builder.Property(d => d.UpdatedAt).IsRequired();
        builder.Property(d => d.CreatedBy);
        builder.Property(d => d.UpdatedBy);
        builder.Property(d => d.DeletedAt);
        builder.Property(d => d.IsDeleted).IsRequired().HasDefaultValue(false);

        // Relationships
        builder.HasOne(d => d.Customer)
            .WithMany()
            .HasForeignKey(d => d.CustomerId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(d => d.Invoice)
            .WithMany()
            .HasForeignKey(d => d.InvoiceId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasMany(d => d.Reminders)
            .WithOne(r => r.DebtManagement)
            .HasForeignKey(r => r.DebtManagementId)
            .OnDelete(DeleteBehavior.Cascade);

        // Indexes
        builder.HasIndex(d => d.CustomerId);
        builder.HasIndex(d => d.InvoiceId);
        builder.HasIndex(d => d.Status);
        builder.HasIndex(d => d.DueDate);
        builder.HasIndex(d => new { d.IsDeleted, d.Status });
        builder.HasIndex(d => new { d.CustomerId, d.Status });
    }
}

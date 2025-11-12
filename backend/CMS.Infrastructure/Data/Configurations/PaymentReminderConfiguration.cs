using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using CMS.Core.Entities;

namespace CMS.Infrastructure.Data.Configurations;

public class PaymentReminderConfiguration : IEntityTypeConfiguration<PaymentReminder>
{
    public void Configure(EntityTypeBuilder<PaymentReminder> builder)
    {
        builder.ToTable("PaymentReminders");

        // Primary key
        builder.HasKey(pr => pr.Id);

        // Properties
        builder.Property(pr => pr.DebtManagementId).IsRequired();
        builder.Property(pr => pr.Channel).HasConversion<int>().IsRequired();
        builder.Property(pr => pr.ScheduledAt).IsRequired();
        builder.Property(pr => pr.SentAt);
        builder.Property(pr => pr.IsSent).IsRequired().HasDefaultValue(false);
        builder.Property(pr => pr.RecipientEmail).HasMaxLength(255);
        builder.Property(pr => pr.RecipientPhone).HasMaxLength(20);
        builder.Property(pr => pr.Subject).HasMaxLength(255);
        builder.Property(pr => pr.Message).HasMaxLength(2000);
        builder.Property(pr => pr.ResponseStatus).HasMaxLength(50);
        builder.Property(pr => pr.ErrorMessage).HasMaxLength(1000);
        builder.Property(pr => pr.RetryCount).IsRequired().HasDefaultValue(0);

        // BaseEntity properties
        builder.Property(pr => pr.CreatedAt).IsRequired();
        builder.Property(pr => pr.UpdatedAt).IsRequired();
        builder.Property(pr => pr.CreatedBy);
        builder.Property(pr => pr.UpdatedBy);
        builder.Property(pr => pr.DeletedAt);
        builder.Property(pr => pr.IsDeleted).IsRequired().HasDefaultValue(false);

        // Relationships
        builder.HasOne(pr => pr.DebtManagement)
            .WithMany(d => d.Reminders)
            .HasForeignKey(pr => pr.DebtManagementId)
            .OnDelete(DeleteBehavior.Cascade);

        // Indexes
        builder.HasIndex(pr => pr.DebtManagementId);
        builder.HasIndex(pr => pr.ScheduledAt);
        builder.HasIndex(pr => pr.IsSent);
        builder.HasIndex(pr => new { pr.IsSent, pr.ScheduledAt });
    }
}

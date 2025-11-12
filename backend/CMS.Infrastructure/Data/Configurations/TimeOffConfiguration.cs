using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using CMS.Core.Entities;

namespace CMS.Infrastructure.Data.Configurations;

public class TimeOffConfiguration : IEntityTypeConfiguration<TimeOff>
{
    public void Configure(EntityTypeBuilder<TimeOff> builder)
    {
        builder.ToTable("time_offs");
        builder.HasKey(t => t.Id);

        builder.Property(t => t.TenantId).HasColumnName("tenant_id");
        builder.Property(t => t.StaffId).HasColumnName("staff_id");
        builder.Property(t => t.Type).HasColumnName("type").HasConversion<string>();
        builder.Property(t => t.Status).HasColumnName("status").HasConversion<string>();
        builder.Property(t => t.StartDate).HasColumnName("start_date");
        builder.Property(t => t.EndDate).HasColumnName("end_date");
        builder.Property(t => t.TotalDays).HasColumnName("total_days");
        builder.Property(t => t.Reason).HasColumnName("reason");
        builder.Property(t => t.ApprovedBy).HasColumnName("approved_by");
        builder.Property(t => t.ApprovedAt).HasColumnName("approved_at");
        builder.Property(t => t.RejectionReason).HasColumnName("rejection_reason");

        builder.Property(t => t.CreatedAt).HasColumnName("created_at");
        builder.Property(t => t.UpdatedAt).HasColumnName("updated_at");
        builder.Property(t => t.DeletedAt).HasColumnName("deleted_at");

        builder.Ignore(t => t.CreatedBy);
        builder.Ignore(t => t.UpdatedBy);
        builder.Ignore(t => t.IsDeleted);

        // Relationships
        builder.HasOne(t => t.Staff)
            .WithMany(s => s.TimeOffs)
            .HasForeignKey(t => t.StaffId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(t => t.Approver)
            .WithMany()
            .HasForeignKey(t => t.ApprovedBy)
            .OnDelete(DeleteBehavior.SetNull);
    }
}

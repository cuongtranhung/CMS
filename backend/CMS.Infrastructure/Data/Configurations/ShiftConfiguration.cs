using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using CMS.Core.Entities;

namespace CMS.Infrastructure.Data.Configurations;

public class ShiftConfiguration : IEntityTypeConfiguration<Shift>
{
    public void Configure(EntityTypeBuilder<Shift> builder)
    {
        builder.ToTable("shifts");
        builder.HasKey(s => s.Id);

        builder.Property(s => s.TenantId).HasColumnName("tenant_id");
        builder.Property(s => s.VenueId).HasColumnName("venue_id");
        builder.Property(s => s.StaffId).HasColumnName("staff_id");
        builder.Property(s => s.ShiftDate).HasColumnName("shift_date");
        builder.Property(s => s.ShiftType).HasColumnName("shift_type").HasConversion<string>();
        builder.Property(s => s.StartTime).HasColumnName("start_time");
        builder.Property(s => s.EndTime).HasColumnName("end_time");
        builder.Property(s => s.Notes).HasColumnName("notes");

        builder.Property(s => s.CreatedAt).HasColumnName("created_at");
        builder.Property(s => s.UpdatedAt).HasColumnName("updated_at");
        builder.Property(s => s.DeletedAt).HasColumnName("deleted_at");

        builder.Ignore(s => s.CreatedBy);
        builder.Ignore(s => s.UpdatedBy);
        builder.Ignore(s => s.IsDeleted);
    }
}

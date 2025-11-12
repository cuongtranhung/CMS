using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using CMS.Core.Entities;

namespace CMS.Infrastructure.Data.Configurations;

public class StaffConfiguration : IEntityTypeConfiguration<Staff>
{
    public void Configure(EntityTypeBuilder<Staff> builder)
    {
        builder.ToTable("staff");

        builder.HasKey(s => s.Id);
        builder.Property(s => s.Id).HasColumnName("id");

        builder.Property(s => s.TenantId).HasColumnName("tenant_id").IsRequired();
        builder.Property(s => s.UserId).HasColumnName("user_id");
        builder.Property(s => s.VenueId).HasColumnName("venue_id");
        builder.Property(s => s.EmployeeCode).HasColumnName("employee_code").HasMaxLength(50);
        builder.Property(s => s.FirstName).HasColumnName("first_name").HasMaxLength(100);
        builder.Property(s => s.LastName).HasColumnName("last_name").HasMaxLength(100);
        builder.Property(s => s.Email).HasColumnName("email").HasMaxLength(255);
        builder.Property(s => s.Phone).HasColumnName("phone").HasMaxLength(20);
        builder.Property(s => s.Role).HasColumnName("role").HasConversion<string>();
        builder.Property(s => s.Status).HasColumnName("status").HasMaxLength(20);
        builder.Property(s => s.HireDate).HasColumnName("hire_date");
        builder.Property(s => s.TerminationDate).HasColumnName("termination_date");
        builder.Property(s => s.BaseSalary).HasColumnName("base_salary").HasColumnType("decimal(12,2)");
        builder.Property(s => s.CommissionRate).HasColumnName("commission_rate").HasColumnType("decimal(5,4)");
        builder.Property(s => s.PaymentMethod).HasColumnName("payment_method").HasMaxLength(50);
        builder.Property(s => s.DateOfBirth).HasColumnName("date_of_birth");
        builder.Property(s => s.Gender).HasColumnName("gender").HasMaxLength(10);
        builder.Property(s => s.Address).HasColumnName("address");
        builder.Property(s => s.EmergencyContact).HasColumnName("emergency_contact");
        builder.Property(s => s.EmergencyPhone).HasColumnName("emergency_phone");
        builder.Property(s => s.Permissions).HasColumnName("permissions");
        builder.Property(s => s.PerformanceRating).HasColumnName("performance_rating").HasColumnType("decimal(2,1)");
        builder.Property(s => s.LastReviewDate).HasColumnName("last_review_date");
        builder.Property(s => s.LastLocationLat).HasColumnName("last_location_lat");
        builder.Property(s => s.LastLocationLng).HasColumnName("last_location_lng");

        builder.Property(s => s.CreatedAt).HasColumnName("created_at");
        builder.Property(s => s.UpdatedAt).HasColumnName("updated_at");
        builder.Property(s => s.DeletedAt).HasColumnName("deleted_at");

        builder.Ignore(s => s.CreatedBy);
        builder.Ignore(s => s.UpdatedBy);
        builder.Ignore(s => s.IsDeleted);
        builder.Ignore(s => s.FullName);

        // Relationships
        builder.HasOne(s => s.User)
            .WithMany()
            .HasForeignKey(s => s.UserId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasOne(s => s.Venue)
            .WithMany()
            .HasForeignKey(s => s.VenueId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasMany(s => s.Shifts)
            .WithOne(sh => sh.Staff)
            .HasForeignKey(sh => sh.StaffId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasMany(s => s.Attendances)
            .WithOne(a => a.Staff)
            .HasForeignKey(a => a.StaffId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasMany(s => s.TimeOffs)
            .WithOne(t => t.Staff)
            .HasForeignKey(t => t.StaffId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasMany(s => s.Payrolls)
            .WithOne(p => p.Staff)
            .HasForeignKey(p => p.StaffId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

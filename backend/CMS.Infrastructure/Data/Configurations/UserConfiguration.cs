using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using CMS.Core.Entities;

namespace CMS.Infrastructure.Data.Configurations;

public class UserConfiguration : IEntityTypeConfiguration<User>
{
    public void Configure(EntityTypeBuilder<User> builder)
    {
        builder.ToTable("users");

        // Primary key
        builder.HasKey(u => u.Id);
        builder.Property(u => u.Id).HasColumnName("id");

        // Properties mapping to database columns (snake_case)
        builder.Property(u => u.TenantId).HasColumnName("tenant_id").IsRequired();
        builder.Property(u => u.Email).HasColumnName("email").HasMaxLength(255).IsRequired();
        builder.Property(u => u.Phone).HasColumnName("phone").HasMaxLength(20);
        builder.Property(u => u.PasswordHash).HasColumnName("password_hash").HasMaxLength(255).IsRequired();
        builder.Property(u => u.FirstName).HasColumnName("first_name").HasMaxLength(100).IsRequired();
        builder.Property(u => u.LastName).HasColumnName("last_name").HasMaxLength(100).IsRequired();
        builder.Property(u => u.DateOfBirth).HasColumnName("date_of_birth");
        builder.Property(u => u.Gender).HasColumnName("gender").HasMaxLength(10);
        builder.Property(u => u.SkillLevel).HasColumnName("skill_level").HasColumnType("decimal(2,1)");
        builder.Property(u => u.Status).HasColumnName("status").HasMaxLength(20).HasDefaultValue("active");

        // Base entity columns
        builder.Property(u => u.CreatedAt).HasColumnName("created_at").IsRequired();
        builder.Property(u => u.UpdatedAt).HasColumnName("updated_at").IsRequired();
        builder.Property(u => u.DeletedAt).HasColumnName("deleted_at");

        // Ignore columns not in database
        builder.Ignore(u => u.CreatedBy);
        builder.Ignore(u => u.UpdatedBy);
        builder.Ignore(u => u.IsDeleted);

        // Ignore computed property
        builder.Ignore(u => u.FullName);

        // Indexes
        builder.HasIndex(u => new { u.TenantId, u.Email }).HasDatabaseName("users_tenant_id_email_key").IsUnique();
        builder.HasIndex(u => u.TenantId).HasDatabaseName("idx_users_tenant");
    }
}

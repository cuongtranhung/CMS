using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using CMS.Core.Entities;

namespace CMS.Infrastructure.Data.Configurations;

public class TenantConfiguration : IEntityTypeConfiguration<Tenant>
{
    public void Configure(EntityTypeBuilder<Tenant> builder)
    {
        builder.ToTable("tenants");

        // Primary key
        builder.HasKey(t => t.Id);
        builder.Property(t => t.Id).HasColumnName("id");

        // Properties mapping to database columns (snake_case)
        builder.Property(t => t.Name).HasColumnName("name").HasMaxLength(255).IsRequired();
        builder.Property(t => t.Slug).HasColumnName("slug").HasMaxLength(100).IsRequired();
        builder.Property(t => t.CompanyName).HasColumnName("company_name").HasMaxLength(255).IsRequired();
        builder.Property(t => t.OwnerEmail).HasColumnName("owner_email").HasMaxLength(255).IsRequired();
        builder.Property(t => t.SubscriptionStatus).HasColumnName("subscription_status").HasMaxLength(20).HasDefaultValue("trial");
        builder.Property(t => t.MaxVenues).HasColumnName("max_venues").HasDefaultValue(1);

        // Base entity columns
        builder.Property(t => t.CreatedAt).HasColumnName("created_at").IsRequired();
        builder.Property(t => t.UpdatedAt).HasColumnName("updated_at").IsRequired();
        builder.Property(t => t.DeletedAt).HasColumnName("deleted_at");

        // Ignore columns not in database
        builder.Ignore(t => t.CreatedBy);
        builder.Ignore(t => t.UpdatedBy);
        builder.Ignore(t => t.IsDeleted);

        // Indexes
        builder.HasIndex(t => t.Slug).HasDatabaseName("tenants_slug_key").IsUnique();
        builder.HasIndex(t => t.OwnerEmail).HasDatabaseName("tenants_owner_email_key").IsUnique();

        // Relationships
        builder.HasMany(t => t.Venues)
            .WithOne()
            .HasForeignKey(v => v.TenantId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasMany(t => t.Users)
            .WithOne()
            .HasForeignKey(u => u.TenantId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

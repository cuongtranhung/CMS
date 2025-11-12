using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using CMS.Core.Entities;

namespace CMS.Infrastructure.Data.Configurations;

public class MembershipConfiguration : IEntityTypeConfiguration<Membership>
{
    public void Configure(EntityTypeBuilder<Membership> builder)
    {
        builder.ToTable("Memberships");

        // Primary key
        builder.HasKey(m => m.Id);

        // Properties
        builder.Property(m => m.UserId).IsRequired();
        builder.Property(m => m.MembershipPlanId).IsRequired();
        builder.Property(m => m.StartDate).IsRequired();
        builder.Property(m => m.EndDate).IsRequired();
        builder.Property(m => m.Status).HasConversion<int>().IsRequired();
        builder.Property(m => m.LoyaltyPoints).IsRequired().HasDefaultValue(0);
        builder.Property(m => m.TotalSpent).HasColumnType("decimal(18,2)").IsRequired().HasDefaultValue(0);
        builder.Property(m => m.AutoRenew).IsRequired().HasDefaultValue(false);
        builder.Property(m => m.TotalFreezeDaysUsed).IsRequired().HasDefaultValue(0);
        builder.Property(m => m.FreezeStartDate);
        builder.Property(m => m.FreezeEndDate);
        builder.Property(m => m.FreezeReason).HasMaxLength(500);
        builder.Property(m => m.GuestPassesUsed).IsRequired().HasDefaultValue(0);
        builder.Property(m => m.BookingsMade).IsRequired().HasDefaultValue(0);
        builder.Property(m => m.TotalSavings).HasColumnType("decimal(18,2)").IsRequired().HasDefaultValue(0);

        // BaseEntity properties
        builder.Property(m => m.CreatedAt).IsRequired();
        builder.Property(m => m.UpdatedAt).IsRequired();
        builder.Property(m => m.CreatedBy);
        builder.Property(m => m.UpdatedBy);
        builder.Property(m => m.DeletedAt);
        builder.Property(m => m.IsDeleted).IsRequired().HasDefaultValue(false);

        // Relationships
        builder.HasOne(m => m.User)
            .WithMany()
            .HasForeignKey(m => m.UserId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(m => m.Plan)
            .WithMany(p => p.Memberships)
            .HasForeignKey(m => m.MembershipPlanId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasMany(m => m.FreezeRequests)
            .WithOne(fr => fr.Membership)
            .HasForeignKey(fr => fr.MembershipId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasMany(m => m.Upgrades)
            .WithOne(u => u.Membership)
            .HasForeignKey(u => u.MembershipId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasMany(m => m.UsageLogs)
            .WithOne(ul => ul.Membership)
            .HasForeignKey(ul => ul.MembershipId)
            .OnDelete(DeleteBehavior.Cascade);

        // Indexes
        builder.HasIndex(m => m.UserId);
        builder.HasIndex(m => m.MembershipPlanId);
        builder.HasIndex(m => m.Status);
        builder.HasIndex(m => m.StartDate);
        builder.HasIndex(m => m.EndDate);
        builder.HasIndex(m => new { m.IsDeleted, m.Status });
        builder.HasIndex(m => new { m.UserId, m.Status });
    }
}

public class MembershipPlanConfiguration : IEntityTypeConfiguration<MembershipPlan>
{
    public void Configure(EntityTypeBuilder<MembershipPlan> builder)
    {
        builder.ToTable("MembershipPlans");

        // Primary key
        builder.HasKey(mp => mp.Id);

        // Properties
        builder.Property(mp => mp.Name).HasMaxLength(200).IsRequired();
        builder.Property(mp => mp.Description).HasMaxLength(1000).IsRequired();
        builder.Property(mp => mp.Type).HasConversion<int>().IsRequired();
        builder.Property(mp => mp.Tier).HasConversion<int>().IsRequired();
        builder.Property(mp => mp.Price).HasColumnType("decimal(18,2)").IsRequired();
        builder.Property(mp => mp.DurationDays).IsRequired();
        builder.Property(mp => mp.DiscountPercentage).IsRequired().HasDefaultValue(0);
        builder.Property(mp => mp.MaxGuestPasses).IsRequired().HasDefaultValue(0);
        builder.Property(mp => mp.MaxFreezeDays).IsRequired().HasDefaultValue(0);
        builder.Property(mp => mp.Benefits).HasMaxLength(2000);
        builder.Property(mp => mp.IsActive).IsRequired().HasDefaultValue(true);
        builder.Property(mp => mp.DisplayOrder).IsRequired().HasDefaultValue(0);

        // BaseEntity properties
        builder.Property(mp => mp.CreatedAt).IsRequired();
        builder.Property(mp => mp.UpdatedAt).IsRequired();
        builder.Property(mp => mp.CreatedBy);
        builder.Property(mp => mp.UpdatedBy);
        builder.Property(mp => mp.DeletedAt);
        builder.Property(mp => mp.IsDeleted).IsRequired().HasDefaultValue(false);

        // Relationships
        builder.HasMany(mp => mp.Memberships)
            .WithOne(m => m.Plan)
            .HasForeignKey(m => m.MembershipPlanId)
            .OnDelete(DeleteBehavior.Restrict);

        // Indexes
        builder.HasIndex(mp => mp.Type);
        builder.HasIndex(mp => mp.Tier);
        builder.HasIndex(mp => mp.IsActive);
        builder.HasIndex(mp => mp.DisplayOrder);
        builder.HasIndex(mp => new { mp.IsDeleted, mp.IsActive });
    }
}

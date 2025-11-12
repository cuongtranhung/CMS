using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using CMS.Core.Entities;

namespace CMS.Infrastructure.Data.Configurations;

public class MembershipUpgradeConfiguration : IEntityTypeConfiguration<MembershipUpgrade>
{
    public void Configure(EntityTypeBuilder<MembershipUpgrade> builder)
    {
        builder.ToTable("MembershipUpgrades");

        // Primary key
        builder.HasKey(u => u.Id);

        // Properties
        builder.Property(u => u.MembershipId).IsRequired();
        builder.Property(u => u.OldPlanId).IsRequired();
        builder.Property(u => u.NewPlanId).IsRequired();
        builder.Property(u => u.Type).HasConversion<int>().IsRequired();
        builder.Property(u => u.EffectiveDate).IsRequired();
        builder.Property(u => u.OldPlanPrice).HasColumnType("decimal(18,2)").IsRequired();
        builder.Property(u => u.NewPlanPrice).HasColumnType("decimal(18,2)").IsRequired();
        builder.Property(u => u.DaysRemaining).IsRequired();
        builder.Property(u => u.ProratedAmount).HasColumnType("decimal(18,2)").IsRequired();
        builder.Property(u => u.AmountDue).HasColumnType("decimal(18,2)").IsRequired();
        builder.Property(u => u.CreditAmount).HasColumnType("decimal(18,2)").IsRequired();
        builder.Property(u => u.IsPaid).IsRequired().HasDefaultValue(false);
        builder.Property(u => u.PaymentId);
        builder.Property(u => u.Notes).HasMaxLength(500);

        // BaseEntity properties
        builder.Property(u => u.CreatedAt).IsRequired();
        builder.Property(u => u.UpdatedAt).IsRequired();
        builder.Property(u => u.CreatedBy);
        builder.Property(u => u.UpdatedBy);
        builder.Property(u => u.DeletedAt);
        builder.Property(u => u.IsDeleted).IsRequired().HasDefaultValue(false);

        // Relationships
        builder.HasOne(u => u.Membership)
            .WithMany(m => m.Upgrades)
            .HasForeignKey(u => u.MembershipId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(u => u.OldPlan)
            .WithMany()
            .HasForeignKey(u => u.OldPlanId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(u => u.NewPlan)
            .WithMany()
            .HasForeignKey(u => u.NewPlanId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(u => u.Payment)
            .WithMany()
            .HasForeignKey(u => u.PaymentId)
            .OnDelete(DeleteBehavior.SetNull);

        // Indexes
        builder.HasIndex(u => u.MembershipId);
        builder.HasIndex(u => u.EffectiveDate);
        builder.HasIndex(u => u.Type);
        builder.HasIndex(u => u.IsPaid);
        builder.HasIndex(u => new { u.IsDeleted, u.IsPaid });
    }
}

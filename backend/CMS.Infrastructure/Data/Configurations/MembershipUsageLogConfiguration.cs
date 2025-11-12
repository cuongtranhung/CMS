using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using CMS.Core.Entities;

namespace CMS.Infrastructure.Data.Configurations;

public class MembershipUsageLogConfiguration : IEntityTypeConfiguration<MembershipUsageLog>
{
    public void Configure(EntityTypeBuilder<MembershipUsageLog> builder)
    {
        builder.ToTable("MembershipUsageLogs");

        // Primary key
        builder.HasKey(ul => ul.Id);

        // Properties
        builder.Property(ul => ul.MembershipId).IsRequired();
        builder.Property(ul => ul.Type).HasConversion<int>().IsRequired();
        builder.Property(ul => ul.ActivityDate).IsRequired();
        builder.Property(ul => ul.Description).HasMaxLength(500).IsRequired();
        builder.Property(ul => ul.RelatedBookingId);
        builder.Property(ul => ul.RelatedUpgradeId);
        builder.Property(ul => ul.RelatedFreezeRequestId);
        builder.Property(ul => ul.DiscountApplied).HasColumnType("decimal(18,2)");
        builder.Property(ul => ul.SavingsAmount).HasColumnType("decimal(18,2)");
        builder.Property(ul => ul.PointsEarned);
        builder.Property(ul => ul.PointsRedeemed);
        builder.Property(ul => ul.Metadata).HasMaxLength(2000);

        // BaseEntity properties
        builder.Property(ul => ul.CreatedAt).IsRequired();
        builder.Property(ul => ul.UpdatedAt).IsRequired();
        builder.Property(ul => ul.CreatedBy);
        builder.Property(ul => ul.UpdatedBy);
        builder.Property(ul => ul.DeletedAt);
        builder.Property(ul => ul.IsDeleted).IsRequired().HasDefaultValue(false);

        // Relationships
        builder.HasOne(ul => ul.Membership)
            .WithMany(m => m.UsageLogs)
            .HasForeignKey(ul => ul.MembershipId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(ul => ul.RelatedBooking)
            .WithMany()
            .HasForeignKey(ul => ul.RelatedBookingId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasOne(ul => ul.RelatedUpgrade)
            .WithMany()
            .HasForeignKey(ul => ul.RelatedUpgradeId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasOne(ul => ul.RelatedFreezeRequest)
            .WithMany()
            .HasForeignKey(ul => ul.RelatedFreezeRequestId)
            .OnDelete(DeleteBehavior.SetNull);

        // Indexes
        builder.HasIndex(ul => ul.MembershipId);
        builder.HasIndex(ul => ul.Type);
        builder.HasIndex(ul => ul.ActivityDate);
        builder.HasIndex(ul => ul.RelatedBookingId);
        builder.HasIndex(ul => new { ul.MembershipId, ul.ActivityDate });
        builder.HasIndex(ul => new { ul.IsDeleted, ul.Type });
    }
}

using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using CMS.Core.Entities;

namespace CMS.Infrastructure.Data.Configurations;

public class MembershipFreezeRequestConfiguration : IEntityTypeConfiguration<MembershipFreezeRequest>
{
    public void Configure(EntityTypeBuilder<MembershipFreezeRequest> builder)
    {
        builder.ToTable("MembershipFreezeRequests");

        // Primary key
        builder.HasKey(fr => fr.Id);

        // Properties
        builder.Property(fr => fr.MembershipId).IsRequired();
        builder.Property(fr => fr.RequestedStartDate).IsRequired();
        builder.Property(fr => fr.RequestedEndDate).IsRequired();
        builder.Property(fr => fr.FreezeDays).IsRequired();
        builder.Property(fr => fr.Reason).HasMaxLength(500).IsRequired();
        builder.Property(fr => fr.Status).HasConversion<int>().IsRequired();
        builder.Property(fr => fr.ReviewedBy);
        builder.Property(fr => fr.ReviewedAt);
        builder.Property(fr => fr.ReviewNotes).HasMaxLength(500);
        builder.Property(fr => fr.ActualStartDate);
        builder.Property(fr => fr.ActualEndDate);

        // BaseEntity properties
        builder.Property(fr => fr.CreatedAt).IsRequired();
        builder.Property(fr => fr.UpdatedAt).IsRequired();
        builder.Property(fr => fr.CreatedBy);
        builder.Property(fr => fr.UpdatedBy);
        builder.Property(fr => fr.DeletedAt);
        builder.Property(fr => fr.IsDeleted).IsRequired().HasDefaultValue(false);

        // Relationships
        builder.HasOne(fr => fr.Membership)
            .WithMany(m => m.FreezeRequests)
            .HasForeignKey(fr => fr.MembershipId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(fr => fr.Reviewer)
            .WithMany()
            .HasForeignKey(fr => fr.ReviewedBy)
            .OnDelete(DeleteBehavior.SetNull);

        // Indexes
        builder.HasIndex(fr => fr.MembershipId);
        builder.HasIndex(fr => fr.Status);
        builder.HasIndex(fr => fr.RequestedStartDate);
        builder.HasIndex(fr => new { fr.IsDeleted, fr.Status });
    }
}

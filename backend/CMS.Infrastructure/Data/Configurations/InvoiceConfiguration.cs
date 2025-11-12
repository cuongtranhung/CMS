using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using CMS.Core.Entities;

namespace CMS.Infrastructure.Data.Configurations;

public class InvoiceConfiguration : IEntityTypeConfiguration<Invoice>
{
    public void Configure(EntityTypeBuilder<Invoice> builder)
    {
        builder.ToTable("Invoices");

        // Primary key
        builder.HasKey(i => i.Id);

        // Properties
        builder.Property(i => i.InvoiceNumber).HasMaxLength(50).IsRequired();
        builder.Property(i => i.CustomerId).IsRequired();
        builder.Property(i => i.InvoiceDate).IsRequired();
        builder.Property(i => i.DueDate).IsRequired();
        builder.Property(i => i.SubTotal).HasColumnType("decimal(18,2)").IsRequired();
        builder.Property(i => i.VatRate).HasColumnType("decimal(5,2)").IsRequired().HasDefaultValue(0.10m);
        builder.Property(i => i.VatAmount).HasColumnType("decimal(18,2)").IsRequired();
        builder.Property(i => i.TotalAmount).HasColumnType("decimal(18,2)").IsRequired();
        builder.Property(i => i.PaidAmount).HasColumnType("decimal(18,2)").IsRequired().HasDefaultValue(0);
        builder.Property(i => i.Status).HasConversion<int>().IsRequired();
        builder.Property(i => i.Notes).HasMaxLength(1000);
        builder.Property(i => i.SentAt);
        builder.Property(i => i.PaidAt);

        // BaseEntity properties
        builder.Property(i => i.CreatedAt).IsRequired();
        builder.Property(i => i.UpdatedAt).IsRequired();
        builder.Property(i => i.CreatedBy);
        builder.Property(i => i.UpdatedBy);
        builder.Property(i => i.DeletedAt);
        builder.Property(i => i.IsDeleted).IsRequired().HasDefaultValue(false);

        // Relationships
        builder.HasOne(i => i.Customer)
            .WithMany()
            .HasForeignKey(i => i.CustomerId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasMany(i => i.LineItems)
            .WithOne(li => li.Invoice)
            .HasForeignKey(li => li.InvoiceId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasMany(i => i.Payments)
            .WithOne(p => p.Invoice)
            .HasForeignKey(p => p.InvoiceId)
            .OnDelete(DeleteBehavior.Restrict);

        // Indexes
        builder.HasIndex(i => i.InvoiceNumber).IsUnique();
        builder.HasIndex(i => i.CustomerId);
        builder.HasIndex(i => i.Status);
        builder.HasIndex(i => i.DueDate);
        builder.HasIndex(i => i.InvoiceDate);
        builder.HasIndex(i => new { i.IsDeleted, i.Status });
    }
}

public class InvoiceItemConfiguration : IEntityTypeConfiguration<InvoiceItem>
{
    public void Configure(EntityTypeBuilder<InvoiceItem> builder)
    {
        builder.ToTable("InvoiceItems");

        // Primary key
        builder.HasKey(ii => ii.Id);

        // Properties
        builder.Property(ii => ii.InvoiceId).IsRequired();
        builder.Property(ii => ii.Description).HasMaxLength(500).IsRequired();
        builder.Property(ii => ii.Quantity).IsRequired();
        builder.Property(ii => ii.UnitPrice).HasColumnType("decimal(18,2)").IsRequired();
        builder.Property(ii => ii.Amount).HasColumnType("decimal(18,2)").IsRequired();
        builder.Property(ii => ii.BookingId);

        // BaseEntity properties
        builder.Property(ii => ii.CreatedAt).IsRequired();
        builder.Property(ii => ii.UpdatedAt).IsRequired();
        builder.Property(ii => ii.CreatedBy);
        builder.Property(ii => ii.UpdatedBy);
        builder.Property(ii => ii.DeletedAt);
        builder.Property(ii => ii.IsDeleted).IsRequired().HasDefaultValue(false);

        // Relationships
        builder.HasOne(ii => ii.Invoice)
            .WithMany(i => i.LineItems)
            .HasForeignKey(ii => ii.InvoiceId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(ii => ii.Booking)
            .WithMany()
            .HasForeignKey(ii => ii.BookingId)
            .OnDelete(DeleteBehavior.SetNull);

        // Indexes
        builder.HasIndex(ii => ii.InvoiceId);
        builder.HasIndex(ii => ii.BookingId);
    }
}

using Microsoft.EntityFrameworkCore;
using CMS.Core.Entities;

namespace CMS.Infrastructure.Data;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public DbSet<Venue> Venues { get; set; }
    public DbSet<Court> Courts { get; set; }
    public DbSet<User> Users { get; set; }
    public DbSet<Booking> Bookings { get; set; }
    public DbSet<Payment> Payments { get; set; }
    public DbSet<Membership> Memberships { get; set; }
    public DbSet<MembershipPlan> MembershipPlans { get; set; }

    // Staff Management
    public DbSet<Staff> Staff { get; set; }
    public DbSet<Shift> Shifts { get; set; }
    public DbSet<Attendance> Attendances { get; set; }
    public DbSet<TimeOff> TimeOffs { get; set; }
    public DbSet<Payroll> Payrolls { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Apply configurations
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(ApplicationDbContext).Assembly);

        // Configure PostgreSQL naming convention (lowercase table names)
        foreach (var entity in modelBuilder.Model.GetEntityTypes())
        {
            // Convert table names to lowercase
            if (entity.GetTableName() != null)
            {
                entity.SetTableName(entity.GetTableName()!.ToLowerInvariant());
            }

            // Convert column names to snake_case (already handled in UserConfiguration)
        }

        // Global query filter for soft delete
        // Note: Venue, Court, and User use deleted_at (configured in their respective Configuration classes)
        // Other entities use IsDeleted
        modelBuilder.Entity<Booking>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<Payment>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<Membership>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<MembershipPlan>().HasQueryFilter(e => !e.IsDeleted);

        // Staff Management entities use IsDeleted
        modelBuilder.Entity<Staff>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<Shift>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<Attendance>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<TimeOff>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<Payroll>().HasQueryFilter(e => !e.IsDeleted);
    }

    public override int SaveChanges()
    {
        UpdateTimestamps();
        return base.SaveChanges();
    }

    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        UpdateTimestamps();
        return base.SaveChangesAsync(cancellationToken);
    }

    private void UpdateTimestamps()
    {
        var entries = ChangeTracker.Entries()
            .Where(e => e.Entity is BaseEntity && (e.State == EntityState.Added || e.State == EntityState.Modified));

        foreach (var entry in entries)
        {
            var entity = (BaseEntity)entry.Entity;

            if (entry.State == EntityState.Added)
            {
                entity.CreatedAt = DateTime.UtcNow;
            }

            entity.UpdatedAt = DateTime.UtcNow;
        }
    }
}

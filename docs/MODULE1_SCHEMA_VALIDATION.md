# Module 1: Court Management - Schema Validation

**Date**: November 11, 2025
**Status**: ⚠️ Schema Mismatch Found

---

## 📊 SCHEMA COMPARISON

### Court Entity vs Database Table

#### Court.cs Entity Properties
```csharp
public Guid VenueId { get; set; }
public string Name { get; set; }
public string CourtNumber { get; set; }
public CourtType Type { get; set; }        // Enum: Pickleball=1, Tennis=2
public SurfaceType Surface { get; set; }    // Enum: Indoor=1, Outdoor=2, Covered=3
public CourtStatus Status { get; set; }     // Enum: Available=1, Occupied=2, etc.
public bool HasLighting { get; set; }
public bool IsIndoor { get; set; }
public int MaxPlayers { get; set; }
public string? Features { get; set; }
```

#### Database Table: courts
```sql
tenant_id UUID NOT NULL
venue_id UUID NOT NULL
name VARCHAR(100) NOT NULL
display_order INTEGER DEFAULT 0
sport_type VARCHAR(20) NOT NULL             -- 'pickleball', 'tennis', 'badminton'
court_surface VARCHAR(50)
status VARCHAR(20) DEFAULT 'available'       -- 'available', 'occupied', etc.
base_price_peak NUMERIC(10,2)
base_price_offpeak NUMERIC(10,2)
is_publicly_bookable BOOLEAN DEFAULT true
public_display_name VARCHAR(255)
public_description TEXT
```

---

## ⚠️ MISMATCHES FOUND

### Missing in Entity (Need to Add)
1. ❌ `TenantId` - Required by database
2. ❌ `DisplayOrder` - For sorting courts
3. ❌ `BasePricePeak` - Peak hour pricing
4. ❌ `BasePriceOffPeak` - Off-peak pricing
5. ❌ `IsPubliclyBookable` - Public booking flag
6. ❌ `PublicDisplayName` - Display name for public
7. ❌ `PublicDescription` - Description for public

### Missing in Database (Need to Add or Map)
1. ❌ `CourtNumber` - Not in database (can use display_order?)
2. ❌ `HasLighting` - Feature flag
3. ❌ `IsIndoor` - Feature flag
4. ❌ `MaxPlayers` - Capacity
5. ❌ `Features` - JSON features

### Type Mismatches
1. ⚠️ `Type` (C# enum) vs `sport_type` (VARCHAR)
   - Entity: CourtType enum (1, 2)
   - Database: String ('pickleball', 'tennis', 'badminton')

2. ⚠️ `Surface` (C# enum) vs `court_surface` (VARCHAR)
   - Entity: SurfaceType enum (1, 2, 3)
   - Database: String value

3. ⚠️ `Status` (C# enum) vs `status` (VARCHAR)
   - Entity: CourtStatus enum (1, 2, 3, 4)
   - Database: String ('available', 'occupied', 'maintenance', 'reserved')

---

## 🔧 SOLUTION OPTIONS

### Option A: Update Entity to Match Database (RECOMMENDED)
**Pros**: Database already in use, don't break existing data
**Cons**: Need to refactor entity

**Changes Needed in Court.cs**:
```csharp
public class Court : BaseEntity
{
    public Guid TenantId { get; set; }              // ADD
    public Guid VenueId { get; set; }               // OK
    public string Name { get; set; }                // OK
    public int DisplayOrder { get; set; }           // ADD
    public string SportType { get; set; }           // CHANGE from CourtType enum
    public string? CourtSurface { get; set; }       // CHANGE from SurfaceType enum
    public string Status { get; set; }              // CHANGE from CourtStatus enum
    public decimal? BasePricePeak { get; set; }     // ADD
    public decimal? BasePriceOffPeak { get; set; }  // ADD
    public bool IsPubliclyBookable { get; set; }    // ADD
    public string? PublicDisplayName { get; set; }  // ADD
    public string? PublicDescription { get; set; }  // ADD

    // Optional - can be removed or kept as extra
    public string? CourtNumber { get; set; }        // Map to DisplayOrder?
    public bool? HasLighting { get; set; }          // Can store in Features JSON
    public bool? IsIndoor { get; set; }             // Can store in Features JSON
    public int? MaxPlayers { get; set; }            // Can store in Features JSON
    public string? Features { get; set; }           // Keep as JSON

    // Navigation
    public Venue Venue { get; set; } = null!;
    public ICollection<Booking> Bookings { get; set; } = new List<Booking>();
}
```

### Option B: Update Database to Match Entity
**Pros**: Entity is cleaner
**Cons**: Need to migrate existing data

**Not recommended** - Database đã có data production

---

## 🎯 RECOMMENDED ACTION PLAN

### Step 1: Update Court Entity ✅
Update `backend/CMS.Core/Entities/Court.cs` to match database schema

### Step 2: Create Entity Configuration
Create `backend/CMS.Infrastructure/Data/Configurations/CourtConfiguration.cs`:
```csharp
public class CourtConfiguration : IEntityTypeConfiguration<Court>
{
    public void Configure(EntityTypeBuilder<Court> builder)
    {
        builder.ToTable("courts");

        builder.Property(e => e.Id).HasColumnName("id");
        builder.Property(e => e.TenantId).HasColumnName("tenant_id");
        builder.Property(e => e.VenueId).HasColumnName("venue_id");
        builder.Property(e => e.Name).HasColumnName("name").HasMaxLength(100);
        builder.Property(e => e.DisplayOrder).HasColumnName("display_order");
        builder.Property(e => e.SportType).HasColumnName("sport_type").HasMaxLength(20);
        builder.Property(e => e.CourtSurface).HasColumnName("court_surface").HasMaxLength(50);
        builder.Property(e => e.Status).HasColumnName("status").HasMaxLength(20);
        builder.Property(e => e.BasePricePeak).HasColumnName("base_price_peak").HasPrecision(10, 2);
        builder.Property(e => e.BasePriceOffPeak).HasColumnName("base_price_offpeak").HasPrecision(10, 2);
        builder.Property(e => e.IsPubliclyBookable).HasColumnName("is_publicly_bookable");
        builder.Property(e => e.PublicDisplayName).HasColumnName("public_display_name").HasMaxLength(255);
        builder.Property(e => e.PublicDescription).HasColumnName("public_description");

        // Foreign keys
        builder.HasOne(e => e.Venue)
            .WithMany(v => v.Courts)
            .HasForeignKey(e => e.VenueId);
    }
}
```

### Step 3: Create CourtPricing & CourtMaintenance Tables
**Migration file**: `migrations/010_create_court_pricing_maintenance.sql`

### Step 4: Implement Repositories
- ICourtPricingRepository + Implementation
- ICourtMaintenanceRepository + Implementation

### Step 5: Register in Program.cs

### Step 6: Test All Endpoints

---

## 📝 IMMEDIATE TASKS

**Bạn muốn tôi**:
1. **Update Court entity** to match database?
2. **Create migration scripts** for new tables?
3. **Implement repositories**?
4. **Test endpoints**?

**Recommendation**: Start with #1 (Update entity) → Then #2 (Migrations) → #3 (Repositories) → #4 (Testing)

Tôi có tiếp tục không? 🚀

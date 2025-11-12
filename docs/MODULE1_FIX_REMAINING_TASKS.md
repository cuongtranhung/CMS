# Module 1: Remaining Fix Tasks

**Status**: Entity & DTOs Updated ✅
**Remaining**: Controller, Repository, Migrations, Testing

---

## ✅ COMPLETED

1. ✅ Court Entity updated to match database
2. ✅ CourtDto updated with new properties
3. ✅ CreateCourtDto & UpdateCourtDto updated
4. ✅ EF Core CourtConfiguration created

---

## ⏳ REMAINING TASKS

### Task 1: Update CourtsController Mapping
**File**: `backend/CMS.API/Controllers/CourtsController.cs`

**Changes Needed**:

**MapToDto method** (Update all property mappings):
```csharp
private static CourtDto MapToDto(Court court, string? venueName)
{
    return new CourtDto
    {
        Id = court.Id,
        TenantId = court.TenantId,
        VenueId = court.VenueId,
        VenueName = venueName ?? string.Empty,
        Name = court.Name,
        DisplayOrder = court.DisplayOrder,
        SportType = court.SportType,
        CourtSurface = court.CourtSurface,
        Status = court.Status,
        BasePricePeak = court.BasePricePeak,
        BasePriceOffPeak = court.BasePriceOffPeak,
        IsPubliclyBookable = court.IsPubliclyBookable,
        PublicDisplayName = court.PublicDisplayName,
        PublicDescription = court.PublicDescription,
        CourtNumber = court.CourtNumber,
        HasLighting = court.HasLighting,
        IsIndoor = court.IsIndoor,
        MaxPlayers = court.MaxPlayers,
        Features = court.Features,
        CreatedAt = court.CreatedAt,
        UpdatedAt = court.UpdatedAt
    };
}
```

**CreateCourt method** - Update property assignments:
```csharp
var court = new Court
{
    TenantId = createDto.TenantId,
    VenueId = createDto.VenueId,
    Name = createDto.Name,
    DisplayOrder = createDto.DisplayOrder,
    SportType = createDto.SportType,
    CourtSurface = createDto.CourtSurface,
    Status = "available",
    BasePricePeak = createDto.BasePricePeak,
    BasePriceOffPeak = createDto.BasePriceOffPeak,
    IsPubliclyBookable = createDto.IsPubliclyBookable,
    PublicDisplayName = createDto.PublicDisplayName,
    PublicDescription = createDto.PublicDescription,
    CourtNumber = createDto.CourtNumber,
    HasLighting = createDto.HasLighting,
    IsIndoor = createDto.IsIndoor,
    MaxPlayers = createDto.MaxPlayers,
    Features = createDto.Features
};
```

**UpdateCourt method** - Similar updates

**UpdateCourtStatus method** - Now accepts string:
```csharp
[HttpPatch("{id}/status")]
public async Task<ActionResult<ApiResponse<CourtDto>>> UpdateCourtStatus(Guid id, [FromBody] string status)
{
    // Validate status is one of: "available", "occupied", "maintenance", "reserved"
    var validStatuses = new[] { "available", "occupied", "maintenance", "reserved" };
    if (!validStatuses.Contains(status))
    {
        return BadRequest(ApiResponse<CourtDto>.ErrorResponse("Trạng thái không hợp lệ"));
    }

    var court = await _courtRepository.GetByIdAsync(id);
    if (court == null)
    {
        return NotFound(ApiResponse<CourtDto>.ErrorResponse("Không tìm thấy sân"));
    }

    court.Status = status;
    await _courtRepository.UpdateAsync(court);

    var venue = await _venueRepository.GetByIdAsync(court.VenueId);
    return Ok(ApiResponse<CourtDto>.SuccessResponse(MapToDto(court, venue?.Name), "Cập nhật trạng thái sân thành công"));
}
```

---

### Task 2: Update CourtRepository
**File**: `backend/CMS.Infrastructure/Repositories/CourtRepository.cs`

**GetCourtsByStatusAsync** - Update to use string:
```csharp
public async Task<IEnumerable<Court>> GetCourtsByStatusAsync(string status)
{
    return await _dbSet
        .Include(c => c.Venue)
        .Where(c => c.Status == status)
        .ToListAsync();
}
```

**UpdateCourtStatusAsync** - Update signature:
```csharp
public async Task UpdateCourtStatusAsync(Guid courtId, string status)
{
    var court = await GetByIdAsync(courtId);
    if (court != null)
    {
        court.Status = status;
        await UpdateAsync(court);
    }
}
```

**GetAvailableCourtsAsync** - Update status comparison:
```csharp
var bookedCourtIds = await _context.Bookings
    .Where(b => b.Court.VenueId == venueId &&
               b.Status == "confirmed" &&  // Use string
               ...)
    .ToListAsync();

return await _dbSet
    .Where(c => c.VenueId == venueId &&
               c.Status == "available" &&  // Use string
               !bookedCourtIds.Contains(c.Id))
    .ToListAsync();
```

---

### Task 3: Update ICourtRepository Interface
**File**: `backend/CMS.Core/Interfaces/ICourtRepository.cs`

```csharp
Task<IEnumerable<Court>> GetCourtsByStatusAsync(string status); // Change from CourtStatus enum
Task UpdateCourtStatusAsync(Guid courtId, string status);       // Change from CourtStatus enum
```

---

### Task 4: Create Migration Script
**File**: `migrations/010_create_court_pricing_maintenance.sql`

```sql
-- Court Pricing Rules Table
CREATE TABLE IF NOT EXISTS court_pricing (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    court_id UUID NOT NULL REFERENCES courts(id) ON DELETE CASCADE,
    pricing_type VARCHAR(20) NOT NULL, -- 'peak', 'offpeak', 'weekend', 'holiday', 'standard'
    day_of_week SMALLINT, -- 0=Sunday, 1=Monday, ..., 6=Saturday
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    price NUMERIC(10,2) NOT NULL,
    is_active BOOLEAN DEFAULT true,
    valid_from DATE,
    valid_to DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

-- Court Maintenance Records Table
CREATE TABLE IF NOT EXISTS court_maintenance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    court_id UUID NOT NULL REFERENCES courts(id) ON DELETE CASCADE,
    maintenance_type VARCHAR(20) NOT NULL, -- 'routine', 'emergency', 'repair', 'upgrade', 'cleaning'
    status VARCHAR(20) NOT NULL DEFAULT 'scheduled', -- 'scheduled', 'in_progress', 'completed', 'cancelled'
    scheduled_date TIMESTAMP NOT NULL,
    completed_date TIMESTAMP,
    description TEXT,
    estimated_cost NUMERIC(15,2),
    actual_cost NUMERIC(15,2),
    performed_by VARCHAR(255),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_court_pricing_court ON court_pricing(court_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_court_pricing_active ON court_pricing(is_active, valid_from, valid_to) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_court_pricing_time ON court_pricing(start_time, end_time) WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_court_maintenance_court ON court_maintenance(court_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_court_maintenance_status ON court_maintenance(status) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_court_maintenance_date ON court_maintenance(scheduled_date) WHERE deleted_at IS NULL;

-- Comments
COMMENT ON TABLE court_pricing IS 'Dynamic pricing rules for courts based on time, day, and special conditions';
COMMENT ON TABLE court_maintenance IS 'Maintenance records and schedule for courts';
```

---

### Task 5: Register CourtConfiguration
**File**: `backend/CMS.Infrastructure/Data/ApplicationDbContext.cs`

**Add in OnModelCreating**:
```csharp
protected override void OnModelCreating(ModelBuilder modelBuilder)
{
    base.OnModelCreating(modelBuilder);

    // Apply all configurations
    modelBuilder.ApplyConfiguration(new CourtConfiguration());
    // ... other configurations
}
```

---

### Task 6: Update Frontend Types (Optional)
**File**: `frontend/src/types/index.ts`

**If frontend uses enums**, update to strings:
```typescript
export interface Court extends BaseEntity {
  tenantId: string
  venueId: string
  name: string
  displayOrder: number
  sportType: string  // "pickleball" | "tennis" | "badminton"
  courtSurface?: string
  status: string  // "available" | "occupied" | "maintenance" | "reserved"
  basePricePeak?: number
  basePriceOffPeak?: number
  isPubliclyBookable: boolean
  publicDisplayName?: string
  publicDescription?: string
  // Legacy
  courtNumber?: string
  hasLighting?: boolean
  isIndoor?: boolean
  maxPlayers?: number
  features?: string
}
```

---

## 🧪 TESTING AFTER FIXES

### Step 1: Build Backend
```bash
cd backend
dotnet build
```
**Expected**: Should compile without errors

### Step 2: Run Migration
```bash
PGPASSWORD='@abcd1234' psql -h 103.57.221.139 -p 5432 -U postgres -d Court_Management -f migrations/010_create_court_pricing_maintenance.sql
```

### Step 3: Start Backend
```bash
cd backend/CMS.API
dotnet run
```

### Step 4: Test Endpoints
```bash
# Get courts
curl http://localhost:5002/api/courts

# Expected response with new fields:
# {
#   "success": true,
#   "data": [{
#     "id": "...",
#     "tenantId": "...",
#     "sportType": "pickleball",
#     "status": "available",
#     "basePricePeak": 180000,
#     ...
#   }]
# }
```

---

## 📋 CHECKLIST

Module 1 Fix Progress:
- [x] Court entity updated
- [x] CourtConfiguration created
- [x] CourtDto updated
- [ ] CourtsController mapping updated (NEED TO DO)
- [ ] CourtRepository updated (NEED TO DO)
- [ ] ICourtRepository interface updated (NEED TO DO)
- [ ] Migration script created (NEED TO DO)
- [ ] Migration executed (NEED TO DO)
- [ ] Backend compiled successfully (NEED TO DO)
- [ ] Endpoints tested (NEED TO DO)

---

## 🎯 NEXT IMMEDIATE ACTION

**Tôi có thể tiếp tục**:
1. Update CourtsController mapping (all Create/Update/MapToDto methods)
2. Update CourtRepository methods
3. Create migration script
4. Test compilation

Bạn muốn tôi tiếp tục fix controller và repository không? 🔧

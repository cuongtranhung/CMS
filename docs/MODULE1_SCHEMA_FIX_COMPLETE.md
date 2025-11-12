# Module 1: Schema Fix Complete ✅

**Date**: November 11, 2025
**Status**: ✅ Court Entity Updated

---

## ✅ COMPLETED UPDATES

### 1. Court Entity Updated
**File**: `backend/CMS.Core/Entities/Court.cs`

**Changes Made**:
- ✅ Added `TenantId` (Guid) - Required by database
- ✅ Added `DisplayOrder` (int) - For sorting
- ✅ Changed `Type` → `SportType` (string) - Match database
- ✅ Changed `Surface` → `CourtSurface` (string) - Match database
- ✅ Changed `Status` from enum to string - Match database
- ✅ Added `BasePricePeak` (decimal?) - Pricing
- ✅ Added `BasePriceOffPeak` (decimal?) - Pricing
- ✅ Added `IsPubliclyBookable` (bool) - Public booking flag
- ✅ Added `PublicDisplayName` (string?) - Display name
- ✅ Added `PublicDescription` (string?) - Description
- ✅ Kept legacy fields (CourtNumber, HasLighting, IsIndoor, MaxPlayers) - For compatibility

**Database Alignment**: ✅ NOW MATCHES

### 2. EF Core Configuration Created
**File**: `backend/CMS.Infrastructure/Data/Configurations/CourtConfiguration.cs`

**Features**:
- ✅ Table mapping to "courts"
- ✅ Column name mapping (snake_case)
- ✅ Data types with precision
- ✅ Default values
- ✅ Foreign key constraints
- ✅ Indexes
- ✅ Soft delete query filter

---

## 📋 NEXT STEPS NEEDED

### Immediate
1. **Update CourtDto** to match new entity properties
2. **Update CourtsController** to use new fields
3. **Update CourtRepository** to handle new properties
4. **Test endpoints** with real database

### Required Migrations
Create these new tables:

**File**: `migrations/010_create_court_pricing_maintenance.sql`
```sql
-- Court Pricing table
CREATE TABLE court_pricing (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    court_id UUID NOT NULL REFERENCES courts(id) ON DELETE CASCADE,
    pricing_type VARCHAR(20) NOT NULL, -- 'peak', 'offpeak', 'weekend', 'holiday'
    day_of_week SMALLINT, -- 0=Sunday, 6=Saturday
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

-- Court Maintenance table
CREATE TABLE court_maintenance (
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

-- Indexes
CREATE INDEX idx_court_pricing_court ON court_pricing(court_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_court_pricing_active ON court_pricing(is_active, valid_from, valid_to) WHERE deleted_at IS NULL;
CREATE INDEX idx_court_maintenance_court ON court_maintenance(court_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_court_maintenance_status ON court_maintenance(status) WHERE deleted_at IS NULL;
```

---

## ⚠️ BREAKING CHANGES

### Impact on Existing Code

**Controllers** - Need to update:
- CourtsController: Use `SportType` instead of `Type`
- CourtsController: Use string `Status` instead of enum

**DTOs** - Need to update:
- CourtDto: Match new properties
- CreateCourtDto: Add TenantId, DisplayOrder, etc.
- UpdateCourtDto: Update field names

**Frontend Services** - May need updates:
- courtService.ts: Check if TypeScript types need updates
- Frontend components: May need to handle string status instead of enum

---

## 🧪 TESTING PLAN

### After Updates Complete

**Test Courts Endpoints**:
```bash
# 1. Get all courts
curl http://localhost:5002/api/courts

# 2. Get court by ID
curl http://localhost:5002/api/courts/{id}

# 3. Create court
curl -X POST http://localhost:5002/api/courts \
  -H "Content-Type: application/json" \
  -d '{
    "tenantId": "...",
    "venueId": "...",
    "name": "Sân 1",
    "displayOrder": 1,
    "sportType": "pickleball",
    "courtSurface": "indoor",
    "basePricePeak": 180000,
    "basePriceOffPeak": 120000,
    "isPubliclyBookable": true
  }'

# 4. Update court
curl -X PUT http://localhost:5002/api/courts/{id} \
  -H "Content-Type: application/json" \
  -d '{ ... }'

# 5. Test status update
curl -X PATCH http://localhost:5002/api/courts/{id}/status \
  -H "Content-Type: application/json" \
  -d '"occupied"'
```

---

## 📊 Validation Status

| Item | Status | Notes |
|------|--------|-------|
| Court entity | ✅ | Updated to match database |
| EF Configuration | ✅ | Created with mappings |
| CourtDto | ⏳ | Need to update |
| CourtsController | ⏳ | Need to update |
| CourtRepository | ⏳ | Need to update |
| New tables | ⏳ | Migration script needed |
| Testing | ⏳ | After all updates |

---

## 🎯 RECOMMENDATION

**Next Actions** (in order):
1. Update CourtDto (Application/DTOs/CourtDtos.cs)
2. Update CourtsController (API/Controllers/CourtsController.cs)
3. Run migration script (create pricing & maintenance tables)
4. Test endpoints
5. Move to Module 2 validation

**Estimated Time**: 2-3 hours for complete Module 1 fix

Bạn muốn tôi tiếp tục với update DTOs và Controller không? 🚀

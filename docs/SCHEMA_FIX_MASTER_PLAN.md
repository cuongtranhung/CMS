# Schema Fix Master Plan - All Modules

**Project**: CMS Backend API Schema Alignment
**Goal**: Align all entities with production database schema
**Database**: 103.57.221.139:5432 (Court_Management)
**Approach**: Module by module, systematic validation

---

## 📊 OVERVIEW

### Validation Status by Module

| Module | Schema Check | Entity Fix | Migration | Repository | Testing | Status |
|--------|--------------|------------|-----------|------------|---------|--------|
| 0. Venues | ⏳ | ⏳ | ⏳ | ⏳ | ⏳ | Pending |
| 1. Courts | ✅ | ✅ | ⏳ | ✅ | ⏳ | 60% |
| 2. Bookings | ⏳ | ⏳ | ⏳ | ⏳ | ⏳ | Pending |
| 3. Payment | ⏳ | ⏳ | ⏳ | ⏳ | ⏳ | Pending |
| 4. Membership | ⏳ | ⏳ | ⏳ | ⏳ | ⏳ | Pending |
| 5. CRM | ⏳ | ⏳ | ⏳ | ⏳ | ⏳ | Pending |
| 6. Tournament | ⏳ | ⏳ | ⏳ | ⏳ | ⏳ | Pending |
| 7. Staff | ⏳ | ⏳ | ⏳ | ⏳ | ⏳ | Pending |
| 8. Inventory | ⏳ | ⏳ | ⏳ | ⏳ | ⏳ | Pending |
| 9. Analytics | N/A | N/A | N/A | N/A | ⏳ | Testing Only |
| 10. Marketing | ⏳ | ⏳ | ⏳ | ⏳ | ⏳ | Pending |

---

## 🎯 SYSTEMATIC APPROACH

### Phase 1: Foundation Modules (Week 1)

#### Day 1-2: Module 0 - Venues
**Tasks**:
1. Check `venues` table schema
2. Compare with Venue entity
3. Update entity if needed
4. Create VenueConfiguration.cs
5. Test 8 endpoints

**Expected Issues**: Minimal - venues is core table

---

#### Day 3-5: Module 1 - Courts (IN PROGRESS)
**Status**: 60% complete

**Completed** ✅:
- Schema validation
- Entity updated
- DTOs updated
- EF Configuration created
- Repository updated

**Remaining** ⏳:
- [ ] Update CourtsController mapping (all methods)
- [ ] Create migration script (010_create_court_pricing_maintenance.sql)
- [ ] Run migration
- [ ] Test all 15 endpoints
- [ ] Fix any compilation errors

**Priority**: HIGH - Court is core entity

---

### Phase 2: Critical Business (Week 2)

#### Day 1-2: Module 2 - Bookings
**Tasks**:
1. Check `bookings` table schema
2. Verify Booking entity match
3. Add missing columns (check_in_time, check_out_time)
4. Create `waitlist` table
5. Update BookingDto
6. Update BookingsController
7. Test 20 endpoints

**Expected Issues**:
- Need check_in_time, check_out_time columns
- Need waitlist table creation
- Many new endpoints to validate

---

#### Day 3-4: Module 3 - Payment
**Tasks**:
1. Check `payments` table schema (exists)
2. Create `invoices` table (new)
3. Create `invoice_items` table (new)
4. Create `debt_records` table (new)
5. Create Payment entities
6. Create 4 controllers
7. Test 25 endpoints

**Expected Issues**:
- Need 3 new tables
- Complex invoice structure
- Payment gateway integration placeholders

---

#### Day 5: Module 4 - Membership
**Tasks**:
1. Check `memberships` and `membership_plans` tables
2. Add missing columns (freeze fields, usage tracking)
3. Update Membership entity
4. Update MembershipDto
5. Test 21 endpoints

**Expected Issues**:
- Need to add 8 tracking columns to memberships table
- Prorated calculation service needs testing

---

### Phase 3: Customer & Operations (Week 3)

#### Day 1-2: Module 5 - CRM
**Tasks**:
1. Use `users` table for customers
2. Create `segments` table
3. Create `loyalty_transactions` table
4. Create `support_tickets` table
5. Create `ticket_replies` table
6. Create `communication_history` table
7. Create 6 new entities
8. Test 33 endpoints

**Expected Issues**:
- Need 5 new tables
- RFM calculation logic
- Multi-channel communication integration

---

#### Day 3: Module 6 - Tournament
**Tasks**:
1. Create `tournaments` table
2. Create `tournament_participants` table
3. Create `matches` table
4. Create `prizes` table
5. Create `tournament_photos` table
6. Create 5 entities
7. Test 30 endpoints

**Expected Issues**:
- Need 5 new tables
- Bracket generation logic
- Complex tournament flow

---

#### Day 4: Module 7 - Staff
**Tasks**:
1. Create `staff` table
2. Create `shifts` table
3. Create `attendance` table
4. Create `time_off` table
5. Create `payroll` table
6. Create 5 entities (DONE by sub-agent)
7. Test 25 endpoints

**Expected Issues**:
- Need 5 new tables
- GPS tracking fields
- Payroll calculation logic

---

#### Day 5: Module 8 - Inventory
**Tasks**:
1. Create `equipment` table
2. Create `rentals` table
3. Create `sales` table
4. Create `sale_items` table
5. Create `stock` table
6. Create `purchase_orders` table
7. Create `equipment_maintenance` table
8. Create 7 entities (DONE by sub-agent)
9. Test 33 endpoints

**Expected Issues**:
- Need 7 new tables
- Stock tracking logic
- POS transaction flow

---

### Phase 4: Intelligence (Week 4)

#### Day 1-2: Module 9 - Analytics
**Tasks**:
1. NO new tables needed (read-only)
2. Test all analytics queries
3. Verify performance
4. Test 24 endpoints

**Expected Issues**:
- Complex aggregation queries
- Performance optimization needed
- Chart data formatting

---

#### Day 3: Module 10 - Marketing
**Tasks**:
1. Create `campaigns` table
2. Create `vouchers` table
3. Create `marketing_workflows` table
4. Create `ab_tests` table
5. Create 4 entities
6. Test 33 endpoints

**Expected Issues**:
- Need 4 new tables
- Workflow automation logic
- A/B testing statistics

---

#### Day 4-5: Integration Testing
**Tasks**:
1. Test complete flows across modules
2. Test data consistency
3. Performance testing
4. Fix bugs
5. Optimize queries

---

## 📝 DETAILED TASK BREAKDOWN

### For Each Module:

#### Step 1: Schema Validation (2 hours)
```bash
# Connect to database
PGPASSWORD='@abcd1234' psql -h 103.57.221.139 -p 5432 -U postgres -d Court_Management

# Check table
\d table_name

# List all columns
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_name = 'table_name'
ORDER BY ordinal_position;

# Compare with entity
# Create comparison spreadsheet
```

#### Step 2: Entity Update (2-3 hours)
- Update entity properties to match database
- Change enums to strings if database uses VARCHAR
- Add missing fields from database
- Remove fields not in database
- Update navigation properties

#### Step 3: EF Configuration (1 hour)
- Create Configuration class
- Map table name
- Map column names (snake_case)
- Configure data types, precision
- Setup foreign keys
- Add indexes
- Configure soft delete filter

#### Step 4: DTO Update (1 hour)
- Update all DTOs to match entity
- CreateDto, UpdateDto, QueryDto
- Ensure all new fields included

#### Step 5: Controller Update (2-3 hours)
- Update MapToDto methods
- Update Create methods
- Update Update methods
- Fix status string comparisons
- Update validation logic

#### Step 6: Repository Update (1-2 hours)
- Update methods using enums to strings
- Fix query filters
- Update status comparisons

#### Step 7: Migration Scripts (1-2 hours)
- Create SQL for new tables
- Add missing columns to existing tables
- Create indexes
- Run migration on dev database first

#### Step 8: Testing (2-3 hours)
- Build project
- Fix compilation errors
- Run backend
- Test each endpoint with curl/Postman
- Verify responses
- Check data in database

**Total per module**: 12-18 hours

---

## 🔢 ESTIMATED TIME

### By Phase
- **Phase 1** (Venues, Courts): 2-3 days
- **Phase 2** (Bookings, Payment, Membership): 4-5 days
- **Phase 3** (CRM, Tournament, Staff, Inventory): 7-8 days
- **Phase 4** (Analytics, Marketing, Testing): 3-4 days

**Total**: ~16-20 days (3-4 weeks)

### By Priority
**Critical** (Venues, Courts, Bookings, Payment): 1 week
**High** (Membership, CRM): 1 week
**Medium** (Tournament, Staff, Inventory): 1 week
**Optional** (Analytics, Marketing): 3-4 days

---

## 💡 RECOMMENDATION

### Strategy A: Sequential (Thorough)
Fix one module completely before moving to next
- **Pros**: Each module fully validated
- **Cons**: Slower, but more reliable

### Strategy B: Parallel (Fast)
Fix all entities → All migrations → All controllers → Test all
- **Pros**: Faster overall
- **Cons**: More complex, harder to track

### Strategy C: Critical First (Pragmatic) ✅ RECOMMENDED
Focus on Modules 0-4 (core business), defer 5-10
- **Pros**: Business ready faster
- **Cons**: Need to return for other modules

**My Recommendation**: **Strategy C**
- Week 1: Modules 0-2 (Venues, Courts, Bookings)
- Week 2: Modules 3-4 (Payment, Membership)
- **Launch beta** với core features
- Week 3-4: Remaining modules based on feedback

---

## 📋 CURRENT STATUS

**Module 1 (Courts)**:
- ✅ Schema validated
- ✅ Entity updated
- ✅ DTOs updated
- ✅ EF Config created
- ✅ Repository updated
- ⏳ Controller needs update
- ⏳ Migration needs creation
- ⏳ Testing needed

**Completion**: 60% - Good foundation laid

---

## 🎯 NEXT IMMEDIATE ACTIONS

**For Module 1**:
1. Create migration script (10 minutes)
2. Update CourtsController mappings (30 minutes)
3. Build and fix errors (30 minutes)
4. Run migration (5 minutes)
5. Test endpoints (1 hour)

**Total**: ~2.5 hours to complete Module 1

Bạn muốn tôi:
1. **Hoàn thiện Module 1** (tạo migration, fix controller)?
2. **Hoặc chuyển sang plan tổng thể** các modules còn lại?

Tôi recommend hoàn thiện Module 1 trước để có template cho các modules khác! 🚀

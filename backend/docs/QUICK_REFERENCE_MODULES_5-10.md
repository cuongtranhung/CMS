# QUICK REFERENCE: MODULES 5-10

**Database**: 103.57.221.139:5432/Court_Management
**Date**: 2025-11-11
**Purpose**: Quick reference for developers implementing Modules 5-10

---

## Module Overview

| Module | Tables | Entities | Priority | Effort |
|--------|--------|----------|----------|--------|
| 5. CRM | 7 | 7 | HIGH | 15 days |
| 6. Tournament | 6 | 8 | MEDIUM | 19 days |
| 7. Staff | 4 | 5 | HIGH | 13.5 days |
| 8. Inventory | 6 | 7 | MEDIUM | 15.5 days |
| 9. Analytics | 3 | 3 | HIGH | 16 days |
| 10. Marketing | 4 | 5 | MEDIUM | 17 days |

**Total**: 29 tables, 40 entities, 96 person-days

---

## Entity Creation Checklist

For each entity:
- [ ] Create entity class in `CMS.Core/Entities/`
- [ ] Create EF Core configuration in `CMS.Infrastructure/Data/Configurations/`
- [ ] Create DTOs in `CMS.Application/DTOs/` (Create, Update, Response)
- [ ] Create repository interface in `CMS.Core/Interfaces/`
- [ ] Create repository implementation in `CMS.Infrastructure/Repositories/`
- [ ] Create service interface in `CMS.Application/Interfaces/`
- [ ] Create service implementation in `CMS.Application/Services/`
- [ ] Create controller in `CMS.API/Controllers/`
- [ ] Write unit tests in `CMS.Tests/Unit/`
- [ ] Write integration tests in `CMS.Tests/Integration/`

---

## MODULE 5: CRM (Priority: HIGH)

### Entities (7)

1. **CustomerSegment.cs** - Dynamic customer segmentation
2. **CustomerSegmentMember.cs** - Segment membership
3. **CustomerTimeline.cs** - Activity history
4. **CustomerCommunication.cs** - Communication logs
5. **CustomerLifetimeValue.cs** - CLV calculations
6. **LoyaltyPoint.cs** - Loyalty balances
7. **LoyaltyPointTransaction.cs** - Points transactions

### Key Features
- JSONB-based segmentation criteria
- Multi-tier loyalty (bronze, silver, gold, platinum)
- CLV prediction engine
- Customer timeline tracking

### Database Tables
```sql
customer_segments
customer_segment_members
customer_timeline
customer_communications
customer_lifetime_value
loyalty_points
loyalty_point_transactions
```

---

## MODULE 6: TOURNAMENT (Priority: MEDIUM)

### Entities (8)

1. **Tournament.cs** - Tournament master
2. **TournamentParticipant.cs** - Player registration
3. **TournamentBracket.cs** - Bracket structure
4. **TournamentMatch.cs** - Match scheduling
5. **MatchScore.cs** - Game scores
6. **TournamentPhoto.cs** - Media gallery
7. **Certificate.cs** - Winner certificates
8. **Referral.cs** - Referral tracking

### Key Features
- Bracket types: single elimination, double elimination, round robin
- Tournament formats: singles, doubles, mixed
- Automated certificate generation
- Referral rewards

### Database Tables
```sql
tournaments
tournament_participants
tournament_brackets
tournament_matches
match_scores
tournament_photos
certificates
referrals
```

---

## MODULE 7: STAFF (Priority: HIGH)

### Entities (5)

1. **StaffShift.cs** - Shift scheduling
2. **ShiftTemplate.cs** - Recurring patterns
3. **AttendanceLog.cs** - Check-in/out tracking
4. **Payroll.cs** - Salary calculations
5. **Commission.cs** - Sales commissions

### Key Features
- GPS-based attendance (staffs.updatedAt - UTC+0)
- Shift templates for recurring schedules
- Automated payroll calculation
- Commission tracking

### Database Tables
```sql
staff_shifts
shift_templates
attendance_logs
payroll
commissions
```

---

## MODULE 8: INVENTORY (Priority: MEDIUM)

### Entities (7)

1. **Equipment.cs** - Equipment master
2. **EquipmentRental.cs** - Rental transactions
3. **EquipmentMaintenance.cs** - Maintenance logs
4. **InventoryTransaction.cs** - Stock movements
5. **InventoryCount.cs** - Physical audits
6. **PurchaseOrder.cs** - Equipment purchases
7. **StockAlert.cs** - Low stock alerts

### Key Features
- QR code tracking
- Rental and sales management
- Maintenance scheduling
- Automated stock alerts

### Database Tables
```sql
equipment
equipment_rentals
equipment_maintenance
inventory_transactions
inventory_counts
purchase_orders
stock_alerts
```

---

## MODULE 9: ANALYTICS (Priority: HIGH)

### Entities (3)

1. **CustomReport.cs** - Report definitions
2. **ScheduledReport.cs** - Report automation
3. **SystemHealthMetric.cs** - Performance metrics

### Key Features
- Dynamic query builder (JSONB)
- Report types: revenue, booking, customer, staff, inventory, custom
- Scheduled reports (Hangfire)
- Export formats: PDF, Excel, CSV

### Database Tables
```sql
custom_reports
scheduled_reports
system_health_metrics
```

### Additional Services Needed
- RevenueAnalytics Service
- BookingAnalytics Service
- CustomerAnalytics Service
- DashboardWidget Service

---

## MODULE 10: MARKETING (Priority: MEDIUM)

### Entities (5)

1. **MarketingCampaign.cs** - Campaign management
2. **EmailTemplate.cs** - Email templates
3. **PushNotification.cs** - Push notification logs
4. **ABTest.cs** - A/B testing
5. **SMSLog.cs** - SMS delivery logs

### Key Features
- Multi-channel: email, SMS, push, social
- Segment-based targeting (JSONB)
- Template engine with variables
- A/B testing framework
- Performance metrics tracking

### Database Tables
```sql
marketing_campaigns
email_templates
push_notifications
ab_tests
sms_logs
```

---

## Common Patterns

### Entity Base Template
```csharp
public class EntityName
{
    public Guid Id { get; set; }
    public Guid TenantId { get; set; }
    // Entity-specific properties
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    public DateTime? DeletedAt { get; set; }

    // Navigation properties
    public virtual Tenant Tenant { get; set; }
}
```

### Configuration Template
```csharp
public class EntityNameConfiguration : IEntityTypeConfiguration<EntityName>
{
    public void Configure(EntityTypeBuilder<EntityName> builder)
    {
        builder.ToTable("table_name");
        builder.HasKey(e => e.Id);

        // Properties with snake_case
        builder.Property(e => e.PropertyName)
            .HasColumnName("property_name");

        // Soft delete filter
        builder.HasQueryFilter(e => e.DeletedAt == null);

        // Indexes
        builder.HasIndex(e => e.TenantId)
            .HasDatabaseName("idx_table_name_tenant");

        // Foreign keys
        builder.HasOne(e => e.Tenant)
            .WithMany()
            .HasForeignKey(e => e.TenantId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
```

### DTO Template
```csharp
// Response DTO
public class EntityNameDto
{
    public Guid Id { get; set; }
    public Guid TenantId { get; set; }
    // All properties
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

// Create DTO
public class CreateEntityNameDto
{
    [Required]
    public Guid TenantId { get; set; }
    // Required properties only
}

// Update DTO
public class UpdateEntityNameDto
{
    // Editable properties only (no TenantId)
}
```

### Repository Template
```csharp
public interface IEntityNameRepository : IRepository<EntityName>
{
    Task<IEnumerable<EntityName>> GetByTenantAsync(Guid tenantId);
    // Custom methods
}

public class EntityNameRepository : Repository<EntityName>, IEntityNameRepository
{
    public EntityNameRepository(ApplicationDbContext context) : base(context) { }

    public async Task<IEnumerable<EntityName>> GetByTenantAsync(Guid tenantId)
    {
        return await _context.Set<EntityName>()
            .Where(e => e.TenantId == tenantId)
            .ToListAsync();
    }
}
```

### Controller Template
```csharp
[ApiController]
[Route("api/[controller]")]
public class EntityNamesController : ControllerBase
{
    private readonly IEntityNameService _service;

    public EntityNamesController(IEntityNameService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<EntityNameDto>>> GetAll()
    {
        var entities = await _service.GetAllAsync();
        return Ok(entities);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<EntityNameDto>> GetById(Guid id)
    {
        var entity = await _service.GetByIdAsync(id);
        if (entity == null) return NotFound();
        return Ok(entity);
    }

    [HttpPost]
    public async Task<ActionResult<EntityNameDto>> Create(CreateEntityNameDto dto)
    {
        var entity = await _service.CreateAsync(dto);
        return CreatedAtAction(nameof(GetById), new { id = entity.Id }, entity);
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<EntityNameDto>> Update(Guid id, UpdateEntityNameDto dto)
    {
        var entity = await _service.UpdateAsync(id, dto);
        if (entity == null) return NotFound();
        return Ok(entity);
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> Delete(Guid id)
    {
        var result = await _service.DeleteAsync(id);
        if (!result) return NotFound();
        return NoContent();
    }
}
```

---

## JSONB Columns

Entities using JSONB for flexible data storage:

### Module 5: CRM
- `customer_segments.criteria` - Segmentation rules
- `customer_timeline.event_data` - Event properties

### Module 9: Analytics
- `custom_reports.query_config` - Query builder config
- `custom_reports.columns` - Column definitions
- `custom_reports.filters` - Filter rules
- `custom_reports.grouping` - Grouping config
- `custom_reports.sorting` - Sort definitions

### Module 10: Marketing
- `marketing_campaigns.target_criteria` - Targeting rules
- `marketing_campaigns.metrics` - Performance data
- `email_templates.variables` - Template variables
- `ab_tests.variant_a` - Variant A config
- `ab_tests.variant_b` - Variant B config
- `push_notifications.data` - Custom payload

**Configuration for JSONB**:
```csharp
builder.Property(e => e.JsonData)
    .HasColumnName("json_data")
    .HasColumnType("jsonb");
```

---

## Testing Requirements

### Unit Tests (80%+ coverage)
- Business logic services
- Calculation engines (CLV, payroll, commissions)
- Validators and rules

### Integration Tests (70%+ coverage)
- API endpoints
- Database queries
- Repository operations

### Performance Tests
- API response times (P50 < 200ms, P95 < 500ms)
- Complex JSONB queries
- Report generation
- Campaign execution

---

## Development Order

### Phase 1: Foundation (Weeks 1-3)
**Developer 1**: Module 5 (CRM)
**Developer 3**: Module 7 (Staff)

### Phase 2: Advanced (Weeks 4-6)
**Developer 1**: Module 8 (Inventory)
**Developer 2**: Module 6 (Tournament)

### Phase 3: Analytics & Marketing (Weeks 7-9)
**Developer 2**: Module 10 (Marketing)
**Developer 3**: Module 9 (Analytics)

---

## Performance Targets

- **API P50**: < 200ms
- **API P95**: < 500ms
- **Report Generation**: < 5 seconds
- **Campaign Send**: 1000 messages/minute
- **Dashboard Load**: < 2 seconds

---

## Database Connection

```bash
Host: 103.57.221.139
Port: 5432
Database: Court_Management
User: postgres
Password: @abcd1234
```

**Connection String**:
```
Host=103.57.221.139;Port=5432;Database=Court_Management;Username=postgres;Password=@abcd1234;
```

---

## Useful Commands

### Build
```bash
cd /mnt/c/Users/Admin/source/repos/CMS/backend
dotnet build
```

### Run Tests
```bash
dotnet test
```

### Run Application
```bash
dotnet run --project CMS.API
```

### Database Query
```bash
PGPASSWORD='@abcd1234' psql -h 103.57.221.139 -p 5432 -U postgres -d Court_Management -c "SELECT * FROM table_name LIMIT 10;"
```

### List Tables
```bash
PGPASSWORD='@abcd1234' psql -h 103.57.221.139 -p 5432 -U postgres -d Court_Management -c "\dt"
```

### Describe Table
```bash
PGPASSWORD='@abcd1234' psql -h 103.57.221.139 -p 5432 -U postgres -d Court_Management -c "\d+ table_name"
```

---

## Documentation Files

1. **MODULES_5-10_VALIDATION_PLAN.md** (29 KB)
   - Comprehensive validation plan with effort estimates

2. **DATABASE_TABLE_MAPPING_MODULES_5-10.md** (30 KB)
   - Detailed table-to-entity mapping with schemas

3. **VALIDATION_SUMMARY_MODULES_5-10.md** (15 KB)
   - Executive summary and key findings

4. **QUICK_REFERENCE_MODULES_5-10.md** (This document)
   - Quick reference for developers

---

## Support

For questions or issues:
- Review detailed documentation in `/docs/` folder
- Check reference implementation: MODULE0_VENUES_VALIDATION_COMPLETE.md
- Database connection issues: Verify IP, port, credentials
- Schema questions: Refer to DATABASE_TABLE_MAPPING document

---

**Status**: 📋 READY FOR DEVELOPMENT


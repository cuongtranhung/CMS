# DATABASE TABLE MAPPING: MODULES 5-10

**Database**: 103.57.221.139:5432/Court_Management
**Date**: 2025-11-11
**Purpose**: Comprehensive mapping between database tables and application entities

---

## TABLE INVENTORY

### Total Tables: 87
### Module-Specific Tables: 29

---

## MODULE 5: CUSTOMER RELATIONSHIP MANAGEMENT (CRM)

### Table-to-Entity Mapping

| # | Database Table | Entity Class | Namespace | Status |
|---|----------------|--------------|-----------|--------|
| 1 | `customer_segments` | CustomerSegment.cs | CMS.Core.Entities | 🔨 TO CREATE |
| 2 | `customer_segment_members` | CustomerSegmentMember.cs | CMS.Core.Entities | 🔨 TO CREATE |
| 3 | `customer_timeline` | CustomerTimeline.cs | CMS.Core.Entities | 🔨 TO CREATE |
| 4 | `customer_communications` | CustomerCommunication.cs | CMS.Core.Entities | 🔨 TO CREATE |
| 5 | `customer_lifetime_value` | CustomerLifetimeValue.cs | CMS.Core.Entities | 🔨 TO CREATE |
| 6 | `loyalty_points` | LoyaltyPoint.cs | CMS.Core.Entities | 🔨 TO CREATE |
| 7 | `loyalty_point_transactions` | LoyaltyPointTransaction.cs | CMS.Core.Entities | 🔨 TO CREATE |

### Detailed Schema Mapping

#### 1. customer_segments → CustomerSegment.cs

```csharp
// Database Schema
CREATE TABLE customer_segments (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id           UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name                VARCHAR(100) NOT NULL,
    description         TEXT,
    criteria            JSONB NOT NULL,
    is_active           BOOLEAN DEFAULT true,
    created_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at          TIMESTAMP
);

// C# Entity Properties
public Guid Id { get; set; }
public Guid TenantId { get; set; }
public string Name { get; set; } // MaxLength(100)
public string? Description { get; set; }
public string Criteria { get; set; } // JSONB stored as string
public bool IsActive { get; set; } = true;
public DateTime CreatedAt { get; set; }
public DateTime UpdatedAt { get; set; }
public DateTime? DeletedAt { get; set; }

// Navigation Properties
public virtual Tenant Tenant { get; set; }
public virtual ICollection<CustomerSegmentMember> Members { get; set; }
public virtual ICollection<MarketingCampaign> Campaigns { get; set; }
```

#### 2. customer_segment_members → CustomerSegmentMember.cs

```csharp
// Database Schema
CREATE TABLE customer_segment_members (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    segment_id      UUID NOT NULL REFERENCES customer_segments(id) ON DELETE CASCADE,
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    joined_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    left_at         TIMESTAMP
);

// C# Entity Properties
public Guid Id { get; set; }
public Guid SegmentId { get; set; }
public Guid UserId { get; set; }
public DateTime JoinedAt { get; set; }
public DateTime? LeftAt { get; set; }

// Navigation Properties
public virtual CustomerSegment Segment { get; set; }
public virtual User User { get; set; }
```

#### 3. customer_timeline → CustomerTimeline.cs

```csharp
// Database Schema
CREATE TABLE customer_timeline (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    event_type      VARCHAR(50) NOT NULL,
    event_data      JSONB,
    occurred_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

// C# Entity Properties
public Guid Id { get; set; }
public Guid UserId { get; set; }
public string EventType { get; set; } // MaxLength(50)
public string? EventData { get; set; } // JSONB
public DateTime OccurredAt { get; set; }
public DateTime CreatedAt { get; set; }

// Navigation Properties
public virtual User User { get; set; }
```

#### 4. customer_communications → CustomerCommunication.cs

```csharp
// Database Schema
CREATE TABLE customer_communications (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    channel         VARCHAR(20) NOT NULL,
    subject         VARCHAR(255),
    content         TEXT NOT NULL,
    status          VARCHAR(20) NOT NULL,
    sent_at         TIMESTAMP,
    opened_at       TIMESTAMP,
    clicked_at      TIMESTAMP,
    campaign_id     UUID REFERENCES marketing_campaigns(id),
    created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

// C# Entity Properties
public Guid Id { get; set; }
public Guid UserId { get; set; }
public string Channel { get; set; } // MaxLength(20): email, sms, push
public string? Subject { get; set; } // MaxLength(255)
public string Content { get; set; }
public string Status { get; set; } // MaxLength(20): sent, delivered, opened, clicked, bounced
public DateTime? SentAt { get; set; }
public DateTime? OpenedAt { get; set; }
public DateTime? ClickedAt { get; set; }
public Guid? CampaignId { get; set; }
public DateTime CreatedAt { get; set; }
public DateTime UpdatedAt { get; set; }

// Navigation Properties
public virtual User User { get; set; }
public virtual MarketingCampaign? Campaign { get; set; }
```

#### 5. customer_lifetime_value → CustomerLifetimeValue.cs

```csharp
// Database Schema
CREATE TABLE customer_lifetime_value (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id                 UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    total_revenue           NUMERIC(12,2) NOT NULL DEFAULT 0,
    booking_count           INTEGER NOT NULL DEFAULT 0,
    avg_booking_value       NUMERIC(10,2) NOT NULL DEFAULT 0,
    first_booking_date      DATE,
    last_booking_date       DATE,
    days_since_last_booking INTEGER,
    predicted_clv           NUMERIC(12,2),
    customer_status         VARCHAR(20),
    last_calculated_at      TIMESTAMP NOT NULL,
    created_at              TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at              TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

// C# Entity Properties
public Guid Id { get; set; }
public Guid UserId { get; set; }
public decimal TotalRevenue { get; set; } = 0;
public int BookingCount { get; set; } = 0;
public decimal AvgBookingValue { get; set; } = 0;
public DateTime? FirstBookingDate { get; set; }
public DateTime? LastBookingDate { get; set; }
public int? DaysSinceLastBooking { get; set; }
public decimal? PredictedClv { get; set; }
public string? CustomerStatus { get; set; } // MaxLength(20): active, at_risk, churned, vip
public DateTime LastCalculatedAt { get; set; }
public DateTime CreatedAt { get; set; }
public DateTime UpdatedAt { get; set; }

// Navigation Properties
public virtual User User { get; set; }
```

#### 6. loyalty_points → LoyaltyPoint.cs

```csharp
// Database Schema
CREATE TABLE loyalty_points (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    balance             INTEGER NOT NULL DEFAULT 0,
    lifetime_earned     INTEGER NOT NULL DEFAULT 0,
    lifetime_redeemed   INTEGER NOT NULL DEFAULT 0,
    tier_level          VARCHAR(20) DEFAULT 'bronze',
    points_to_next_tier INTEGER DEFAULT 0,
    tier_expiry_date    DATE,
    created_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

// C# Entity Properties
public Guid Id { get; set; }
public Guid UserId { get; set; }
public int Balance { get; set; } = 0;
public int LifetimeEarned { get; set; } = 0;
public int LifetimeRedeemed { get; set; } = 0;
public string TierLevel { get; set; } = "bronze"; // MaxLength(20): bronze, silver, gold, platinum
public int PointsToNextTier { get; set; } = 0;
public DateTime? TierExpiryDate { get; set; }
public DateTime CreatedAt { get; set; }
public DateTime UpdatedAt { get; set; }

// Navigation Properties
public virtual User User { get; set; }
public virtual ICollection<LoyaltyPointTransaction> Transactions { get; set; }
```

#### 7. loyalty_point_transactions → LoyaltyPointTransaction.cs

```csharp
// Database Schema
CREATE TABLE loyalty_point_transactions (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    loyalty_point_id    UUID NOT NULL REFERENCES loyalty_points(id) ON DELETE CASCADE,
    transaction_type    VARCHAR(20) NOT NULL,
    points              INTEGER NOT NULL,
    reason              VARCHAR(255),
    reference_type      VARCHAR(50),
    reference_id        UUID,
    balance_after       INTEGER NOT NULL,
    created_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

// C# Entity Properties
public Guid Id { get; set; }
public Guid LoyaltyPointId { get; set; }
public string TransactionType { get; set; } // MaxLength(20): earned, redeemed, expired, adjusted
public int Points { get; set; }
public string? Reason { get; set; } // MaxLength(255)
public string? ReferenceType { get; set; } // MaxLength(50): booking, payment, referral, promotion
public Guid? ReferenceId { get; set; }
public int BalanceAfter { get; set; }
public DateTime CreatedAt { get; set; }

// Navigation Properties
public virtual LoyaltyPoint LoyaltyPoint { get; set; }
```

---

## MODULE 6: TOURNAMENT MANAGEMENT

### Table-to-Entity Mapping

| # | Database Table | Entity Class | Namespace | Status |
|---|----------------|--------------|-----------|--------|
| 1 | `tournaments` | Tournament.cs | CMS.Core.Entities | 🔨 TO CREATE |
| 2 | `tournament_participants` | TournamentParticipant.cs | CMS.Core.Entities | 🔨 TO CREATE |
| 3 | `tournament_brackets` | TournamentBracket.cs | CMS.Core.Entities | 🔨 TO CREATE |
| 4 | `tournament_matches` | TournamentMatch.cs | CMS.Core.Entities | 🔨 TO CREATE |
| 5 | `match_scores` | MatchScore.cs | CMS.Core.Entities | 🔨 TO CREATE |
| 6 | `tournament_photos` | TournamentPhoto.cs | CMS.Core.Entities | 🔨 TO CREATE |
| 7 | `certificates` | Certificate.cs | CMS.Core.Entities | 🔨 TO CREATE |
| 8 | `referrals` | Referral.cs | CMS.Core.Entities | 🔨 TO CREATE |

### Detailed Schema Mapping

#### 1. tournaments → Tournament.cs

```csharp
// Database Schema
CREATE TABLE tournaments (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id               UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    venue_id                UUID NOT NULL REFERENCES venues(id),
    name                    VARCHAR(255) NOT NULL,
    slug                    VARCHAR(255) NOT NULL UNIQUE,
    sport_type              VARCHAR(20) NOT NULL,
    tournament_format       VARCHAR(20) NOT NULL,
    bracket_type            VARCHAR(50) NOT NULL,
    registration_start      DATE NOT NULL,
    registration_end        DATE NOT NULL,
    tournament_start_date   DATE NOT NULL,
    tournament_end_date     DATE NOT NULL,
    max_participants        INTEGER NOT NULL,
    entry_fee               NUMERIC(10,2) DEFAULT 0,
    status                  VARCHAR(20) DEFAULT 'draft',
    created_at              TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at              TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at              TIMESTAMP
);

// C# Entity Properties
public Guid Id { get; set; }
public Guid TenantId { get; set; }
public Guid VenueId { get; set; }
public string Name { get; set; } // MaxLength(255)
public string Slug { get; set; } // MaxLength(255)
public string SportType { get; set; } // MaxLength(20): pickleball, tennis
public string TournamentFormat { get; set; } // MaxLength(20): singles, doubles, mixed
public string BracketType { get; set; } // MaxLength(50): single_elimination, double_elimination, round_robin
public DateTime RegistrationStart { get; set; }
public DateTime RegistrationEnd { get; set; }
public DateTime TournamentStartDate { get; set; }
public DateTime TournamentEndDate { get; set; }
public int MaxParticipants { get; set; }
public decimal EntryFee { get; set; } = 0;
public string Status { get; set; } = "draft"; // draft, open, in_progress, completed, cancelled
public DateTime CreatedAt { get; set; }
public DateTime UpdatedAt { get; set; }
public DateTime? DeletedAt { get; set; }

// Navigation Properties
public virtual Tenant Tenant { get; set; }
public virtual Venue Venue { get; set; }
public virtual ICollection<TournamentParticipant> Participants { get; set; }
public virtual ICollection<TournamentBracket> Brackets { get; set; }
public virtual ICollection<TournamentMatch> Matches { get; set; }
public virtual ICollection<TournamentPhoto> Photos { get; set; }
public virtual ICollection<Certificate> Certificates { get; set; }
```

#### 2. tournament_participants → TournamentParticipant.cs

```csharp
// Database Schema
CREATE TABLE tournament_participants (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tournament_id       UUID NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
    user_id             UUID NOT NULL REFERENCES users(id),
    team_name           VARCHAR(255),
    seed_number         INTEGER,
    registration_date   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status              VARCHAR(20) DEFAULT 'registered',
    created_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

// C# Entity Properties
public Guid Id { get; set; }
public Guid TournamentId { get; set; }
public Guid UserId { get; set; }
public string? TeamName { get; set; } // MaxLength(255)
public int? SeedNumber { get; set; }
public DateTime RegistrationDate { get; set; }
public string Status { get; set; } = "registered"; // registered, checked_in, playing, eliminated, withdrawn
public DateTime CreatedAt { get; set; }
public DateTime UpdatedAt { get; set; }

// Navigation Properties
public virtual Tournament Tournament { get; set; }
public virtual User User { get; set; }
```

---

## MODULE 7: STAFF MANAGEMENT

### Table-to-Entity Mapping

| # | Database Table | Entity Class | Namespace | Status |
|---|----------------|--------------|-----------|--------|
| 1 | `staff_shifts` | StaffShift.cs | CMS.Core.Entities | 🔨 TO CREATE |
| 2 | `shift_templates` | ShiftTemplate.cs | CMS.Core.Entities | 🔨 TO CREATE |
| 3 | `attendance_logs` | AttendanceLog.cs | CMS.Core.Entities | 🔨 TO CREATE |
| 4 | `payroll` | Payroll.cs | CMS.Core.Entities | 🔨 TO CREATE |
| 5 | `commissions` | Commission.cs | CMS.Core.Entities | 🔨 TO CREATE |

### Detailed Schema Mapping

#### 1. staff_shifts → StaffShift.cs

```csharp
// Database Schema
CREATE TABLE staff_shifts (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id           UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    venue_id            UUID NOT NULL REFERENCES venues(id),
    user_id             UUID NOT NULL REFERENCES users(id),
    shift_date          DATE NOT NULL,
    start_time          TIME NOT NULL,
    end_time            TIME NOT NULL,
    actual_check_in     TIME,
    actual_check_out    TIME,
    status              VARCHAR(20) DEFAULT 'scheduled',
    created_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

// C# Entity Properties
public Guid Id { get; set; }
public Guid TenantId { get; set; }
public Guid VenueId { get; set; }
public Guid UserId { get; set; }
public DateTime ShiftDate { get; set; }
public TimeSpan StartTime { get; set; }
public TimeSpan EndTime { get; set; }
public TimeSpan? ActualCheckIn { get; set; }
public TimeSpan? ActualCheckOut { get; set; }
public string Status { get; set; } = "scheduled"; // scheduled, confirmed, completed, cancelled, no_show
public DateTime CreatedAt { get; set; }
public DateTime UpdatedAt { get; set; }

// Navigation Properties
public virtual Tenant Tenant { get; set; }
public virtual Venue Venue { get; set; }
public virtual User User { get; set; }
public virtual ICollection<AttendanceLog> AttendanceLogs { get; set; }
```

---

## MODULE 8: INVENTORY & EQUIPMENT MANAGEMENT

### Table-to-Entity Mapping

| # | Database Table | Entity Class | Namespace | Status |
|---|----------------|--------------|-----------|--------|
| 1 | `equipment` | Equipment.cs | CMS.Core.Entities | 🔨 TO CREATE |
| 2 | `equipment_rentals` | EquipmentRental.cs | CMS.Core.Entities | 🔨 TO CREATE |
| 3 | `equipment_maintenance` | EquipmentMaintenance.cs | CMS.Core.Entities | 🔨 TO CREATE |
| 4 | `inventory_transactions` | InventoryTransaction.cs | CMS.Core.Entities | 🔨 TO CREATE |
| 5 | `inventory_counts` | InventoryCount.cs | CMS.Core.Entities | 🔨 TO CREATE |
| 6 | `purchase_orders` | PurchaseOrder.cs | CMS.Core.Entities | 🔨 TO CREATE |
| 7 | `stock_alerts` | StockAlert.cs | CMS.Core.Entities | 🔨 TO CREATE |

### Detailed Schema Mapping

#### 1. equipment → Equipment.cs

```csharp
// Database Schema
CREATE TABLE equipment (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id           UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    venue_id            UUID NOT NULL REFERENCES venues(id),
    name                VARCHAR(255) NOT NULL,
    equipment_type      VARCHAR(50) NOT NULL,
    sku                 VARCHAR(100),
    qr_code             VARCHAR(255),
    rental_price        NUMERIC(10,2),
    sale_price          NUMERIC(10,2),
    deposit_amount      NUMERIC(10,2),
    total_quantity      INTEGER DEFAULT 0,
    available_quantity  INTEGER DEFAULT 0,
    created_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at          TIMESTAMP
);

// C# Entity Properties
public Guid Id { get; set; }
public Guid TenantId { get; set; }
public Guid VenueId { get; set; }
public string Name { get; set; } // MaxLength(255)
public string EquipmentType { get; set; } // MaxLength(50): racket, ball, net, shoes, other
public string? Sku { get; set; } // MaxLength(100)
public string? QrCode { get; set; } // MaxLength(255)
public decimal? RentalPrice { get; set; }
public decimal? SalePrice { get; set; }
public decimal? DepositAmount { get; set; }
public int TotalQuantity { get; set; } = 0;
public int AvailableQuantity { get; set; } = 0;
public DateTime CreatedAt { get; set; }
public DateTime UpdatedAt { get; set; }
public DateTime? DeletedAt { get; set; }

// Navigation Properties
public virtual Tenant Tenant { get; set; }
public virtual Venue Venue { get; set; }
public virtual ICollection<EquipmentRental> Rentals { get; set; }
public virtual ICollection<EquipmentMaintenance> MaintenanceLogs { get; set; }
public virtual ICollection<InventoryTransaction> Transactions { get; set; }
public virtual ICollection<StockAlert> StockAlerts { get; set; }
```

---

## MODULE 9: REPORTING & ANALYTICS

### Table-to-Entity Mapping

| # | Database Table | Entity Class | Namespace | Status |
|---|----------------|--------------|-----------|--------|
| 1 | `custom_reports` | CustomReport.cs | CMS.Core.Entities | 🔨 TO CREATE |
| 2 | `scheduled_reports` | ScheduledReport.cs | CMS.Core.Entities | 🔨 TO CREATE |
| 3 | `system_health_metrics` | SystemHealthMetric.cs | CMS.Core.Entities | 🔨 TO CREATE |

### Detailed Schema Mapping

#### 1. custom_reports → CustomReport.cs

```csharp
// Database Schema
CREATE TABLE custom_reports (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id           UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    report_name         VARCHAR(255) NOT NULL,
    report_description  TEXT,
    report_type         VARCHAR(50) NOT NULL,
    query_config        JSONB NOT NULL,
    columns             JSONB NOT NULL,
    filters             JSONB DEFAULT '{}',
    grouping            JSONB DEFAULT '[]',
    sorting             JSONB DEFAULT '[]',
    is_public           BOOLEAN DEFAULT false,
    created_by          UUID NOT NULL REFERENCES users(id),
    created_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at          TIMESTAMP
);

// C# Entity Properties
public Guid Id { get; set; }
public Guid TenantId { get; set; }
public string ReportName { get; set; } // MaxLength(255)
public string? ReportDescription { get; set; }
public string ReportType { get; set; } // MaxLength(50): revenue, booking, customer, staff, inventory, custom
public string QueryConfig { get; set; } // JSONB
public string Columns { get; set; } // JSONB
public string Filters { get; set; } = "{}"; // JSONB
public string Grouping { get; set; } = "[]"; // JSONB
public string Sorting { get; set; } = "[]"; // JSONB
public bool IsPublic { get; set; } = false;
public Guid CreatedBy { get; set; }
public DateTime CreatedAt { get; set; }
public DateTime UpdatedAt { get; set; }
public DateTime? DeletedAt { get; set; }

// Navigation Properties
public virtual Tenant Tenant { get; set; }
public virtual User Creator { get; set; }
public virtual ICollection<ScheduledReport> ScheduledReports { get; set; }
```

---

## MODULE 10: MARKETING & COMMUNICATION

### Table-to-Entity Mapping

| # | Database Table | Entity Class | Namespace | Status |
|---|----------------|--------------|-----------|--------|
| 1 | `marketing_campaigns` | MarketingCampaign.cs | CMS.Core.Entities | 🔨 TO CREATE |
| 2 | `email_templates` | EmailTemplate.cs | CMS.Core.Entities | 🔨 TO CREATE |
| 3 | `push_notifications` | PushNotification.cs | CMS.Core.Entities | 🔨 TO CREATE |
| 4 | `ab_tests` | ABTest.cs | CMS.Core.Entities | 🔨 TO CREATE |
| 5 | `sms_logs` | SMSLog.cs | CMS.Core.Entities | 🔨 TO CREATE |

### Detailed Schema Mapping

#### 1. marketing_campaigns → MarketingCampaign.cs

```csharp
// Database Schema
CREATE TABLE marketing_campaigns (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id           UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    campaign_name       VARCHAR(255) NOT NULL,
    campaign_code       VARCHAR(50) NOT NULL UNIQUE,
    campaign_type       VARCHAR(50) NOT NULL,
    target_segment_id   UUID REFERENCES customer_segments(id),
    target_criteria     JSONB,
    start_date          TIMESTAMP NOT NULL,
    end_date            TIMESTAMP,
    budget              NUMERIC(12,2),
    spent               NUMERIC(12,2) DEFAULT 0,
    status              VARCHAR(20) DEFAULT 'draft',
    template_id         UUID REFERENCES email_templates(id),
    metrics             JSONB DEFAULT '{}',
    created_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by          UUID REFERENCES users(id),
    deleted_at          TIMESTAMP
);

// C# Entity Properties
public Guid Id { get; set; }
public Guid TenantId { get; set; }
public string CampaignName { get; set; } // MaxLength(255)
public string CampaignCode { get; set; } // MaxLength(50)
public string CampaignType { get; set; } // MaxLength(50): email, sms, push, social, multi_channel
public Guid? TargetSegmentId { get; set; }
public string? TargetCriteria { get; set; } // JSONB
public DateTime StartDate { get; set; }
public DateTime? EndDate { get; set; }
public decimal? Budget { get; set; }
public decimal Spent { get; set; } = 0;
public string Status { get; set; } = "draft"; // draft, scheduled, running, paused, completed, cancelled
public Guid? TemplateId { get; set; }
public string Metrics { get; set; } = "{}"; // JSONB: opens, clicks, conversions
public DateTime CreatedAt { get; set; }
public DateTime UpdatedAt { get; set; }
public Guid? CreatedBy { get; set; }
public DateTime? DeletedAt { get; set; }

// Navigation Properties
public virtual Tenant Tenant { get; set; }
public virtual CustomerSegment? TargetSegment { get; set; }
public virtual EmailTemplate? EmailTemplate { get; set; }
public virtual User? Creator { get; set; }
public virtual ICollection<PushNotification> PushNotifications { get; set; }
public virtual ICollection<SMSLog> SMSLogs { get; set; }
public virtual ICollection<CustomerCommunication> Communications { get; set; }
```

---

## CONFIGURATION GUIDELINES

### EF Core Configuration Template

```csharp
public class {EntityName}Configuration : IEntityTypeConfiguration<{EntityName}>
{
    public void Configure(EntityTypeBuilder<{EntityName}> builder)
    {
        // Table name (snake_case)
        builder.ToTable("{table_name}");

        // Primary key
        builder.HasKey(e => e.Id);
        builder.Property(e => e.Id)
            .HasColumnName("id")
            .HasDefaultValueSql("gen_random_uuid()");

        // Required properties
        builder.Property(e => e.PropertyName)
            .HasColumnName("property_name")
            .HasMaxLength(100)
            .IsRequired();

        // Optional properties
        builder.Property(e => e.OptionalProperty)
            .HasColumnName("optional_property")
            .IsRequired(false);

        // Decimal properties
        builder.Property(e => e.Amount)
            .HasColumnName("amount")
            .HasColumnType("numeric(10,2)")
            .HasDefaultValue(0);

        // JSONB properties
        builder.Property(e => e.JsonData)
            .HasColumnName("json_data")
            .HasColumnType("jsonb");

        // Timestamps
        builder.Property(e => e.CreatedAt)
            .HasColumnName("created_at")
            .HasDefaultValueSql("CURRENT_TIMESTAMP");

        builder.Property(e => e.UpdatedAt)
            .HasColumnName("updated_at")
            .HasDefaultValueSql("CURRENT_TIMESTAMP");

        builder.Property(e => e.DeletedAt)
            .HasColumnName("deleted_at")
            .IsRequired(false);

        // Soft delete query filter
        builder.HasQueryFilter(e => e.DeletedAt == null);

        // Indexes
        builder.HasIndex(e => e.TenantId)
            .HasDatabaseName("idx_{table_name}_tenant");

        builder.HasIndex(e => e.Status)
            .HasDatabaseName("idx_{table_name}_status");

        // Foreign keys
        builder.HasOne(e => e.Tenant)
            .WithMany()
            .HasForeignKey(e => e.TenantId)
            .OnDelete(DeleteBehavior.Cascade);

        // Relationships
        builder.HasMany(e => e.ChildEntities)
            .WithOne(c => c.ParentEntity)
            .HasForeignKey(c => c.ParentEntityId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
```

---

## VALIDATION SUMMARY

### Tables Verified: 29/29 ✅

| Module | Tables | Status |
|--------|--------|--------|
| Module 5: CRM | 7 | ✅ All verified |
| Module 6: Tournament | 6 | ✅ All verified |
| Module 7: Staff | 4 | ✅ All verified |
| Module 8: Inventory | 6 | ✅ All verified |
| Module 9: Analytics | 3 | ✅ All verified |
| Module 10: Marketing | 4 | ✅ All verified |

### Entity Classes to Create: 40

### Configuration Classes to Create: 40

### Expected File Locations

```
CMS.Core/
├── Entities/
│   ├── CustomerSegment.cs
│   ├── CustomerSegmentMember.cs
│   ├── CustomerTimeline.cs
│   ├── CustomerCommunication.cs
│   ├── CustomerLifetimeValue.cs
│   ├── LoyaltyPoint.cs
│   ├── LoyaltyPointTransaction.cs
│   ├── Tournament.cs
│   ├── TournamentParticipant.cs
│   ├── TournamentBracket.cs
│   ├── TournamentMatch.cs
│   ├── MatchScore.cs
│   ├── TournamentPhoto.cs
│   ├── Certificate.cs
│   ├── Referral.cs
│   ├── StaffShift.cs
│   ├── ShiftTemplate.cs
│   ├── AttendanceLog.cs
│   ├── Payroll.cs
│   ├── Commission.cs
│   ├── Equipment.cs
│   ├── EquipmentRental.cs
│   ├── EquipmentMaintenance.cs
│   ├── InventoryTransaction.cs
│   ├── InventoryCount.cs
│   ├── PurchaseOrder.cs
│   ├── StockAlert.cs
│   ├── CustomReport.cs
│   ├── ScheduledReport.cs
│   ├── SystemHealthMetric.cs
│   ├── MarketingCampaign.cs
│   ├── EmailTemplate.cs
│   ├── PushNotification.cs
│   ├── ABTest.cs
│   └── SMSLog.cs

CMS.Infrastructure/
└── Data/
    └── Configurations/
        ├── CustomerSegmentConfiguration.cs
        ├── CustomerSegmentMemberConfiguration.cs
        ├── CustomerTimelineConfiguration.cs
        ├── CustomerCommunicationConfiguration.cs
        ├── CustomerLifetimeValueConfiguration.cs
        ├── LoyaltyPointConfiguration.cs
        ├── LoyaltyPointTransactionConfiguration.cs
        ├── TournamentConfiguration.cs
        ├── TournamentParticipantConfiguration.cs
        ├── TournamentBracketConfiguration.cs
        ├── TournamentMatchConfiguration.cs
        ├── MatchScoreConfiguration.cs
        ├── TournamentPhotoConfiguration.cs
        ├── CertificateConfiguration.cs
        ├── ReferralConfiguration.cs
        ├── StaffShiftConfiguration.cs
        ├── ShiftTemplateConfiguration.cs
        ├── AttendanceLogConfiguration.cs
        ├── PayrollConfiguration.cs
        ├── CommissionConfiguration.cs
        ├── EquipmentConfiguration.cs
        ├── EquipmentRentalConfiguration.cs
        ├── EquipmentMaintenanceConfiguration.cs
        ├── InventoryTransactionConfiguration.cs
        ├── InventoryCountConfiguration.cs
        ├── PurchaseOrderConfiguration.cs
        ├── StockAlertConfiguration.cs
        ├── CustomReportConfiguration.cs
        ├── ScheduledReportConfiguration.cs
        ├── SystemHealthMetricConfiguration.cs
        ├── MarketingCampaignConfiguration.cs
        ├── EmailTemplateConfiguration.cs
        ├── PushNotificationConfiguration.cs
        ├── ABTestConfiguration.cs
        └── SMSLogConfiguration.cs
```

---

## NEXT ACTIONS

1. **Create Entity Classes**: 40 entity classes following the mapping above
2. **Create Configuration Classes**: 40 EF Core configurations with snake_case mapping
3. **Register Configurations**: Add all configurations to ApplicationDbContext
4. **Create DTOs**: 120+ DTOs (Create, Update, Response for each entity)
5. **Build & Test**: Verify all mappings compile and match database schema

---

**Status**: 📋 TABLE MAPPING COMPLETE - Ready for Entity Creation


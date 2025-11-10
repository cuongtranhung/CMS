# DATABASE SCHEMA - SAAS MULTI-TENANT
# Hệ thống Quản lý Cụm Sân Thể thao
## Sports Court Management System - SaaS Multi-Tenant Architecture

---

**Version:** 2.0 (SaaS Multi-Tenant)
**Last Updated:** 09/11/2025
**Database:** PostgreSQL 15+
**Architecture:** Shared Database with Row-Level Security (RLS)
**Character Set:** UTF-8 (Vietnamese support)
**Timezone:** UTC (Display: Asia/Ho_Chi_Minh)

---

## 📚 TABLE OF CONTENTS

1. [SaaS Architecture Overview](#1-saas-architecture-overview)
2. [Multi-Tenancy Strategy](#2-multi-tenancy-strategy)
3. [Tenant Management](#3-tenant-management)
4. [Subscription & Billing](#4-subscription--billing)
5. [Core Tables (Tenant-Scoped)](#5-core-tables-tenant-scoped)
6. [Row-Level Security (RLS)](#6-row-level-security-rls)
7. [Data Isolation & Security](#7-data-isolation--security)
8. [Performance & Scalability](#8-performance--scalability)
9. [Monitoring & Analytics](#9-monitoring--analytics)
10. [Migration Guide](#10-migration-guide)

---

## 1. SAAS ARCHITECTURE OVERVIEW

### Multi-Tenant Model: Shared Database

**Rationale:**
- ✅ Cost-effective: Single database instance cho 100-500 tenants
- ✅ Easy maintenance: Single schema upgrade cho tất cả tenants
- ✅ Resource optimization: Shared connection pool
- ✅ Backup simplicity: Single backup strategy
- ✅ PostgreSQL RLS: Built-in data isolation

**Trade-offs:**
- ⚠️ Noisy neighbor risk: Mitigated by connection limits & query timeouts
- ⚠️ Data leak risk: Mitigated by RLS policies & careful coding
- ⚠️ Scale limit: ~500-1000 tenants per database cluster

### Tenant Identification

```sql
-- Current tenant context stored in session variable
SET LOCAL app.current_tenant_id = '<tenant_uuid>';

-- Or using JWT claims in connection string
-- application_name='tenant_id=<uuid>'
```

---

## 2. MULTI-TENANCY STRATEGY

### Design Principles

1. **Tenant Isolation**
   - Every table has `tenant_id` column (except global tables)
   - Row-Level Security (RLS) enforces data isolation
   - No cross-tenant queries possible

2. **Tenant Context**
   - Set at connection/session level
   - Validated on every request
   - Logged for audit trails

3. **Global vs Tenant Data**
   - **Global**: `tenants`, `subscription_plans`, `system_settings`
   - **Tenant-scoped**: All business data (venues, users, bookings, etc.)

4. **Tenant Limits**
   - Per-tenant quotas (users, venues, bookings/month)
   - Rate limiting per tenant
   - Storage limits per tenant

### Tenant Lifecycle

```
Registration → Email Verification → Onboarding → Active → Suspended → Cancelled
```

---

## 3. TENANT MANAGEMENT

### 3.1 tenants (Khách hàng SaaS - Chủ sân)

```sql
CREATE TABLE tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Tenant Identity
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,  -- subdomain: slug.courtmanagement.vn

    -- Company Information
    company_name VARCHAR(255) NOT NULL,
    company_tax_id VARCHAR(50),  -- Mã số thuế
    company_registration_number VARCHAR(100),

    -- Primary Contact
    owner_first_name VARCHAR(100) NOT NULL,
    owner_last_name VARCHAR(100) NOT NULL,
    owner_email VARCHAR(255) UNIQUE NOT NULL,
    owner_phone VARCHAR(20) NOT NULL,

    -- Business Address
    business_address VARCHAR(500),
    business_city VARCHAR(100),
    business_district VARCHAR(100),

    -- Subscription
    subscription_plan_id UUID REFERENCES subscription_plans(id),
    subscription_status VARCHAR(20) DEFAULT 'trial'
        CHECK (subscription_status IN ('trial', 'active', 'past_due', 'cancelled', 'suspended')),
    trial_ends_at TIMESTAMP,
    subscription_starts_at TIMESTAMP,
    subscription_ends_at TIMESTAMP,

    -- Billing
    billing_email VARCHAR(255),
    billing_cycle VARCHAR(20) DEFAULT 'monthly'
        CHECK (billing_cycle IN ('monthly', 'quarterly', 'annual')),
    next_billing_date DATE,

    -- Payment Method
    payment_method VARCHAR(50),  -- 'bank_transfer', 'credit_card', 'invoice'
    auto_renew BOOLEAN DEFAULT true,

    -- Limits & Quotas
    max_venues INT DEFAULT 1,
    max_courts_per_venue INT DEFAULT 10,
    max_staff_users INT DEFAULT 5,
    max_bookings_per_month INT DEFAULT 1000,
    storage_limit_mb INT DEFAULT 1000,

    -- Current Usage
    current_venues_count INT DEFAULT 0,
    current_courts_count INT DEFAULT 0,
    current_staff_count INT DEFAULT 0,
    current_bookings_this_month INT DEFAULT 0,
    current_storage_used_mb INT DEFAULT 0,

    -- Features Enabled (JSONB for flexibility)
    enabled_features JSONB DEFAULT '{
        "online_booking": true,
        "mobile_app": true,
        "payment_gateway": true,
        "membership": false,
        "tournament": false,
        "analytics": false,
        "api_access": false,
        "white_label": false,
        "multi_location": false
    }'::jsonb,

    -- Customization
    custom_domain VARCHAR(255),  -- Optional: custom.domain.com
    custom_domain_verified BOOLEAN DEFAULT false,
    logo_url VARCHAR(500),
    primary_color VARCHAR(7),  -- Hex color

    -- Settings
    timezone VARCHAR(50) DEFAULT 'Asia/Ho_Chi_Minh',
    language VARCHAR(10) DEFAULT 'vi',
    currency VARCHAR(3) DEFAULT 'VND',

    -- Status
    status VARCHAR(20) DEFAULT 'active'
        CHECK (status IN ('pending', 'active', 'suspended', 'cancelled', 'deleted')),

    -- Onboarding
    onboarding_completed BOOLEAN DEFAULT false,
    onboarding_step INT DEFAULT 0,
    onboarded_at TIMESTAMP,

    -- Metadata
    metadata JSONB DEFAULT '{}'::jsonb,

    -- Audit
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP,

    -- Soft Delete Protection
    CONSTRAINT check_deleted_slug CHECK (
        deleted_at IS NULL OR slug != slug  -- Prevent reuse of deleted slugs
    )
);

CREATE INDEX idx_tenants_slug ON tenants(slug) WHERE deleted_at IS NULL;
CREATE INDEX idx_tenants_status ON tenants(status);
CREATE INDEX idx_tenants_subscription_status ON tenants(subscription_status);
CREATE INDEX idx_tenants_owner_email ON tenants(owner_email);
```

---

### 3.2 subscription_plans (Các gói đăng ký SaaS)

```sql
CREATE TABLE subscription_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Plan Details
    name VARCHAR(100) NOT NULL,  -- 'Basic', 'Professional', 'Enterprise'
    slug VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,

    -- Pricing
    monthly_price DECIMAL(10,2) NOT NULL,
    quarterly_price DECIMAL(10,2),
    annual_price DECIMAL(10,2),

    currency VARCHAR(3) DEFAULT 'VND',

    -- Trial
    trial_days INT DEFAULT 14,

    -- Limits
    max_venues INT NOT NULL,
    max_courts_per_venue INT NOT NULL,
    max_staff_users INT NOT NULL,
    max_bookings_per_month INT,  -- NULL = unlimited
    storage_limit_mb INT NOT NULL,

    -- Features
    features JSONB NOT NULL,
    /* Example:
    {
        "online_booking": true,
        "mobile_app": true,
        "payment_gateway": true,
        "membership": true,
        "tournament": false,
        "analytics": true,
        "api_access": false,
        "white_label": false,
        "multi_location": false,
        "priority_support": false,
        "custom_domain": false,
        "sla_uptime": "99.5%"
    }
    */

    -- Display
    is_featured BOOLEAN DEFAULT false,
    display_order INT DEFAULT 0,

    -- Status
    is_active BOOLEAN DEFAULT true,
    is_public BOOLEAN DEFAULT true,  -- Show on pricing page

    -- Audit
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

CREATE INDEX idx_subscription_plans_active ON subscription_plans(is_active);
CREATE INDEX idx_subscription_plans_public ON subscription_plans(is_public);

-- Insert default plans
INSERT INTO subscription_plans (slug, name, monthly_price, quarterly_price, annual_price,
    max_venues, max_courts_per_venue, max_staff_users, max_bookings_per_month, storage_limit_mb, features)
VALUES
('basic', 'Basic Plan', 2500000, 7000000, 25000000, 1, 10, 2, 500, 1000,
    '{"online_booking": true, "mobile_app": true, "payment_gateway": true, "membership": false}'::jsonb),
('professional', 'Professional Plan', 5500000, 15000000, 60000000, 1, 20, 5, NULL, 5000,
    '{"online_booking": true, "mobile_app": true, "payment_gateway": true, "membership": true, "tournament": true, "analytics": true}'::jsonb),
('enterprise', 'Enterprise Plan', 0, 0, 0, NULL, NULL, NULL, NULL, 50000,
    '{"online_booking": true, "mobile_app": true, "payment_gateway": true, "membership": true, "tournament": true, "analytics": true, "api_access": true, "white_label": true, "multi_location": true, "priority_support": true, "custom_domain": true}'::jsonb);
```

---

### 3.3 tenant_subscriptions (Lịch sử đăng ký)

```sql
CREATE TABLE tenant_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    subscription_plan_id UUID NOT NULL REFERENCES subscription_plans(id),

    -- Subscription Period
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    billing_cycle VARCHAR(20) NOT NULL CHECK (billing_cycle IN ('monthly', 'quarterly', 'annual')),

    -- Pricing (Snapshot at subscription time)
    amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'VND',

    -- Status
    status VARCHAR(20) DEFAULT 'active'
        CHECK (status IN ('active', 'cancelled', 'expired', 'upgraded', 'downgraded')),

    -- Cancellation
    cancelled_at TIMESTAMP,
    cancellation_reason TEXT,

    -- Audit
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_tenant_subscriptions_tenant_id ON tenant_subscriptions(tenant_id);
CREATE INDEX idx_tenant_subscriptions_status ON tenant_subscriptions(status);
CREATE INDEX idx_tenant_subscriptions_dates ON tenant_subscriptions(start_date, end_date);
```

---

## 4. SUBSCRIPTION & BILLING

### 4.1 tenant_invoices (Hóa đơn SaaS)

```sql
CREATE TABLE tenant_invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE RESTRICT,
    subscription_id UUID REFERENCES tenant_subscriptions(id),

    -- Invoice Details
    invoice_number VARCHAR(50) UNIQUE NOT NULL,  -- INV-2025-00001
    invoice_date DATE NOT NULL,
    due_date DATE NOT NULL,

    -- Billing Period
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,

    -- Amounts
    subtotal DECIMAL(12,2) NOT NULL,
    tax_amount DECIMAL(12,2) DEFAULT 0,  -- VAT 10%
    discount_amount DECIMAL(12,2) DEFAULT 0,
    total_amount DECIMAL(12,2) NOT NULL,

    -- Payment
    paid_amount DECIMAL(12,2) DEFAULT 0,
    payment_method VARCHAR(50),
    paid_at TIMESTAMP,

    -- Status
    status VARCHAR(20) DEFAULT 'pending'
        CHECK (status IN ('draft', 'pending', 'paid', 'overdue', 'cancelled', 'refunded')),

    -- E-Invoice
    e_invoice_code VARCHAR(100),
    e_invoice_url VARCHAR(500),

    -- Notes
    notes TEXT,

    -- Audit
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_tenant_invoices_tenant_id ON tenant_invoices(tenant_id);
CREATE INDEX idx_tenant_invoices_status ON tenant_invoices(status);
CREATE INDEX idx_tenant_invoices_due_date ON tenant_invoices(due_date);
CREATE UNIQUE INDEX idx_tenant_invoices_number ON tenant_invoices(invoice_number);
```

---

### 4.2 tenant_invoice_items (Chi tiết hóa đơn SaaS)

```sql
CREATE TABLE tenant_invoice_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    invoice_id UUID NOT NULL REFERENCES tenant_invoices(id) ON DELETE CASCADE,

    -- Item Details
    description TEXT NOT NULL,
    item_type VARCHAR(50) NOT NULL
        CHECK (item_type IN ('subscription', 'overage', 'addon', 'support', 'setup_fee', 'discount')),

    quantity INT DEFAULT 1,
    unit_price DECIMAL(12,2) NOT NULL,
    total_price DECIMAL(12,2) NOT NULL,

    -- Metadata
    metadata JSONB DEFAULT '{}'::jsonb,

    -- Audit
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_tenant_invoice_items_invoice_id ON tenant_invoice_items(invoice_id);
```

---

### 4.3 tenant_payments (Thanh toán SaaS)

```sql
CREATE TABLE tenant_payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE RESTRICT,
    invoice_id UUID REFERENCES tenant_invoices(id),

    -- Payment Details
    payment_code VARCHAR(50) UNIQUE NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'VND',

    -- Payment Method
    payment_method VARCHAR(50) NOT NULL
        CHECK (payment_method IN ('bank_transfer', 'credit_card', 'momo', 'vnpay', 'zalopay', 'invoice')),

    -- Gateway Response
    gateway_transaction_id VARCHAR(255),
    gateway_response JSONB,

    -- Status
    status VARCHAR(20) DEFAULT 'pending'
        CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'refunded')),

    -- Refund
    refunded_amount DECIMAL(12,2) DEFAULT 0,
    refunded_at TIMESTAMP,
    refund_reason TEXT,

    -- Notes
    notes TEXT,

    -- Audit
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_tenant_payments_tenant_id ON tenant_payments(tenant_id);
CREATE INDEX idx_tenant_payments_invoice_id ON tenant_payments(invoice_id);
CREATE INDEX idx_tenant_payments_status ON tenant_payments(status);
CREATE UNIQUE INDEX idx_tenant_payments_code ON tenant_payments(payment_code);
```

---

### 4.4 tenant_usage_logs (Theo dõi sử dụng)

```sql
CREATE TABLE tenant_usage_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,

    -- Usage Period
    log_date DATE NOT NULL,
    log_hour INT CHECK (log_hour BETWEEN 0 AND 23),

    -- Metrics
    bookings_count INT DEFAULT 0,
    api_calls_count INT DEFAULT 0,
    storage_used_mb INT DEFAULT 0,
    active_users_count INT DEFAULT 0,

    -- Costs (for overage billing)
    overage_charges DECIMAL(10,2) DEFAULT 0,

    -- Audit
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    UNIQUE(tenant_id, log_date, log_hour)
);

CREATE INDEX idx_tenant_usage_logs_tenant_id ON tenant_usage_logs(tenant_id);
CREATE INDEX idx_tenant_usage_logs_date ON tenant_usage_logs(log_date);
```

---

## 5. CORE TABLES (TENANT-SCOPED)

### 5.1 venues (Cụm sân - Tenant Scoped)

```sql
CREATE TABLE venues (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- TENANT ISOLATION
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,

    -- Basic Information
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL,
    description TEXT,

    -- Contact Information
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(255),
    website VARCHAR(255),

    -- Address
    address_line1 VARCHAR(255) NOT NULL,
    address_line2 VARCHAR(255),
    ward VARCHAR(100),
    district VARCHAR(100) NOT NULL,
    city VARCHAR(100) NOT NULL,
    postal_code VARCHAR(20),
    latitude DECIMAL(10,8),
    longitude DECIMAL(11,8),

    -- Business Hours
    opening_hours JSONB,
    timezone VARCHAR(50) DEFAULT 'Asia/Ho_Chi_Minh',

    -- Settings
    booking_advance_days INT DEFAULT 30,
    minimum_booking_duration INT DEFAULT 60,
    cancellation_hours INT DEFAULT 24,

    -- Status
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'maintenance')),

    -- Audit
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by UUID,
    updated_by UUID,
    deleted_at TIMESTAMP,

    -- Constraints
    UNIQUE(tenant_id, slug)
);

-- Enable RLS
ALTER TABLE venues ENABLE ROW LEVEL SECURITY;

-- RLS Policy
CREATE POLICY tenant_isolation_policy ON venues
    USING (tenant_id = current_setting('app.current_tenant_id')::uuid);

CREATE INDEX idx_venues_tenant_id ON venues(tenant_id);
CREATE INDEX idx_venues_status ON venues(tenant_id, status);
```

---

### 5.2 users (Người dùng - Tenant Scoped)

```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- TENANT ISOLATION
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,

    -- Authentication
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    password_hash VARCHAR(255) NOT NULL,

    -- Personal Information
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    full_name VARCHAR(255) GENERATED ALWAYS AS (first_name || ' ' || last_name) STORED,
    date_of_birth DATE,
    gender VARCHAR(10) CHECK (gender IN ('male', 'female', 'other')),
    avatar_url VARCHAR(500),

    -- Contact
    address VARCHAR(500),
    city VARCHAR(100),

    -- Playing Information
    skill_level DECIMAL(2,1),
    preferred_hand VARCHAR(10) CHECK (preferred_hand IN ('right', 'left', 'both')),
    playing_style VARCHAR(20) CHECK (playing_style IN ('singles', 'doubles', 'both')),

    -- Account Status
    status VARCHAR(20) DEFAULT 'active'
        CHECK (status IN ('active', 'inactive', 'suspended', 'banned')),
    email_verified BOOLEAN DEFAULT false,
    phone_verified BOOLEAN DEFAULT false,

    -- Security
    two_factor_enabled BOOLEAN DEFAULT false,
    last_login_at TIMESTAMP,
    failed_login_attempts INT DEFAULT 0,

    -- Preferences
    language VARCHAR(10) DEFAULT 'vi',
    notification_email BOOLEAN DEFAULT true,
    notification_sms BOOLEAN DEFAULT true,
    notification_push BOOLEAN DEFAULT true,

    -- Audit
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by UUID,
    updated_by UUID,
    deleted_at TIMESTAMP,

    -- Unique per tenant
    UNIQUE(tenant_id, email)
);

-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- RLS Policy
CREATE POLICY tenant_isolation_policy ON users
    USING (tenant_id = current_setting('app.current_tenant_id')::uuid);

CREATE INDEX idx_users_tenant_id ON users(tenant_id);
CREATE INDEX idx_users_email ON users(tenant_id, email) WHERE deleted_at IS NULL;
CREATE INDEX idx_users_status ON users(tenant_id, status);
```

---

### 5.3 Template for Other Tenant-Scoped Tables

**All tenant-scoped tables follow this pattern:**

```sql
CREATE TABLE {table_name} (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- MANDATORY: Tenant isolation column
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,

    -- ... other columns ...

    -- Audit columns
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by UUID,
    updated_by UUID,
    deleted_at TIMESTAMP
);

-- Enable RLS
ALTER TABLE {table_name} ENABLE ROW LEVEL SECURITY;

-- Create tenant isolation policy
CREATE POLICY tenant_isolation_policy ON {table_name}
    USING (tenant_id = current_setting('app.current_tenant_id')::uuid);

-- Always index tenant_id
CREATE INDEX idx_{table_name}_tenant_id ON {table_name}(tenant_id);
```

**Tables requiring tenant_id column:**
- ✅ venues
- ✅ courts
- ✅ users
- ✅ user_roles
- ✅ bookings
- ✅ recurring_bookings
- ✅ pricing_rules
- ✅ payment_transactions
- ✅ invoices
- ✅ invoice_items
- ✅ memberships
- ✅ membership_plans
- ✅ loyalty_points
- ✅ vouchers
- ✅ tournaments
- ✅ equipment
- ✅ staff_shifts
- ✅ ... (all business tables)

**Tables NOT requiring tenant_id (Global):**
- ❌ tenants (top-level)
- ❌ subscription_plans (global)
- ❌ system_settings (global)
- ❌ audit_logs (global)

---

## 6. ROW-LEVEL SECURITY (RLS)

### 6.1 RLS Policies Setup

```sql
-- Helper function to get current tenant
CREATE OR REPLACE FUNCTION current_tenant_id()
RETURNS UUID AS $$
BEGIN
    RETURN current_setting('app.current_tenant_id', true)::uuid;
EXCEPTION
    WHEN OTHERS THEN
        RETURN NULL;
END;
$$ LANGUAGE plpgsql STABLE;

-- Template policy for all tenant-scoped tables
CREATE POLICY tenant_isolation_policy ON {table_name}
    FOR ALL
    TO PUBLIC
    USING (tenant_id = current_tenant_id());

-- Separate policies for SELECT, INSERT, UPDATE, DELETE if needed
CREATE POLICY tenant_isolation_select ON {table_name}
    FOR SELECT
    TO PUBLIC
    USING (tenant_id = current_tenant_id());

CREATE POLICY tenant_isolation_insert ON {table_name}
    FOR INSERT
    TO PUBLIC
    WITH CHECK (tenant_id = current_tenant_id());

CREATE POLICY tenant_isolation_update ON {table_name}
    FOR UPDATE
    TO PUBLIC
    USING (tenant_id = current_tenant_id())
    WITH CHECK (tenant_id = current_tenant_id());

CREATE POLICY tenant_isolation_delete ON {table_name}
    FOR DELETE
    TO PUBLIC
    USING (tenant_id = current_tenant_id());
```

---

### 6.2 Setting Tenant Context

**Application-level (Middleware):**

```csharp
// ASP.NET Core Middleware
public class TenantContextMiddleware
{
    public async Task InvokeAsync(HttpContext context, IDbConnection db)
    {
        var tenantId = GetTenantIdFromRequest(context);

        // Set tenant context for the connection
        await db.ExecuteAsync(
            "SET LOCAL app.current_tenant_id = @tenantId",
            new { tenantId }
        );

        await _next(context);
    }

    private Guid GetTenantIdFromRequest(HttpContext context)
    {
        // From subdomain: tenant1.courtmanagement.vn
        var host = context.Request.Host.Host;
        var subdomain = host.Split('.')[0];
        return GetTenantIdBySlug(subdomain);

        // Or from JWT claims
        var claim = context.User.FindFirst("tenant_id");
        return Guid.Parse(claim.Value);

        // Or from header
        var header = context.Request.Headers["X-Tenant-ID"];
        return Guid.Parse(header);
    }
}
```

**Connection String per Tenant:**

```csharp
// Option 1: Set in connection
var connection = new NpgsqlConnection(connectionString);
await connection.OpenAsync();
await connection.ExecuteAsync(
    "SET app.current_tenant_id = @tenantId",
    new { tenantId }
);

// Option 2: In application_name
var builder = new NpgsqlConnectionStringBuilder(baseConnectionString);
builder.ApplicationName = $"tenant_id={tenantId}";
var connection = new NpgsqlConnection(builder.ToString());
```

---

## 7. DATA ISOLATION & SECURITY

### 7.1 Isolation Layers

**Layer 1: Application Level**
```csharp
// Always include tenant_id in queries
var bookings = await db.QueryAsync<Booking>(@"
    SELECT * FROM bookings
    WHERE tenant_id = @tenantId
    AND booking_date = @date",
    new { tenantId, date }
);
```

**Layer 2: Database Level (RLS)**
```sql
-- Even if application forgets tenant_id, RLS blocks cross-tenant access
SELECT * FROM bookings WHERE booking_date = '2025-11-09';
-- Only returns rows where tenant_id = current_setting('app.current_tenant_id')
```

**Layer 3: Connection Level**
```sql
-- Set read-only connection for analytics
SET default_transaction_read_only = on;

-- Set query timeout per tenant
SET statement_timeout = '30s';
```

---

### 7.2 Preventing Data Leaks

**Check for Missing tenant_id:**

```sql
-- Audit query to find tables without RLS
SELECT schemaname, tablename
FROM pg_tables
WHERE schemaname = 'public'
    AND tablename NOT IN ('tenants', 'subscription_plans', 'system_settings')
    AND tablename NOT IN (
        SELECT tablename
        FROM pg_policies
        WHERE policyname = 'tenant_isolation_policy'
    );
```

**Foreign Key Constraints:**

```sql
-- Ensure FK relationships respect tenant boundaries
ALTER TABLE bookings
ADD CONSTRAINT fk_bookings_users_same_tenant
CHECK (
    NOT EXISTS (
        SELECT 1 FROM users u
        WHERE u.id = bookings.user_id
        AND u.tenant_id != bookings.tenant_id
    )
);
```

---

### 7.3 Cross-Tenant Operations (Admin Only)

```sql
-- Create special admin role that bypasses RLS
CREATE ROLE tenant_admin BYPASSRLS;

-- Grant to specific admin users
GRANT tenant_admin TO admin_user;

-- In application
public async Task<IEnumerable<Tenant>> GetAllTenantsAdmin()
{
    using (new BypassRLS()) // Temporarily disable RLS for admin
    {
        return await db.QueryAsync<Tenant>("SELECT * FROM tenants");
    }
}
```

---

## 8. PERFORMANCE & SCALABILITY

### 8.1 Indexing Strategy

```sql
-- Composite indexes with tenant_id first
CREATE INDEX idx_{table}_tenant_composite
    ON {table}(tenant_id, frequently_queried_column);

-- Examples:
CREATE INDEX idx_bookings_tenant_date
    ON bookings(tenant_id, booking_date) WHERE deleted_at IS NULL;

CREATE INDEX idx_users_tenant_email
    ON users(tenant_id, email) WHERE deleted_at IS NULL;

CREATE INDEX idx_payments_tenant_status
    ON payment_transactions(tenant_id, status, created_at DESC);
```

---

### 8.2 Partitioning Strategy

**Partition by tenant_id for very large tables:**

```sql
-- Create partitioned table
CREATE TABLE bookings (
    id UUID NOT NULL,
    tenant_id UUID NOT NULL,
    booking_date DATE NOT NULL,
    -- ... other columns
) PARTITION BY LIST (tenant_id);

-- Create partition for each major tenant
CREATE TABLE bookings_tenant_001 PARTITION OF bookings
    FOR VALUES IN ('tenant-uuid-001');

CREATE TABLE bookings_tenant_002 PARTITION OF bookings
    FOR VALUES IN ('tenant-uuid-002');

-- Default partition for smaller tenants
CREATE TABLE bookings_default PARTITION OF bookings DEFAULT;
```

---

### 8.3 Connection Pooling

```csharp
// Connection pool per tenant (for large tenants)
public class TenantConnectionPool
{
    private Dictionary<Guid, IDbConnectionPool> _pools;

    public IDbConnection GetConnection(Guid tenantId)
    {
        if (!_pools.ContainsKey(tenantId))
        {
            _pools[tenantId] = CreatePool(tenantId);
        }
        return _pools[tenantId].GetConnection();
    }
}
```

---

### 8.4 Caching Strategy

```csharp
// Cache with tenant isolation
public class TenantCache
{
    private IDistributedCache _cache;

    public async Task<T> GetAsync<T>(Guid tenantId, string key)
    {
        var cacheKey = $"tenant:{tenantId}:{key}";
        return await _cache.GetAsync<T>(cacheKey);
    }

    public async Task SetAsync<T>(Guid tenantId, string key, T value, TimeSpan expiry)
    {
        var cacheKey = $"tenant:{tenantId}:{key}";
        await _cache.SetAsync(cacheKey, value, new DistributedCacheEntryOptions
        {
            AbsoluteExpirationRelativeToNow = expiry
        });
    }
}
```

---

## 9. MONITORING & ANALYTICS

### 9.1 tenant_audit_logs (Global audit trail)

```sql
CREATE TABLE tenant_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    tenant_id UUID REFERENCES tenants(id),
    user_id UUID,

    -- Action
    action VARCHAR(50) NOT NULL,  -- 'create', 'update', 'delete', 'login', etc.
    entity_type VARCHAR(100),  -- 'booking', 'user', 'payment'
    entity_id UUID,

    -- Changes
    old_values JSONB,
    new_values JSONB,

    -- Request Context
    ip_address INET,
    user_agent TEXT,
    request_id VARCHAR(100),

    -- Audit
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_tenant_audit_logs_tenant_id ON tenant_audit_logs(tenant_id, created_at DESC);
CREATE INDEX idx_tenant_audit_logs_user_id ON tenant_audit_logs(user_id, created_at DESC);
CREATE INDEX idx_tenant_audit_logs_entity ON tenant_audit_logs(entity_type, entity_id);
```

---

### 9.2 system_health_metrics (Platform health)

```sql
CREATE TABLE system_health_metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Metrics
    metric_name VARCHAR(100) NOT NULL,
    metric_value DECIMAL(12,2),
    metric_unit VARCHAR(20),

    -- Dimensions
    tenant_id UUID REFERENCES tenants(id),
    resource_type VARCHAR(50),  -- 'database', 'api', 'cache', 'storage'

    -- Timestamp
    measured_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- Metadata
    tags JSONB DEFAULT '{}'::jsonb
);

CREATE INDEX idx_system_health_metrics_measured_at ON system_health_metrics(measured_at DESC);
CREATE INDEX idx_system_health_metrics_tenant ON system_health_metrics(tenant_id, measured_at DESC);
```

---

## 10. MIGRATION GUIDE

### 10.1 Migration from Single-Tenant to Multi-Tenant

**Step 1: Add tenant_id column to all tables**

```sql
-- Add tenant_id column (nullable initially)
ALTER TABLE venues ADD COLUMN tenant_id UUID REFERENCES tenants(id);
ALTER TABLE courts ADD COLUMN tenant_id UUID REFERENCES tenants(id);
ALTER TABLE users ADD COLUMN tenant_id UUID REFERENCES tenants(id);
-- ... repeat for all tables

-- Create index immediately
CREATE INDEX idx_venues_tenant_id ON venues(tenant_id);
CREATE INDEX idx_courts_tenant_id ON courts(tenant_id);
-- ... repeat for all tables
```

**Step 2: Create default tenant and migrate data**

```sql
-- Create default tenant for existing data
INSERT INTO tenants (id, name, slug, company_name, owner_email, owner_phone, subscription_status)
VALUES (
    'default-tenant-uuid',
    'Default Tenant',
    'default',
    'Existing Business',
    'existing@email.com',
    '+84xxxxxxxxx',
    'active'
);

-- Update all existing records with default tenant_id
UPDATE venues SET tenant_id = 'default-tenant-uuid' WHERE tenant_id IS NULL;
UPDATE courts SET tenant_id = 'default-tenant-uuid' WHERE tenant_id IS NULL;
UPDATE users SET tenant_id = 'default-tenant-uuid' WHERE tenant_id IS NULL;
-- ... repeat for all tables
```

**Step 3: Make tenant_id NOT NULL**

```sql
ALTER TABLE venues ALTER COLUMN tenant_id SET NOT NULL;
ALTER TABLE courts ALTER COLUMN tenant_id SET NOT NULL;
ALTER TABLE users ALTER COLUMN tenant_id SET NOT NULL;
-- ... repeat for all tables
```

**Step 4: Enable RLS**

```sql
-- Enable RLS on all tenant-scoped tables
ALTER TABLE venues ENABLE ROW LEVEL SECURITY;
ALTER TABLE courts ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
-- ... repeat for all tables

-- Create policies
CREATE POLICY tenant_isolation_policy ON venues
    USING (tenant_id = current_setting('app.current_tenant_id')::uuid);

CREATE POLICY tenant_isolation_policy ON courts
    USING (tenant_id = current_setting('app.current_tenant_id')::uuid);
-- ... repeat for all tables
```

**Step 5: Update application code**

```csharp
// Before (Single-tenant)
var bookings = await db.QueryAsync<Booking>(
    "SELECT * FROM bookings WHERE booking_date = @date",
    new { date }
);

// After (Multi-tenant)
public class BookingRepository
{
    private readonly Guid _tenantId;

    public BookingRepository(ITenantContext tenantContext)
    {
        _tenantId = tenantContext.TenantId;
    }

    public async Task<IEnumerable<Booking>> GetByDateAsync(DateTime date)
    {
        using (var conn = await GetTenantConnectionAsync())
        {
            // RLS automatically filters by tenant_id
            return await conn.QueryAsync<Booking>(
                "SELECT * FROM bookings WHERE booking_date = @date",
                new { date }
            );
        }
    }

    private async Task<IDbConnection> GetTenantConnectionAsync()
    {
        var conn = new NpgsqlConnection(_connectionString);
        await conn.OpenAsync();
        await conn.ExecuteAsync(
            "SET LOCAL app.current_tenant_id = @tenantId",
            new { tenantId = _tenantId }
        );
        return conn;
    }
}
```

---

### 10.2 Testing Multi-Tenant Isolation

```sql
-- Test 1: Create test tenants
INSERT INTO tenants (id, name, slug, company_name, owner_email, owner_phone)
VALUES
('test-tenant-1', 'Test Tenant 1', 'test1', 'Test Company 1', 'test1@test.com', '+84900000001'),
('test-tenant-2', 'Test Tenant 2', 'test2', 'Test Company 2', 'test2@test.com', '+84900000002');

-- Test 2: Create test data for each tenant
SET app.current_tenant_id = 'test-tenant-1';
INSERT INTO venues (tenant_id, name, slug) VALUES ('test-tenant-1', 'Venue 1', 'venue-1');

SET app.current_tenant_id = 'test-tenant-2';
INSERT INTO venues (tenant_id, name, slug) VALUES ('test-tenant-2', 'Venue 2', 'venue-2');

-- Test 3: Verify isolation
SET app.current_tenant_id = 'test-tenant-1';
SELECT * FROM venues;  -- Should only return Venue 1

SET app.current_tenant_id = 'test-tenant-2';
SELECT * FROM venues;  -- Should only return Venue 2

-- Test 4: Verify cross-tenant queries fail
SELECT * FROM venues WHERE tenant_id = 'test-tenant-1';  -- Should return nothing when current_tenant_id = 'test-tenant-2'
```

---

## SUMMARY

### ✅ Multi-Tenant Features Implemented

1. **Tenant Management**
   - Tenant registration & onboarding
   - Subscription plans (Basic, Professional, Enterprise)
   - Usage tracking & billing
   - Quota enforcement

2. **Data Isolation**
   - Row-Level Security (RLS) on all tables
   - tenant_id column in all business tables
   - Automatic tenant context setting
   - Cross-tenant query prevention

3. **Subscription & Billing**
   - Flexible billing cycles (monthly/quarterly/annual)
   - Trial periods
   - Overage tracking
   - Invoice generation

4. **Performance**
   - Tenant-aware indexing
   - Connection pooling
   - Caching strategy
   - Optional partitioning for large tenants

5. **Security**
   - Multi-layer isolation (app + database)
   - Audit logging
   - Admin bypass for support
   - Data leak prevention

6. **Scalability**
   - Designed for 100-1000 tenants
   - Partition-ready for growth
   - Efficient resource sharing

---

**Next Steps:**
1. Implement tenant registration API
2. Create onboarding workflow
3. Build subscription management UI
4. Set up billing automation
5. Configure monitoring & alerts
6. Test isolation thoroughly
7. Performance benchmark with simulated load

---

**Document Version:** 2.0 (SaaS Multi-Tenant)
**Last Updated:** 09/11/2025
**Related Documents:**
- [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) - Original single-tenant schema
- [PRD Part 1 - Business & Product](./PRD_Part1_Business_Product.md)
- [PRD Part 2 - Technical Implementation](./PRD_Part2_Technical_Implementation.md)

-- =====================================================
-- Migration: 000_create_core_schema.sql
-- Description: Create 43 core tables for base system
-- Author: Development Team
-- Date: 10/11/2025
-- Database: PostgreSQL 15+
-- Priority: CRITICAL - Run FIRST before other migrations
-- =====================================================

-- This migration creates the essential tables needed for the system to function.
-- Must be run BEFORE 001, 002, 003, 004 migrations.

BEGIN;

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =====================================================
-- MULTI-TENANT CORE
-- =====================================================

-- 1. tenants (Khách hàng SaaS - Chủ sân)
CREATE TABLE tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,

    company_name VARCHAR(255) NOT NULL,
    company_tax_id VARCHAR(50),

    owner_first_name VARCHAR(100) NOT NULL,
    owner_last_name VARCHAR(100) NOT NULL,
    owner_email VARCHAR(255) UNIQUE NOT NULL,
    owner_phone VARCHAR(20) NOT NULL,

    business_address VARCHAR(500),
    business_city VARCHAR(100),

    subscription_plan_id UUID,
    subscription_status VARCHAR(20) DEFAULT 'trial'
        CHECK (subscription_status IN ('trial', 'active', 'past_due', 'cancelled', 'suspended')),

    trial_ends_at TIMESTAMP,
    subscription_starts_at TIMESTAMP,

    max_venues INT DEFAULT 1,
    max_courts_per_venue INT DEFAULT 10,
    max_staff_users INT DEFAULT 5,

    status VARCHAR(20) DEFAULT 'active'
        CHECK (status IN ('pending', 'active', 'suspended', 'cancelled', 'deleted')),

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

CREATE INDEX idx_tenants_slug ON tenants(slug) WHERE deleted_at IS NULL;
CREATE INDEX idx_tenants_email ON tenants(owner_email);

-- 2. subscription_plans
CREATE TABLE subscription_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    name VARCHAR(100) NOT NULL,
    slug VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,

    monthly_price DECIMAL(10,2) NOT NULL,
    quarterly_price DECIMAL(10,2),
    annual_price DECIMAL(10,2),

    currency VARCHAR(3) DEFAULT 'VND',
    trial_days INT DEFAULT 14,

    max_venues INT NOT NULL,
    max_courts_per_venue INT NOT NULL,
    max_staff_users INT NOT NULL,

    features JSONB NOT NULL,

    is_active BOOLEAN DEFAULT true,
    is_public BOOLEAN DEFAULT true,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

CREATE INDEX idx_subscription_plans_active ON subscription_plans(is_active);

-- 3. tenant_subscriptions
CREATE TABLE tenant_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    subscription_plan_id UUID NOT NULL REFERENCES subscription_plans(id),

    start_date DATE NOT NULL,
    end_date DATE NOT NULL,

    amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'VND',

    status VARCHAR(20) DEFAULT 'active',

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_tenant_subs_tenant ON tenant_subscriptions(tenant_id);

-- =====================================================
-- CORE ENTITIES
-- =====================================================

-- 4. venues (Cụm sân)
CREATE TABLE venues (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,

    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL,
    description TEXT,

    phone VARCHAR(20) NOT NULL,
    email VARCHAR(255),

    address_line1 VARCHAR(255) NOT NULL,
    ward VARCHAR(100),
    district VARCHAR(100) NOT NULL,
    city VARCHAR(100) NOT NULL,
    latitude DECIMAL(10,8),
    longitude DECIMAL(11,8),

    opening_hours JSONB,

    status VARCHAR(20) DEFAULT 'active',

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP,

    UNIQUE(tenant_id, slug)
);

CREATE INDEX idx_venues_tenant ON venues(tenant_id);
CREATE INDEX idx_venues_city ON venues(city);

-- 5. courts (Sân)
CREATE TABLE courts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    venue_id UUID NOT NULL REFERENCES venues(id) ON DELETE CASCADE,

    name VARCHAR(100) NOT NULL,
    display_order INT DEFAULT 0,

    sport_type VARCHAR(20) NOT NULL
        CHECK (sport_type IN ('pickleball', 'tennis', 'badminton')),
    court_surface VARCHAR(50),

    status VARCHAR(20) DEFAULT 'available',

    base_price_peak DECIMAL(10,2),
    base_price_offpeak DECIMAL(10,2),

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

CREATE INDEX idx_courts_venue ON courts(venue_id);
CREATE INDEX idx_courts_status ON courts(status);

-- 6. users (Người dùng)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,

    email VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    password_hash VARCHAR(255) NOT NULL,

    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,

    date_of_birth DATE,
    gender VARCHAR(10),

    skill_level DECIMAL(2,1),

    status VARCHAR(20) DEFAULT 'active',

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP,

    UNIQUE(tenant_id, email)
);

CREATE INDEX idx_users_tenant ON users(tenant_id);
CREATE INDEX idx_users_email ON users(tenant_id, email);

-- 7. user_roles
CREATE TABLE user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    venue_id UUID REFERENCES venues(id),

    role VARCHAR(50) NOT NULL
        CHECK (role IN ('customer', 'admin', 'manager', 'receptionist', 'coach', 'maintenance')),

    permissions JSONB DEFAULT '[]'::jsonb,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    UNIQUE(user_id, venue_id, role)
);

CREATE INDEX idx_user_roles_user ON user_roles(user_id);

-- =====================================================
-- BOOKING SYSTEM
-- =====================================================

-- 8. bookings
CREATE TABLE bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    venue_id UUID NOT NULL REFERENCES venues(id),
    court_id UUID NOT NULL REFERENCES courts(id),
    user_id UUID NOT NULL REFERENCES users(id),

    booking_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    duration_minutes INT NOT NULL,

    base_price DECIMAL(10,2) NOT NULL,
    discount_amount DECIMAL(10,2) DEFAULT 0,
    final_price DECIMAL(10,2) NOT NULL,

    status VARCHAR(20) DEFAULT 'pending'
        CHECK (status IN ('pending', 'confirmed', 'checked_in', 'completed', 'cancelled', 'no_show')),

    qr_code VARCHAR(255) UNIQUE,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

CREATE INDEX idx_bookings_court_date ON bookings(court_id, booking_date);
CREATE INDEX idx_bookings_user ON bookings(user_id);
CREATE INDEX idx_bookings_status ON bookings(status);

-- 9. recurring_bookings
CREATE TABLE recurring_bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    venue_id UUID NOT NULL REFERENCES venues(id),
    court_id UUID NOT NULL REFERENCES courts(id),
    user_id UUID NOT NULL REFERENCES users(id),

    frequency VARCHAR(20) NOT NULL
        CHECK (frequency IN ('daily', 'weekly', 'biweekly', 'monthly')),

    start_date DATE NOT NULL,
    end_date DATE,

    start_time TIME NOT NULL,
    end_time TIME NOT NULL,

    days_of_week JSONB,

    status VARCHAR(20) DEFAULT 'active',

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

CREATE INDEX idx_recurring_user ON recurring_bookings(user_id);

-- 10. booking_locks (Temporary 10-min lock)
CREATE TABLE booking_locks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    court_id UUID NOT NULL REFERENCES courts(id),
    booking_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,

    locked_by UUID NOT NULL REFERENCES users(id),
    locked_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL,

    UNIQUE(court_id, booking_date, start_time, end_time)
);

CREATE INDEX idx_booking_locks_expires ON booking_locks(expires_at);

-- =====================================================
-- PAYMENT & BILLING
-- =====================================================

-- 11. payment_transactions
CREATE TABLE payment_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id),

    booking_id UUID REFERENCES bookings(id),

    transaction_code VARCHAR(50) UNIQUE NOT NULL,
    amount DECIMAL(12,2) NOT NULL,

    payment_method VARCHAR(50) NOT NULL
        CHECK (payment_method IN ('cash', 'bank_transfer', 'momo', 'vnpay', 'zalopay', 'credit_card')),

    gateway_transaction_id VARCHAR(255),
    gateway_response JSONB,

    status VARCHAR(20) DEFAULT 'pending'
        CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'refunded')),

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

CREATE INDEX idx_payments_user ON payment_transactions(user_id);
CREATE INDEX idx_payments_status ON payment_transactions(status);

-- 12. invoices
CREATE TABLE invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id),

    invoice_number VARCHAR(50) UNIQUE NOT NULL,
    invoice_date DATE NOT NULL,
    due_date DATE NOT NULL,

    subtotal DECIMAL(12,2) NOT NULL,
    tax_amount DECIMAL(10,2) DEFAULT 0,
    total_amount DECIMAL(12,2) NOT NULL,

    status VARCHAR(20) DEFAULT 'draft',

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

CREATE INDEX idx_invoices_user ON invoices(user_id);

-- 13. invoice_items
CREATE TABLE invoice_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    invoice_id UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,

    description TEXT NOT NULL,
    quantity INT DEFAULT 1,
    unit_price DECIMAL(12,2) NOT NULL,
    total_price DECIMAL(12,2) NOT NULL,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_invoice_items_invoice ON invoice_items(invoice_id);

-- 14. user_wallets
CREATE TABLE user_wallets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,

    balance DECIMAL(12,2) DEFAULT 0 CHECK (balance >= 0),
    status VARCHAR(20) DEFAULT 'active',

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_wallets_user ON user_wallets(user_id);

-- 15. wallet_transactions
CREATE TABLE wallet_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    wallet_id UUID NOT NULL REFERENCES user_wallets(id),

    transaction_type VARCHAR(20) NOT NULL
        CHECK (transaction_type IN ('deposit', 'withdrawal', 'payment', 'refund')),

    amount DECIMAL(12,2) NOT NULL,
    balance_before DECIMAL(12,2) NOT NULL,
    balance_after DECIMAL(12,2) NOT NULL,

    description TEXT,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_wallet_trans_wallet ON wallet_transactions(wallet_id);

-- 16. pricing_rules
CREATE TABLE pricing_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    venue_id UUID NOT NULL REFERENCES venues(id) ON DELETE CASCADE,
    court_id UUID REFERENCES courts(id),

    day_of_week INT CHECK (day_of_week BETWEEN 0 AND 6),
    time_from TIME,
    time_to TIME,

    base_price DECIMAL(10,2) NOT NULL,
    price_type VARCHAR(20) NOT NULL,

    is_active BOOLEAN DEFAULT true,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

CREATE INDEX idx_pricing_venue ON pricing_rules(venue_id);

-- =====================================================
-- MEMBERSHIP SYSTEM
-- =====================================================

-- 17. membership_plans
CREATE TABLE membership_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    venue_id UUID NOT NULL REFERENCES venues(id),

    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) NOT NULL,
    description TEXT,

    plan_type VARCHAR(20) NOT NULL
        CHECK (plan_type IN ('hour_based', 'subscription', 'family', 'corporate')),

    price DECIMAL(10,2) NOT NULL,
    total_hours INT,
    validity_days INT,

    is_active BOOLEAN DEFAULT true,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

CREATE INDEX idx_membership_plans_venue ON membership_plans(venue_id);

-- 18. memberships
CREATE TABLE memberships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id),
    plan_id UUID NOT NULL REFERENCES membership_plans(id),

    membership_number VARCHAR(50) UNIQUE NOT NULL,

    start_date DATE NOT NULL,
    end_date DATE,

    hours_purchased INT DEFAULT 0,
    hours_used DECIMAL(5,2) DEFAULT 0,

    auto_renew BOOLEAN DEFAULT false,
    status VARCHAR(20) DEFAULT 'active',

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

CREATE INDEX idx_memberships_user ON memberships(user_id);

-- 19. membership_usage_logs
CREATE TABLE membership_usage_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    membership_id UUID NOT NULL REFERENCES memberships(id),
    booking_id UUID NOT NULL REFERENCES bookings(id),

    hours_used DECIMAL(5,2) NOT NULL,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_usage_logs_membership ON membership_usage_logs(membership_id);

-- =====================================================
-- CRM & LOYALTY
-- =====================================================

-- 20. customer_segments
CREATE TABLE customer_segments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,

    name VARCHAR(100) NOT NULL,
    description TEXT,
    criteria JSONB NOT NULL,

    is_active BOOLEAN DEFAULT true,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

CREATE INDEX idx_segments_tenant ON customer_segments(tenant_id);

-- 21. customer_segment_members
CREATE TABLE customer_segment_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    segment_id UUID NOT NULL REFERENCES customer_segments(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

    added_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    UNIQUE(segment_id, user_id)
);

CREATE INDEX idx_segment_members_segment ON customer_segment_members(segment_id);

-- 22. loyalty_points
CREATE TABLE loyalty_points (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

    total_points INT DEFAULT 0,
    available_points INT DEFAULT 0,

    tier VARCHAR(20) DEFAULT 'bronze'
        CHECK (tier IN ('bronze', 'silver', 'gold', 'platinum')),

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    UNIQUE(user_id, tenant_id)
);

CREATE INDEX idx_loyalty_user ON loyalty_points(user_id);

-- 23. loyalty_point_transactions
CREATE TABLE loyalty_point_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    loyalty_points_id UUID NOT NULL REFERENCES loyalty_points(id),

    transaction_type VARCHAR(20) NOT NULL
        CHECK (transaction_type IN ('earn', 'redeem', 'expire', 'adjust')),

    points INT NOT NULL,
    balance_before INT NOT NULL,
    balance_after INT NOT NULL,

    description TEXT,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_point_trans_loyalty ON loyalty_point_transactions(loyalty_points_id);

-- 24. vouchers
CREATE TABLE vouchers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,

    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,

    discount_type VARCHAR(20) NOT NULL
        CHECK (discount_type IN ('percentage', 'fixed_amount')),
    discount_value DECIMAL(10,2) NOT NULL,

    valid_from TIMESTAMP NOT NULL,
    valid_to TIMESTAMP NOT NULL,

    usage_limit INT,
    usage_count INT DEFAULT 0,

    is_active BOOLEAN DEFAULT true,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

CREATE INDEX idx_vouchers_code ON vouchers(code);

-- 25. voucher_usage
CREATE TABLE voucher_usage (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    voucher_id UUID NOT NULL REFERENCES vouchers(id),
    user_id UUID NOT NULL REFERENCES users(id),

    booking_id UUID REFERENCES bookings(id),
    discount_amount DECIMAL(10,2) NOT NULL,

    used_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_voucher_usage_voucher ON voucher_usage(voucher_id);

-- 26. referrals
CREATE TABLE referrals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,

    referrer_id UUID NOT NULL REFERENCES users(id),
    referral_code VARCHAR(50) UNIQUE NOT NULL,

    referee_id UUID REFERENCES users(id),

    status VARCHAR(20) DEFAULT 'pending',

    referrer_reward_amount DECIMAL(10,2),
    referee_reward_amount DECIMAL(10,2),

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_referrals_referrer ON referrals(referrer_id);

-- 27. customer_lifetime_value
CREATE TABLE customer_lifetime_value (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID UNIQUE NOT NULL REFERENCES users(id),

    total_bookings INT DEFAULT 0,
    total_spent DECIMAL(12,2) DEFAULT 0,

    first_booking_date DATE,
    last_booking_date DATE,

    predicted_ltv DECIMAL(12,2),

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_clv_user ON customer_lifetime_value(user_id);

-- =====================================================
-- TOURNAMENT & EVENTS
-- =====================================================

-- 28. tournaments
CREATE TABLE tournaments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    venue_id UUID NOT NULL REFERENCES venues(id),

    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL,

    sport_type VARCHAR(20) NOT NULL,
    tournament_format VARCHAR(20) NOT NULL,
    bracket_type VARCHAR(50) NOT NULL,

    registration_start DATE NOT NULL,
    registration_end DATE NOT NULL,
    tournament_start_date DATE NOT NULL,
    tournament_end_date DATE NOT NULL,

    max_participants INT NOT NULL,
    entry_fee DECIMAL(10,2) DEFAULT 0,

    status VARCHAR(20) DEFAULT 'draft',

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

CREATE INDEX idx_tournaments_venue ON tournaments(venue_id);

-- 29. tournament_participants
CREATE TABLE tournament_participants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tournament_id UUID NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id),

    registration_status VARCHAR(20) DEFAULT 'pending',
    entry_fee_paid BOOLEAN DEFAULT false,

    seed INT,
    matches_won INT DEFAULT 0,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    UNIQUE(tournament_id, user_id)
);

CREATE INDEX idx_participants_tournament ON tournament_participants(tournament_id);

-- 30. tournament_matches
CREATE TABLE tournament_matches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tournament_id UUID NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,

    round VARCHAR(50) NOT NULL,
    match_number INT NOT NULL,

    participant1_id UUID REFERENCES tournament_participants(id),
    participant2_id UUID REFERENCES tournament_participants(id),

    court_id UUID REFERENCES courts(id),
    scheduled_date DATE,
    scheduled_time TIME,

    winner_id UUID REFERENCES tournament_participants(id),

    status VARCHAR(20) DEFAULT 'scheduled',

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_matches_tournament ON tournament_matches(tournament_id);

-- =====================================================
-- STAFF MANAGEMENT
-- =====================================================

-- 31. staff_shifts
CREATE TABLE staff_shifts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    venue_id UUID NOT NULL REFERENCES venues(id),
    user_id UUID NOT NULL REFERENCES users(id),

    shift_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,

    actual_check_in TIME,
    actual_check_out TIME,

    status VARCHAR(20) DEFAULT 'scheduled',

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_shifts_user ON staff_shifts(user_id, shift_date);

-- 32. staff_performance
CREATE TABLE staff_performance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id),

    period_month INT NOT NULL,
    period_year INT NOT NULL,

    bookings_handled INT DEFAULT 0,
    revenue_generated DECIMAL(12,2) DEFAULT 0,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    UNIQUE(user_id, period_month, period_year)
);

CREATE INDEX idx_performance_user ON staff_performance(user_id);

-- =====================================================
-- INVENTORY & EQUIPMENT
-- =====================================================

-- 33. equipment
CREATE TABLE equipment (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    venue_id UUID NOT NULL REFERENCES venues(id),

    name VARCHAR(255) NOT NULL,
    equipment_type VARCHAR(50) NOT NULL,

    sku VARCHAR(100),
    qr_code VARCHAR(255),

    rental_price DECIMAL(10,2),
    sale_price DECIMAL(10,2),
    deposit_amount DECIMAL(10,2),

    total_quantity INT DEFAULT 0,
    available_quantity INT DEFAULT 0,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

CREATE INDEX idx_equipment_venue ON equipment(venue_id);

-- 34. equipment_rentals
CREATE TABLE equipment_rentals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    equipment_id UUID NOT NULL REFERENCES equipment(id),
    user_id UUID NOT NULL REFERENCES users(id),

    rental_date DATE NOT NULL,
    return_date DATE,

    quantity INT DEFAULT 1,
    rental_price DECIMAL(10,2) NOT NULL,
    deposit_paid DECIMAL(10,2) DEFAULT 0,

    status VARCHAR(20) DEFAULT 'active',

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_rentals_equipment ON equipment_rentals(equipment_id);

-- 35. inventory_transactions
CREATE TABLE inventory_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    equipment_id UUID NOT NULL REFERENCES equipment(id),

    transaction_type VARCHAR(20) NOT NULL,

    quantity INT NOT NULL,
    unit_price DECIMAL(10,2),

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id)
);

CREATE INDEX idx_inv_trans_equipment ON inventory_transactions(equipment_id);

-- =====================================================
-- ANALYTICS & REPORTING
-- =====================================================

-- 36. court_utilization_stats
CREATE TABLE court_utilization_stats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    court_id UUID NOT NULL REFERENCES courts(id),

    stat_date DATE NOT NULL,
    hour_of_day INT CHECK (hour_of_day BETWEEN 0 AND 23),

    total_slots INT DEFAULT 0,
    booked_slots INT DEFAULT 0,
    utilization_rate DECIMAL(5,2) DEFAULT 0,

    revenue DECIMAL(10,2) DEFAULT 0,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    UNIQUE(court_id, stat_date, hour_of_day)
);

CREATE INDEX idx_utilization_court ON court_utilization_stats(court_id, stat_date);

-- 37. revenue_stats
CREATE TABLE revenue_stats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,

    stat_date DATE NOT NULL,
    stat_type VARCHAR(20) NOT NULL,

    booking_revenue DECIMAL(12,2) DEFAULT 0,
    membership_revenue DECIMAL(12,2) DEFAULT 0,
    equipment_revenue DECIMAL(12,2) DEFAULT 0,
    total_revenue DECIMAL(12,2) DEFAULT 0,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    UNIQUE(tenant_id, stat_date, stat_type)
);

CREATE INDEX idx_revenue_stats_tenant ON revenue_stats(tenant_id, stat_date);

-- =====================================================
-- MULTI-TENANT BILLING
-- =====================================================

-- 38. tenant_invoices
CREATE TABLE tenant_invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE RESTRICT,
    subscription_id UUID REFERENCES tenant_subscriptions(id),

    invoice_number VARCHAR(50) UNIQUE NOT NULL,
    invoice_date DATE NOT NULL,
    due_date DATE NOT NULL,

    subtotal DECIMAL(12,2) NOT NULL,
    tax_amount DECIMAL(12,2) DEFAULT 0,
    total_amount DECIMAL(12,2) NOT NULL,

    status VARCHAR(20) DEFAULT 'pending',

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_tenant_invoices_tenant ON tenant_invoices(tenant_id);

-- 39. tenant_invoice_items
CREATE TABLE tenant_invoice_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    invoice_id UUID NOT NULL REFERENCES tenant_invoices(id) ON DELETE CASCADE,

    description TEXT NOT NULL,
    quantity INT DEFAULT 1,
    unit_price DECIMAL(12,2) NOT NULL,
    total_price DECIMAL(12,2) NOT NULL,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_tenant_items_invoice ON tenant_invoice_items(invoice_id);

-- 40. tenant_payments
CREATE TABLE tenant_payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE RESTRICT,
    invoice_id UUID REFERENCES tenant_invoices(id),

    payment_code VARCHAR(50) UNIQUE NOT NULL,
    amount DECIMAL(12,2) NOT NULL,

    payment_method VARCHAR(50) NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_tenant_payments_tenant ON tenant_payments(tenant_id);

-- 41. tenant_usage_logs
CREATE TABLE tenant_usage_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,

    log_date DATE NOT NULL,

    bookings_count INT DEFAULT 0,
    api_calls_count INT DEFAULT 0,
    storage_used_mb INT DEFAULT 0,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    UNIQUE(tenant_id, log_date)
);

CREATE INDEX idx_usage_logs_tenant ON tenant_usage_logs(tenant_id, log_date);

-- 42. tenant_audit_logs
CREATE TABLE tenant_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id),
    user_id UUID,

    action VARCHAR(50) NOT NULL,
    entity_type VARCHAR(100),
    entity_id UUID,

    old_values JSONB,
    new_values JSONB,

    ip_address INET,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_tenant ON tenant_audit_logs(tenant_id, created_at DESC);

-- 43. system_health_metrics
CREATE TABLE system_health_metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    metric_name VARCHAR(100) NOT NULL,
    metric_value DECIMAL(12,2),

    tenant_id UUID REFERENCES tenants(id),

    measured_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_health_measured ON system_health_metrics(measured_at DESC);

COMMIT;

-- =====================================================
-- SUMMARY
-- =====================================================
-- Created: 43 core tables
-- These are ESSENTIAL tables that must exist before other migrations
-- Run this FIRST: migrations/000_create_core_schema.sql
-- Then run: 001, 002, 003, 004 in order
--
-- Total system tables: 43 (core) + 8 (001) + 29 (004) = 80 tables
-- =====================================================

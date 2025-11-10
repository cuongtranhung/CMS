-- =====================================================
-- Migration: 001_create_public_booking_tables.sql
-- Description: Create tables for Public Booking System
-- Author: Development Team
-- Date: 2025-11-09
-- Database: PostgreSQL 15+
-- =====================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "earthdistance" CASCADE;
CREATE EXTENSION IF NOT EXISTS "cube";

BEGIN;

-- =====================================================
-- 1. CREATE: public_venue_listings
-- =====================================================

CREATE TABLE public_venue_listings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    venue_id UUID NOT NULL REFERENCES venues(id) ON DELETE CASCADE,

    is_published BOOLEAN DEFAULT false,
    published_at TIMESTAMP,
    unpublished_at TIMESTAMP,
    unpublish_reason TEXT,

    booking_mode VARCHAR(20) DEFAULT 'request'
        CHECK (booking_mode IN ('instant', 'request', 'hybrid')),
    auto_accept_members BOOLEAN DEFAULT true,
    auto_accept_repeat_customers BOOLEAN DEFAULT false,
    min_bookings_for_auto_accept INT DEFAULT 3,

    show_pricing BOOLEAN DEFAULT true,
    show_photos BOOLEAN DEFAULT true,
    show_facilities BOOLEAN DEFAULT true,
    show_contact_info BOOLEAN DEFAULT true,
    show_exact_address BOOLEAN DEFAULT true,

    min_advance_hours INT DEFAULT 2,
    max_advance_days INT DEFAULT 14,
    require_deposit BOOLEAN DEFAULT true,
    deposit_percentage INT DEFAULT 30 CHECK (deposit_percentage BETWEEN 0 AND 100),
    allow_partial_payment BOOLEAN DEFAULT false,

    accept_online_payment BOOLEAN DEFAULT true,
    accept_payment_at_venue BOOLEAN DEFAULT true,
    accept_wallet_payment BOOLEAN DEFAULT true,

    cancellation_policy VARCHAR(20) DEFAULT 'flexible'
        CHECK (cancellation_policy IN ('flexible', 'moderate', 'strict', 'custom')),
    custom_cancellation_rules JSONB,
    blackout_dates JSONB DEFAULT '[]'::jsonb,
    special_hours JSONB DEFAULT '[]'::jsonb,

    slug VARCHAR(255) UNIQUE NOT NULL,
    meta_title VARCHAR(255),
    meta_description TEXT,
    meta_keywords TEXT,
    og_image_url VARCHAR(500),

    is_featured BOOLEAN DEFAULT false,
    featured_until TIMESTAMP,
    featured_position INT,

    total_views INT DEFAULT 0,
    total_bookings INT DEFAULT 0,
    total_revenue DECIMAL(12,2) DEFAULT 0,
    avg_rating DECIMAL(3,2) DEFAULT 0,
    total_reviews INT DEFAULT 0,
    conversion_rate DECIMAL(5,2) DEFAULT 0,
    avg_response_time_minutes INT,

    status VARCHAR(20) DEFAULT 'active'
        CHECK (status IN ('active', 'paused', 'suspended', 'deleted')),
    admin_notes TEXT,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id),
    deleted_at TIMESTAMP,

    UNIQUE(venue_id)
);

CREATE INDEX idx_public_listings_tenant ON public_venue_listings(tenant_id);
CREATE INDEX idx_public_listings_published ON public_venue_listings(is_published, published_at DESC)
    WHERE is_published = true AND deleted_at IS NULL;
CREATE INDEX idx_public_listings_featured ON public_venue_listings(is_featured, featured_position)
    WHERE is_featured = true;
CREATE INDEX idx_public_listings_slug ON public_venue_listings(slug)
    WHERE deleted_at IS NULL;
CREATE INDEX idx_public_listings_rating ON public_venue_listings(avg_rating DESC)
    WHERE is_published = true AND deleted_at IS NULL;

COMMENT ON TABLE public_venue_listings IS 'Venue public listing configuration and settings';

-- =====================================================
-- 2. CREATE: venue_photos
-- =====================================================

CREATE TABLE venue_photos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    venue_id UUID NOT NULL REFERENCES venues(id) ON DELETE CASCADE,

    photo_url VARCHAR(500) NOT NULL,
    thumbnail_url VARCHAR(500),
    original_filename VARCHAR(255),

    width INT,
    height INT,
    file_size_kb INT,
    format VARCHAR(10),

    title VARCHAR(255),
    caption TEXT,
    alt_text VARCHAR(255),

    photo_type VARCHAR(50) NOT NULL
        CHECK (photo_type IN ('court', 'facility', 'exterior', 'interior', 'equipment', 'amenity', 'other')),
    tags JSONB DEFAULT '[]'::jsonb,

    is_primary BOOLEAN DEFAULT false,
    display_order INT DEFAULT 0,
    is_public BOOLEAN DEFAULT true,

    uploaded_by UUID REFERENCES users(id),
    upload_source VARCHAR(50) CHECK (upload_source IN ('admin', 'mobile', 'review', 'import')),

    is_approved BOOLEAN DEFAULT true,
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP,
    rejection_reason TEXT,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

CREATE INDEX idx_venue_photos_tenant ON venue_photos(tenant_id);
CREATE INDEX idx_venue_photos_venue ON venue_photos(venue_id, display_order);
CREATE INDEX idx_venue_photos_primary ON venue_photos(venue_id, is_primary)
    WHERE is_primary = true AND deleted_at IS NULL;
CREATE UNIQUE INDEX idx_venue_photos_unique_primary ON venue_photos(venue_id, is_primary)
    WHERE is_primary = true AND deleted_at IS NULL;

COMMENT ON TABLE venue_photos IS 'Venue photo gallery with metadata';

-- =====================================================
-- 3. CREATE: public_court_availability
-- =====================================================

CREATE TABLE public_court_availability (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    venue_id UUID NOT NULL REFERENCES venues(id) ON DELETE CASCADE,
    court_id UUID NOT NULL REFERENCES courts(id) ON DELETE CASCADE,

    available_date DATE NOT NULL,
    time_slot TIME NOT NULL,
    duration_minutes INT DEFAULT 30 CHECK (duration_minutes > 0),
    end_time TIME GENERATED ALWAYS AS (time_slot + make_interval(mins => duration_minutes)) STORED,

    status VARCHAR(20) DEFAULT 'available'
        CHECK (status IN ('available', 'booked', 'locked', 'blocked', 'maintenance')),

    base_price DECIMAL(10,2) NOT NULL,
    original_price DECIMAL(10,2),
    discount_percentage DECIMAL(5,2) DEFAULT 0,
    final_price DECIMAL(10,2) GENERATED ALWAYS AS (
        base_price * (1 - discount_percentage / 100)
    ) STORED,
    price_type VARCHAR(20),
    pricing_rule_id UUID REFERENCES pricing_rules(id),

    demand_level VARCHAR(20) CHECK (demand_level IN ('low', 'medium', 'high')),
    weather_condition VARCHAR(20),

    booking_id UUID REFERENCES bookings(id),
    guest_booking_id UUID,  -- Will be added after guest_bookings table created

    is_locked BOOLEAN DEFAULT false,
    locked_by_session_id VARCHAR(100),
    locked_at TIMESTAMP,
    locked_until TIMESTAMP,

    notes TEXT,
    is_last_minute BOOLEAN DEFAULT false,
    is_early_bird BOOLEAN DEFAULT false,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    UNIQUE(court_id, available_date, time_slot),
    CHECK (locked_until IS NULL OR locked_until > locked_at)
);

CREATE INDEX idx_availability_tenant ON public_court_availability(tenant_id);
CREATE INDEX idx_availability_venue_date ON public_court_availability(venue_id, available_date, time_slot);
CREATE INDEX idx_availability_court_date ON public_court_availability(court_id, available_date, time_slot);
CREATE INDEX idx_availability_status ON public_court_availability(status, available_date)
    WHERE status = 'available';
CREATE INDEX idx_availability_date_range ON public_court_availability(available_date, time_slot);
CREATE INDEX idx_availability_expired_locks ON public_court_availability(is_locked, locked_until)
    WHERE is_locked = true;

COMMENT ON TABLE public_court_availability IS 'Real-time court availability slots for public booking';

-- =====================================================
-- 4. CREATE: guest_bookings
-- =====================================================

CREATE TABLE guest_bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE RESTRICT,
    venue_id UUID NOT NULL REFERENCES venues(id) ON DELETE RESTRICT,
    court_id UUID NOT NULL REFERENCES courts(id) ON DELETE RESTRICT,

    booking_code VARCHAR(20) UNIQUE NOT NULL,
    qr_code_data TEXT,
    qr_code_image_url VARCHAR(500),

    booking_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    duration_minutes INT NOT NULL,
    time_slots JSONB NOT NULL,

    guest_first_name VARCHAR(100) NOT NULL,
    guest_last_name VARCHAR(100) NOT NULL,
    guest_full_name VARCHAR(255) GENERATED ALWAYS AS (
        guest_first_name || ' ' || guest_last_name
    ) STORED,
    guest_phone VARCHAR(20) NOT NULL,
    guest_email VARCHAR(255) NOT NULL,
    guest_notes TEXT,

    user_id UUID REFERENCES users(id),
    linked_at TIMESTAMP,

    source VARCHAR(50) DEFAULT 'website'
        CHECK (source IN ('website', 'mobile_app', 'social_media', 'referral', 'walk_in')),
    referrer_url TEXT,
    utm_source VARCHAR(100),
    utm_medium VARCHAR(100),
    utm_campaign VARCHAR(100),

    base_price DECIMAL(10,2) NOT NULL,
    discount_amount DECIMAL(10,2) DEFAULT 0,
    voucher_code VARCHAR(50),
    voucher_id UUID REFERENCES vouchers(id),
    tax_amount DECIMAL(10,2) DEFAULT 0,
    total_price DECIMAL(10,2) NOT NULL,

    payment_method VARCHAR(50) NOT NULL
        CHECK (payment_method IN ('online', 'at_venue', 'wallet', 'bank_transfer')),
    payment_status VARCHAR(20) DEFAULT 'pending'
        CHECK (payment_status IN ('pending', 'paid', 'partially_paid', 'refunded', 'failed')),
    deposit_required BOOLEAN DEFAULT true,
    deposit_amount DECIMAL(10,2) DEFAULT 0,
    deposit_paid BOOLEAN DEFAULT false,
    deposit_paid_at TIMESTAMP,
    remaining_amount DECIMAL(10,2) GENERATED ALWAYS AS (total_price - deposit_amount) STORED,

    payment_gateway VARCHAR(50),
    payment_transaction_id UUID REFERENCES payment_transactions(id),
    gateway_transaction_id VARCHAR(255),
    gateway_response JSONB,

    status VARCHAR(20) DEFAULT 'pending'
        CHECK (status IN ('pending', 'confirmed', 'checked_in', 'completed', 'cancelled', 'no_show', 'rejected')),

    requires_approval BOOLEAN DEFAULT false,
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP,
    rejection_reason TEXT,

    confirmed_at TIMESTAMP,
    confirmation_sent_at TIMESTAMP,
    reminder_sent_at TIMESTAMP,

    checked_in_at TIMESTAMP,
    checked_in_by UUID REFERENCES users(id),
    check_in_method VARCHAR(20) CHECK (check_in_method IN ('qr_code', 'booking_code', 'phone', 'manual')),
    checked_out_at TIMESTAMP,

    cancelled_at TIMESTAMP,
    cancelled_by VARCHAR(20) CHECK (cancelled_by IN ('guest', 'venue', 'system', 'admin')),
    cancellation_reason TEXT,
    refund_amount DECIMAL(10,2) DEFAULT 0,
    refund_processed_at TIMESTAMP,

    no_show_at TIMESTAMP,
    no_show_penalty DECIMAL(10,2) DEFAULT 0,

    has_reviewed BOOLEAN DEFAULT false,
    review_id UUID,  -- Will add FK after venue_reviews created
    review_requested_at TIMESTAMP,

    special_requests TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id),
    deleted_at TIMESTAMP
);

CREATE INDEX idx_guest_bookings_tenant ON guest_bookings(tenant_id);
CREATE INDEX idx_guest_bookings_code ON guest_bookings(booking_code);
CREATE INDEX idx_guest_bookings_venue_date ON guest_bookings(venue_id, booking_date, status);
CREATE INDEX idx_guest_bookings_court_date ON guest_bookings(court_id, booking_date);
CREATE INDEX idx_guest_bookings_guest_phone ON guest_bookings(guest_phone);
CREATE INDEX idx_guest_bookings_guest_email ON guest_bookings(guest_email);
CREATE INDEX idx_guest_bookings_status ON guest_bookings(status, booking_date);
CREATE INDEX idx_guest_bookings_pending_approval ON guest_bookings(venue_id, status, created_at)
    WHERE status = 'pending' AND requires_approval = true;
CREATE INDEX idx_guest_bookings_upcoming ON guest_bookings(venue_id, booking_date, start_time)
    WHERE status IN ('confirmed', 'checked_in');

COMMENT ON TABLE guest_bookings IS 'Bookings from guests without account (public platform)';

-- =====================================================
-- 5. CREATE: venue_reviews
-- =====================================================

CREATE TABLE venue_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    venue_id UUID NOT NULL REFERENCES venues(id) ON DELETE CASCADE,

    booking_id UUID REFERENCES bookings(id),
    guest_booking_id UUID REFERENCES guest_bookings(id),

    user_id UUID REFERENCES users(id),
    reviewer_name VARCHAR(255) NOT NULL,
    reviewer_email VARCHAR(255),
    reviewer_phone VARCHAR(20),

    is_verified_booking BOOLEAN DEFAULT false,
    verified_at TIMESTAMP,

    overall_rating INT NOT NULL CHECK (overall_rating BETWEEN 1 AND 5),
    court_quality_rating INT CHECK (court_quality_rating BETWEEN 1 AND 5),
    facilities_rating INT CHECK (facilities_rating BETWEEN 1 AND 5),
    staff_service_rating INT CHECK (staff_service_rating BETWEEN 1 AND 5),
    value_for_money_rating INT CHECK (value_for_money_rating BETWEEN 1 AND 5),
    cleanliness_rating INT CHECK (cleanliness_rating BETWEEN 1 AND 5),

    title VARCHAR(100),
    comment TEXT,
    pros TEXT,
    cons TEXT,
    photos JSONB DEFAULT '[]'::jsonb,
    would_recommend BOOLEAN,
    visit_date DATE,
    visit_type VARCHAR(20) CHECK (visit_type IN ('solo', 'couple', 'family', 'friends', 'business')),

    status VARCHAR(20) DEFAULT 'pending'
        CHECK (status IN ('pending', 'approved', 'rejected', 'flagged', 'hidden')),
    moderation_reason TEXT,
    moderated_at TIMESTAMP,
    moderated_by UUID REFERENCES users(id),

    is_flagged BOOLEAN DEFAULT false,
    flag_count INT DEFAULT 0,
    flag_reasons JSONB DEFAULT '[]'::jsonb,

    venue_response TEXT,
    venue_responded_at TIMESTAMP,
    venue_responded_by UUID REFERENCES users(id),

    helpful_count INT DEFAULT 0,
    not_helpful_count INT DEFAULT 0,
    display_priority INT DEFAULT 0,

    is_featured BOOLEAN DEFAULT false,
    featured_until TIMESTAMP,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP,

    CHECK (booking_id IS NOT NULL OR guest_booking_id IS NOT NULL),
    CHECK (comment IS NOT NULL OR photos::jsonb != '[]'::jsonb)
);

CREATE INDEX idx_venue_reviews_tenant ON venue_reviews(tenant_id);
CREATE INDEX idx_venue_reviews_venue ON venue_reviews(venue_id, created_at DESC);
CREATE INDEX idx_venue_reviews_venue_approved ON venue_reviews(venue_id, overall_rating DESC, created_at DESC)
    WHERE status = 'approved' AND deleted_at IS NULL;
CREATE INDEX idx_venue_reviews_status ON venue_reviews(status, created_at);
CREATE INDEX idx_venue_reviews_pending ON venue_reviews(tenant_id, status, created_at)
    WHERE status = 'pending';

COMMENT ON TABLE venue_reviews IS 'Customer reviews and ratings for venues';

-- Add FK to guest_bookings.review_id now
ALTER TABLE guest_bookings ADD CONSTRAINT fk_guest_bookings_review
    FOREIGN KEY (review_id) REFERENCES venue_reviews(id);

-- Add FK to public_court_availability.guest_booking_id now
ALTER TABLE public_court_availability ADD CONSTRAINT fk_availability_guest_booking
    FOREIGN KEY (guest_booking_id) REFERENCES guest_bookings(id);

-- =====================================================
-- 6. CREATE: venue_view_logs
-- =====================================================

CREATE TABLE venue_view_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    venue_id UUID NOT NULL REFERENCES venues(id) ON DELETE CASCADE,
    public_listing_id UUID REFERENCES public_venue_listings(id),

    user_id UUID REFERENCES users(id),
    session_id VARCHAR(100) NOT NULL,

    ip_address INET,
    user_agent TEXT,
    device_type VARCHAR(20) CHECK (device_type IN ('desktop', 'mobile', 'tablet', 'unknown')),
    browser VARCHAR(50),
    os VARCHAR(50),

    country_code VARCHAR(2),
    city VARCHAR(100),
    latitude DECIMAL(10,8),
    longitude DECIMAL(11,8),

    referrer_url TEXT,
    referrer_domain VARCHAR(255),
    landing_page VARCHAR(500),

    utm_source VARCHAR(100),
    utm_medium VARCHAR(100),
    utm_campaign VARCHAR(100),
    utm_term VARCHAR(100),
    utm_content VARCHAR(100),

    time_on_page_seconds INT,
    scrolled_percentage INT,
    clicked_phone BOOLEAN DEFAULT false,
    clicked_directions BOOLEAN DEFAULT false,
    clicked_booking BOOLEAN DEFAULT false,
    converted_to_booking BOOLEAN DEFAULT false,
    booking_id UUID REFERENCES guest_bookings(id),

    viewed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_venue_view_logs_tenant ON venue_view_logs(tenant_id, viewed_at DESC);
CREATE INDEX idx_venue_view_logs_venue ON venue_view_logs(venue_id, viewed_at DESC);
CREATE INDEX idx_venue_view_logs_session ON venue_view_logs(session_id);
CREATE INDEX idx_venue_view_logs_date ON venue_view_logs(viewed_at);
CREATE INDEX idx_venue_view_logs_conversion ON venue_view_logs(venue_id, converted_to_booking)
    WHERE converted_to_booking = true;

COMMENT ON TABLE venue_view_logs IS 'Track venue page views for analytics';

-- =====================================================
-- 7. CREATE: venue_search_logs
-- =====================================================

CREATE TABLE venue_search_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    session_id VARCHAR(100) NOT NULL,

    search_term VARCHAR(500),
    location_query VARCHAR(255),
    latitude DECIMAL(10,8),
    longitude DECIMAL(11,8),
    radius_km INT,

    sport_type VARCHAR(20),
    date_from DATE,
    date_to DATE,
    time_range VARCHAR(50),
    price_min DECIMAL(10,2),
    price_max DECIMAL(10,2),
    court_type VARCHAR(20),
    facilities JSONB DEFAULT '[]'::jsonb,
    rating_min DECIMAL(2,1),
    instant_booking_only BOOLEAN,
    sort_by VARCHAR(50),

    results_count INT,
    results_shown INT,
    top_results JSONB,

    clicked_venue_id UUID REFERENCES venues(id),
    clicked_position INT,
    converted_to_booking BOOLEAN DEFAULT false,
    booking_id UUID,

    device_type VARCHAR(20),
    ip_address INET,

    searched_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_search_logs_session ON venue_search_logs(session_id);
CREATE INDEX idx_search_logs_date ON venue_search_logs(searched_at DESC);
CREATE INDEX idx_search_logs_conversion ON venue_search_logs(converted_to_booking)
    WHERE converted_to_booking = true;
CREATE INDEX idx_search_logs_zero_results ON venue_search_logs(results_count)
    WHERE results_count = 0;

COMMENT ON TABLE venue_search_logs IS 'Track search queries for analytics and optimization';

-- =====================================================
-- 8. CREATE: booking_lock_sessions
-- =====================================================

CREATE TABLE booking_lock_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id VARCHAR(100) UNIQUE NOT NULL,
    user_id UUID REFERENCES users(id),

    venue_id UUID NOT NULL REFERENCES venues(id),
    court_id UUID NOT NULL REFERENCES courts(id),

    locked_slots JSONB NOT NULL,
    is_active BOOLEAN DEFAULT true,
    locked_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL,

    converted_to_booking BOOLEAN DEFAULT false,
    booking_id UUID REFERENCES guest_bookings(id),
    booking_completed_at TIMESTAMP,

    released_at TIMESTAMP,
    release_reason VARCHAR(50) CHECK (release_reason IN ('expired', 'cancelled', 'completed', 'error'))
);

CREATE INDEX idx_lock_sessions_session ON booking_lock_sessions(session_id);
CREATE INDEX idx_lock_sessions_active ON booking_lock_sessions(is_active, expires_at)
    WHERE is_active = true;
CREATE INDEX idx_lock_sessions_expired ON booking_lock_sessions(is_active, expires_at)
    WHERE is_active = true;

COMMENT ON TABLE booking_lock_sessions IS 'Track active booking sessions and slot locks';

-- =====================================================
-- 9. MODIFY: Existing tables
-- =====================================================

-- venues table
ALTER TABLE venues ADD COLUMN IF NOT EXISTS is_publicly_listed BOOLEAN DEFAULT false;
ALTER TABLE venues ADD COLUMN IF NOT EXISTS public_listing_id UUID REFERENCES public_venue_listings(id);
ALTER TABLE venues ADD COLUMN IF NOT EXISTS avg_rating DECIMAL(3,2) DEFAULT 0;
ALTER TABLE venues ADD COLUMN IF NOT EXISTS total_reviews INT DEFAULT 0;
ALTER TABLE venues ADD COLUMN IF NOT EXISTS primary_photo_url VARCHAR(500);

CREATE INDEX idx_venues_public_listed ON venues(is_publicly_listed, avg_rating DESC)
    WHERE is_publicly_listed = true AND deleted_at IS NULL;

-- courts table
ALTER TABLE courts ADD COLUMN IF NOT EXISTS is_publicly_bookable BOOLEAN DEFAULT true;
ALTER TABLE courts ADD COLUMN IF NOT EXISTS public_display_name VARCHAR(255);
ALTER TABLE courts ADD COLUMN IF NOT EXISTS public_description TEXT;

CREATE INDEX idx_courts_publicly_bookable ON courts(venue_id, is_publicly_bookable)
    WHERE is_publicly_bookable = true AND deleted_at IS NULL;

-- bookings table
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS booking_source VARCHAR(50) DEFAULT 'admin'
    CHECK (booking_source IN ('admin', 'public_website', 'mobile_app', 'phone', 'walk_in', 'api'));
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS is_public_booking BOOLEAN DEFAULT false;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS public_booking_session_id VARCHAR(100);

CREATE INDEX idx_bookings_public_source ON bookings(venue_id, is_public_booking, booking_date)
    WHERE is_public_booking = true;

COMMIT;

-- =====================================================
-- End of Migration 001
-- =====================================================

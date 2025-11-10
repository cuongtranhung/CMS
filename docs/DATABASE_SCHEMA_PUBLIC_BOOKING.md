# DATABASE SCHEMA - PUBLIC BOOKING SYSTEM
# Hệ thống Check & Đặt Sân Online Công Khai
## Database Design for Public Court Booking Feature

---

**Version:** 1.0
**Created:** 09/11/2025
**Database:** PostgreSQL 15+
**Feature:** Public Booking System
**Related:** [FEATURE_PUBLIC_BOOKING_SYSTEM.md](./FEATURE_PUBLIC_BOOKING_SYSTEM.md)

---

## 📋 MỤC LỤC

1. [Overview](#1-overview)
2. [New Tables](#2-new-tables)
3. [Modified Tables](#3-modified-tables)
4. [Indexes & Performance](#4-indexes--performance)
5. [Entity Relationships](#5-entity-relationships)
6. [Sample Queries](#6-sample-queries)
7. [Migration Scripts](#7-migration-scripts)
8. [Data Seeding](#8-data-seeding)

---

## 1. OVERVIEW

### Tổng quan

Tính năng Public Booking System yêu cầu thêm **8 tables mới** và cập nhật **3 tables hiện có**.

### New Tables Summary

| Table | Purpose | Records Estimate |
|-------|---------|------------------|
| `public_venue_listings` | Venue publish settings | ~500 (1 per venue) |
| `public_court_availability` | Real-time slot availability | ~100K (regenerated daily) |
| `guest_bookings` | Guest bookings without account | ~50K/month |
| `venue_reviews` | Customer reviews & ratings | ~10K/month |
| `venue_photos` | Venue photo gallery | ~5K (10 per venue) |
| `venue_view_logs` | Analytics tracking | ~1M/month |
| `venue_search_logs` | Search analytics | ~500K/month |
| `booking_lock_sessions` | Temporary booking locks | ~1K (active only) |

---

## 2. NEW TABLES

### 2.1 public_venue_listings

**Purpose:** Store public listing configuration for each venue

```sql
CREATE TABLE public_venue_listings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Multi-tenant & References
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    venue_id UUID NOT NULL REFERENCES venues(id) ON DELETE CASCADE,

    -- Publishing Status
    is_published BOOLEAN DEFAULT false,
    published_at TIMESTAMP,
    unpublished_at TIMESTAMP,
    unpublish_reason TEXT,

    -- Booking Mode
    booking_mode VARCHAR(20) DEFAULT 'request'
        CHECK (booking_mode IN ('instant', 'request', 'hybrid')),

    -- Auto-acceptance Rules (for hybrid mode)
    auto_accept_members BOOLEAN DEFAULT true,
    auto_accept_repeat_customers BOOLEAN DEFAULT false,
    min_bookings_for_auto_accept INT DEFAULT 3,

    -- Visibility Settings
    show_pricing BOOLEAN DEFAULT true,
    show_photos BOOLEAN DEFAULT true,
    show_facilities BOOLEAN DEFAULT true,
    show_contact_info BOOLEAN DEFAULT true,
    show_exact_address BOOLEAN DEFAULT true,  -- or just district

    -- Booking Rules
    min_advance_hours INT DEFAULT 2,
    max_advance_days INT DEFAULT 14,
    require_deposit BOOLEAN DEFAULT true,
    deposit_percentage INT DEFAULT 30 CHECK (deposit_percentage BETWEEN 0 AND 100),
    allow_partial_payment BOOLEAN DEFAULT false,

    -- Payment Methods Accepted
    accept_online_payment BOOLEAN DEFAULT true,
    accept_payment_at_venue BOOLEAN DEFAULT true,
    accept_wallet_payment BOOLEAN DEFAULT true,

    -- Cancellation Policy
    cancellation_policy VARCHAR(20) DEFAULT 'flexible'
        CHECK (cancellation_policy IN ('flexible', 'moderate', 'strict', 'custom')),

    -- Custom Cancellation Rules (if policy = 'custom')
    custom_cancellation_rules JSONB,
    /* Example:
    {
        "rules": [
            {"hours_before": 48, "refund_percentage": 100},
            {"hours_before": 24, "refund_percentage": 50},
            {"hours_before": 0, "refund_percentage": 0}
        ]
    }
    */

    -- Blackout Dates (days venue is closed or not accepting online bookings)
    blackout_dates JSONB DEFAULT '[]'::jsonb,
    /* Example: ["2025-12-25", "2025-12-31", "2026-01-01"] */

    -- Special Hours (override normal opening hours)
    special_hours JSONB DEFAULT '[]'::jsonb,
    /* Example:
    [
        {
            "date": "2025-12-24",
            "open": "08:00",
            "close": "18:00",
            "reason": "Christmas Eve - Early closing"
        }
    ]
    */

    -- SEO & Marketing
    slug VARCHAR(255) UNIQUE NOT NULL,  -- court-abc-ha-noi
    meta_title VARCHAR(255),
    meta_description TEXT,
    meta_keywords TEXT,
    og_image_url VARCHAR(500),  -- Open Graph image for social sharing

    -- Featured Listing
    is_featured BOOLEAN DEFAULT false,
    featured_until TIMESTAMP,
    featured_position INT,  -- Display order for featured listings

    -- Statistics (Cached - updated by background job)
    total_views INT DEFAULT 0,
    total_bookings INT DEFAULT 0,
    total_revenue DECIMAL(12,2) DEFAULT 0,
    avg_rating DECIMAL(3,2) DEFAULT 0,
    total_reviews INT DEFAULT 0,
    conversion_rate DECIMAL(5,2) DEFAULT 0,  -- (bookings / views) * 100

    -- Response Time (for request mode)
    avg_response_time_minutes INT,  -- Average time to approve booking

    -- Status
    status VARCHAR(20) DEFAULT 'active'
        CHECK (status IN ('active', 'paused', 'suspended', 'deleted')),

    -- Admin Notes
    admin_notes TEXT,

    -- Audit
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id),
    deleted_at TIMESTAMP,

    -- Constraints
    UNIQUE(venue_id),
    UNIQUE(slug)
);

-- Indexes
CREATE INDEX idx_public_listings_tenant ON public_venue_listings(tenant_id);
CREATE INDEX idx_public_listings_published ON public_venue_listings(is_published, published_at DESC)
    WHERE is_published = true AND deleted_at IS NULL;
CREATE INDEX idx_public_listings_featured ON public_venue_listings(is_featured, featured_position)
    WHERE is_featured = true AND featured_until > CURRENT_TIMESTAMP;
CREATE INDEX idx_public_listings_slug ON public_venue_listings(slug)
    WHERE deleted_at IS NULL;
CREATE INDEX idx_public_listings_rating ON public_venue_listings(avg_rating DESC)
    WHERE is_published = true AND deleted_at IS NULL;

-- Full-text search index for listing search
CREATE INDEX idx_public_listings_search ON public_venue_listings
    USING GIN (to_tsvector('simple',
        COALESCE(meta_title, '') || ' ' ||
        COALESCE(meta_description, '') || ' ' ||
        COALESCE(meta_keywords, '')
    ));

-- Trigger to update updated_at
CREATE TRIGGER update_public_listings_updated_at
    BEFORE UPDATE ON public_venue_listings
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
```

---

### 2.2 public_court_availability

**Purpose:** Store real-time availability slots for public booking

**Note:** This table is regenerated daily for next 30 days via background job

```sql
CREATE TABLE public_court_availability (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Multi-tenant & References
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    venue_id UUID NOT NULL REFERENCES venues(id) ON DELETE CASCADE,
    court_id UUID NOT NULL REFERENCES courts(id) ON DELETE CASCADE,

    -- Availability Date & Time
    available_date DATE NOT NULL,
    time_slot TIME NOT NULL,  -- 06:00, 06:30, 07:00, ..., 21:30
    duration_minutes INT DEFAULT 30 CHECK (duration_minutes > 0),
    end_time TIME GENERATED ALWAYS AS (time_slot + (duration_minutes || ' minutes')::interval) STORED,

    -- Status
    status VARCHAR(20) DEFAULT 'available'
        CHECK (status IN ('available', 'booked', 'locked', 'blocked', 'maintenance')),

    -- Pricing
    base_price DECIMAL(10,2) NOT NULL,
    original_price DECIMAL(10,2),  -- For showing discounts
    discount_percentage DECIMAL(5,2) DEFAULT 0,
    final_price DECIMAL(10,2) GENERATED ALWAYS AS (
        base_price * (1 - discount_percentage / 100)
    ) STORED,
    price_type VARCHAR(20),  -- 'peak', 'off_peak', 'weekend', 'holiday'

    -- Pricing Rule Applied
    pricing_rule_id UUID REFERENCES pricing_rules(id),

    -- Dynamic Pricing Factors
    demand_level VARCHAR(20) CHECK (demand_level IN ('low', 'medium', 'high')),
    weather_condition VARCHAR(20),  -- 'sunny', 'rainy', 'cloudy' (for outdoor courts)

    -- Booking Reference (if booked)
    booking_id UUID REFERENCES bookings(id),
    guest_booking_id UUID REFERENCES guest_bookings(id),

    -- Lock Information (temporary 10-minute lock while booking)
    is_locked BOOLEAN DEFAULT false,
    locked_by_session_id VARCHAR(100),
    locked_at TIMESTAMP,
    locked_until TIMESTAMP,

    -- Metadata
    notes TEXT,
    is_last_minute BOOLEAN DEFAULT false,  -- Slot within 2 hours
    is_early_bird BOOLEAN DEFAULT false,   -- Slot booked 7+ days ahead

    -- Audit
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- Constraints
    UNIQUE(court_id, available_date, time_slot),
    CHECK (locked_until IS NULL OR locked_until > locked_at)
);

-- Partitioning by date (optional, for very large datasets)
-- CREATE TABLE public_court_availability_2025_11 PARTITION OF public_court_availability
--     FOR VALUES FROM ('2025-11-01') TO ('2025-12-01');

-- Indexes
CREATE INDEX idx_availability_tenant ON public_court_availability(tenant_id);
CREATE INDEX idx_availability_venue_date ON public_court_availability(venue_id, available_date, time_slot);
CREATE INDEX idx_availability_court_date ON public_court_availability(court_id, available_date, time_slot);
CREATE INDEX idx_availability_status ON public_court_availability(status, available_date)
    WHERE status = 'available';
CREATE INDEX idx_availability_date_range ON public_court_availability(available_date, time_slot)
    WHERE available_date BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '30 days';

-- Index for lock expiration cleanup
CREATE INDEX idx_availability_expired_locks ON public_court_availability(locked_until)
    WHERE is_locked = true AND locked_until < CURRENT_TIMESTAMP;

-- Index for pricing queries
CREATE INDEX idx_availability_pricing ON public_court_availability(venue_id, final_price)
    WHERE status = 'available';

-- Trigger to update updated_at
CREATE TRIGGER update_availability_updated_at
    BEFORE UPDATE ON public_court_availability
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Function to auto-expire locks
CREATE OR REPLACE FUNCTION expire_booking_locks()
RETURNS void AS $$
BEGIN
    UPDATE public_court_availability
    SET is_locked = false,
        locked_by_session_id = NULL,
        locked_at = NULL,
        locked_until = NULL,
        status = 'available'
    WHERE is_locked = true
        AND locked_until < CURRENT_TIMESTAMP;
END;
$$ LANGUAGE plpgsql;

-- Schedule lock expiration (run every minute)
-- Via Hangfire: [RecurringJob("*/1 * * * *")]
```

---

### 2.3 guest_bookings

**Purpose:** Store bookings from guests (no account required)

```sql
CREATE TABLE guest_bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Multi-tenant & References
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE RESTRICT,
    venue_id UUID NOT NULL REFERENCES venues(id) ON DELETE RESTRICT,
    court_id UUID NOT NULL REFERENCES courts(id) ON DELETE RESTRICT,

    -- Booking Code (Unique identifier for guest)
    booking_code VARCHAR(20) UNIQUE NOT NULL,  -- BC123456
    qr_code_data TEXT,  -- QR code content
    qr_code_image_url VARCHAR(500),  -- Pre-generated QR code image

    -- Booking Details
    booking_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    duration_minutes INT NOT NULL,

    -- Time Slots Booked (array of slot times)
    time_slots JSONB NOT NULL,
    /* Example: ["17:00", "17:30", "18:00"] */

    -- Guest Information
    guest_first_name VARCHAR(100) NOT NULL,
    guest_last_name VARCHAR(100) NOT NULL,
    guest_full_name VARCHAR(255) GENERATED ALWAYS AS (
        guest_first_name || ' ' || guest_last_name
    ) STORED,
    guest_phone VARCHAR(20) NOT NULL,
    guest_email VARCHAR(255) NOT NULL,
    guest_notes TEXT,

    -- Linked User (if guest creates account later)
    user_id UUID REFERENCES users(id),
    linked_at TIMESTAMP,

    -- Booking Source
    source VARCHAR(50) DEFAULT 'website'
        CHECK (source IN ('website', 'mobile_app', 'social_media', 'referral', 'walk_in')),
    referrer_url TEXT,
    utm_source VARCHAR(100),
    utm_medium VARCHAR(100),
    utm_campaign VARCHAR(100),

    -- Pricing
    base_price DECIMAL(10,2) NOT NULL,
    discount_amount DECIMAL(10,2) DEFAULT 0,
    voucher_code VARCHAR(50),
    voucher_id UUID REFERENCES vouchers(id),
    tax_amount DECIMAL(10,2) DEFAULT 0,
    total_price DECIMAL(10,2) NOT NULL,

    -- Payment
    payment_method VARCHAR(50) NOT NULL
        CHECK (payment_method IN ('online', 'at_venue', 'wallet', 'bank_transfer')),
    payment_status VARCHAR(20) DEFAULT 'pending'
        CHECK (payment_status IN ('pending', 'paid', 'partially_paid', 'refunded', 'failed')),

    deposit_required BOOLEAN DEFAULT true,
    deposit_amount DECIMAL(10,2) DEFAULT 0,
    deposit_paid BOOLEAN DEFAULT false,
    deposit_paid_at TIMESTAMP,

    remaining_amount DECIMAL(10,2) GENERATED ALWAYS AS (
        total_price - deposit_amount
    ) STORED,

    -- Payment Gateway
    payment_gateway VARCHAR(50),  -- 'momo', 'vnpay', 'zalopay'
    payment_transaction_id UUID REFERENCES payment_transactions(id),
    gateway_transaction_id VARCHAR(255),
    gateway_response JSONB,

    -- Status
    status VARCHAR(20) DEFAULT 'pending'
        CHECK (status IN ('pending', 'confirmed', 'checked_in', 'completed', 'cancelled', 'no_show', 'rejected')),

    -- Approval (for request mode)
    requires_approval BOOLEAN DEFAULT false,
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP,
    rejection_reason TEXT,

    -- Confirmation
    confirmed_at TIMESTAMP,
    confirmation_sent_at TIMESTAMP,

    -- Reminder
    reminder_sent_at TIMESTAMP,

    -- Check-in
    checked_in_at TIMESTAMP,
    checked_in_by UUID REFERENCES users(id),
    check_in_method VARCHAR(20) CHECK (check_in_method IN ('qr_code', 'booking_code', 'phone', 'manual')),

    -- Check-out
    checked_out_at TIMESTAMP,

    -- Cancellation
    cancelled_at TIMESTAMP,
    cancelled_by VARCHAR(20) CHECK (cancelled_by IN ('guest', 'venue', 'system', 'admin')),
    cancellation_reason TEXT,
    refund_amount DECIMAL(10,2) DEFAULT 0,
    refund_processed_at TIMESTAMP,

    -- No-show Handling
    no_show_at TIMESTAMP,
    no_show_penalty DECIMAL(10,2) DEFAULT 0,

    -- Review
    has_reviewed BOOLEAN DEFAULT false,
    review_id UUID REFERENCES venue_reviews(id),
    review_requested_at TIMESTAMP,

    -- Special Requests
    special_requests TEXT,

    -- Metadata
    metadata JSONB DEFAULT '{}'::jsonb,

    -- Audit
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id),
    deleted_at TIMESTAMP
);

-- Indexes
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
    WHERE status IN ('confirmed', 'checked_in') AND booking_date >= CURRENT_DATE;
CREATE INDEX idx_guest_bookings_payment_pending ON guest_bookings(payment_status, created_at)
    WHERE payment_status = 'pending';

-- Full-text search on guest info
CREATE INDEX idx_guest_bookings_search ON guest_bookings
    USING GIN (to_tsvector('simple',
        COALESCE(guest_full_name, '') || ' ' ||
        COALESCE(guest_phone, '') || ' ' ||
        COALESCE(guest_email, '') || ' ' ||
        COALESCE(booking_code, '')
    ));

-- Trigger to update updated_at
CREATE TRIGGER update_guest_bookings_updated_at
    BEFORE UPDATE ON guest_bookings
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Function to generate booking code
CREATE OR REPLACE FUNCTION generate_booking_code()
RETURNS TEXT AS $$
DECLARE
    code TEXT;
    exists BOOLEAN;
BEGIN
    LOOP
        -- Generate code: BC + 6 random alphanumeric chars
        code := 'BC' || UPPER(SUBSTRING(MD5(RANDOM()::TEXT) FROM 1 FOR 6));

        -- Check if exists
        SELECT EXISTS(SELECT 1 FROM guest_bookings WHERE booking_code = code) INTO exists;

        EXIT WHEN NOT exists;
    END LOOP;

    RETURN code;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-generate booking code
CREATE OR REPLACE FUNCTION set_guest_booking_code()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.booking_code IS NULL THEN
        NEW.booking_code := generate_booking_code();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER generate_guest_booking_code
    BEFORE INSERT ON guest_bookings
    FOR EACH ROW
    EXECUTE FUNCTION set_guest_booking_code();
```

---

### 2.4 venue_reviews

**Purpose:** Store customer reviews and ratings for venues

```sql
CREATE TABLE venue_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Multi-tenant & References
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    venue_id UUID NOT NULL REFERENCES venues(id) ON DELETE CASCADE,

    -- Booking Reference (for verification)
    booking_id UUID REFERENCES bookings(id),
    guest_booking_id UUID REFERENCES guest_bookings(id),

    -- Reviewer
    user_id UUID REFERENCES users(id),  -- NULL for guest reviews
    reviewer_name VARCHAR(255) NOT NULL,
    reviewer_email VARCHAR(255),
    reviewer_phone VARCHAR(20),

    -- Verification
    is_verified_booking BOOLEAN DEFAULT false,
    verified_at TIMESTAMP,

    -- Ratings (1-5 stars)
    overall_rating INT NOT NULL CHECK (overall_rating BETWEEN 1 AND 5),
    court_quality_rating INT CHECK (court_quality_rating BETWEEN 1 AND 5),
    facilities_rating INT CHECK (facilities_rating BETWEEN 1 AND 5),
    staff_service_rating INT CHECK (staff_service_rating BETWEEN 1 AND 5),
    value_for_money_rating INT CHECK (value_for_money_rating BETWEEN 1 AND 5),
    cleanliness_rating INT CHECK (cleanliness_rating BETWEEN 1 AND 5),

    -- Calculated average of all aspects
    avg_aspect_rating DECIMAL(3,2) GENERATED ALWAYS AS (
        (COALESCE(court_quality_rating, 0) +
         COALESCE(facilities_rating, 0) +
         COALESCE(staff_service_rating, 0) +
         COALESCE(value_for_money_rating, 0) +
         COALESCE(cleanliness_rating, 0)) /
        NULLIF(
            (CASE WHEN court_quality_rating IS NOT NULL THEN 1 ELSE 0 END +
             CASE WHEN facilities_rating IS NOT NULL THEN 1 ELSE 0 END +
             CASE WHEN staff_service_rating IS NOT NULL THEN 1 ELSE 0 END +
             CASE WHEN value_for_money_rating IS NOT NULL THEN 1 ELSE 0 END +
             CASE WHEN cleanliness_rating IS NOT NULL THEN 1 ELSE 0 END), 0)
    ) STORED,

    -- Review Content
    title VARCHAR(100),
    comment TEXT,
    pros TEXT,  -- What did you like?
    cons TEXT,  -- What could be improved?

    -- Photos
    photos JSONB DEFAULT '[]'::jsonb,
    /* Example:
    [
        {"url": "https://...", "caption": "Nice court"},
        {"url": "https://...", "caption": "Clean facilities"}
    ]
    */

    -- Recommendation
    would_recommend BOOLEAN,

    -- Visit Info
    visit_date DATE,
    visit_type VARCHAR(20) CHECK (visit_type IN ('solo', 'couple', 'family', 'friends', 'business')),

    -- Moderation
    status VARCHAR(20) DEFAULT 'pending'
        CHECK (status IN ('pending', 'approved', 'rejected', 'flagged', 'hidden')),
    moderation_reason TEXT,
    moderated_at TIMESTAMP,
    moderated_by UUID REFERENCES users(id),

    -- Flags & Reports
    is_flagged BOOLEAN DEFAULT false,
    flag_count INT DEFAULT 0,
    flag_reasons JSONB DEFAULT '[]'::jsonb,

    -- Venue Response
    venue_response TEXT,
    venue_responded_at TIMESTAMP,
    venue_responded_by UUID REFERENCES users(id),

    -- Helpfulness Votes
    helpful_count INT DEFAULT 0,
    not_helpful_count INT DEFAULT 0,
    total_votes INT GENERATED ALWAYS AS (helpful_count + not_helpful_count) STORED,
    helpfulness_score DECIMAL(5,2) GENERATED ALWAYS AS (
        CASE
            WHEN (helpful_count + not_helpful_count) > 0
            THEN (helpful_count::decimal / (helpful_count + not_helpful_count)) * 100
            ELSE 0
        END
    ) STORED,

    -- Display Priority (higher = shown first)
    display_priority INT DEFAULT 0,

    -- SEO
    is_featured BOOLEAN DEFAULT false,  -- Show on homepage
    featured_until TIMESTAMP,

    -- Audit
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP,

    -- Constraints
    CHECK (booking_id IS NOT NULL OR guest_booking_id IS NOT NULL),
    CHECK (comment IS NOT NULL OR photos::jsonb != '[]'::jsonb)  -- Must have comment or photos
);

-- Indexes
CREATE INDEX idx_venue_reviews_tenant ON venue_reviews(tenant_id);
CREATE INDEX idx_venue_reviews_venue ON venue_reviews(venue_id, created_at DESC);
CREATE INDEX idx_venue_reviews_venue_approved ON venue_reviews(venue_id, overall_rating DESC, created_at DESC)
    WHERE status = 'approved' AND deleted_at IS NULL;
CREATE INDEX idx_venue_reviews_status ON venue_reviews(status, created_at);
CREATE INDEX idx_venue_reviews_rating ON venue_reviews(overall_rating, venue_id)
    WHERE status = 'approved';
CREATE INDEX idx_venue_reviews_pending ON venue_reviews(tenant_id, status, created_at)
    WHERE status = 'pending';
CREATE INDEX idx_venue_reviews_flagged ON venue_reviews(is_flagged, flag_count DESC)
    WHERE is_flagged = true;
CREATE INDEX idx_venue_reviews_featured ON venue_reviews(is_featured, display_priority DESC)
    WHERE is_featured = true AND featured_until > CURRENT_TIMESTAMP;

-- Full-text search
CREATE INDEX idx_venue_reviews_search ON venue_reviews
    USING GIN (to_tsvector('simple',
        COALESCE(title, '') || ' ' ||
        COALESCE(comment, '') || ' ' ||
        COALESCE(pros, '') || ' ' ||
        COALESCE(cons, '')
    ));

-- Trigger to update updated_at
CREATE TRIGGER update_venue_reviews_updated_at
    BEFORE UPDATE ON venue_reviews
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
```

---

### 2.5 venue_photos

**Purpose:** Store venue photo gallery with metadata

```sql
CREATE TABLE venue_photos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Multi-tenant & References
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    venue_id UUID NOT NULL REFERENCES venues(id) ON DELETE CASCADE,

    -- Photo Details
    photo_url VARCHAR(500) NOT NULL,
    thumbnail_url VARCHAR(500),
    original_filename VARCHAR(255),

    -- Image Properties
    width INT,
    height INT,
    file_size_kb INT,
    format VARCHAR(10),  -- 'jpg', 'png', 'webp'

    -- Content
    title VARCHAR(255),
    caption TEXT,
    alt_text VARCHAR(255),  -- For SEO & accessibility

    -- Categorization
    photo_type VARCHAR(50) NOT NULL
        CHECK (photo_type IN ('court', 'facility', 'exterior', 'interior', 'equipment', 'amenity', 'other')),
    tags JSONB DEFAULT '[]'::jsonb,
    /* Example: ["indoor", "lighting", "pickleball"] */

    -- Display
    is_primary BOOLEAN DEFAULT false,  -- Primary photo shown in listings
    display_order INT DEFAULT 0,
    is_public BOOLEAN DEFAULT true,

    -- Upload Info
    uploaded_by UUID REFERENCES users(id),
    upload_source VARCHAR(50) CHECK (upload_source IN ('admin', 'mobile', 'review', 'import')),

    -- Moderation
    is_approved BOOLEAN DEFAULT true,
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP,
    rejection_reason TEXT,

    -- Audit
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

-- Indexes
CREATE INDEX idx_venue_photos_tenant ON venue_photos(tenant_id);
CREATE INDEX idx_venue_photos_venue ON venue_photos(venue_id, display_order);
CREATE INDEX idx_venue_photos_primary ON venue_photos(venue_id, is_primary)
    WHERE is_primary = true AND deleted_at IS NULL;
CREATE INDEX idx_venue_photos_public ON venue_photos(venue_id, photo_type, display_order)
    WHERE is_public = true AND deleted_at IS NULL;

-- Constraint: Only one primary photo per venue
CREATE UNIQUE INDEX idx_venue_photos_unique_primary
    ON venue_photos(venue_id, is_primary)
    WHERE is_primary = true AND deleted_at IS NULL;

-- Trigger to update updated_at
CREATE TRIGGER update_venue_photos_updated_at
    BEFORE UPDATE ON venue_photos
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
```

---

### 2.6 venue_view_logs

**Purpose:** Track venue page views for analytics

```sql
CREATE TABLE venue_view_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- References
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    venue_id UUID NOT NULL REFERENCES venues(id) ON DELETE CASCADE,
    public_listing_id UUID REFERENCES public_venue_listings(id),

    -- Viewer
    user_id UUID REFERENCES users(id),  -- NULL for anonymous
    session_id VARCHAR(100) NOT NULL,

    -- Device & Browser
    ip_address INET,
    user_agent TEXT,
    device_type VARCHAR(20) CHECK (device_type IN ('desktop', 'mobile', 'tablet', 'unknown')),
    browser VARCHAR(50),
    os VARCHAR(50),

    -- Location
    country_code VARCHAR(2),
    city VARCHAR(100),
    latitude DECIMAL(10,8),
    longitude DECIMAL(11,8),

    -- Source
    referrer_url TEXT,
    referrer_domain VARCHAR(255),
    landing_page VARCHAR(500),

    -- Marketing Attribution
    utm_source VARCHAR(100),
    utm_medium VARCHAR(100),
    utm_campaign VARCHAR(100),
    utm_term VARCHAR(100),
    utm_content VARCHAR(100),

    -- Engagement
    time_on_page_seconds INT,
    scrolled_percentage INT,
    clicked_phone BOOLEAN DEFAULT false,
    clicked_directions BOOLEAN DEFAULT false,
    clicked_booking BOOLEAN DEFAULT false,
    converted_to_booking BOOLEAN DEFAULT false,
    booking_id UUID REFERENCES guest_bookings(id),

    -- Timestamp
    viewed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Partition by month (for large datasets)
-- CREATE TABLE venue_view_logs_2025_11 PARTITION OF venue_view_logs
--     FOR VALUES FROM ('2025-11-01') TO ('2025-12-01');

-- Indexes
CREATE INDEX idx_venue_view_logs_tenant ON venue_view_logs(tenant_id, viewed_at DESC);
CREATE INDEX idx_venue_view_logs_venue ON venue_view_logs(venue_id, viewed_at DESC);
CREATE INDEX idx_venue_view_logs_session ON venue_view_logs(session_id);
CREATE INDEX idx_venue_view_logs_date ON venue_view_logs(viewed_at);
CREATE INDEX idx_venue_view_logs_conversion ON venue_view_logs(venue_id, converted_to_booking)
    WHERE converted_to_booking = true;
CREATE INDEX idx_venue_view_logs_utm ON venue_view_logs(utm_campaign, utm_source, viewed_at)
    WHERE utm_campaign IS NOT NULL;
```

---

### 2.7 venue_search_logs

**Purpose:** Track search queries for analytics and optimization

```sql
CREATE TABLE venue_search_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Searcher
    user_id UUID REFERENCES users(id),  -- NULL for anonymous
    session_id VARCHAR(100) NOT NULL,

    -- Search Query
    search_term VARCHAR(500),
    location_query VARCHAR(255),
    latitude DECIMAL(10,8),
    longitude DECIMAL(11,8),
    radius_km INT,

    -- Filters Applied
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

    -- Sorting
    sort_by VARCHAR(50),

    -- Results
    results_count INT,
    results_shown INT,

    -- Top Results (for relevance tuning)
    top_results JSONB,
    /* Example:
    [
        {"venue_id": "uuid", "position": 1, "distance_km": 2.5},
        {"venue_id": "uuid", "position": 2, "distance_km": 3.1}
    ]
    */

    -- Engagement
    clicked_venue_id UUID REFERENCES venues(id),
    clicked_position INT,
    converted_to_booking BOOLEAN DEFAULT false,
    booking_id UUID,

    -- Device
    device_type VARCHAR(20),
    ip_address INET,

    -- Timestamp
    searched_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_search_logs_session ON venue_search_logs(session_id);
CREATE INDEX idx_search_logs_date ON venue_search_logs(searched_at DESC);
CREATE INDEX idx_search_logs_location ON venue_search_logs(latitude, longitude, radius_km)
    WHERE latitude IS NOT NULL AND longitude IS NOT NULL;
CREATE INDEX idx_search_logs_conversion ON venue_search_logs(converted_to_booking)
    WHERE converted_to_booking = true;
CREATE INDEX idx_search_logs_zero_results ON venue_search_logs(results_count)
    WHERE results_count = 0;

-- Full-text search on search terms
CREATE INDEX idx_search_logs_search_term ON venue_search_logs
    USING GIN (to_tsvector('simple', COALESCE(search_term, '')));
```

---

### 2.8 booking_lock_sessions

**Purpose:** Track active booking sessions and manage locks

```sql
CREATE TABLE booking_lock_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Session Info
    session_id VARCHAR(100) UNIQUE NOT NULL,
    user_id UUID REFERENCES users(id),  -- NULL for guest

    -- Venue & Court
    venue_id UUID NOT NULL REFERENCES venues(id),
    court_id UUID NOT NULL REFERENCES courts(id),

    -- Locked Slots
    locked_slots JSONB NOT NULL,
    /* Example:
    [
        {
            "date": "2025-11-09",
            "time": "17:00",
            "availability_id": "uuid"
        },
        {
            "date": "2025-11-09",
            "time": "17:30",
            "availability_id": "uuid"
        }
    ]
    */

    -- Lock Status
    is_active BOOLEAN DEFAULT true,
    locked_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL,

    -- Booking Result
    converted_to_booking BOOLEAN DEFAULT false,
    booking_id UUID REFERENCES guest_bookings(id),
    booking_completed_at TIMESTAMP,

    -- Release
    released_at TIMESTAMP,
    release_reason VARCHAR(50) CHECK (release_reason IN ('expired', 'cancelled', 'completed', 'error'))
);

-- Indexes
CREATE INDEX idx_lock_sessions_session ON booking_lock_sessions(session_id);
CREATE INDEX idx_lock_sessions_active ON booking_lock_sessions(is_active, expires_at)
    WHERE is_active = true;
CREATE INDEX idx_lock_sessions_expired ON booking_lock_sessions(expires_at)
    WHERE is_active = true AND expires_at < CURRENT_TIMESTAMP;

-- Function to cleanup expired sessions
CREATE OR REPLACE FUNCTION cleanup_expired_lock_sessions()
RETURNS void AS $$
BEGIN
    -- Mark sessions as released
    UPDATE booking_lock_sessions
    SET is_active = false,
        released_at = CURRENT_TIMESTAMP,
        release_reason = 'expired'
    WHERE is_active = true
        AND expires_at < CURRENT_TIMESTAMP;

    -- Release locks in availability table
    UPDATE public_court_availability
    SET is_locked = false,
        locked_by_session_id = NULL,
        locked_at = NULL,
        locked_until = NULL,
        status = 'available'
    WHERE is_locked = true
        AND locked_until < CURRENT_TIMESTAMP;
END;
$$ LANGUAGE plpgsql;
```

---

## 3. MODIFIED TABLES

### 3.1 venues (Add columns)

```sql
ALTER TABLE venues ADD COLUMN IF NOT EXISTS is_publicly_listed BOOLEAN DEFAULT false;
ALTER TABLE venues ADD COLUMN IF NOT EXISTS public_listing_id UUID REFERENCES public_venue_listings(id);
ALTER TABLE venues ADD COLUMN IF NOT EXISTS avg_rating DECIMAL(3,2) DEFAULT 0;
ALTER TABLE venues ADD COLUMN IF NOT EXISTS total_reviews INT DEFAULT 0;
ALTER TABLE venues ADD COLUMN IF NOT EXISTS primary_photo_url VARCHAR(500);

CREATE INDEX idx_venues_public ON venues(is_publicly_listed, avg_rating DESC)
    WHERE is_publicly_listed = true AND deleted_at IS NULL;

COMMENT ON COLUMN venues.is_publicly_listed IS 'Quick flag to check if venue is published for public booking';
COMMENT ON COLUMN venues.avg_rating IS 'Cached average rating from venue_reviews';
COMMENT ON COLUMN venues.total_reviews IS 'Cached count of approved reviews';
```

---

### 3.2 courts (Add columns)

```sql
ALTER TABLE courts ADD COLUMN IF NOT EXISTS is_publicly_bookable BOOLEAN DEFAULT true;
ALTER TABLE courts ADD COLUMN IF NOT EXISTS public_display_name VARCHAR(255);
ALTER TABLE courts ADD COLUMN IF NOT EXISTS public_description TEXT;

CREATE INDEX idx_courts_public ON courts(venue_id, is_publicly_bookable)
    WHERE is_publicly_bookable = true AND deleted_at IS NULL;

COMMENT ON COLUMN courts.is_publicly_bookable IS 'Allow this court to be booked via public platform';
COMMENT ON COLUMN courts.public_display_name IS 'Display name for public (override internal name)';
```

---

### 3.3 bookings (Add columns for tracking source)

```sql
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS booking_source VARCHAR(50) DEFAULT 'admin'
    CHECK (booking_source IN ('admin', 'public_website', 'mobile_app', 'phone', 'walk_in', 'api'));

ALTER TABLE bookings ADD COLUMN IF NOT EXISTS is_public_booking BOOLEAN DEFAULT false;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS public_booking_session_id VARCHAR(100);

CREATE INDEX idx_bookings_public ON bookings(venue_id, is_public_booking, booking_date)
    WHERE is_public_booking = true;

COMMENT ON COLUMN bookings.booking_source IS 'Where the booking originated from';
COMMENT ON COLUMN bookings.is_public_booking IS 'Quick flag for public platform bookings';
```

---

## 4. INDEXES & PERFORMANCE

### 4.1 Composite Indexes

```sql
-- For venue search queries
CREATE INDEX idx_venues_search_optimized ON venues(
    is_publicly_listed,
    avg_rating DESC,
    total_reviews DESC,
    created_at DESC
) WHERE is_publicly_listed = true AND deleted_at IS NULL;

-- For availability queries
CREATE INDEX idx_availability_search ON public_court_availability(
    venue_id,
    available_date,
    status,
    final_price
) WHERE status = 'available';

-- For guest booking lookup
CREATE INDEX idx_guest_bookings_lookup ON guest_bookings(
    booking_code,
    guest_phone,
    guest_email,
    status
) WHERE deleted_at IS NULL;
```

---

### 4.2 Geospatial Indexes

```sql
-- For location-based search
CREATE EXTENSION IF NOT EXISTS earthdistance CASCADE;
CREATE EXTENSION IF NOT EXISTS cube;

-- Add earth distance index
CREATE INDEX idx_venues_location_earth ON venues
    USING GIST (ll_to_earth(latitude, longitude))
    WHERE is_publicly_listed = true AND deleted_at IS NULL;

-- Example query using earth distance
/*
SELECT
    id,
    name,
    earth_distance(
        ll_to_earth(latitude, longitude),
        ll_to_earth(21.0285, 105.8542)  -- Hanoi center
    ) / 1000 AS distance_km
FROM venues
WHERE is_publicly_listed = true
    AND earth_box(ll_to_earth(21.0285, 105.8542), 10000) @> ll_to_earth(latitude, longitude)
ORDER BY distance_km
LIMIT 20;
*/
```

---

### 4.3 Materialized Views for Analytics

```sql
-- Venue statistics materialized view
CREATE MATERIALIZED VIEW venue_stats_summary AS
SELECT
    v.id AS venue_id,
    v.name,
    v.slug,
    COUNT(DISTINCT vvl.id) AS total_views_30d,
    COUNT(DISTINCT gb.id) AS total_bookings_30d,
    AVG(vr.overall_rating) AS avg_rating,
    COUNT(vr.id) AS total_reviews,
    SUM(gb.total_price) AS total_revenue_30d,
    CASE
        WHEN COUNT(DISTINCT vvl.id) > 0
        THEN (COUNT(DISTINCT gb.id)::decimal / COUNT(DISTINCT vvl.id)) * 100
        ELSE 0
    END AS conversion_rate_30d
FROM venues v
LEFT JOIN venue_view_logs vvl ON v.id = vvl.venue_id
    AND vvl.viewed_at > CURRENT_TIMESTAMP - INTERVAL '30 days'
LEFT JOIN guest_bookings gb ON v.id = gb.venue_id
    AND gb.created_at > CURRENT_TIMESTAMP - INTERVAL '30 days'
    AND gb.status IN ('confirmed', 'completed')
LEFT JOIN venue_reviews vr ON v.id = vr.venue_id
    AND vr.status = 'approved'
WHERE v.is_publicly_listed = true
GROUP BY v.id, v.name, v.slug;

CREATE UNIQUE INDEX idx_venue_stats_summary ON venue_stats_summary(venue_id);

-- Refresh every hour via background job
-- REFRESH MATERIALIZED VIEW CONCURRENTLY venue_stats_summary;
```

---

## 5. ENTITY RELATIONSHIPS

### 5.1 ERD Diagram

```
┌──────────────────────────────────────────────────────────┐
│                    PUBLIC BOOKING SYSTEM                  │
│                    Entity Relationships                   │
└──────────────────────────────────────────────────────────┘

TENANTS (1) ──────────< (N) PUBLIC_VENUE_LISTINGS
                              │
                              │ (1)
                              │
VENUES (1) ───────────────────┤
  │                           │
  │ (1)                       │ (N)
  │                      VENUE_PHOTOS
  │
  ├──< (N) COURTS ──────< (N) PUBLIC_COURT_AVAILABILITY
  │                              │
  │                              │ (N)
  │                              │
  ├──< (N) GUEST_BOOKINGS <─────┤
  │         │
  │         │ (1)
  │         │
  ├──< (N) VENUE_REVIEWS <──────┤
  │         │
  │         │ (N)
  │         │
  └──< (N) VENUE_VIEW_LOGS
           │
           │ (N)
           │
     VENUE_SEARCH_LOGS


GUEST_BOOKINGS ──> PAYMENT_TRANSACTIONS
               └──> VENUE_REVIEWS


BOOKING_LOCK_SESSIONS ──> PUBLIC_COURT_AVAILABILITY
                      └──> GUEST_BOOKINGS (when completed)
```

---

### 5.2 Key Relationships

**1. Venue → Public Listing (1:1)**
```sql
-- One venue can have one public listing
venues.id → public_venue_listings.venue_id (UNIQUE)
```

**2. Venue → Courts → Availability (1:N:N)**
```sql
-- One venue has many courts
venues.id → courts.venue_id

-- Each court has many availability slots
courts.id → public_court_availability.court_id
```

**3. Availability → Bookings (1:1 when booked)**
```sql
-- One slot can have one booking
public_court_availability.booking_id → guest_bookings.id (NULLABLE)
```

**4. Booking → Review (1:1)**
```sql
-- One booking can have one review
guest_bookings.id → venue_reviews.guest_booking_id (UNIQUE)
```

**5. Venue → Photos (1:N)**
```sql
-- One venue has many photos
venues.id → venue_photos.venue_id
```

---

## 6. SAMPLE QUERIES

### 6.1 Search Venues

```sql
-- Search venues near location with filters
WITH nearby_venues AS (
    SELECT
        v.id,
        v.name,
        v.slug,
        v.address_line1,
        v.latitude,
        v.longitude,
        v.avg_rating,
        v.total_reviews,
        v.primary_photo_url,
        pvl.booking_mode,
        pvl.show_pricing,
        earth_distance(
            ll_to_earth(v.latitude, v.longitude),
            ll_to_earth(:search_lat, :search_lng)
        ) / 1000 AS distance_km
    FROM venues v
    INNER JOIN public_venue_listings pvl ON v.id = pvl.venue_id
    WHERE v.is_publicly_listed = true
        AND v.deleted_at IS NULL
        AND pvl.is_published = true
        AND earth_box(
            ll_to_earth(:search_lat, :search_lng),
            :radius_meters
        ) @> ll_to_earth(v.latitude, v.longitude)
)
SELECT
    nv.*,
    COUNT(DISTINCT c.id) AS total_courts,
    MIN(pca.final_price) AS price_from,
    MAX(pca.final_price) AS price_to,
    BOOL_OR(pca.status = 'available') AS has_availability_today
FROM nearby_venues nv
LEFT JOIN courts c ON nv.id = c.venue_id
    AND c.is_publicly_bookable = true
LEFT JOIN public_court_availability pca ON c.id = pca.court_id
    AND pca.available_date = :search_date
    AND pca.status = 'available'
WHERE nv.distance_km <= :radius_km
    AND (nv.avg_rating >= :min_rating OR :min_rating IS NULL)
GROUP BY nv.id, nv.name, nv.slug, nv.address_line1,
         nv.latitude, nv.longitude, nv.avg_rating,
         nv.total_reviews, nv.primary_photo_url,
         nv.booking_mode, nv.show_pricing, nv.distance_km
HAVING (:min_price IS NULL OR MIN(pca.final_price) >= :min_price)
    AND (:max_price IS NULL OR MAX(pca.final_price) <= :max_price)
ORDER BY nv.distance_km, nv.avg_rating DESC
LIMIT :limit OFFSET :offset;
```

---

### 6.2 Get Venue Availability

```sql
-- Get availability for specific date
SELECT
    c.id AS court_id,
    c.name AS court_name,
    c.sport_type,
    c.court_surface,
    json_agg(
        json_build_object(
            'time', pca.time_slot,
            'end_time', pca.end_time,
            'duration_minutes', pca.duration_minutes,
            'status', pca.status,
            'price', pca.final_price,
            'original_price', pca.original_price,
            'price_type', pca.price_type,
            'is_last_minute', pca.is_last_minute,
            'availability_id', pca.id
        ) ORDER BY pca.time_slot
    ) AS time_slots
FROM courts c
INNER JOIN public_court_availability pca ON c.id = pca.court_id
WHERE c.venue_id = :venue_id
    AND c.is_publicly_bookable = true
    AND c.deleted_at IS NULL
    AND pca.available_date = :date
GROUP BY c.id, c.name, c.sport_type, c.court_surface
ORDER BY c.display_order;
```

---

### 6.3 Create Guest Booking with Lock

```sql
-- Step 1: Lock availability slots
BEGIN;

-- Lock the slots
UPDATE public_court_availability
SET status = 'locked',
    is_locked = true,
    locked_by_session_id = :session_id,
    locked_at = CURRENT_TIMESTAMP,
    locked_until = CURRENT_TIMESTAMP + INTERVAL '10 minutes'
WHERE id = ANY(:availability_ids)
    AND status = 'available'
RETURNING id, time_slot, final_price;

-- If all slots locked successfully, create lock session
INSERT INTO booking_lock_sessions (
    session_id,
    user_id,
    venue_id,
    court_id,
    locked_slots,
    expires_at
) VALUES (
    :session_id,
    :user_id,
    :venue_id,
    :court_id,
    :locked_slots_json,
    CURRENT_TIMESTAMP + INTERVAL '10 minutes'
);

COMMIT;

-- Step 2: Create guest booking (after payment confirmation)
BEGIN;

-- Create booking
INSERT INTO guest_bookings (
    tenant_id,
    venue_id,
    court_id,
    booking_date,
    start_time,
    end_time,
    duration_minutes,
    time_slots,
    guest_first_name,
    guest_last_name,
    guest_phone,
    guest_email,
    base_price,
    discount_amount,
    total_price,
    payment_method,
    status,
    requires_approval
) VALUES (
    :tenant_id,
    :venue_id,
    :court_id,
    :booking_date,
    :start_time,
    :end_time,
    :duration_minutes,
    :time_slots_json,
    :guest_first_name,
    :guest_last_name,
    :guest_phone,
    :guest_email,
    :base_price,
    :discount_amount,
    :total_price,
    :payment_method,
    CASE WHEN :booking_mode = 'instant' THEN 'confirmed' ELSE 'pending' END,
    CASE WHEN :booking_mode = 'request' THEN true ELSE false END
)
RETURNING id, booking_code;

-- Update availability to booked
UPDATE public_court_availability
SET status = 'booked',
    is_locked = false,
    locked_by_session_id = NULL,
    locked_at = NULL,
    locked_until = NULL,
    guest_booking_id = :booking_id
WHERE id = ANY(:availability_ids);

-- Mark lock session as completed
UPDATE booking_lock_sessions
SET converted_to_booking = true,
    booking_id = :booking_id,
    booking_completed_at = CURRENT_TIMESTAMP,
    is_active = false
WHERE session_id = :session_id;

COMMIT;
```

---

### 6.4 Get Venue Reviews

```sql
-- Get approved reviews with pagination
SELECT
    vr.id,
    vr.reviewer_name,
    vr.overall_rating,
    vr.court_quality_rating,
    vr.facilities_rating,
    vr.staff_service_rating,
    vr.value_for_money_rating,
    vr.avg_aspect_rating,
    vr.title,
    vr.comment,
    vr.pros,
    vr.cons,
    vr.photos,
    vr.would_recommend,
    vr.visit_date,
    vr.helpful_count,
    vr.not_helpful_count,
    vr.helpfulness_score,
    vr.venue_response,
    vr.venue_responded_at,
    vr.created_at,
    CASE
        WHEN vr.user_id IS NOT NULL THEN 'verified_user'
        WHEN vr.guest_booking_id IS NOT NULL THEN 'verified_guest'
        ELSE 'unverified'
    END AS verification_status
FROM venue_reviews vr
WHERE vr.venue_id = :venue_id
    AND vr.status = 'approved'
    AND vr.deleted_at IS NULL
ORDER BY
    vr.is_featured DESC,
    vr.display_priority DESC,
    vr.helpful_count DESC,
    vr.created_at DESC
LIMIT :limit OFFSET :offset;
```

---

### 6.5 Analytics: Venue Performance

```sql
-- Get venue performance metrics for last 30 days
SELECT
    v.id,
    v.name,
    v.slug,

    -- Views
    COUNT(DISTINCT vvl.id) AS total_views,
    COUNT(DISTINCT CASE WHEN vvl.viewed_at > CURRENT_DATE THEN vvl.id END) AS views_today,

    -- Bookings
    COUNT(DISTINCT gb.id) AS total_bookings,
    COUNT(DISTINCT CASE WHEN gb.status = 'confirmed' THEN gb.id END) AS confirmed_bookings,
    COUNT(DISTINCT CASE WHEN gb.status = 'cancelled' THEN gb.id END) AS cancelled_bookings,
    COUNT(DISTINCT CASE WHEN gb.status = 'no_show' THEN gb.id END) AS no_show_bookings,

    -- Revenue
    COALESCE(SUM(gb.total_price), 0) AS total_revenue,
    COALESCE(AVG(gb.total_price), 0) AS avg_booking_value,

    -- Conversion
    CASE
        WHEN COUNT(DISTINCT vvl.id) > 0
        THEN ROUND((COUNT(DISTINCT gb.id)::decimal / COUNT(DISTINCT vvl.id)) * 100, 2)
        ELSE 0
    END AS conversion_rate,

    -- Reviews
    COUNT(DISTINCT vr.id) AS total_reviews,
    COALESCE(AVG(vr.overall_rating), 0) AS avg_rating,

    -- Timeframe
    CURRENT_TIMESTAMP - INTERVAL '30 days' AS period_start,
    CURRENT_TIMESTAMP AS period_end

FROM venues v
LEFT JOIN venue_view_logs vvl ON v.id = vvl.venue_id
    AND vvl.viewed_at > CURRENT_TIMESTAMP - INTERVAL '30 days'
LEFT JOIN guest_bookings gb ON v.id = gb.venue_id
    AND gb.created_at > CURRENT_TIMESTAMP - INTERVAL '30 days'
LEFT JOIN venue_reviews vr ON v.id = vr.venue_id
    AND vr.status = 'approved'
WHERE v.is_publicly_listed = true
    AND v.tenant_id = :tenant_id
GROUP BY v.id, v.name, v.slug
ORDER BY total_revenue DESC;
```

---

## 7. MIGRATION SCRIPTS

### 7.1 Add Extension

```sql
-- Run first
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "earthdistance" CASCADE;
CREATE EXTENSION IF NOT EXISTS "cube";
```

---

### 7.2 Migration Order

```sql
-- Migration 001: Create new tables
-- public_venue_listings
-- venue_photos
-- venue_reviews

-- Migration 002: Create availability & booking tables
-- public_court_availability
-- guest_bookings
-- booking_lock_sessions

-- Migration 003: Create analytics tables
-- venue_view_logs
-- venue_search_logs

-- Migration 004: Modify existing tables
-- ALTER TABLE venues...
-- ALTER TABLE courts...
-- ALTER TABLE bookings...

-- Migration 005: Create indexes
-- All indexes from above

-- Migration 006: Create functions & triggers
-- All functions from above

-- Migration 007: Create materialized views
-- venue_stats_summary
```

---

### 7.3 Rollback Scripts

```sql
-- Rollback in reverse order
DROP MATERIALIZED VIEW IF EXISTS venue_stats_summary;

DROP TABLE IF EXISTS venue_search_logs CASCADE;
DROP TABLE IF EXISTS venue_view_logs CASCADE;
DROP TABLE IF EXISTS booking_lock_sessions CASCADE;
DROP TABLE IF EXISTS guest_bookings CASCADE;
DROP TABLE IF EXISTS public_court_availability CASCADE;
DROP TABLE IF EXISTS venue_reviews CASCADE;
DROP TABLE IF EXISTS venue_photos CASCADE;
DROP TABLE IF EXISTS public_venue_listings CASCADE;

-- Revert column additions
ALTER TABLE venues DROP COLUMN IF EXISTS is_publicly_listed;
ALTER TABLE venues DROP COLUMN IF EXISTS public_listing_id;
ALTER TABLE venues DROP COLUMN IF EXISTS avg_rating;
ALTER TABLE venues DROP COLUMN IF EXISTS total_reviews;
ALTER TABLE venues DROP COLUMN IF EXISTS primary_photo_url;

ALTER TABLE courts DROP COLUMN IF EXISTS is_publicly_bookable;
ALTER TABLE courts DROP COLUMN IF EXISTS public_display_name;
ALTER TABLE courts DROP COLUMN IF EXISTS public_description;

ALTER TABLE bookings DROP COLUMN IF EXISTS booking_source;
ALTER TABLE bookings DROP COLUMN IF EXISTS is_public_booking;
ALTER TABLE bookings DROP COLUMN IF EXISTS public_booking_session_id;
```

---

## 8. DATA SEEDING

### 8.1 Sample Public Listing

```sql
-- Enable public booking for existing venue
INSERT INTO public_venue_listings (
    tenant_id,
    venue_id,
    slug,
    is_published,
    published_at,
    booking_mode,
    show_pricing,
    show_photos,
    show_facilities,
    min_advance_hours,
    max_advance_days,
    require_deposit,
    deposit_percentage,
    cancellation_policy,
    meta_title,
    meta_description
) VALUES (
    '00000000-0000-0000-0000-000000000001',  -- tenant_id
    '00000000-0000-0000-0000-000000000002',  -- venue_id
    'court-abc-pickleball-ha-noi',
    true,
    CURRENT_TIMESTAMP,
    'instant',
    true,
    true,
    true,
    2,
    14,
    true,
    30,
    'flexible',
    'Court ABC Pickleball Hà Nội - Đặt Sân Online',
    'Đặt sân Pickleball tại Court ABC Hà Nội. Giá tốt, sân đẹp, đặt online nhanh chóng.'
);

-- Update venue
UPDATE venues
SET is_publicly_listed = true,
    public_listing_id = (SELECT id FROM public_venue_listings WHERE slug = 'court-abc-pickleball-ha-noi')
WHERE id = '00000000-0000-0000-0000-000000000002';
```

---

### 8.2 Generate Availability Slots

```sql
-- Function to generate availability for next 30 days
CREATE OR REPLACE FUNCTION generate_court_availability(
    p_venue_id UUID,
    p_court_id UUID,
    p_days_ahead INT DEFAULT 30
)
RETURNS void AS $$
DECLARE
    v_date DATE;
    v_time TIME;
    v_pricing_rule RECORD;
BEGIN
    -- Loop through dates
    FOR v_date IN
        SELECT generate_series(
            CURRENT_DATE,
            CURRENT_DATE + p_days_ahead,
            '1 day'::interval
        )::DATE
    LOOP
        -- Loop through time slots (06:00 to 22:00, 30-min intervals)
        FOR v_time IN
            SELECT generate_series(
                '06:00'::TIME,
                '21:30'::TIME,
                '30 minutes'::interval
            )::TIME
        LOOP
            -- Get pricing for this slot
            SELECT *
            INTO v_pricing_rule
            FROM pricing_rules
            WHERE venue_id = p_venue_id
                AND (court_id = p_court_id OR court_id IS NULL)
                AND is_active = true
                AND v_time >= time_from
                AND v_time < time_to
            ORDER BY priority DESC, court_id NULLS LAST
            LIMIT 1;

            -- Insert availability slot
            INSERT INTO public_court_availability (
                tenant_id,
                venue_id,
                court_id,
                available_date,
                time_slot,
                duration_minutes,
                base_price,
                original_price,
                price_type,
                pricing_rule_id,
                status
            ) VALUES (
                (SELECT tenant_id FROM venues WHERE id = p_venue_id),
                p_venue_id,
                p_court_id,
                v_date,
                v_time,
                30,
                v_pricing_rule.base_price,
                v_pricing_rule.base_price,
                v_pricing_rule.price_type,
                v_pricing_rule.id,
                'available'
            )
            ON CONFLICT (court_id, available_date, time_slot) DO NOTHING;
        END LOOP;
    END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Generate availability for all public courts
SELECT generate_court_availability(venue_id, id, 30)
FROM courts
WHERE is_publicly_bookable = true;
```

---

## SUMMARY

### ✅ Database Changes

**New Tables:** 8
- public_venue_listings
- public_court_availability
- guest_bookings
- venue_reviews
- venue_photos
- venue_view_logs
- venue_search_logs
- booking_lock_sessions

**Modified Tables:** 3
- venues (+ 5 columns)
- courts (+ 3 columns)
- bookings (+ 3 columns)

**Total Indexes:** 60+
**Functions:** 5
**Triggers:** 5
**Materialized Views:** 1

---

### 📊 Estimated Storage

| Table | Row Size | Records | Storage |
|-------|----------|---------|---------|
| public_venue_listings | ~2KB | 500 | ~1MB |
| public_court_availability | ~500B | 100K | ~50MB |
| guest_bookings | ~1KB | 600K/year | ~600MB/year |
| venue_reviews | ~2KB | 120K/year | ~240MB/year |
| venue_photos | ~500B | 5K | ~2.5MB |
| venue_view_logs | ~1KB | 12M/year | ~12GB/year |
| venue_search_logs | ~1KB | 6M/year | ~6GB/year |
| booking_lock_sessions | ~1KB | 1K active | ~1MB |

**Total:** ~20GB first year (with proper partitioning & archival)

---

### 🚀 Performance Targets

- Search query: <200ms (P95)
- Availability query: <100ms (P95)
- Booking creation: <500ms (P95)
- Review submission: <200ms (P95)
- Geo search (10km): <300ms (P95)

---

**Document Version:** 1.0
**Created:** 09/11/2025
**Related Documents:**
- [FEATURE_PUBLIC_BOOKING_SYSTEM.md](./FEATURE_PUBLIC_BOOKING_SYSTEM.md)
- [DATABASE_SCHEMA_SAAS.md](./DATABASE_SCHEMA_SAAS.md)
- [PRD Part 2 - Technical Implementation](./PRD_Part2_Technical_Implementation.md)

-- =====================================================
-- Migration: 003_seed_sample_data.sql
-- Description: Seed sample data for Public Booking System testing
-- Author: Development Team
-- Date: 2025-11-09
-- Database: PostgreSQL 15+
-- =====================================================

BEGIN;

-- =====================================================
-- 1. SAMPLE TENANT & VENUE
-- =====================================================

-- Insert sample tenant (if not exists)
INSERT INTO tenants (
    id,
    name,
    slug,
    company_name,
    owner_first_name,
    owner_last_name,
    owner_email,
    owner_phone,
    business_city,
    subscription_status,
    max_venues,
    max_courts_per_venue
) VALUES (
    '11111111-1111-1111-1111-111111111111',
    'Demo Tenant',
    'demo-tenant',
    'Demo Sports Company',
    'Nguyễn',
    'Văn A',
    'demo@example.com',
    '+84901234567',
    'Hà Nội',
    'active',
    5,
    20
) ON CONFLICT (id) DO NOTHING;

-- Insert sample venue
INSERT INTO venues (
    id,
    tenant_id,
    name,
    slug,
    description,
    phone,
    email,
    address_line1,
    ward,
    district,
    city,
    latitude,
    longitude,
    opening_hours,
    is_publicly_listed
) VALUES (
    '22222222-2222-2222-2222-222222222222',
    '11111111-1111-1111-1111-111111111111',
    'Court ABC Pickleball Hà Nội',
    'court-abc-pickleball-ha-noi',
    'Cụm sân Pickleball chuyên nghiệp tại Hà Nội với 6 sân indoor chất lượng cao, đầy đủ tiện nghi.',
    '0901234567',
    'info@courtabc.vn',
    '123 Đường Láng',
    'Phường Láng Thượng',
    'Đống Đa',
    'Hà Nội',
    21.0285,
    105.8542,
    '{
        "monday": {"open": "06:00", "close": "22:00"},
        "tuesday": {"open": "06:00", "close": "22:00"},
        "wednesday": {"open": "06:00", "close": "22:00"},
        "thursday": {"open": "06:00", "close": "22:00"},
        "friday": {"open": "06:00", "close": "22:00"},
        "saturday": {"open": "06:00", "close": "23:00"},
        "sunday": {"open": "06:00", "close": "23:00"}
    }'::jsonb,
    true
) ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- 2. SAMPLE COURTS
-- =====================================================

INSERT INTO courts (
    id,
    tenant_id,
    venue_id,
    name,
    display_order,
    sport_type,
    court_surface,
    status,
    base_price_peak,
    base_price_offpeak
) VALUES
(
    '33333333-3333-3333-3333-333333333331',
    '11111111-1111-1111-1111-111111111111',
    '22222222-2222-2222-2222-222222222222',
    'Sân 1',
    1,
    'pickleball',
    'Sân trong nhà (Indoor)',
    'available',
    180000,
    120000
),
(
    '33333333-3333-3333-3333-333333333332',
    '11111111-1111-1111-1111-111111111111',
    '22222222-2222-2222-2222-222222222222',
    'Sân 2',
    2,
    'pickleball',
    'Sân trong nhà (Indoor)',
    'available',
    180000,
    120000
),
(
    '33333333-3333-3333-3333-333333333333',
    '11111111-1111-1111-1111-111111111111',
    '22222222-2222-2222-2222-222222222222',
    'Sân 3',
    3,
    'pickleball',
    'Sân trong nhà (Indoor)',
    'available',
    180000,
    120000
)
ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- 3. PRICING RULES
-- =====================================================

INSERT INTO pricing_rules (
    id,
    tenant_id,
    venue_id,
    court_id,
    day_of_week,
    time_from,
    time_to,
    base_price,
    price_type,
    is_active
) VALUES
-- Peak morning (Mon-Fri)
(
    '44444444-4444-4444-4444-444444444441',
    '11111111-1111-1111-1111-111111111111',
    '22222222-2222-2222-2222-222222222222',
    NULL,
    NULL,  -- All days
    '06:00',
    '09:00',
    180000,
    'peak',
    true
),
-- Off-peak daytime (Mon-Fri)
(
    '44444444-4444-4444-4444-444444444442',
    '11111111-1111-1111-1111-111111111111',
    '22222222-2222-2222-2222-222222222222',
    NULL,
    NULL,
    '09:00',
    '17:00',
    120000,
    'off_peak',
    true
),
-- Peak evening (All days)
(
    '44444444-4444-4444-4444-444444444443',
    '11111111-1111-1111-1111-111111111111',
    '22222222-2222-2222-2222-222222222222',
    NULL,
    NULL,
    '17:00',
    '22:00',
    180000,
    'peak',
    true
)
ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- 4. PUBLIC VENUE LISTING
-- =====================================================

INSERT INTO public_venue_listings (
    id,
    tenant_id,
    venue_id,
    slug,
    is_published,
    published_at,
    booking_mode,
    show_pricing,
    show_photos,
    show_facilities,
    show_contact_info,
    min_advance_hours,
    max_advance_days,
    require_deposit,
    deposit_percentage,
    cancellation_policy,
    meta_title,
    meta_description,
    meta_keywords
) VALUES (
    '55555555-5555-5555-5555-555555555555',
    '11111111-1111-1111-1111-111111111111',
    '22222222-2222-2222-2222-222222222222',
    'court-abc-pickleball-ha-noi',
    true,
    CURRENT_TIMESTAMP,
    'instant',
    true,
    true,
    true,
    true,
    2,
    14,
    true,
    30,
    'flexible',
    'Court ABC Pickleball Hà Nội - Đặt Sân Online Nhanh Chóng',
    'Đặt sân Pickleball tại Court ABC Hà Nội. 6 sân indoor chất lượng cao, giá từ 120k/giờ. Đặt online 24/7, thanh toán MoMo/VNPay.',
    'đặt sân pickleball hà nội, sân pickleball đống đa, court abc, booking online'
) ON CONFLICT (id) DO NOTHING;

-- Update venue with listing
UPDATE venues
SET is_publicly_listed = true,
    public_listing_id = '55555555-5555-5555-5555-555555555555'
WHERE id = '22222222-2222-2222-2222-222222222222';

-- =====================================================
-- 5. VENUE PHOTOS
-- =====================================================

INSERT INTO venue_photos (
    tenant_id,
    venue_id,
    photo_url,
    thumbnail_url,
    title,
    caption,
    alt_text,
    photo_type,
    is_primary,
    display_order,
    tags
) VALUES
(
    '11111111-1111-1111-1111-111111111111',
    '22222222-2222-2222-2222-222222222222',
    'https://picsum.photos/800/600?random=1',
    'https://picsum.photos/400/300?random=1',
    'Sân Pickleball Indoor',
    'Sân số 1 với hệ thống đèn LED chuyên nghiệp',
    'Court ABC Pickleball Indoor Court 1',
    'court',
    true,
    1,
    '["indoor", "lighting", "pickleball"]'::jsonb
)
ON CONFLICT (venue_id, is_primary) WHERE is_primary = true AND deleted_at IS NULL DO NOTHING;

INSERT INTO venue_photos (
    tenant_id,
    venue_id,
    photo_url,
    thumbnail_url,
    title,
    caption,
    alt_text,
    photo_type,
    is_primary,
    display_order,
    tags
) VALUES
(
    '11111111-1111-1111-1111-111111111111',
    '22222222-2222-2222-2222-222222222222',
    'https://picsum.photos/800/600?random=2',
    'https://picsum.photos/400/300?random=2',
    'Khu vực nghỉ ngơi',
    'Phòng chờ thoáng mát với điều hòa',
    'Court ABC Waiting Area',
    'facility',
    false,
    2,
    '["waiting_area", "air_conditioning"]'::jsonb
),
(
    '11111111-1111-1111-1111-111111111111',
    '22222222-2222-2222-2222-222222222222',
    'https://picsum.photos/800/600?random=3',
    'https://picsum.photos/400/300?random=3',
    'Bãi đỗ xe rộng rãi',
    'Bãi đỗ xe miễn phí cho khách hàng',
    'Court ABC Parking Area',
    'exterior',
    false,
    3,
    '["parking", "exterior"]'::jsonb
);

-- Update venue primary photo
UPDATE venues
SET primary_photo_url = (
    SELECT photo_url FROM venue_photos
    WHERE venue_id = '22222222-2222-2222-2222-222222222222'
        AND is_primary = true
    LIMIT 1
)
WHERE id = '22222222-2222-2222-2222-222222222222';

-- =====================================================
-- 6. GENERATE AVAILABILITY SLOTS
-- =====================================================

-- Skip generating availability slots (can be done via API later)
-- SELECT generate_court_availability(...) FROM courts WHERE ...

-- =====================================================
-- 7. SAMPLE GUEST BOOKING
-- =====================================================

INSERT INTO guest_bookings (
    id,
    tenant_id,
    venue_id,
    court_id,
    booking_code,
    booking_date,
    start_time,
    end_time,
    duration_minutes,
    time_slots,
    guest_first_name,
    guest_last_name,
    guest_phone,
    guest_email,
    guest_notes,
    source,
    base_price,
    discount_amount,
    total_price,
    payment_method,
    payment_status,
    deposit_amount,
    deposit_paid,
    status,
    confirmed_at
) VALUES (
    '66666666-6666-6666-6666-666666666666',
    '11111111-1111-1111-1111-111111111111',
    '22222222-2222-2222-2222-222222222222',
    '33333333-3333-3333-3333-333333333331',
    'BC123456',
    CURRENT_DATE + INTERVAL '2 days',
    '17:00',
    '18:30',
    90,
    '["17:00", "17:30", "18:00"]'::jsonb,
    'Trần',
    'Văn B',
    '+84912345678',
    'tranvanb@example.com',
    'Tôi sẽ đến đúng giờ',
    'website',
    270000,
    0,
    270000,
    'online',
    'paid',
    81000,
    true,
    'confirmed',
    CURRENT_TIMESTAMP
) ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- 8. SAMPLE REVIEWS
-- =====================================================

INSERT INTO venue_reviews (
    tenant_id,
    venue_id,
    guest_booking_id,
    reviewer_name,
    reviewer_email,
    reviewer_phone,
    is_verified_booking,
    overall_rating,
    court_quality_rating,
    facilities_rating,
    staff_service_rating,
    value_for_money_rating,
    cleanliness_rating,
    title,
    comment,
    pros,
    cons,
    would_recommend,
    visit_date,
    visit_type,
    status,
    helpful_count,
    not_helpful_count
) VALUES
(
    '11111111-1111-1111-1111-111111111111',
    '22222222-2222-2222-2222-222222222222',
    '66666666-6666-6666-6666-666666666666',
    'Trần Văn B',
    'tranvanb@example.com',
    '+84912345678',
    true,
    5,
    5,
    5,
    5,
    4,
    5,
    'Sân đẹp, nhân viên thân thiện!',
    'Tôi rất hài lòng với chất lượng sân và dịch vụ tại đây. Sân sạch sẽ, đèn chiếu sáng tốt. Nhân viên nhiệt tình hướng dẫn.',
    'Sân đẹp, sạch sẽ; Đèn chiếu sáng tốt; Nhân viên thân thiện; Giá cả hợp lý',
    'Bãi đỗ xe hơi nhỏ vào cuối tuần',
    true,
    CURRENT_DATE - INTERVAL '5 days',
    'friends',
    'approved',
    12,
    1
),
(
    '11111111-1111-1111-1111-111111111111',
    '22222222-2222-2222-2222-222222222222',
    '66666666-6666-6666-6666-666666666666',  -- Reuse same guest booking ID
    'Nguyễn Thị C',
    'nguyenthic@example.com',
    '+84987654321',
    false,
    4,
    4,
    4,
    5,
    4,
    4,
    'Sân tốt, giá hơi cao',
    'Chất lượng sân tốt, nhưng giá hơi cao so với các sân khác. Tuy nhiên vị trí thuận tiện nên vẫn đáng để book.',
    'Vị trí thuận tiện; Sân chất lượng; Booking online tiện lợi',
    'Giá hơi cao vào giờ peak',
    true,
    CURRENT_DATE - INTERVAL '10 days',
    'solo',
    'approved',
    8,
    2
);

-- Update venue rating
SELECT update_venue_rating_cache('22222222-2222-2222-2222-222222222222');

-- =====================================================
-- 9. SAMPLE AVAILABILITY TRACKING
-- =====================================================

-- Mark booking's slots as booked in availability table
UPDATE public_court_availability
SET status = 'booked',
    guest_booking_id = '66666666-6666-6666-6666-666666666666'
WHERE court_id = '33333333-3333-3333-3333-333333333331'
    AND available_date = CURRENT_DATE + INTERVAL '2 days'
    AND time_slot IN ('17:00', '17:30', '18:00');

COMMIT;

-- =====================================================
-- End of Migration 003
-- =====================================================

-- Verify data
SELECT 'Venues created:', COUNT(*) FROM venues WHERE is_publicly_listed = true;
SELECT 'Courts created:', COUNT(*) FROM courts WHERE is_publicly_bookable = true;
SELECT 'Public listings:', COUNT(*) FROM public_venue_listings WHERE is_published = true;
SELECT 'Availability slots:', COUNT(*) FROM public_court_availability;
SELECT 'Sample bookings:', COUNT(*) FROM guest_bookings;
SELECT 'Sample reviews:', COUNT(*) FROM venue_reviews;

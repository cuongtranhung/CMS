-- =====================================================
-- Migration: 002_create_functions_triggers.sql
-- Description: Create functions, triggers, and policies for Public Booking System
-- Author: Development Team
-- Date: 2025-11-09
-- Database: PostgreSQL 15+
-- =====================================================

BEGIN;

-- =====================================================
-- 1. HELPER FUNCTIONS
-- =====================================================

-- Update updated_at column automatically
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION update_updated_at_column() IS 'Auto-update updated_at timestamp on row update';

-- =====================================================
-- 2. BOOKING CODE GENERATION
-- =====================================================

CREATE OR REPLACE FUNCTION generate_booking_code()
RETURNS TEXT AS $$
DECLARE
    code TEXT;
    exists BOOLEAN;
    counter INT := 0;
BEGIN
    LOOP
        -- Generate code: BC + 6 random alphanumeric chars
        code := 'BC' || UPPER(SUBSTRING(MD5(RANDOM()::TEXT || counter::TEXT) FROM 1 FOR 6));

        -- Check if exists
        SELECT EXISTS(
            SELECT 1 FROM guest_bookings WHERE booking_code = code
        ) INTO exists;

        EXIT WHEN NOT exists;

        counter := counter + 1;

        -- Prevent infinite loop
        IF counter > 100 THEN
            RAISE EXCEPTION 'Failed to generate unique booking code after 100 attempts';
        END IF;
    END LOOP;

    RETURN code;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION generate_booking_code() IS 'Generate unique booking code (BC + 6 chars)';

-- Auto-generate booking code on insert
CREATE OR REPLACE FUNCTION set_guest_booking_code()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.booking_code IS NULL OR NEW.booking_code = '' THEN
        NEW.booking_code := generate_booking_code();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER generate_guest_booking_code
    BEFORE INSERT ON guest_bookings
    FOR EACH ROW
    EXECUTE FUNCTION set_guest_booking_code();

COMMENT ON TRIGGER generate_guest_booking_code ON guest_bookings
    IS 'Auto-generate booking code if not provided';

-- =====================================================
-- 3. LOCK MANAGEMENT
-- =====================================================

-- Expire booking locks
CREATE OR REPLACE FUNCTION expire_booking_locks()
RETURNS TABLE(released_count INT) AS $$
DECLARE
    v_released_count INT;
BEGIN
    -- Release locks in availability table
    WITH released AS (
        UPDATE public_court_availability
        SET is_locked = false,
            locked_by_session_id = NULL,
            locked_at = NULL,
            locked_until = NULL,
            status = 'available'
        WHERE is_locked = true
            AND locked_until < CURRENT_TIMESTAMP
        RETURNING id
    )
    SELECT COUNT(*) INTO v_released_count FROM released;

    -- Mark sessions as released
    UPDATE booking_lock_sessions
    SET is_active = false,
        released_at = CURRENT_TIMESTAMP,
        release_reason = 'expired'
    WHERE is_active = true
        AND expires_at < CURRENT_TIMESTAMP;

    RETURN QUERY SELECT v_released_count;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION expire_booking_locks() IS 'Release expired booking locks (run every minute)';

-- =====================================================
-- 4. VENUE STATISTICS UPDATE
-- =====================================================

-- Update venue rating cache
CREATE OR REPLACE FUNCTION update_venue_rating_cache(p_venue_id UUID)
RETURNS void AS $$
BEGIN
    UPDATE venues
    SET avg_rating = (
            SELECT COALESCE(ROUND(AVG(overall_rating)::numeric, 2), 0)
            FROM venue_reviews
            WHERE venue_id = p_venue_id
                AND status = 'approved'
                AND deleted_at IS NULL
        ),
        total_reviews = (
            SELECT COUNT(*)
            FROM venue_reviews
            WHERE venue_id = p_venue_id
                AND status = 'approved'
                AND deleted_at IS NULL
        )
    WHERE id = p_venue_id;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION update_venue_rating_cache(UUID) IS 'Update cached rating and review count for venue';

-- Trigger to update venue rating when review status changes
CREATE OR REPLACE FUNCTION trigger_update_venue_rating()
RETURNS TRIGGER AS $$
BEGIN
    -- When review is approved or updated
    IF (TG_OP = 'INSERT' AND NEW.status = 'approved') OR
       (TG_OP = 'UPDATE' AND NEW.status = 'approved' AND OLD.status != 'approved') OR
       (TG_OP = 'UPDATE' AND NEW.status = 'approved' AND NEW.overall_rating != OLD.overall_rating) THEN

        PERFORM update_venue_rating_cache(NEW.venue_id);
    END IF;

    -- When review is deleted or rejected
    IF (TG_OP = 'DELETE' AND OLD.status = 'approved') OR
       (TG_OP = 'UPDATE' AND OLD.status = 'approved' AND NEW.status != 'approved') THEN

        PERFORM update_venue_rating_cache(COALESCE(NEW.venue_id, OLD.venue_id));
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_venue_rating_on_review_change
    AFTER INSERT OR UPDATE OR DELETE ON venue_reviews
    FOR EACH ROW
    EXECUTE FUNCTION trigger_update_venue_rating();

COMMENT ON TRIGGER update_venue_rating_on_review_change ON venue_reviews
    IS 'Update venue rating cache when reviews change';

-- =====================================================
-- 5. PUBLIC LISTING STATISTICS
-- =====================================================

-- Update public listing statistics
CREATE OR REPLACE FUNCTION update_listing_stats(p_listing_id UUID)
RETURNS void AS $$
BEGIN
    UPDATE public_venue_listings pvl
    SET total_views = (
            SELECT COUNT(*)
            FROM venue_view_logs
            WHERE public_listing_id = p_listing_id
                AND viewed_at > CURRENT_TIMESTAMP - INTERVAL '30 days'
        ),
        total_bookings = (
            SELECT COUNT(*)
            FROM guest_bookings
            WHERE venue_id = pvl.venue_id
                AND status IN ('confirmed', 'completed')
                AND created_at > CURRENT_TIMESTAMP - INTERVAL '30 days'
        ),
        total_revenue = (
            SELECT COALESCE(SUM(total_price), 0)
            FROM guest_bookings
            WHERE venue_id = pvl.venue_id
                AND status IN ('confirmed', 'completed')
                AND created_at > CURRENT_TIMESTAMP - INTERVAL '30 days'
        ),
        conversion_rate = (
            SELECT CASE
                WHEN COUNT(*) FILTER (WHERE viewed_at IS NOT NULL) > 0
                THEN ROUND(
                    (COUNT(*) FILTER (WHERE converted_to_booking = true)::decimal /
                     COUNT(*) FILTER (WHERE viewed_at IS NOT NULL)) * 100,
                    2
                )
                ELSE 0
            END
            FROM venue_view_logs
            WHERE public_listing_id = p_listing_id
                AND viewed_at > CURRENT_TIMESTAMP - INTERVAL '30 days'
        )
    WHERE id = p_listing_id;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION update_listing_stats(UUID) IS 'Update cached statistics for public listing';

-- =====================================================
-- 6. AVAILABILITY GENERATION
-- =====================================================

-- Generate availability slots for a court
CREATE OR REPLACE FUNCTION generate_court_availability(
    p_venue_id UUID,
    p_court_id UUID,
    p_days_ahead INT DEFAULT 30,
    p_start_time TIME DEFAULT '06:00',
    p_end_time TIME DEFAULT '22:00',
    p_slot_duration INT DEFAULT 30
)
RETURNS INT AS $$
DECLARE
    v_date DATE;
    v_time TIME;
    v_tenant_id UUID;
    v_pricing_rule RECORD;
    v_inserted_count INT := 0;
BEGIN
    -- Get tenant_id
    SELECT tenant_id INTO v_tenant_id FROM venues WHERE id = p_venue_id;

    -- Loop through dates
    FOR v_date IN
        SELECT generate_series(
            CURRENT_DATE,
            CURRENT_DATE + p_days_ahead,
            '1 day'::interval
        )::DATE
    LOOP
        -- Check if date is in blackout dates
        IF EXISTS (
            SELECT 1 FROM public_venue_listings
            WHERE venue_id = p_venue_id
                AND blackout_dates @> to_jsonb(v_date::text)
        ) THEN
            CONTINUE;
        END IF;

        -- Loop through time slots
        FOR v_time IN
            SELECT ts::TIME
            FROM generate_series(
                (v_date::TIMESTAMP + p_start_time),
                (v_date::TIMESTAMP + p_end_time - (p_slot_duration || ' minutes')::interval),
                (p_slot_duration || ' minutes')::interval
            ) AS ts
        LOOP
            -- Get applicable pricing rule
            SELECT pr.*
            INTO v_pricing_rule
            FROM pricing_rules pr
            WHERE pr.venue_id = p_venue_id
                AND (pr.court_id = p_court_id OR pr.court_id IS NULL)
                AND pr.is_active = true
                AND (pr.valid_from IS NULL OR pr.valid_from <= v_date)
                AND (pr.valid_to IS NULL OR pr.valid_to >= v_date)
                AND v_time >= pr.time_from
                AND v_time < pr.time_to
                AND (pr.day_of_week IS NULL OR pr.day_of_week = EXTRACT(DOW FROM v_date))
            ORDER BY pr.priority DESC, pr.court_id NULLS LAST
            LIMIT 1;

            -- Skip if no pricing rule found
            CONTINUE WHEN v_pricing_rule IS NULL;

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
                v_tenant_id,
                p_venue_id,
                p_court_id,
                v_date,
                v_time,
                p_slot_duration,
                v_pricing_rule.base_price,
                v_pricing_rule.base_price,
                v_pricing_rule.price_type,
                v_pricing_rule.id,
                'available'
            )
            ON CONFLICT (court_id, available_date, time_slot) DO NOTHING;

            v_inserted_count := v_inserted_count + 1;
        END LOOP;
    END LOOP;

    RETURN v_inserted_count;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION generate_court_availability IS 'Generate availability slots for a court for next N days';

-- =====================================================
-- 7. TRIGGERS FOR updated_at
-- =====================================================

CREATE TRIGGER update_public_listings_updated_at
    BEFORE UPDATE ON public_venue_listings
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_availability_updated_at
    BEFORE UPDATE ON public_court_availability
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_guest_bookings_updated_at
    BEFORE UPDATE ON guest_bookings
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_venue_reviews_updated_at
    BEFORE UPDATE ON venue_reviews
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_venue_photos_updated_at
    BEFORE UPDATE ON venue_photos
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 8. ROW-LEVEL SECURITY (RLS)
-- =====================================================

-- Enable RLS on tenant-scoped tables
ALTER TABLE public_venue_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public_court_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE guest_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE venue_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE venue_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE venue_view_logs ENABLE ROW LEVEL SECURITY;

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

-- Create RLS policies
CREATE POLICY tenant_isolation_policy ON public_venue_listings
    USING (tenant_id = current_tenant_id());

CREATE POLICY tenant_isolation_policy ON public_court_availability
    USING (tenant_id = current_tenant_id());

CREATE POLICY tenant_isolation_policy ON guest_bookings
    USING (tenant_id = current_tenant_id());

CREATE POLICY tenant_isolation_policy ON venue_reviews
    USING (tenant_id = current_tenant_id());

CREATE POLICY tenant_isolation_policy ON venue_photos
    USING (tenant_id = current_tenant_id());

CREATE POLICY tenant_isolation_policy ON venue_view_logs
    USING (tenant_id = current_tenant_id());

COMMIT;

-- =====================================================
-- End of Migration 002
-- =====================================================

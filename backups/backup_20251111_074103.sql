--
-- PostgreSQL database dump
--

\restrict boMfs0wf95DcXHIflKdyAMVkhqf0TNhWS3c2HBuvFgv1q99feykrtXEExoh49l5

-- Dumped from database version 16.10
-- Dumped by pg_dump version 17.6 (Ubuntu 17.6-1.pgdg24.04+1)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: postgres
--

-- *not* creating schema, since initdb creates it


ALTER SCHEMA public OWNER TO postgres;

--
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: postgres
--

COMMENT ON SCHEMA public IS '';


--
-- Name: cube; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS cube WITH SCHEMA public;


--
-- Name: EXTENSION cube; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION cube IS 'data type for multidimensional cubes';


--
-- Name: earthdistance; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS earthdistance WITH SCHEMA public;


--
-- Name: EXTENSION earthdistance; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION earthdistance IS 'calculate great-circle distances on the surface of the Earth';


--
-- Name: pgcrypto; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA public;


--
-- Name: EXTENSION pgcrypto; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION pgcrypto IS 'cryptographic functions';


--
-- Name: uuid-ossp; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA public;


--
-- Name: EXTENSION "uuid-ossp"; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION "uuid-ossp" IS 'generate universally unique identifiers (UUIDs)';


--
-- Name: current_tenant_id(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.current_tenant_id() RETURNS uuid
    LANGUAGE plpgsql STABLE
    AS $$
BEGIN
    RETURN current_setting('app.current_tenant_id', true)::uuid;
EXCEPTION
    WHEN OTHERS THEN
        RETURN NULL;
END;
$$;


ALTER FUNCTION public.current_tenant_id() OWNER TO postgres;

--
-- Name: expire_booking_locks(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.expire_booking_locks() RETURNS TABLE(released_count integer)
    LANGUAGE plpgsql
    AS $$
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
$$;


ALTER FUNCTION public.expire_booking_locks() OWNER TO postgres;

--
-- Name: FUNCTION expire_booking_locks(); Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON FUNCTION public.expire_booking_locks() IS 'Release expired booking locks (run every minute)';


--
-- Name: generate_booking_code(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.generate_booking_code() RETURNS text
    LANGUAGE plpgsql
    AS $$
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
$$;


ALTER FUNCTION public.generate_booking_code() OWNER TO postgres;

--
-- Name: FUNCTION generate_booking_code(); Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON FUNCTION public.generate_booking_code() IS 'Generate unique booking code (BC + 6 chars)';


--
-- Name: generate_court_availability(uuid, uuid, integer, time without time zone, time without time zone, integer); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.generate_court_availability(p_venue_id uuid, p_court_id uuid, p_days_ahead integer DEFAULT 30, p_start_time time without time zone DEFAULT '06:00:00'::time without time zone, p_end_time time without time zone DEFAULT '22:00:00'::time without time zone, p_slot_duration integer DEFAULT 30) RETURNS integer
    LANGUAGE plpgsql
    AS $$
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
$$;


ALTER FUNCTION public.generate_court_availability(p_venue_id uuid, p_court_id uuid, p_days_ahead integer, p_start_time time without time zone, p_end_time time without time zone, p_slot_duration integer) OWNER TO postgres;

--
-- Name: FUNCTION generate_court_availability(p_venue_id uuid, p_court_id uuid, p_days_ahead integer, p_start_time time without time zone, p_end_time time without time zone, p_slot_duration integer); Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON FUNCTION public.generate_court_availability(p_venue_id uuid, p_court_id uuid, p_days_ahead integer, p_start_time time without time zone, p_end_time time without time zone, p_slot_duration integer) IS 'Generate availability slots for a court for next N days';


--
-- Name: set_guest_booking_code(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.set_guest_booking_code() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    IF NEW.booking_code IS NULL OR NEW.booking_code = '' THEN
        NEW.booking_code := generate_booking_code();
    END IF;
    RETURN NEW;
END;
$$;


ALTER FUNCTION public.set_guest_booking_code() OWNER TO postgres;

--
-- Name: trigger_update_venue_rating(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.trigger_update_venue_rating() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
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
$$;


ALTER FUNCTION public.trigger_update_venue_rating() OWNER TO postgres;

--
-- Name: update_listing_stats(uuid); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.update_listing_stats(p_listing_id uuid) RETURNS void
    LANGUAGE plpgsql
    AS $$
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
$$;


ALTER FUNCTION public.update_listing_stats(p_listing_id uuid) OWNER TO postgres;

--
-- Name: FUNCTION update_listing_stats(p_listing_id uuid); Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON FUNCTION public.update_listing_stats(p_listing_id uuid) IS 'Update cached statistics for public listing';


--
-- Name: update_updated_at_column(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.update_updated_at_column() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$;


ALTER FUNCTION public.update_updated_at_column() OWNER TO postgres;

--
-- Name: FUNCTION update_updated_at_column(); Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON FUNCTION public.update_updated_at_column() IS 'Auto-update updated_at timestamp on row update';


--
-- Name: update_venue_rating_cache(uuid); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.update_venue_rating_cache(p_venue_id uuid) RETURNS void
    LANGUAGE plpgsql
    AS $$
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
$$;


ALTER FUNCTION public.update_venue_rating_cache(p_venue_id uuid) OWNER TO postgres;

--
-- Name: FUNCTION update_venue_rating_cache(p_venue_id uuid); Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON FUNCTION public.update_venue_rating_cache(p_venue_id uuid) IS 'Update cached rating and review count for venue';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: ab_tests; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.ab_tests (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    test_name character varying(255) NOT NULL,
    test_code character varying(100) NOT NULL,
    test_type character varying(50) NOT NULL,
    variant_a jsonb NOT NULL,
    variant_b jsonb NOT NULL,
    traffic_split_percentage integer DEFAULT 50,
    start_date timestamp without time zone NOT NULL,
    end_date timestamp without time zone,
    status character varying(20) DEFAULT 'draft'::character varying,
    participants_a integer DEFAULT 0,
    participants_b integer DEFAULT 0,
    conversions_a integer DEFAULT 0,
    conversions_b integer DEFAULT 0,
    conversion_rate_a numeric(5,2),
    conversion_rate_b numeric(5,2),
    winner character varying(1),
    confidence_level numeric(5,2),
    metrics jsonb DEFAULT '{}'::jsonb,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    created_by uuid,
    deleted_at timestamp without time zone,
    CONSTRAINT ab_tests_status_check CHECK (((status)::text = ANY ((ARRAY['draft'::character varying, 'running'::character varying, 'paused'::character varying, 'completed'::character varying, 'cancelled'::character varying])::text[]))),
    CONSTRAINT ab_tests_test_type_check CHECK (((test_type)::text = ANY ((ARRAY['email_subject'::character varying, 'email_content'::character varying, 'landing_page'::character varying, 'pricing'::character varying, 'feature'::character varying])::text[]))),
    CONSTRAINT ab_tests_traffic_split_percentage_check CHECK (((traffic_split_percentage >= 0) AND (traffic_split_percentage <= 100))),
    CONSTRAINT ab_tests_winner_check CHECK (((winner)::text = ANY ((ARRAY['A'::character varying, 'B'::character varying, 'N'::character varying])::text[])))
);


ALTER TABLE public.ab_tests OWNER TO postgres;

--
-- Name: attendance_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.attendance_logs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    user_id uuid NOT NULL,
    shift_id uuid,
    log_date date NOT NULL,
    check_in_time timestamp without time zone,
    check_in_location point,
    check_in_method character varying(20),
    check_out_time timestamp without time zone,
    check_out_location point,
    check_out_method character varying(20),
    total_hours numeric(4,2),
    break_hours numeric(4,2) DEFAULT 0,
    overtime_hours numeric(4,2) DEFAULT 0,
    is_late boolean DEFAULT false,
    late_minutes integer DEFAULT 0,
    is_early_leave boolean DEFAULT false,
    early_leave_minutes integer DEFAULT 0,
    notes text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT attendance_logs_check_in_method_check CHECK (((check_in_method)::text = ANY ((ARRAY['manual'::character varying, 'qr'::character varying, 'gps'::character varying, 'biometric'::character varying])::text[])))
);


ALTER TABLE public.attendance_logs OWNER TO postgres;

--
-- Name: booking_lock_sessions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.booking_lock_sessions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    session_id character varying(100) NOT NULL,
    user_id uuid,
    venue_id uuid NOT NULL,
    court_id uuid NOT NULL,
    locked_slots jsonb NOT NULL,
    is_active boolean DEFAULT true,
    locked_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    expires_at timestamp without time zone NOT NULL,
    converted_to_booking boolean DEFAULT false,
    booking_id uuid,
    booking_completed_at timestamp without time zone,
    released_at timestamp without time zone,
    release_reason character varying(50),
    CONSTRAINT booking_lock_sessions_release_reason_check CHECK (((release_reason)::text = ANY ((ARRAY['expired'::character varying, 'cancelled'::character varying, 'completed'::character varying, 'error'::character varying])::text[])))
);


ALTER TABLE public.booking_lock_sessions OWNER TO postgres;

--
-- Name: TABLE booking_lock_sessions; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.booking_lock_sessions IS 'Track active booking sessions and slot locks';


--
-- Name: booking_locks; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.booking_locks (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    court_id uuid NOT NULL,
    booking_date date NOT NULL,
    start_time time without time zone NOT NULL,
    end_time time without time zone NOT NULL,
    locked_by uuid NOT NULL,
    locked_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    expires_at timestamp without time zone NOT NULL
);


ALTER TABLE public.booking_locks OWNER TO postgres;

--
-- Name: bookings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.bookings (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    venue_id uuid NOT NULL,
    court_id uuid NOT NULL,
    user_id uuid NOT NULL,
    booking_date date NOT NULL,
    start_time time without time zone NOT NULL,
    end_time time without time zone NOT NULL,
    duration_minutes integer NOT NULL,
    base_price numeric(10,2) NOT NULL,
    discount_amount numeric(10,2) DEFAULT 0,
    final_price numeric(10,2) NOT NULL,
    status character varying(20) DEFAULT 'pending'::character varying,
    qr_code character varying(255),
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp without time zone,
    booking_source character varying(50) DEFAULT 'admin'::character varying,
    is_public_booking boolean DEFAULT false,
    public_booking_session_id character varying(100),
    CONSTRAINT bookings_booking_source_check CHECK (((booking_source)::text = ANY ((ARRAY['admin'::character varying, 'public_website'::character varying, 'mobile_app'::character varying, 'phone'::character varying, 'walk_in'::character varying, 'api'::character varying])::text[]))),
    CONSTRAINT bookings_status_check CHECK (((status)::text = ANY ((ARRAY['pending'::character varying, 'confirmed'::character varying, 'checked_in'::character varying, 'completed'::character varying, 'cancelled'::character varying, 'no_show'::character varying])::text[])))
);


ALTER TABLE public.bookings OWNER TO postgres;

--
-- Name: certificates; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.certificates (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    tournament_id uuid NOT NULL,
    participant_id uuid NOT NULL,
    certificate_type character varying(50) NOT NULL,
    recipient_name character varying(255) NOT NULL,
    achievement character varying(255) NOT NULL,
    certificate_number character varying(100) NOT NULL,
    issue_date date NOT NULL,
    template_id character varying(100),
    pdf_url character varying(500),
    generated_at timestamp without time zone,
    sent_to_email character varying(255),
    sent_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT certificates_certificate_type_check CHECK (((certificate_type)::text = ANY ((ARRAY['winner'::character varying, 'runner_up'::character varying, 'third_place'::character varying, 'participation'::character varying, 'special_award'::character varying])::text[])))
);


ALTER TABLE public.certificates OWNER TO postgres;

--
-- Name: commissions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.commissions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    user_id uuid NOT NULL,
    commission_period_start date NOT NULL,
    commission_period_end date NOT NULL,
    commission_type character varying(50) NOT NULL,
    base_amount numeric(12,2) NOT NULL,
    commission_rate numeric(5,2) NOT NULL,
    commission_amount numeric(10,2) NOT NULL,
    transaction_count integer DEFAULT 0,
    reference_ids jsonb DEFAULT '[]'::jsonb,
    status character varying(20) DEFAULT 'pending'::character varying,
    approved_by uuid,
    approved_at timestamp without time zone,
    payroll_id uuid,
    paid_at timestamp without time zone,
    notes text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT commissions_commission_type_check CHECK (((commission_type)::text = ANY ((ARRAY['booking'::character varying, 'membership_sale'::character varying, 'equipment_sale'::character varying, 'coaching'::character varying, 'referral'::character varying])::text[]))),
    CONSTRAINT commissions_status_check CHECK (((status)::text = ANY ((ARRAY['pending'::character varying, 'approved'::character varying, 'paid'::character varying, 'cancelled'::character varying])::text[])))
);


ALTER TABLE public.commissions OWNER TO postgres;

--
-- Name: court_utilization_stats; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.court_utilization_stats (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    court_id uuid NOT NULL,
    stat_date date NOT NULL,
    hour_of_day integer,
    total_slots integer DEFAULT 0,
    booked_slots integer DEFAULT 0,
    utilization_rate numeric(5,2) DEFAULT 0,
    revenue numeric(10,2) DEFAULT 0,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT court_utilization_stats_hour_of_day_check CHECK (((hour_of_day >= 0) AND (hour_of_day <= 23)))
);


ALTER TABLE public.court_utilization_stats OWNER TO postgres;

--
-- Name: courts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.courts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    venue_id uuid NOT NULL,
    name character varying(100) NOT NULL,
    display_order integer DEFAULT 0,
    sport_type character varying(20) NOT NULL,
    court_surface character varying(50),
    status character varying(20) DEFAULT 'available'::character varying,
    base_price_peak numeric(10,2),
    base_price_offpeak numeric(10,2),
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp without time zone,
    is_publicly_bookable boolean DEFAULT true,
    public_display_name character varying(255),
    public_description text,
    CONSTRAINT courts_sport_type_check CHECK (((sport_type)::text = ANY ((ARRAY['pickleball'::character varying, 'tennis'::character varying, 'badminton'::character varying])::text[])))
);


ALTER TABLE public.courts OWNER TO postgres;

--
-- Name: custom_reports; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.custom_reports (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    report_name character varying(255) NOT NULL,
    report_description text,
    report_type character varying(50) NOT NULL,
    query_config jsonb NOT NULL,
    columns jsonb NOT NULL,
    filters jsonb DEFAULT '{}'::jsonb,
    "grouping" jsonb DEFAULT '[]'::jsonb,
    sorting jsonb DEFAULT '[]'::jsonb,
    is_public boolean DEFAULT false,
    created_by uuid NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp without time zone,
    CONSTRAINT custom_reports_report_type_check CHECK (((report_type)::text = ANY ((ARRAY['revenue'::character varying, 'booking'::character varying, 'customer'::character varying, 'staff'::character varying, 'inventory'::character varying, 'custom'::character varying])::text[])))
);


ALTER TABLE public.custom_reports OWNER TO postgres;

--
-- Name: customer_communications; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.customer_communications (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    user_id uuid NOT NULL,
    communication_type character varying(20) NOT NULL,
    direction character varying(20) NOT NULL,
    subject character varying(255),
    content text,
    template_id character varying(100),
    campaign_id character varying(100),
    sent_at timestamp without time zone,
    delivered_at timestamp without time zone,
    opened_at timestamp without time zone,
    clicked_at timestamp without time zone,
    status character varying(20) DEFAULT 'pending'::character varying,
    response_received boolean DEFAULT false,
    response_at timestamp without time zone,
    response_content text,
    cost numeric(8,2),
    metadata jsonb DEFAULT '{}'::jsonb,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    created_by uuid,
    CONSTRAINT customer_communications_communication_type_check CHECK (((communication_type)::text = ANY ((ARRAY['email'::character varying, 'sms'::character varying, 'push'::character varying, 'call'::character varying, 'in_person'::character varying])::text[]))),
    CONSTRAINT customer_communications_direction_check CHECK (((direction)::text = ANY ((ARRAY['inbound'::character varying, 'outbound'::character varying])::text[]))),
    CONSTRAINT customer_communications_status_check CHECK (((status)::text = ANY ((ARRAY['pending'::character varying, 'sent'::character varying, 'delivered'::character varying, 'opened'::character varying, 'clicked'::character varying, 'bounced'::character varying, 'failed'::character varying])::text[])))
);


ALTER TABLE public.customer_communications OWNER TO postgres;

--
-- Name: customer_lifetime_value; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.customer_lifetime_value (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    user_id uuid NOT NULL,
    total_bookings integer DEFAULT 0,
    total_spent numeric(12,2) DEFAULT 0,
    first_booking_date date,
    last_booking_date date,
    predicted_ltv numeric(12,2),
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.customer_lifetime_value OWNER TO postgres;

--
-- Name: customer_segment_members; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.customer_segment_members (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    segment_id uuid NOT NULL,
    user_id uuid NOT NULL,
    added_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.customer_segment_members OWNER TO postgres;

--
-- Name: customer_segments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.customer_segments (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    name character varying(100) NOT NULL,
    description text,
    criteria jsonb NOT NULL,
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp without time zone
);


ALTER TABLE public.customer_segments OWNER TO postgres;

--
-- Name: customer_timeline; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.customer_timeline (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    user_id uuid NOT NULL,
    event_type character varying(50) NOT NULL,
    event_title character varying(255) NOT NULL,
    event_description text,
    reference_type character varying(50),
    reference_id uuid,
    metadata jsonb DEFAULT '{}'::jsonb,
    icon character varying(50),
    color character varying(7),
    is_important boolean DEFAULT false,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    created_by uuid,
    CONSTRAINT customer_timeline_event_type_check CHECK (((event_type)::text = ANY ((ARRAY['booking_created'::character varying, 'booking_completed'::character varying, 'booking_cancelled'::character varying, 'payment_made'::character varying, 'membership_purchased'::character varying, 'membership_expired'::character varying, 'points_earned'::character varying, 'points_redeemed'::character varying, 'review_posted'::character varying, 'ticket_created'::character varying, 'communication_sent'::character varying, 'note_added'::character varying])::text[])))
);


ALTER TABLE public.customer_timeline OWNER TO postgres;

--
-- Name: debt_management; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.debt_management (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    user_id uuid NOT NULL,
    debt_type character varying(50) NOT NULL,
    reference_id uuid,
    reference_type character varying(50),
    original_amount numeric(12,2) NOT NULL,
    paid_amount numeric(12,2) DEFAULT 0,
    remaining_amount numeric(12,2) GENERATED ALWAYS AS ((original_amount - paid_amount)) STORED,
    due_date date NOT NULL,
    is_overdue boolean DEFAULT false,
    days_overdue integer DEFAULT 0,
    status character varying(20) DEFAULT 'pending'::character varying,
    reminder_count integer DEFAULT 0,
    last_reminder_sent timestamp without time zone,
    next_reminder_date date,
    collection_agency character varying(255),
    collection_status character varying(50),
    collection_notes text,
    settled_at timestamp without time zone,
    settlement_amount numeric(12,2),
    settlement_notes text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    created_by uuid,
    updated_by uuid,
    deleted_at timestamp without time zone,
    CONSTRAINT debt_management_debt_type_check CHECK (((debt_type)::text = ANY ((ARRAY['booking'::character varying, 'membership'::character varying, 'equipment'::character varying, 'penalty'::character varying, 'other'::character varying])::text[]))),
    CONSTRAINT debt_management_status_check CHECK (((status)::text = ANY ((ARRAY['pending'::character varying, 'partial'::character varying, 'paid'::character varying, 'written_off'::character varying, 'in_collection'::character varying])::text[])))
);


ALTER TABLE public.debt_management OWNER TO postgres;

--
-- Name: email_templates; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.email_templates (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    template_name character varying(255) NOT NULL,
    template_code character varying(100) NOT NULL,
    category character varying(50) NOT NULL,
    subject character varying(255) NOT NULL,
    preheader character varying(255),
    html_content text NOT NULL,
    text_content text,
    variables jsonb DEFAULT '[]'::jsonb,
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    created_by uuid,
    deleted_at timestamp without time zone,
    CONSTRAINT email_templates_category_check CHECK (((category)::text = ANY ((ARRAY['transactional'::character varying, 'promotional'::character varying, 'notification'::character varying, 'welcome'::character varying, 'reminder'::character varying, 'newsletter'::character varying])::text[])))
);


ALTER TABLE public.email_templates OWNER TO postgres;

--
-- Name: equipment; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.equipment (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    venue_id uuid NOT NULL,
    name character varying(255) NOT NULL,
    equipment_type character varying(50) NOT NULL,
    sku character varying(100),
    qr_code character varying(255),
    rental_price numeric(10,2),
    sale_price numeric(10,2),
    deposit_amount numeric(10,2),
    total_quantity integer DEFAULT 0,
    available_quantity integer DEFAULT 0,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp without time zone
);


ALTER TABLE public.equipment OWNER TO postgres;

--
-- Name: equipment_maintenance; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.equipment_maintenance (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    equipment_id uuid NOT NULL,
    maintenance_type character varying(50) NOT NULL,
    description text NOT NULL,
    scheduled_date date,
    completed_date date,
    performed_by uuid,
    cost numeric(10,2),
    parts_replaced text,
    before_condition character varying(20),
    after_condition character varying(20),
    notes text,
    photos jsonb DEFAULT '[]'::jsonb,
    next_maintenance_date date,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    created_by uuid,
    CONSTRAINT equipment_maintenance_maintenance_type_check CHECK (((maintenance_type)::text = ANY ((ARRAY['cleaning'::character varying, 'repair'::character varying, 'inspection'::character varying, 'replacement'::character varying, 'upgrade'::character varying])::text[])))
);


ALTER TABLE public.equipment_maintenance OWNER TO postgres;

--
-- Name: equipment_rentals; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.equipment_rentals (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    equipment_id uuid NOT NULL,
    user_id uuid NOT NULL,
    rental_date date NOT NULL,
    return_date date,
    quantity integer DEFAULT 1,
    rental_price numeric(10,2) NOT NULL,
    deposit_paid numeric(10,2) DEFAULT 0,
    status character varying(20) DEFAULT 'active'::character varying,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.equipment_rentals OWNER TO postgres;

--
-- Name: payment_transactions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.payment_transactions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    user_id uuid NOT NULL,
    booking_id uuid,
    transaction_code character varying(50) NOT NULL,
    amount numeric(12,2) NOT NULL,
    payment_method character varying(50) NOT NULL,
    gateway_transaction_id character varying(255),
    gateway_response jsonb,
    status character varying(20) DEFAULT 'pending'::character varying,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp without time zone,
    CONSTRAINT payment_transactions_payment_method_check CHECK (((payment_method)::text = ANY ((ARRAY['cash'::character varying, 'bank_transfer'::character varying, 'momo'::character varying, 'vnpay'::character varying, 'zalopay'::character varying, 'credit_card'::character varying])::text[]))),
    CONSTRAINT payment_transactions_status_check CHECK (((status)::text = ANY ((ARRAY['pending'::character varying, 'processing'::character varying, 'completed'::character varying, 'failed'::character varying, 'refunded'::character varying])::text[])))
);


ALTER TABLE public.payment_transactions OWNER TO postgres;

--
-- Name: financial_reports; Type: MATERIALIZED VIEW; Schema: public; Owner: postgres
--

CREATE MATERIALIZED VIEW public.financial_reports AS
 SELECT tenant_id,
    date_trunc('month'::text, created_at) AS report_month,
    sum(
        CASE
            WHEN ((status)::text = 'completed'::text) THEN amount
            ELSE (0)::numeric
        END) AS total_revenue,
    (0)::numeric(12,2) AS total_cost,
    sum(
        CASE
            WHEN ((status)::text = 'completed'::text) THEN amount
            ELSE (0)::numeric
        END) AS net_profit,
    count(DISTINCT user_id) AS unique_customers,
    count(*) AS total_transactions
   FROM public.payment_transactions
  WHERE (deleted_at IS NULL)
  GROUP BY tenant_id, (date_trunc('month'::text, created_at))
  WITH NO DATA;


ALTER MATERIALIZED VIEW public.financial_reports OWNER TO postgres;

--
-- Name: guest_bookings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.guest_bookings (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    venue_id uuid NOT NULL,
    court_id uuid NOT NULL,
    booking_code character varying(20) NOT NULL,
    qr_code_data text,
    qr_code_image_url character varying(500),
    booking_date date NOT NULL,
    start_time time without time zone NOT NULL,
    end_time time without time zone NOT NULL,
    duration_minutes integer NOT NULL,
    time_slots jsonb NOT NULL,
    guest_first_name character varying(100) NOT NULL,
    guest_last_name character varying(100) NOT NULL,
    guest_full_name character varying(255) GENERATED ALWAYS AS ((((guest_first_name)::text || ' '::text) || (guest_last_name)::text)) STORED,
    guest_phone character varying(20) NOT NULL,
    guest_email character varying(255) NOT NULL,
    guest_notes text,
    user_id uuid,
    linked_at timestamp without time zone,
    source character varying(50) DEFAULT 'website'::character varying,
    referrer_url text,
    utm_source character varying(100),
    utm_medium character varying(100),
    utm_campaign character varying(100),
    base_price numeric(10,2) NOT NULL,
    discount_amount numeric(10,2) DEFAULT 0,
    voucher_code character varying(50),
    voucher_id uuid,
    tax_amount numeric(10,2) DEFAULT 0,
    total_price numeric(10,2) NOT NULL,
    payment_method character varying(50) NOT NULL,
    payment_status character varying(20) DEFAULT 'pending'::character varying,
    deposit_required boolean DEFAULT true,
    deposit_amount numeric(10,2) DEFAULT 0,
    deposit_paid boolean DEFAULT false,
    deposit_paid_at timestamp without time zone,
    remaining_amount numeric(10,2) GENERATED ALWAYS AS ((total_price - deposit_amount)) STORED,
    payment_gateway character varying(50),
    payment_transaction_id uuid,
    gateway_transaction_id character varying(255),
    gateway_response jsonb,
    status character varying(20) DEFAULT 'pending'::character varying,
    requires_approval boolean DEFAULT false,
    approved_by uuid,
    approved_at timestamp without time zone,
    rejection_reason text,
    confirmed_at timestamp without time zone,
    confirmation_sent_at timestamp without time zone,
    reminder_sent_at timestamp without time zone,
    checked_in_at timestamp without time zone,
    checked_in_by uuid,
    check_in_method character varying(20),
    checked_out_at timestamp without time zone,
    cancelled_at timestamp without time zone,
    cancelled_by character varying(20),
    cancellation_reason text,
    refund_amount numeric(10,2) DEFAULT 0,
    refund_processed_at timestamp without time zone,
    no_show_at timestamp without time zone,
    no_show_penalty numeric(10,2) DEFAULT 0,
    has_reviewed boolean DEFAULT false,
    review_id uuid,
    review_requested_at timestamp without time zone,
    special_requests text,
    metadata jsonb DEFAULT '{}'::jsonb,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    created_by uuid,
    updated_by uuid,
    deleted_at timestamp without time zone,
    CONSTRAINT guest_bookings_cancelled_by_check CHECK (((cancelled_by)::text = ANY ((ARRAY['guest'::character varying, 'venue'::character varying, 'system'::character varying, 'admin'::character varying])::text[]))),
    CONSTRAINT guest_bookings_check_in_method_check CHECK (((check_in_method)::text = ANY ((ARRAY['qr_code'::character varying, 'booking_code'::character varying, 'phone'::character varying, 'manual'::character varying])::text[]))),
    CONSTRAINT guest_bookings_payment_method_check CHECK (((payment_method)::text = ANY ((ARRAY['online'::character varying, 'at_venue'::character varying, 'wallet'::character varying, 'bank_transfer'::character varying])::text[]))),
    CONSTRAINT guest_bookings_payment_status_check CHECK (((payment_status)::text = ANY ((ARRAY['pending'::character varying, 'paid'::character varying, 'partially_paid'::character varying, 'refunded'::character varying, 'failed'::character varying])::text[]))),
    CONSTRAINT guest_bookings_source_check CHECK (((source)::text = ANY ((ARRAY['website'::character varying, 'mobile_app'::character varying, 'social_media'::character varying, 'referral'::character varying, 'walk_in'::character varying])::text[]))),
    CONSTRAINT guest_bookings_status_check CHECK (((status)::text = ANY ((ARRAY['pending'::character varying, 'confirmed'::character varying, 'checked_in'::character varying, 'completed'::character varying, 'cancelled'::character varying, 'no_show'::character varying, 'rejected'::character varying])::text[])))
);


ALTER TABLE public.guest_bookings OWNER TO postgres;

--
-- Name: TABLE guest_bookings; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.guest_bookings IS 'Bookings from guests without account (public platform)';


--
-- Name: guest_passes; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.guest_passes (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    membership_id uuid NOT NULL,
    user_id uuid NOT NULL,
    pass_code character varying(50) NOT NULL,
    guest_name character varying(255),
    guest_email character varying(255),
    guest_phone character varying(20),
    valid_from date NOT NULL,
    valid_to date NOT NULL,
    max_uses integer DEFAULT 1,
    used_count integer DEFAULT 0,
    status character varying(20) DEFAULT 'active'::character varying,
    used_for_booking_id uuid,
    used_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp without time zone,
    CONSTRAINT guest_passes_status_check CHECK (((status)::text = ANY ((ARRAY['active'::character varying, 'used'::character varying, 'expired'::character varying, 'cancelled'::character varying])::text[])))
);


ALTER TABLE public.guest_passes OWNER TO postgres;

--
-- Name: inventory_counts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.inventory_counts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    venue_id uuid,
    count_number character varying(50) NOT NULL,
    count_date date NOT NULL,
    count_type character varying(50) NOT NULL,
    status character varying(20) DEFAULT 'in_progress'::character varying,
    counted_by jsonb DEFAULT '[]'::jsonb,
    total_items_counted integer DEFAULT 0,
    total_variances integer DEFAULT 0,
    total_value_variance numeric(12,2) DEFAULT 0,
    count_details jsonb DEFAULT '[]'::jsonb,
    started_at timestamp without time zone,
    completed_at timestamp without time zone,
    approval_required boolean DEFAULT true,
    approved_by uuid,
    approved_at timestamp without time zone,
    notes text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    created_by uuid,
    CONSTRAINT inventory_counts_count_type_check CHECK (((count_type)::text = ANY ((ARRAY['full'::character varying, 'partial'::character varying, 'spot_check'::character varying, 'cycle'::character varying])::text[]))),
    CONSTRAINT inventory_counts_status_check CHECK (((status)::text = ANY ((ARRAY['planned'::character varying, 'in_progress'::character varying, 'completed'::character varying, 'cancelled'::character varying])::text[])))
);


ALTER TABLE public.inventory_counts OWNER TO postgres;

--
-- Name: inventory_transactions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.inventory_transactions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    equipment_id uuid NOT NULL,
    transaction_type character varying(20) NOT NULL,
    quantity integer NOT NULL,
    unit_price numeric(10,2),
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    created_by uuid
);


ALTER TABLE public.inventory_transactions OWNER TO postgres;

--
-- Name: invoice_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.invoice_items (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    invoice_id uuid NOT NULL,
    description text NOT NULL,
    quantity integer DEFAULT 1,
    unit_price numeric(12,2) NOT NULL,
    total_price numeric(12,2) NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.invoice_items OWNER TO postgres;

--
-- Name: invoices; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.invoices (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    user_id uuid NOT NULL,
    invoice_number character varying(50) NOT NULL,
    invoice_date date NOT NULL,
    due_date date NOT NULL,
    subtotal numeric(12,2) NOT NULL,
    tax_amount numeric(10,2) DEFAULT 0,
    total_amount numeric(12,2) NOT NULL,
    status character varying(20) DEFAULT 'draft'::character varying,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp without time zone
);


ALTER TABLE public.invoices OWNER TO postgres;

--
-- Name: loyalty_point_transactions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.loyalty_point_transactions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    loyalty_points_id uuid NOT NULL,
    transaction_type character varying(20) NOT NULL,
    points integer NOT NULL,
    balance_before integer NOT NULL,
    balance_after integer NOT NULL,
    description text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT loyalty_point_transactions_transaction_type_check CHECK (((transaction_type)::text = ANY ((ARRAY['earn'::character varying, 'redeem'::character varying, 'expire'::character varying, 'adjust'::character varying])::text[])))
);


ALTER TABLE public.loyalty_point_transactions OWNER TO postgres;

--
-- Name: loyalty_points; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.loyalty_points (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    user_id uuid NOT NULL,
    total_points integer DEFAULT 0,
    available_points integer DEFAULT 0,
    tier character varying(20) DEFAULT 'bronze'::character varying,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT loyalty_points_tier_check CHECK (((tier)::text = ANY ((ARRAY['bronze'::character varying, 'silver'::character varying, 'gold'::character varying, 'platinum'::character varying])::text[])))
);


ALTER TABLE public.loyalty_points OWNER TO postgres;

--
-- Name: marketing_campaigns; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.marketing_campaigns (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    campaign_name character varying(255) NOT NULL,
    campaign_code character varying(50) NOT NULL,
    campaign_type character varying(50) NOT NULL,
    target_segment_id uuid,
    target_criteria jsonb,
    start_date timestamp without time zone NOT NULL,
    end_date timestamp without time zone,
    budget numeric(12,2),
    spent numeric(12,2) DEFAULT 0,
    status character varying(20) DEFAULT 'draft'::character varying,
    template_id uuid,
    metrics jsonb DEFAULT '{}'::jsonb,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    created_by uuid,
    deleted_at timestamp without time zone,
    CONSTRAINT marketing_campaigns_campaign_type_check CHECK (((campaign_type)::text = ANY ((ARRAY['email'::character varying, 'sms'::character varying, 'push'::character varying, 'social'::character varying, 'multi_channel'::character varying])::text[]))),
    CONSTRAINT marketing_campaigns_status_check CHECK (((status)::text = ANY ((ARRAY['draft'::character varying, 'scheduled'::character varying, 'running'::character varying, 'paused'::character varying, 'completed'::character varying, 'cancelled'::character varying])::text[])))
);


ALTER TABLE public.marketing_campaigns OWNER TO postgres;

--
-- Name: match_scores; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.match_scores (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    tournament_id uuid NOT NULL,
    match_id uuid NOT NULL,
    set_number integer NOT NULL,
    participant1_score integer NOT NULL,
    participant2_score integer NOT NULL,
    set_winner_id uuid,
    set_duration_minutes integer,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT match_scores_participant1_score_check CHECK ((participant1_score >= 0)),
    CONSTRAINT match_scores_participant2_score_check CHECK ((participant2_score >= 0)),
    CONSTRAINT match_scores_set_number_check CHECK (((set_number >= 1) AND (set_number <= 5)))
);


ALTER TABLE public.match_scores OWNER TO postgres;

--
-- Name: membership_freeze_requests; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.membership_freeze_requests (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    membership_id uuid NOT NULL,
    user_id uuid NOT NULL,
    freeze_start_date date NOT NULL,
    freeze_end_date date NOT NULL,
    freeze_days integer GENERATED ALWAYS AS ((freeze_end_date - freeze_start_date)) STORED,
    reason character varying(50) NOT NULL,
    reason_detail text,
    status character varying(20) DEFAULT 'pending'::character varying,
    approved_by uuid,
    approved_at timestamp without time zone,
    rejection_reason text,
    activated_at timestamp without time zone,
    completed_at timestamp without time zone,
    new_expiry_date date,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp without time zone,
    CONSTRAINT membership_freeze_requests_reason_check CHECK (((reason)::text = ANY ((ARRAY['travel'::character varying, 'work'::character varying, 'health'::character varying, 'family'::character varying, 'other'::character varying])::text[]))),
    CONSTRAINT membership_freeze_requests_status_check CHECK (((status)::text = ANY ((ARRAY['pending'::character varying, 'approved'::character varying, 'rejected'::character varying, 'active'::character varying, 'completed'::character varying, 'cancelled'::character varying])::text[])))
);


ALTER TABLE public.membership_freeze_requests OWNER TO postgres;

--
-- Name: membership_plans; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.membership_plans (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    venue_id uuid NOT NULL,
    name character varying(100) NOT NULL,
    slug character varying(100) NOT NULL,
    description text,
    plan_type character varying(20) NOT NULL,
    price numeric(10,2) NOT NULL,
    total_hours integer,
    validity_days integer,
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp without time zone,
    CONSTRAINT membership_plans_plan_type_check CHECK (((plan_type)::text = ANY ((ARRAY['hour_based'::character varying, 'subscription'::character varying, 'family'::character varying, 'corporate'::character varying])::text[])))
);


ALTER TABLE public.membership_plans OWNER TO postgres;

--
-- Name: membership_upgrades; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.membership_upgrades (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    user_id uuid NOT NULL,
    from_membership_id uuid,
    from_plan_id uuid NOT NULL,
    to_plan_id uuid NOT NULL,
    upgrade_date date NOT NULL,
    effective_date date NOT NULL,
    old_plan_value_remaining numeric(10,2),
    new_plan_price numeric(10,2) NOT NULL,
    upgrade_discount numeric(10,2) DEFAULT 0,
    amount_charged numeric(10,2) NOT NULL,
    payment_transaction_id uuid,
    new_membership_id uuid,
    status character varying(20) DEFAULT 'completed'::character varying,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT membership_upgrades_status_check CHECK (((status)::text = ANY ((ARRAY['pending'::character varying, 'completed'::character varying, 'failed'::character varying, 'cancelled'::character varying])::text[])))
);


ALTER TABLE public.membership_upgrades OWNER TO postgres;

--
-- Name: membership_usage_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.membership_usage_logs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    membership_id uuid NOT NULL,
    booking_id uuid NOT NULL,
    hours_used numeric(5,2) NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.membership_usage_logs OWNER TO postgres;

--
-- Name: memberships; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.memberships (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    user_id uuid NOT NULL,
    plan_id uuid NOT NULL,
    membership_number character varying(50) NOT NULL,
    start_date date NOT NULL,
    end_date date,
    hours_purchased integer DEFAULT 0,
    hours_used numeric(5,2) DEFAULT 0,
    auto_renew boolean DEFAULT false,
    status character varying(20) DEFAULT 'active'::character varying,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp without time zone
);


ALTER TABLE public.memberships OWNER TO postgres;

--
-- Name: payment_reminders; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.payment_reminders (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    debt_id uuid,
    user_id uuid NOT NULL,
    reminder_type character varying(20) NOT NULL,
    reminder_template character varying(100),
    scheduled_at timestamp without time zone NOT NULL,
    sent_at timestamp without time zone,
    status character varying(20) DEFAULT 'pending'::character varying,
    message_content text,
    response_received boolean DEFAULT false,
    response_at timestamp without time zone,
    response_notes text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT payment_reminders_reminder_type_check CHECK (((reminder_type)::text = ANY ((ARRAY['email'::character varying, 'sms'::character varying, 'push'::character varying, 'call'::character varying])::text[]))),
    CONSTRAINT payment_reminders_status_check CHECK (((status)::text = ANY ((ARRAY['pending'::character varying, 'sent'::character varying, 'failed'::character varying, 'cancelled'::character varying])::text[])))
);


ALTER TABLE public.payment_reminders OWNER TO postgres;

--
-- Name: payroll; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.payroll (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    user_id uuid NOT NULL,
    payroll_period_start date NOT NULL,
    payroll_period_end date NOT NULL,
    payment_date date NOT NULL,
    base_salary numeric(12,2) NOT NULL,
    overtime_hours numeric(6,2) DEFAULT 0,
    overtime_pay numeric(10,2) DEFAULT 0,
    bonus numeric(10,2) DEFAULT 0,
    commission numeric(10,2) DEFAULT 0,
    allowances numeric(10,2) DEFAULT 0,
    allowance_details jsonb,
    deductions numeric(10,2) DEFAULT 0,
    deduction_details jsonb,
    gross_pay numeric(12,2) NOT NULL,
    net_pay numeric(12,2) NOT NULL,
    tax_amount numeric(10,2) DEFAULT 0,
    insurance_amount numeric(10,2) DEFAULT 0,
    payment_method character varying(50) DEFAULT 'bank_transfer'::character varying,
    payment_status character varying(20) DEFAULT 'pending'::character varying,
    payment_reference character varying(255),
    paid_at timestamp without time zone,
    notes text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    created_by uuid,
    CONSTRAINT payroll_payment_status_check CHECK (((payment_status)::text = ANY ((ARRAY['pending'::character varying, 'processed'::character varying, 'paid'::character varying, 'failed'::character varying])::text[])))
);


ALTER TABLE public.payroll OWNER TO postgres;

--
-- Name: pricing_rules; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.pricing_rules (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    venue_id uuid NOT NULL,
    court_id uuid,
    day_of_week integer,
    time_from time without time zone,
    time_to time without time zone,
    base_price numeric(10,2) NOT NULL,
    price_type character varying(20) NOT NULL,
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp without time zone,
    CONSTRAINT pricing_rules_day_of_week_check CHECK (((day_of_week >= 0) AND (day_of_week <= 6)))
);


ALTER TABLE public.pricing_rules OWNER TO postgres;

--
-- Name: public_court_availability; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.public_court_availability (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    venue_id uuid NOT NULL,
    court_id uuid NOT NULL,
    available_date date NOT NULL,
    time_slot time without time zone NOT NULL,
    duration_minutes integer DEFAULT 30,
    end_time time without time zone GENERATED ALWAYS AS ((time_slot + make_interval(mins => duration_minutes))) STORED,
    status character varying(20) DEFAULT 'available'::character varying,
    base_price numeric(10,2) NOT NULL,
    original_price numeric(10,2),
    discount_percentage numeric(5,2) DEFAULT 0,
    final_price numeric(10,2) GENERATED ALWAYS AS ((base_price * ((1)::numeric - (discount_percentage / (100)::numeric)))) STORED,
    price_type character varying(20),
    pricing_rule_id uuid,
    demand_level character varying(20),
    weather_condition character varying(20),
    booking_id uuid,
    guest_booking_id uuid,
    is_locked boolean DEFAULT false,
    locked_by_session_id character varying(100),
    locked_at timestamp without time zone,
    locked_until timestamp without time zone,
    notes text,
    is_last_minute boolean DEFAULT false,
    is_early_bird boolean DEFAULT false,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT public_court_availability_check CHECK (((locked_until IS NULL) OR (locked_until > locked_at))),
    CONSTRAINT public_court_availability_demand_level_check CHECK (((demand_level)::text = ANY ((ARRAY['low'::character varying, 'medium'::character varying, 'high'::character varying])::text[]))),
    CONSTRAINT public_court_availability_duration_minutes_check CHECK ((duration_minutes > 0)),
    CONSTRAINT public_court_availability_status_check CHECK (((status)::text = ANY ((ARRAY['available'::character varying, 'booked'::character varying, 'locked'::character varying, 'blocked'::character varying, 'maintenance'::character varying])::text[])))
);


ALTER TABLE public.public_court_availability OWNER TO postgres;

--
-- Name: TABLE public_court_availability; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.public_court_availability IS 'Real-time court availability slots for public booking';


--
-- Name: public_venue_listings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.public_venue_listings (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    venue_id uuid NOT NULL,
    is_published boolean DEFAULT false,
    published_at timestamp without time zone,
    unpublished_at timestamp without time zone,
    unpublish_reason text,
    booking_mode character varying(20) DEFAULT 'request'::character varying,
    auto_accept_members boolean DEFAULT true,
    auto_accept_repeat_customers boolean DEFAULT false,
    min_bookings_for_auto_accept integer DEFAULT 3,
    show_pricing boolean DEFAULT true,
    show_photos boolean DEFAULT true,
    show_facilities boolean DEFAULT true,
    show_contact_info boolean DEFAULT true,
    show_exact_address boolean DEFAULT true,
    min_advance_hours integer DEFAULT 2,
    max_advance_days integer DEFAULT 14,
    require_deposit boolean DEFAULT true,
    deposit_percentage integer DEFAULT 30,
    allow_partial_payment boolean DEFAULT false,
    accept_online_payment boolean DEFAULT true,
    accept_payment_at_venue boolean DEFAULT true,
    accept_wallet_payment boolean DEFAULT true,
    cancellation_policy character varying(20) DEFAULT 'flexible'::character varying,
    custom_cancellation_rules jsonb,
    blackout_dates jsonb DEFAULT '[]'::jsonb,
    special_hours jsonb DEFAULT '[]'::jsonb,
    slug character varying(255) NOT NULL,
    meta_title character varying(255),
    meta_description text,
    meta_keywords text,
    og_image_url character varying(500),
    is_featured boolean DEFAULT false,
    featured_until timestamp without time zone,
    featured_position integer,
    total_views integer DEFAULT 0,
    total_bookings integer DEFAULT 0,
    total_revenue numeric(12,2) DEFAULT 0,
    avg_rating numeric(3,2) DEFAULT 0,
    total_reviews integer DEFAULT 0,
    conversion_rate numeric(5,2) DEFAULT 0,
    avg_response_time_minutes integer,
    status character varying(20) DEFAULT 'active'::character varying,
    admin_notes text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    created_by uuid,
    updated_by uuid,
    deleted_at timestamp without time zone,
    CONSTRAINT public_venue_listings_booking_mode_check CHECK (((booking_mode)::text = ANY ((ARRAY['instant'::character varying, 'request'::character varying, 'hybrid'::character varying])::text[]))),
    CONSTRAINT public_venue_listings_cancellation_policy_check CHECK (((cancellation_policy)::text = ANY ((ARRAY['flexible'::character varying, 'moderate'::character varying, 'strict'::character varying, 'custom'::character varying])::text[]))),
    CONSTRAINT public_venue_listings_deposit_percentage_check CHECK (((deposit_percentage >= 0) AND (deposit_percentage <= 100))),
    CONSTRAINT public_venue_listings_status_check CHECK (((status)::text = ANY ((ARRAY['active'::character varying, 'paused'::character varying, 'suspended'::character varying, 'deleted'::character varying])::text[])))
);


ALTER TABLE public.public_venue_listings OWNER TO postgres;

--
-- Name: TABLE public_venue_listings; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.public_venue_listings IS 'Venue public listing configuration and settings';


--
-- Name: purchase_orders; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.purchase_orders (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    venue_id uuid,
    po_number character varying(50) NOT NULL,
    vendor_name character varying(255) NOT NULL,
    vendor_contact character varying(255),
    vendor_phone character varying(20),
    vendor_email character varying(255),
    order_date date NOT NULL,
    expected_delivery_date date,
    actual_delivery_date date,
    items jsonb NOT NULL,
    subtotal numeric(12,2) NOT NULL,
    tax_amount numeric(10,2) DEFAULT 0,
    shipping_cost numeric(10,2) DEFAULT 0,
    discount_amount numeric(10,2) DEFAULT 0,
    total_amount numeric(12,2) NOT NULL,
    status character varying(20) DEFAULT 'draft'::character varying,
    approved_by uuid,
    approved_at timestamp without time zone,
    received_by uuid,
    received_at timestamp without time zone,
    receiving_notes text,
    invoice_number character varying(100),
    invoice_attached boolean DEFAULT false,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    created_by uuid,
    deleted_at timestamp without time zone,
    CONSTRAINT purchase_orders_status_check CHECK (((status)::text = ANY ((ARRAY['draft'::character varying, 'submitted'::character varying, 'approved'::character varying, 'ordered'::character varying, 'partial_received'::character varying, 'received'::character varying, 'cancelled'::character varying])::text[])))
);


ALTER TABLE public.purchase_orders OWNER TO postgres;

--
-- Name: push_notifications; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.push_notifications (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    user_id uuid,
    campaign_id uuid,
    title character varying(255) NOT NULL,
    body text NOT NULL,
    icon_url character varying(500),
    image_url character varying(500),
    action_url character varying(500),
    deep_link character varying(500),
    priority character varying(20) DEFAULT 'normal'::character varying,
    scheduled_at timestamp without time zone,
    sent_at timestamp without time zone,
    status character varying(20) DEFAULT 'pending'::character varying,
    opened_at timestamp without time zone,
    clicked_at timestamp without time zone,
    device_tokens jsonb DEFAULT '[]'::jsonb,
    fcm_message_id character varying(255),
    fcm_response jsonb,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT push_notifications_priority_check CHECK (((priority)::text = ANY ((ARRAY['low'::character varying, 'normal'::character varying, 'high'::character varying])::text[]))),
    CONSTRAINT push_notifications_status_check CHECK (((status)::text = ANY ((ARRAY['pending'::character varying, 'sent'::character varying, 'delivered'::character varying, 'opened'::character varying, 'clicked'::character varying, 'failed'::character varying])::text[])))
);


ALTER TABLE public.push_notifications OWNER TO postgres;

--
-- Name: recurring_bookings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.recurring_bookings (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    venue_id uuid NOT NULL,
    court_id uuid NOT NULL,
    user_id uuid NOT NULL,
    frequency character varying(20) NOT NULL,
    start_date date NOT NULL,
    end_date date,
    start_time time without time zone NOT NULL,
    end_time time without time zone NOT NULL,
    days_of_week jsonb,
    status character varying(20) DEFAULT 'active'::character varying,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp without time zone,
    CONSTRAINT recurring_bookings_frequency_check CHECK (((frequency)::text = ANY ((ARRAY['daily'::character varying, 'weekly'::character varying, 'biweekly'::character varying, 'monthly'::character varying])::text[])))
);


ALTER TABLE public.recurring_bookings OWNER TO postgres;

--
-- Name: referrals; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.referrals (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    referrer_id uuid NOT NULL,
    referral_code character varying(50) NOT NULL,
    referee_id uuid,
    status character varying(20) DEFAULT 'pending'::character varying,
    referrer_reward_amount numeric(10,2),
    referee_reward_amount numeric(10,2),
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.referrals OWNER TO postgres;

--
-- Name: refunds; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.refunds (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    user_id uuid NOT NULL,
    original_transaction_id uuid,
    booking_id uuid,
    refund_amount numeric(12,2) NOT NULL,
    refund_reason character varying(50) NOT NULL,
    refund_notes text,
    refund_method character varying(50) NOT NULL,
    status character varying(20) DEFAULT 'pending'::character varying,
    approved_by uuid,
    approved_at timestamp without time zone,
    rejection_reason text,
    processed_at timestamp without time zone,
    gateway_refund_id character varying(255),
    gateway_response jsonb,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    created_by uuid,
    deleted_at timestamp without time zone,
    CONSTRAINT refunds_refund_method_check CHECK (((refund_method)::text = ANY ((ARRAY['original_method'::character varying, 'bank_transfer'::character varying, 'cash'::character varying, 'wallet'::character varying, 'voucher'::character varying])::text[]))),
    CONSTRAINT refunds_refund_reason_check CHECK (((refund_reason)::text = ANY ((ARRAY['cancellation'::character varying, 'no_show_policy'::character varying, 'service_issue'::character varying, 'duplicate'::character varying, 'other'::character varying])::text[]))),
    CONSTRAINT refunds_status_check CHECK (((status)::text = ANY ((ARRAY['pending'::character varying, 'approved'::character varying, 'rejected'::character varying, 'processing'::character varying, 'completed'::character varying, 'failed'::character varying])::text[])))
);


ALTER TABLE public.refunds OWNER TO postgres;

--
-- Name: revenue_stats; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.revenue_stats (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    stat_date date NOT NULL,
    stat_type character varying(20) NOT NULL,
    booking_revenue numeric(12,2) DEFAULT 0,
    membership_revenue numeric(12,2) DEFAULT 0,
    equipment_revenue numeric(12,2) DEFAULT 0,
    total_revenue numeric(12,2) DEFAULT 0,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.revenue_stats OWNER TO postgres;

--
-- Name: scheduled_reports; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.scheduled_reports (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    report_id uuid,
    schedule_name character varying(255) NOT NULL,
    frequency character varying(50) NOT NULL,
    schedule_time time without time zone NOT NULL,
    schedule_day_of_week integer,
    schedule_day_of_month integer,
    recipients jsonb NOT NULL,
    format character varying(20) NOT NULL,
    is_active boolean DEFAULT true,
    last_run_at timestamp without time zone,
    next_run_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    created_by uuid,
    deleted_at timestamp without time zone,
    CONSTRAINT scheduled_reports_format_check CHECK (((format)::text = ANY ((ARRAY['pdf'::character varying, 'excel'::character varying, 'csv'::character varying])::text[]))),
    CONSTRAINT scheduled_reports_frequency_check CHECK (((frequency)::text = ANY ((ARRAY['daily'::character varying, 'weekly'::character varying, 'monthly'::character varying, 'quarterly'::character varying])::text[]))),
    CONSTRAINT scheduled_reports_schedule_day_of_month_check CHECK (((schedule_day_of_month >= 1) AND (schedule_day_of_month <= 31))),
    CONSTRAINT scheduled_reports_schedule_day_of_week_check CHECK (((schedule_day_of_week >= 0) AND (schedule_day_of_week <= 6)))
);


ALTER TABLE public.scheduled_reports OWNER TO postgres;

--
-- Name: shift_templates; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.shift_templates (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    venue_id uuid,
    template_name character varying(100) NOT NULL,
    description text,
    shift_type character varying(50) NOT NULL,
    start_time time without time zone NOT NULL,
    end_time time without time zone NOT NULL,
    duration_hours numeric(4,2) GENERATED ALWAYS AS ((EXTRACT(epoch FROM (end_time - start_time)) / (3600)::numeric)) STORED,
    break_minutes integer DEFAULT 0,
    required_roles jsonb DEFAULT '[]'::jsonb,
    required_staff_count integer DEFAULT 1,
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    created_by uuid,
    deleted_at timestamp without time zone,
    CONSTRAINT shift_templates_shift_type_check CHECK (((shift_type)::text = ANY ((ARRAY['morning'::character varying, 'afternoon'::character varying, 'evening'::character varying, 'night'::character varying, 'full_day'::character varying, 'split'::character varying])::text[])))
);


ALTER TABLE public.shift_templates OWNER TO postgres;

--
-- Name: sms_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.sms_logs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    user_id uuid,
    campaign_id uuid,
    phone_number character varying(20) NOT NULL,
    message_content text NOT NULL,
    sent_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    status character varying(20) DEFAULT 'pending'::character varying,
    delivery_status character varying(50),
    delivered_at timestamp without time zone,
    gateway_provider character varying(50),
    gateway_message_id character varying(255),
    gateway_response jsonb,
    cost numeric(6,2),
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT sms_logs_status_check CHECK (((status)::text = ANY ((ARRAY['pending'::character varying, 'sent'::character varying, 'delivered'::character varying, 'failed'::character varying, 'bounced'::character varying])::text[])))
);


ALTER TABLE public.sms_logs OWNER TO postgres;

--
-- Name: staff_performance; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.staff_performance (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    user_id uuid NOT NULL,
    period_month integer NOT NULL,
    period_year integer NOT NULL,
    bookings_handled integer DEFAULT 0,
    revenue_generated numeric(12,2) DEFAULT 0,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.staff_performance OWNER TO postgres;

--
-- Name: staff_shifts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.staff_shifts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    venue_id uuid NOT NULL,
    user_id uuid NOT NULL,
    shift_date date NOT NULL,
    start_time time without time zone NOT NULL,
    end_time time without time zone NOT NULL,
    actual_check_in time without time zone,
    actual_check_out time without time zone,
    status character varying(20) DEFAULT 'scheduled'::character varying,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.staff_shifts OWNER TO postgres;

--
-- Name: stock_alerts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.stock_alerts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    equipment_id uuid NOT NULL,
    alert_type character varying(50) NOT NULL,
    current_quantity integer NOT NULL,
    threshold_quantity integer,
    severity character varying(20) DEFAULT 'medium'::character varying,
    message text NOT NULL,
    status character varying(20) DEFAULT 'active'::character varying,
    acknowledged_by uuid,
    acknowledged_at timestamp without time zone,
    resolved_by uuid,
    resolved_at timestamp without time zone,
    resolution_notes text,
    notified_users jsonb DEFAULT '[]'::jsonb,
    last_notified_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT stock_alerts_alert_type_check CHECK (((alert_type)::text = ANY ((ARRAY['low_stock'::character varying, 'out_of_stock'::character varying, 'overstock'::character varying, 'expiring_soon'::character varying, 'damaged'::character varying])::text[]))),
    CONSTRAINT stock_alerts_severity_check CHECK (((severity)::text = ANY ((ARRAY['low'::character varying, 'medium'::character varying, 'high'::character varying, 'critical'::character varying])::text[]))),
    CONSTRAINT stock_alerts_status_check CHECK (((status)::text = ANY ((ARRAY['active'::character varying, 'acknowledged'::character varying, 'resolved'::character varying, 'dismissed'::character varying])::text[])))
);


ALTER TABLE public.stock_alerts OWNER TO postgres;

--
-- Name: subscription_plans; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.subscription_plans (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name character varying(100) NOT NULL,
    slug character varying(50) NOT NULL,
    description text,
    monthly_price numeric(10,2) NOT NULL,
    quarterly_price numeric(10,2),
    annual_price numeric(10,2),
    currency character varying(3) DEFAULT 'VND'::character varying,
    trial_days integer DEFAULT 14,
    max_venues integer NOT NULL,
    max_courts_per_venue integer NOT NULL,
    max_staff_users integer NOT NULL,
    features jsonb NOT NULL,
    is_active boolean DEFAULT true,
    is_public boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp without time zone
);


ALTER TABLE public.subscription_plans OWNER TO postgres;

--
-- Name: support_tickets; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.support_tickets (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    user_id uuid NOT NULL,
    ticket_number character varying(50) NOT NULL,
    subject character varying(255) NOT NULL,
    description text NOT NULL,
    category character varying(50) NOT NULL,
    priority character varying(20) DEFAULT 'medium'::character varying,
    status character varying(20) DEFAULT 'open'::character varying,
    assigned_to uuid,
    assigned_at timestamp without time zone,
    first_response_at timestamp without time zone,
    resolved_at timestamp without time zone,
    closed_at timestamp without time zone,
    sla_due_at timestamp without time zone,
    is_sla_breached boolean DEFAULT false,
    satisfaction_rating integer,
    satisfaction_comment text,
    attachments jsonb DEFAULT '[]'::jsonb,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp without time zone,
    CONSTRAINT support_tickets_category_check CHECK (((category)::text = ANY ((ARRAY['booking_issue'::character varying, 'payment_issue'::character varying, 'membership_issue'::character varying, 'facility_issue'::character varying, 'complaint'::character varying, 'suggestion'::character varying, 'other'::character varying])::text[]))),
    CONSTRAINT support_tickets_priority_check CHECK (((priority)::text = ANY ((ARRAY['low'::character varying, 'medium'::character varying, 'high'::character varying, 'urgent'::character varying])::text[]))),
    CONSTRAINT support_tickets_satisfaction_rating_check CHECK (((satisfaction_rating >= 1) AND (satisfaction_rating <= 5))),
    CONSTRAINT support_tickets_status_check CHECK (((status)::text = ANY ((ARRAY['open'::character varying, 'in_progress'::character varying, 'waiting_customer'::character varying, 'resolved'::character varying, 'closed'::character varying, 'cancelled'::character varying])::text[])))
);


ALTER TABLE public.support_tickets OWNER TO postgres;

--
-- Name: system_health_metrics; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.system_health_metrics (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    metric_name character varying(100) NOT NULL,
    metric_value numeric(12,2),
    tenant_id uuid,
    measured_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.system_health_metrics OWNER TO postgres;

--
-- Name: tenant_audit_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tenant_audit_logs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid,
    user_id uuid,
    action character varying(50) NOT NULL,
    entity_type character varying(100),
    entity_id uuid,
    old_values jsonb,
    new_values jsonb,
    ip_address inet,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.tenant_audit_logs OWNER TO postgres;

--
-- Name: tenant_invoice_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tenant_invoice_items (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    invoice_id uuid NOT NULL,
    description text NOT NULL,
    quantity integer DEFAULT 1,
    unit_price numeric(12,2) NOT NULL,
    total_price numeric(12,2) NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.tenant_invoice_items OWNER TO postgres;

--
-- Name: tenant_invoices; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tenant_invoices (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    subscription_id uuid,
    invoice_number character varying(50) NOT NULL,
    invoice_date date NOT NULL,
    due_date date NOT NULL,
    subtotal numeric(12,2) NOT NULL,
    tax_amount numeric(12,2) DEFAULT 0,
    total_amount numeric(12,2) NOT NULL,
    status character varying(20) DEFAULT 'pending'::character varying,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.tenant_invoices OWNER TO postgres;

--
-- Name: tenant_payments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tenant_payments (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    invoice_id uuid,
    payment_code character varying(50) NOT NULL,
    amount numeric(12,2) NOT NULL,
    payment_method character varying(50) NOT NULL,
    status character varying(20) DEFAULT 'pending'::character varying,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.tenant_payments OWNER TO postgres;

--
-- Name: tenant_subscriptions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tenant_subscriptions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    subscription_plan_id uuid NOT NULL,
    start_date date NOT NULL,
    end_date date NOT NULL,
    amount numeric(10,2) NOT NULL,
    currency character varying(3) DEFAULT 'VND'::character varying,
    status character varying(20) DEFAULT 'active'::character varying,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.tenant_subscriptions OWNER TO postgres;

--
-- Name: tenant_usage_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tenant_usage_logs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    log_date date NOT NULL,
    bookings_count integer DEFAULT 0,
    api_calls_count integer DEFAULT 0,
    storage_used_mb integer DEFAULT 0,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.tenant_usage_logs OWNER TO postgres;

--
-- Name: tenants; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tenants (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name character varying(255) NOT NULL,
    slug character varying(100) NOT NULL,
    company_name character varying(255) NOT NULL,
    company_tax_id character varying(50),
    owner_first_name character varying(100) NOT NULL,
    owner_last_name character varying(100) NOT NULL,
    owner_email character varying(255) NOT NULL,
    owner_phone character varying(20) NOT NULL,
    business_address character varying(500),
    business_city character varying(100),
    subscription_plan_id uuid,
    subscription_status character varying(20) DEFAULT 'trial'::character varying,
    trial_ends_at timestamp without time zone,
    subscription_starts_at timestamp without time zone,
    max_venues integer DEFAULT 1,
    max_courts_per_venue integer DEFAULT 10,
    max_staff_users integer DEFAULT 5,
    status character varying(20) DEFAULT 'active'::character varying,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp without time zone,
    CONSTRAINT tenants_status_check CHECK (((status)::text = ANY ((ARRAY['pending'::character varying, 'active'::character varying, 'suspended'::character varying, 'cancelled'::character varying, 'deleted'::character varying])::text[]))),
    CONSTRAINT tenants_subscription_status_check CHECK (((subscription_status)::text = ANY ((ARRAY['trial'::character varying, 'active'::character varying, 'past_due'::character varying, 'cancelled'::character varying, 'suspended'::character varying])::text[])))
);


ALTER TABLE public.tenants OWNER TO postgres;

--
-- Name: time_off_requests; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.time_off_requests (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    user_id uuid NOT NULL,
    request_type character varying(50) NOT NULL,
    start_date date NOT NULL,
    end_date date NOT NULL,
    total_days integer GENERATED ALWAYS AS (((end_date - start_date) + 1)) STORED,
    reason text,
    attachments jsonb DEFAULT '[]'::jsonb,
    status character varying(20) DEFAULT 'pending'::character varying,
    approved_by uuid,
    approved_at timestamp without time zone,
    rejection_reason text,
    balance_before integer,
    balance_after integer,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp without time zone,
    CONSTRAINT time_off_requests_request_type_check CHECK (((request_type)::text = ANY ((ARRAY['vacation'::character varying, 'sick_leave'::character varying, 'personal'::character varying, 'unpaid'::character varying, 'compensatory'::character varying])::text[]))),
    CONSTRAINT time_off_requests_status_check CHECK (((status)::text = ANY ((ARRAY['pending'::character varying, 'approved'::character varying, 'rejected'::character varying, 'cancelled'::character varying])::text[])))
);


ALTER TABLE public.time_off_requests OWNER TO postgres;

--
-- Name: tournament_brackets; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tournament_brackets (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    tournament_id uuid NOT NULL,
    bracket_type character varying(50) NOT NULL,
    round_number integer NOT NULL,
    round_name character varying(100),
    bracket_position integer,
    participant1_id uuid,
    participant2_id uuid,
    match_id uuid,
    winner_id uuid,
    winner_advances_to integer,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT tournament_brackets_bracket_type_check CHECK (((bracket_type)::text = ANY ((ARRAY['winner'::character varying, 'loser'::character varying, 'consolation'::character varying, 'group'::character varying])::text[])))
);


ALTER TABLE public.tournament_brackets OWNER TO postgres;

--
-- Name: tournament_matches; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tournament_matches (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tournament_id uuid NOT NULL,
    round character varying(50) NOT NULL,
    match_number integer NOT NULL,
    participant1_id uuid,
    participant2_id uuid,
    court_id uuid,
    scheduled_date date,
    scheduled_time time without time zone,
    winner_id uuid,
    status character varying(20) DEFAULT 'scheduled'::character varying,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.tournament_matches OWNER TO postgres;

--
-- Name: tournament_participants; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tournament_participants (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tournament_id uuid NOT NULL,
    user_id uuid NOT NULL,
    registration_status character varying(20) DEFAULT 'pending'::character varying,
    entry_fee_paid boolean DEFAULT false,
    seed integer,
    matches_won integer DEFAULT 0,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.tournament_participants OWNER TO postgres;

--
-- Name: tournament_photos; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tournament_photos (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    tournament_id uuid NOT NULL,
    photo_url character varying(500) NOT NULL,
    thumbnail_url character varying(500),
    title character varying(255),
    caption text,
    photo_date date,
    category character varying(50),
    uploaded_by uuid,
    display_order integer DEFAULT 0,
    is_featured boolean DEFAULT false,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp without time zone,
    CONSTRAINT tournament_photos_category_check CHECK (((category)::text = ANY ((ARRAY['opening'::character varying, 'match'::character varying, 'award'::character varying, 'group'::character varying, 'highlight'::character varying, 'other'::character varying])::text[])))
);


ALTER TABLE public.tournament_photos OWNER TO postgres;

--
-- Name: tournaments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tournaments (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    venue_id uuid NOT NULL,
    name character varying(255) NOT NULL,
    slug character varying(255) NOT NULL,
    sport_type character varying(20) NOT NULL,
    tournament_format character varying(20) NOT NULL,
    bracket_type character varying(50) NOT NULL,
    registration_start date NOT NULL,
    registration_end date NOT NULL,
    tournament_start_date date NOT NULL,
    tournament_end_date date NOT NULL,
    max_participants integer NOT NULL,
    entry_fee numeric(10,2) DEFAULT 0,
    status character varying(20) DEFAULT 'draft'::character varying,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp without time zone
);


ALTER TABLE public.tournaments OWNER TO postgres;

--
-- Name: user_roles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.user_roles (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    user_id uuid NOT NULL,
    venue_id uuid,
    role character varying(50) NOT NULL,
    permissions jsonb DEFAULT '[]'::jsonb,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT user_roles_role_check CHECK (((role)::text = ANY ((ARRAY['customer'::character varying, 'admin'::character varying, 'manager'::character varying, 'receptionist'::character varying, 'coach'::character varying, 'maintenance'::character varying])::text[])))
);


ALTER TABLE public.user_roles OWNER TO postgres;

--
-- Name: user_wallets; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.user_wallets (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    user_id uuid NOT NULL,
    balance numeric(12,2) DEFAULT 0,
    status character varying(20) DEFAULT 'active'::character varying,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT user_wallets_balance_check CHECK ((balance >= (0)::numeric))
);


ALTER TABLE public.user_wallets OWNER TO postgres;

--
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    email character varying(255) NOT NULL,
    phone character varying(20),
    password_hash character varying(255) NOT NULL,
    first_name character varying(100) NOT NULL,
    last_name character varying(100) NOT NULL,
    date_of_birth date,
    gender character varying(10),
    skill_level numeric(2,1),
    status character varying(20) DEFAULT 'active'::character varying,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp without time zone
);


ALTER TABLE public.users OWNER TO postgres;

--
-- Name: venue_photos; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.venue_photos (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    venue_id uuid NOT NULL,
    photo_url character varying(500) NOT NULL,
    thumbnail_url character varying(500),
    original_filename character varying(255),
    width integer,
    height integer,
    file_size_kb integer,
    format character varying(10),
    title character varying(255),
    caption text,
    alt_text character varying(255),
    photo_type character varying(50) NOT NULL,
    tags jsonb DEFAULT '[]'::jsonb,
    is_primary boolean DEFAULT false,
    display_order integer DEFAULT 0,
    is_public boolean DEFAULT true,
    uploaded_by uuid,
    upload_source character varying(50),
    is_approved boolean DEFAULT true,
    approved_by uuid,
    approved_at timestamp without time zone,
    rejection_reason text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp without time zone,
    CONSTRAINT venue_photos_photo_type_check CHECK (((photo_type)::text = ANY ((ARRAY['court'::character varying, 'facility'::character varying, 'exterior'::character varying, 'interior'::character varying, 'equipment'::character varying, 'amenity'::character varying, 'other'::character varying])::text[]))),
    CONSTRAINT venue_photos_upload_source_check CHECK (((upload_source)::text = ANY ((ARRAY['admin'::character varying, 'mobile'::character varying, 'review'::character varying, 'import'::character varying])::text[])))
);


ALTER TABLE public.venue_photos OWNER TO postgres;

--
-- Name: TABLE venue_photos; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.venue_photos IS 'Venue photo gallery with metadata';


--
-- Name: venue_reviews; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.venue_reviews (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    venue_id uuid NOT NULL,
    booking_id uuid,
    guest_booking_id uuid,
    user_id uuid,
    reviewer_name character varying(255) NOT NULL,
    reviewer_email character varying(255),
    reviewer_phone character varying(20),
    is_verified_booking boolean DEFAULT false,
    verified_at timestamp without time zone,
    overall_rating integer NOT NULL,
    court_quality_rating integer,
    facilities_rating integer,
    staff_service_rating integer,
    value_for_money_rating integer,
    cleanliness_rating integer,
    title character varying(100),
    comment text,
    pros text,
    cons text,
    photos jsonb DEFAULT '[]'::jsonb,
    would_recommend boolean,
    visit_date date,
    visit_type character varying(20),
    status character varying(20) DEFAULT 'pending'::character varying,
    moderation_reason text,
    moderated_at timestamp without time zone,
    moderated_by uuid,
    is_flagged boolean DEFAULT false,
    flag_count integer DEFAULT 0,
    flag_reasons jsonb DEFAULT '[]'::jsonb,
    venue_response text,
    venue_responded_at timestamp without time zone,
    venue_responded_by uuid,
    helpful_count integer DEFAULT 0,
    not_helpful_count integer DEFAULT 0,
    display_priority integer DEFAULT 0,
    is_featured boolean DEFAULT false,
    featured_until timestamp without time zone,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp without time zone,
    CONSTRAINT venue_reviews_check CHECK (((booking_id IS NOT NULL) OR (guest_booking_id IS NOT NULL))),
    CONSTRAINT venue_reviews_check1 CHECK (((comment IS NOT NULL) OR (photos <> '[]'::jsonb))),
    CONSTRAINT venue_reviews_cleanliness_rating_check CHECK (((cleanliness_rating >= 1) AND (cleanliness_rating <= 5))),
    CONSTRAINT venue_reviews_court_quality_rating_check CHECK (((court_quality_rating >= 1) AND (court_quality_rating <= 5))),
    CONSTRAINT venue_reviews_facilities_rating_check CHECK (((facilities_rating >= 1) AND (facilities_rating <= 5))),
    CONSTRAINT venue_reviews_overall_rating_check CHECK (((overall_rating >= 1) AND (overall_rating <= 5))),
    CONSTRAINT venue_reviews_staff_service_rating_check CHECK (((staff_service_rating >= 1) AND (staff_service_rating <= 5))),
    CONSTRAINT venue_reviews_status_check CHECK (((status)::text = ANY ((ARRAY['pending'::character varying, 'approved'::character varying, 'rejected'::character varying, 'flagged'::character varying, 'hidden'::character varying])::text[]))),
    CONSTRAINT venue_reviews_value_for_money_rating_check CHECK (((value_for_money_rating >= 1) AND (value_for_money_rating <= 5))),
    CONSTRAINT venue_reviews_visit_type_check CHECK (((visit_type)::text = ANY ((ARRAY['solo'::character varying, 'couple'::character varying, 'family'::character varying, 'friends'::character varying, 'business'::character varying])::text[])))
);


ALTER TABLE public.venue_reviews OWNER TO postgres;

--
-- Name: TABLE venue_reviews; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.venue_reviews IS 'Customer reviews and ratings for venues';


--
-- Name: venue_search_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.venue_search_logs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid,
    session_id character varying(100) NOT NULL,
    search_term character varying(500),
    location_query character varying(255),
    latitude numeric(10,8),
    longitude numeric(11,8),
    radius_km integer,
    sport_type character varying(20),
    date_from date,
    date_to date,
    time_range character varying(50),
    price_min numeric(10,2),
    price_max numeric(10,2),
    court_type character varying(20),
    facilities jsonb DEFAULT '[]'::jsonb,
    rating_min numeric(2,1),
    instant_booking_only boolean,
    sort_by character varying(50),
    results_count integer,
    results_shown integer,
    top_results jsonb,
    clicked_venue_id uuid,
    clicked_position integer,
    converted_to_booking boolean DEFAULT false,
    booking_id uuid,
    device_type character varying(20),
    ip_address inet,
    searched_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.venue_search_logs OWNER TO postgres;

--
-- Name: TABLE venue_search_logs; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.venue_search_logs IS 'Track search queries for analytics and optimization';


--
-- Name: venue_view_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.venue_view_logs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    venue_id uuid NOT NULL,
    public_listing_id uuid,
    user_id uuid,
    session_id character varying(100) NOT NULL,
    ip_address inet,
    user_agent text,
    device_type character varying(20),
    browser character varying(50),
    os character varying(50),
    country_code character varying(2),
    city character varying(100),
    latitude numeric(10,8),
    longitude numeric(11,8),
    referrer_url text,
    referrer_domain character varying(255),
    landing_page character varying(500),
    utm_source character varying(100),
    utm_medium character varying(100),
    utm_campaign character varying(100),
    utm_term character varying(100),
    utm_content character varying(100),
    time_on_page_seconds integer,
    scrolled_percentage integer,
    clicked_phone boolean DEFAULT false,
    clicked_directions boolean DEFAULT false,
    clicked_booking boolean DEFAULT false,
    converted_to_booking boolean DEFAULT false,
    booking_id uuid,
    viewed_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT venue_view_logs_device_type_check CHECK (((device_type)::text = ANY ((ARRAY['desktop'::character varying, 'mobile'::character varying, 'tablet'::character varying, 'unknown'::character varying])::text[])))
);


ALTER TABLE public.venue_view_logs OWNER TO postgres;

--
-- Name: TABLE venue_view_logs; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.venue_view_logs IS 'Track venue page views for analytics';


--
-- Name: venues; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.venues (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    name character varying(255) NOT NULL,
    slug character varying(255) NOT NULL,
    description text,
    phone character varying(20) NOT NULL,
    email character varying(255),
    address_line1 character varying(255) NOT NULL,
    ward character varying(100),
    district character varying(100) NOT NULL,
    city character varying(100) NOT NULL,
    latitude numeric(10,8),
    longitude numeric(11,8),
    opening_hours jsonb,
    status character varying(20) DEFAULT 'active'::character varying,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp without time zone,
    is_publicly_listed boolean DEFAULT false,
    public_listing_id uuid,
    avg_rating numeric(3,2) DEFAULT 0,
    total_reviews integer DEFAULT 0,
    primary_photo_url character varying(500)
);


ALTER TABLE public.venues OWNER TO postgres;

--
-- Name: voucher_usage; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.voucher_usage (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    voucher_id uuid NOT NULL,
    user_id uuid NOT NULL,
    booking_id uuid,
    discount_amount numeric(10,2) NOT NULL,
    used_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.voucher_usage OWNER TO postgres;

--
-- Name: vouchers; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.vouchers (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    code character varying(50) NOT NULL,
    name character varying(255) NOT NULL,
    discount_type character varying(20) NOT NULL,
    discount_value numeric(10,2) NOT NULL,
    valid_from timestamp without time zone NOT NULL,
    valid_to timestamp without time zone NOT NULL,
    usage_limit integer,
    usage_count integer DEFAULT 0,
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp without time zone,
    CONSTRAINT vouchers_discount_type_check CHECK (((discount_type)::text = ANY ((ARRAY['percentage'::character varying, 'fixed_amount'::character varying])::text[])))
);


ALTER TABLE public.vouchers OWNER TO postgres;

--
-- Name: wallet_transactions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.wallet_transactions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    wallet_id uuid NOT NULL,
    transaction_type character varying(20) NOT NULL,
    amount numeric(12,2) NOT NULL,
    balance_before numeric(12,2) NOT NULL,
    balance_after numeric(12,2) NOT NULL,
    description text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT wallet_transactions_transaction_type_check CHECK (((transaction_type)::text = ANY ((ARRAY['deposit'::character varying, 'withdrawal'::character varying, 'payment'::character varying, 'refund'::character varying])::text[])))
);


ALTER TABLE public.wallet_transactions OWNER TO postgres;

--
-- Data for Name: ab_tests; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.ab_tests (id, tenant_id, test_name, test_code, test_type, variant_a, variant_b, traffic_split_percentage, start_date, end_date, status, participants_a, participants_b, conversions_a, conversions_b, conversion_rate_a, conversion_rate_b, winner, confidence_level, metrics, created_at, updated_at, created_by, deleted_at) FROM stdin;
\.


--
-- Data for Name: attendance_logs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.attendance_logs (id, tenant_id, user_id, shift_id, log_date, check_in_time, check_in_location, check_in_method, check_out_time, check_out_location, check_out_method, total_hours, break_hours, overtime_hours, is_late, late_minutes, is_early_leave, early_leave_minutes, notes, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: booking_lock_sessions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.booking_lock_sessions (id, session_id, user_id, venue_id, court_id, locked_slots, is_active, locked_at, expires_at, converted_to_booking, booking_id, booking_completed_at, released_at, release_reason) FROM stdin;
\.


--
-- Data for Name: booking_locks; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.booking_locks (id, court_id, booking_date, start_time, end_time, locked_by, locked_at, expires_at) FROM stdin;
\.


--
-- Data for Name: bookings; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.bookings (id, tenant_id, venue_id, court_id, user_id, booking_date, start_time, end_time, duration_minutes, base_price, discount_amount, final_price, status, qr_code, created_at, updated_at, deleted_at, booking_source, is_public_booking, public_booking_session_id) FROM stdin;
\.


--
-- Data for Name: certificates; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.certificates (id, tenant_id, tournament_id, participant_id, certificate_type, recipient_name, achievement, certificate_number, issue_date, template_id, pdf_url, generated_at, sent_to_email, sent_at, created_at) FROM stdin;
\.


--
-- Data for Name: commissions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.commissions (id, tenant_id, user_id, commission_period_start, commission_period_end, commission_type, base_amount, commission_rate, commission_amount, transaction_count, reference_ids, status, approved_by, approved_at, payroll_id, paid_at, notes, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: court_utilization_stats; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.court_utilization_stats (id, court_id, stat_date, hour_of_day, total_slots, booked_slots, utilization_rate, revenue, created_at) FROM stdin;
\.


--
-- Data for Name: courts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.courts (id, tenant_id, venue_id, name, display_order, sport_type, court_surface, status, base_price_peak, base_price_offpeak, created_at, updated_at, deleted_at, is_publicly_bookable, public_display_name, public_description) FROM stdin;
33333333-3333-3333-3333-333333333331	11111111-1111-1111-1111-111111111111	22222222-2222-2222-2222-222222222222	Sân 1	1	pickleball	Sân trong nhà (Indoor)	available	180000.00	120000.00	2025-11-10 21:48:11.094212	2025-11-10 21:48:11.094212	\N	t	\N	\N
33333333-3333-3333-3333-333333333332	11111111-1111-1111-1111-111111111111	22222222-2222-2222-2222-222222222222	Sân 2	2	pickleball	Sân trong nhà (Indoor)	available	180000.00	120000.00	2025-11-10 21:48:11.094212	2025-11-10 21:48:11.094212	\N	t	\N	\N
33333333-3333-3333-3333-333333333333	11111111-1111-1111-1111-111111111111	22222222-2222-2222-2222-222222222222	Sân 3	3	pickleball	Sân trong nhà (Indoor)	available	180000.00	120000.00	2025-11-10 21:48:11.094212	2025-11-10 21:48:11.094212	\N	t	\N	\N
\.


--
-- Data for Name: custom_reports; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.custom_reports (id, tenant_id, report_name, report_description, report_type, query_config, columns, filters, "grouping", sorting, is_public, created_by, created_at, updated_at, deleted_at) FROM stdin;
\.


--
-- Data for Name: customer_communications; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.customer_communications (id, tenant_id, user_id, communication_type, direction, subject, content, template_id, campaign_id, sent_at, delivered_at, opened_at, clicked_at, status, response_received, response_at, response_content, cost, metadata, created_at, created_by) FROM stdin;
\.


--
-- Data for Name: customer_lifetime_value; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.customer_lifetime_value (id, tenant_id, user_id, total_bookings, total_spent, first_booking_date, last_booking_date, predicted_ltv, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: customer_segment_members; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.customer_segment_members (id, segment_id, user_id, added_at) FROM stdin;
\.


--
-- Data for Name: customer_segments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.customer_segments (id, tenant_id, name, description, criteria, is_active, created_at, updated_at, deleted_at) FROM stdin;
\.


--
-- Data for Name: customer_timeline; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.customer_timeline (id, tenant_id, user_id, event_type, event_title, event_description, reference_type, reference_id, metadata, icon, color, is_important, created_at, created_by) FROM stdin;
\.


--
-- Data for Name: debt_management; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.debt_management (id, tenant_id, user_id, debt_type, reference_id, reference_type, original_amount, paid_amount, due_date, is_overdue, days_overdue, status, reminder_count, last_reminder_sent, next_reminder_date, collection_agency, collection_status, collection_notes, settled_at, settlement_amount, settlement_notes, created_at, updated_at, created_by, updated_by, deleted_at) FROM stdin;
\.


--
-- Data for Name: email_templates; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.email_templates (id, tenant_id, template_name, template_code, category, subject, preheader, html_content, text_content, variables, is_active, created_at, updated_at, created_by, deleted_at) FROM stdin;
\.


--
-- Data for Name: equipment; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.equipment (id, tenant_id, venue_id, name, equipment_type, sku, qr_code, rental_price, sale_price, deposit_amount, total_quantity, available_quantity, created_at, updated_at, deleted_at) FROM stdin;
\.


--
-- Data for Name: equipment_maintenance; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.equipment_maintenance (id, tenant_id, equipment_id, maintenance_type, description, scheduled_date, completed_date, performed_by, cost, parts_replaced, before_condition, after_condition, notes, photos, next_maintenance_date, created_at, updated_at, created_by) FROM stdin;
\.


--
-- Data for Name: equipment_rentals; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.equipment_rentals (id, equipment_id, user_id, rental_date, return_date, quantity, rental_price, deposit_paid, status, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: guest_bookings; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.guest_bookings (id, tenant_id, venue_id, court_id, booking_code, qr_code_data, qr_code_image_url, booking_date, start_time, end_time, duration_minutes, time_slots, guest_first_name, guest_last_name, guest_phone, guest_email, guest_notes, user_id, linked_at, source, referrer_url, utm_source, utm_medium, utm_campaign, base_price, discount_amount, voucher_code, voucher_id, tax_amount, total_price, payment_method, payment_status, deposit_required, deposit_amount, deposit_paid, deposit_paid_at, payment_gateway, payment_transaction_id, gateway_transaction_id, gateway_response, status, requires_approval, approved_by, approved_at, rejection_reason, confirmed_at, confirmation_sent_at, reminder_sent_at, checked_in_at, checked_in_by, check_in_method, checked_out_at, cancelled_at, cancelled_by, cancellation_reason, refund_amount, refund_processed_at, no_show_at, no_show_penalty, has_reviewed, review_id, review_requested_at, special_requests, metadata, created_at, updated_at, created_by, updated_by, deleted_at) FROM stdin;
66666666-6666-6666-6666-666666666666	11111111-1111-1111-1111-111111111111	22222222-2222-2222-2222-222222222222	33333333-3333-3333-3333-333333333331	BC123456	\N	\N	2025-11-12	17:00:00	18:30:00	90	["17:00", "17:30", "18:00"]	Trần	Văn B	+84912345678	tranvanb@example.com	Tôi sẽ đến đúng giờ	\N	\N	website	\N	\N	\N	\N	270000.00	0.00	\N	\N	0.00	270000.00	online	paid	t	81000.00	t	\N	\N	\N	\N	\N	confirmed	f	\N	\N	\N	2025-11-10 21:48:11.094212	\N	\N	\N	\N	\N	\N	\N	\N	\N	0.00	\N	\N	0.00	f	\N	\N	\N	{}	2025-11-10 21:48:11.094212	2025-11-10 21:48:11.094212	\N	\N	\N
\.


--
-- Data for Name: guest_passes; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.guest_passes (id, tenant_id, membership_id, user_id, pass_code, guest_name, guest_email, guest_phone, valid_from, valid_to, max_uses, used_count, status, used_for_booking_id, used_at, created_at, updated_at, deleted_at) FROM stdin;
\.


--
-- Data for Name: inventory_counts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.inventory_counts (id, tenant_id, venue_id, count_number, count_date, count_type, status, counted_by, total_items_counted, total_variances, total_value_variance, count_details, started_at, completed_at, approval_required, approved_by, approved_at, notes, created_at, updated_at, created_by) FROM stdin;
\.


--
-- Data for Name: inventory_transactions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.inventory_transactions (id, tenant_id, equipment_id, transaction_type, quantity, unit_price, created_at, created_by) FROM stdin;
\.


--
-- Data for Name: invoice_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.invoice_items (id, invoice_id, description, quantity, unit_price, total_price, created_at) FROM stdin;
\.


--
-- Data for Name: invoices; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.invoices (id, tenant_id, user_id, invoice_number, invoice_date, due_date, subtotal, tax_amount, total_amount, status, created_at, updated_at, deleted_at) FROM stdin;
\.


--
-- Data for Name: loyalty_point_transactions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.loyalty_point_transactions (id, loyalty_points_id, transaction_type, points, balance_before, balance_after, description, created_at) FROM stdin;
\.


--
-- Data for Name: loyalty_points; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.loyalty_points (id, tenant_id, user_id, total_points, available_points, tier, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: marketing_campaigns; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.marketing_campaigns (id, tenant_id, campaign_name, campaign_code, campaign_type, target_segment_id, target_criteria, start_date, end_date, budget, spent, status, template_id, metrics, created_at, updated_at, created_by, deleted_at) FROM stdin;
\.


--
-- Data for Name: match_scores; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.match_scores (id, tenant_id, tournament_id, match_id, set_number, participant1_score, participant2_score, set_winner_id, set_duration_minutes, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: membership_freeze_requests; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.membership_freeze_requests (id, tenant_id, membership_id, user_id, freeze_start_date, freeze_end_date, reason, reason_detail, status, approved_by, approved_at, rejection_reason, activated_at, completed_at, new_expiry_date, created_at, updated_at, deleted_at) FROM stdin;
\.


--
-- Data for Name: membership_plans; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.membership_plans (id, tenant_id, venue_id, name, slug, description, plan_type, price, total_hours, validity_days, is_active, created_at, updated_at, deleted_at) FROM stdin;
\.


--
-- Data for Name: membership_upgrades; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.membership_upgrades (id, tenant_id, user_id, from_membership_id, from_plan_id, to_plan_id, upgrade_date, effective_date, old_plan_value_remaining, new_plan_price, upgrade_discount, amount_charged, payment_transaction_id, new_membership_id, status, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: membership_usage_logs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.membership_usage_logs (id, membership_id, booking_id, hours_used, created_at) FROM stdin;
\.


--
-- Data for Name: memberships; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.memberships (id, tenant_id, user_id, plan_id, membership_number, start_date, end_date, hours_purchased, hours_used, auto_renew, status, created_at, updated_at, deleted_at) FROM stdin;
\.


--
-- Data for Name: payment_reminders; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.payment_reminders (id, tenant_id, debt_id, user_id, reminder_type, reminder_template, scheduled_at, sent_at, status, message_content, response_received, response_at, response_notes, created_at) FROM stdin;
\.


--
-- Data for Name: payment_transactions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.payment_transactions (id, tenant_id, user_id, booking_id, transaction_code, amount, payment_method, gateway_transaction_id, gateway_response, status, created_at, updated_at, deleted_at) FROM stdin;
\.


--
-- Data for Name: payroll; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.payroll (id, tenant_id, user_id, payroll_period_start, payroll_period_end, payment_date, base_salary, overtime_hours, overtime_pay, bonus, commission, allowances, allowance_details, deductions, deduction_details, gross_pay, net_pay, tax_amount, insurance_amount, payment_method, payment_status, payment_reference, paid_at, notes, created_at, updated_at, created_by) FROM stdin;
\.


--
-- Data for Name: pricing_rules; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.pricing_rules (id, tenant_id, venue_id, court_id, day_of_week, time_from, time_to, base_price, price_type, is_active, created_at, updated_at, deleted_at) FROM stdin;
44444444-4444-4444-4444-444444444441	11111111-1111-1111-1111-111111111111	22222222-2222-2222-2222-222222222222	\N	\N	06:00:00	09:00:00	180000.00	peak	t	2025-11-10 21:48:11.094212	2025-11-10 21:48:11.094212	\N
44444444-4444-4444-4444-444444444442	11111111-1111-1111-1111-111111111111	22222222-2222-2222-2222-222222222222	\N	\N	09:00:00	17:00:00	120000.00	off_peak	t	2025-11-10 21:48:11.094212	2025-11-10 21:48:11.094212	\N
44444444-4444-4444-4444-444444444443	11111111-1111-1111-1111-111111111111	22222222-2222-2222-2222-222222222222	\N	\N	17:00:00	22:00:00	180000.00	peak	t	2025-11-10 21:48:11.094212	2025-11-10 21:48:11.094212	\N
\.


--
-- Data for Name: public_court_availability; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.public_court_availability (id, tenant_id, venue_id, court_id, available_date, time_slot, duration_minutes, status, base_price, original_price, discount_percentage, price_type, pricing_rule_id, demand_level, weather_condition, booking_id, guest_booking_id, is_locked, locked_by_session_id, locked_at, locked_until, notes, is_last_minute, is_early_bird, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: public_venue_listings; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.public_venue_listings (id, tenant_id, venue_id, is_published, published_at, unpublished_at, unpublish_reason, booking_mode, auto_accept_members, auto_accept_repeat_customers, min_bookings_for_auto_accept, show_pricing, show_photos, show_facilities, show_contact_info, show_exact_address, min_advance_hours, max_advance_days, require_deposit, deposit_percentage, allow_partial_payment, accept_online_payment, accept_payment_at_venue, accept_wallet_payment, cancellation_policy, custom_cancellation_rules, blackout_dates, special_hours, slug, meta_title, meta_description, meta_keywords, og_image_url, is_featured, featured_until, featured_position, total_views, total_bookings, total_revenue, avg_rating, total_reviews, conversion_rate, avg_response_time_minutes, status, admin_notes, created_at, updated_at, created_by, updated_by, deleted_at) FROM stdin;
55555555-5555-5555-5555-555555555555	11111111-1111-1111-1111-111111111111	22222222-2222-2222-2222-222222222222	t	2025-11-10 21:48:11.094212	\N	\N	instant	t	f	3	t	t	t	t	t	2	14	t	30	f	t	t	t	flexible	\N	[]	[]	court-abc-pickleball-ha-noi	Court ABC Pickleball Hà Nội - Đặt Sân Online Nhanh Chóng	Đặt sân Pickleball tại Court ABC Hà Nội. 6 sân indoor chất lượng cao, giá từ 120k/giờ. Đặt online 24/7, thanh toán MoMo/VNPay.	đặt sân pickleball hà nội, sân pickleball đống đa, court abc, booking online	\N	f	\N	\N	0	0	0.00	0.00	0	0.00	\N	active	\N	2025-11-10 21:48:11.094212	2025-11-10 21:48:11.094212	\N	\N	\N
\.


--
-- Data for Name: purchase_orders; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.purchase_orders (id, tenant_id, venue_id, po_number, vendor_name, vendor_contact, vendor_phone, vendor_email, order_date, expected_delivery_date, actual_delivery_date, items, subtotal, tax_amount, shipping_cost, discount_amount, total_amount, status, approved_by, approved_at, received_by, received_at, receiving_notes, invoice_number, invoice_attached, created_at, updated_at, created_by, deleted_at) FROM stdin;
\.


--
-- Data for Name: push_notifications; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.push_notifications (id, tenant_id, user_id, campaign_id, title, body, icon_url, image_url, action_url, deep_link, priority, scheduled_at, sent_at, status, opened_at, clicked_at, device_tokens, fcm_message_id, fcm_response, created_at) FROM stdin;
\.


--
-- Data for Name: recurring_bookings; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.recurring_bookings (id, tenant_id, venue_id, court_id, user_id, frequency, start_date, end_date, start_time, end_time, days_of_week, status, created_at, updated_at, deleted_at) FROM stdin;
\.


--
-- Data for Name: referrals; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.referrals (id, tenant_id, referrer_id, referral_code, referee_id, status, referrer_reward_amount, referee_reward_amount, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: refunds; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.refunds (id, tenant_id, user_id, original_transaction_id, booking_id, refund_amount, refund_reason, refund_notes, refund_method, status, approved_by, approved_at, rejection_reason, processed_at, gateway_refund_id, gateway_response, created_at, updated_at, created_by, deleted_at) FROM stdin;
\.


--
-- Data for Name: revenue_stats; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.revenue_stats (id, tenant_id, stat_date, stat_type, booking_revenue, membership_revenue, equipment_revenue, total_revenue, created_at) FROM stdin;
\.


--
-- Data for Name: scheduled_reports; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.scheduled_reports (id, tenant_id, report_id, schedule_name, frequency, schedule_time, schedule_day_of_week, schedule_day_of_month, recipients, format, is_active, last_run_at, next_run_at, created_at, updated_at, created_by, deleted_at) FROM stdin;
\.


--
-- Data for Name: shift_templates; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.shift_templates (id, tenant_id, venue_id, template_name, description, shift_type, start_time, end_time, break_minutes, required_roles, required_staff_count, is_active, created_at, updated_at, created_by, deleted_at) FROM stdin;
\.


--
-- Data for Name: sms_logs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.sms_logs (id, tenant_id, user_id, campaign_id, phone_number, message_content, sent_at, status, delivery_status, delivered_at, gateway_provider, gateway_message_id, gateway_response, cost, created_at) FROM stdin;
\.


--
-- Data for Name: staff_performance; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.staff_performance (id, tenant_id, user_id, period_month, period_year, bookings_handled, revenue_generated, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: staff_shifts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.staff_shifts (id, tenant_id, venue_id, user_id, shift_date, start_time, end_time, actual_check_in, actual_check_out, status, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: stock_alerts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.stock_alerts (id, tenant_id, equipment_id, alert_type, current_quantity, threshold_quantity, severity, message, status, acknowledged_by, acknowledged_at, resolved_by, resolved_at, resolution_notes, notified_users, last_notified_at, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: subscription_plans; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.subscription_plans (id, name, slug, description, monthly_price, quarterly_price, annual_price, currency, trial_days, max_venues, max_courts_per_venue, max_staff_users, features, is_active, is_public, created_at, updated_at, deleted_at) FROM stdin;
\.


--
-- Data for Name: support_tickets; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.support_tickets (id, tenant_id, user_id, ticket_number, subject, description, category, priority, status, assigned_to, assigned_at, first_response_at, resolved_at, closed_at, sla_due_at, is_sla_breached, satisfaction_rating, satisfaction_comment, attachments, created_at, updated_at, deleted_at) FROM stdin;
\.


--
-- Data for Name: system_health_metrics; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.system_health_metrics (id, metric_name, metric_value, tenant_id, measured_at) FROM stdin;
\.


--
-- Data for Name: tenant_audit_logs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tenant_audit_logs (id, tenant_id, user_id, action, entity_type, entity_id, old_values, new_values, ip_address, created_at) FROM stdin;
\.


--
-- Data for Name: tenant_invoice_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tenant_invoice_items (id, invoice_id, description, quantity, unit_price, total_price, created_at) FROM stdin;
\.


--
-- Data for Name: tenant_invoices; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tenant_invoices (id, tenant_id, subscription_id, invoice_number, invoice_date, due_date, subtotal, tax_amount, total_amount, status, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: tenant_payments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tenant_payments (id, tenant_id, invoice_id, payment_code, amount, payment_method, status, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: tenant_subscriptions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tenant_subscriptions (id, tenant_id, subscription_plan_id, start_date, end_date, amount, currency, status, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: tenant_usage_logs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tenant_usage_logs (id, tenant_id, log_date, bookings_count, api_calls_count, storage_used_mb, created_at) FROM stdin;
\.


--
-- Data for Name: tenants; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tenants (id, name, slug, company_name, company_tax_id, owner_first_name, owner_last_name, owner_email, owner_phone, business_address, business_city, subscription_plan_id, subscription_status, trial_ends_at, subscription_starts_at, max_venues, max_courts_per_venue, max_staff_users, status, created_at, updated_at, deleted_at) FROM stdin;
11111111-1111-1111-1111-111111111111	Demo Tenant	demo-tenant	Demo Sports Company	\N	Nguyễn	Văn A	demo@example.com	+84901234567	\N	Hà Nội	\N	active	\N	\N	5	20	5	active	2025-11-10 21:48:11.094212	2025-11-10 21:48:11.094212	\N
\.


--
-- Data for Name: time_off_requests; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.time_off_requests (id, tenant_id, user_id, request_type, start_date, end_date, reason, attachments, status, approved_by, approved_at, rejection_reason, balance_before, balance_after, created_at, updated_at, deleted_at) FROM stdin;
\.


--
-- Data for Name: tournament_brackets; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tournament_brackets (id, tenant_id, tournament_id, bracket_type, round_number, round_name, bracket_position, participant1_id, participant2_id, match_id, winner_id, winner_advances_to, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: tournament_matches; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tournament_matches (id, tournament_id, round, match_number, participant1_id, participant2_id, court_id, scheduled_date, scheduled_time, winner_id, status, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: tournament_participants; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tournament_participants (id, tournament_id, user_id, registration_status, entry_fee_paid, seed, matches_won, created_at) FROM stdin;
\.


--
-- Data for Name: tournament_photos; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tournament_photos (id, tenant_id, tournament_id, photo_url, thumbnail_url, title, caption, photo_date, category, uploaded_by, display_order, is_featured, created_at, deleted_at) FROM stdin;
\.


--
-- Data for Name: tournaments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tournaments (id, tenant_id, venue_id, name, slug, sport_type, tournament_format, bracket_type, registration_start, registration_end, tournament_start_date, tournament_end_date, max_participants, entry_fee, status, created_at, updated_at, deleted_at) FROM stdin;
\.


--
-- Data for Name: user_roles; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.user_roles (id, tenant_id, user_id, venue_id, role, permissions, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: user_wallets; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.user_wallets (id, tenant_id, user_id, balance, status, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, tenant_id, email, phone, password_hash, first_name, last_name, date_of_birth, gender, skill_level, status, created_at, updated_at, deleted_at) FROM stdin;
a41c5538-00ca-4445-8889-ee0eb8ff06b7	11111111-1111-1111-1111-111111111111	cuongtranhung@gmail.com	+84987654321	$2a$12$v0ARgj9Yh8ZNl2616HoD0O1tgnaWMrQKPsVC2n3YPLXKrjBgGwaSm	Cuong	Tran	\N	\N	\N	active	2025-11-10 22:48:31.101819	2025-11-10 22:54:19.521133	\N
\.


--
-- Data for Name: venue_photos; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.venue_photos (id, tenant_id, venue_id, photo_url, thumbnail_url, original_filename, width, height, file_size_kb, format, title, caption, alt_text, photo_type, tags, is_primary, display_order, is_public, uploaded_by, upload_source, is_approved, approved_by, approved_at, rejection_reason, created_at, updated_at, deleted_at) FROM stdin;
584d04af-43bd-4fbd-9a89-9149ff0f7a45	11111111-1111-1111-1111-111111111111	22222222-2222-2222-2222-222222222222	https://picsum.photos/800/600?random=1	https://picsum.photos/400/300?random=1	\N	\N	\N	\N	\N	Sân Pickleball Indoor	Sân số 1 với hệ thống đèn LED chuyên nghiệp	Court ABC Pickleball Indoor Court 1	court	["indoor", "lighting", "pickleball"]	t	1	t	\N	\N	t	\N	\N	\N	2025-11-10 21:48:11.094212	2025-11-10 21:48:11.094212	\N
32a2e054-e3a4-4786-9159-2b537119be2b	11111111-1111-1111-1111-111111111111	22222222-2222-2222-2222-222222222222	https://picsum.photos/800/600?random=2	https://picsum.photos/400/300?random=2	\N	\N	\N	\N	\N	Khu vực nghỉ ngơi	Phòng chờ thoáng mát với điều hòa	Court ABC Waiting Area	facility	["waiting_area", "air_conditioning"]	f	2	t	\N	\N	t	\N	\N	\N	2025-11-10 21:48:11.094212	2025-11-10 21:48:11.094212	\N
133a1f60-1e62-48ae-afca-eea14dc95977	11111111-1111-1111-1111-111111111111	22222222-2222-2222-2222-222222222222	https://picsum.photos/800/600?random=3	https://picsum.photos/400/300?random=3	\N	\N	\N	\N	\N	Bãi đỗ xe rộng rãi	Bãi đỗ xe miễn phí cho khách hàng	Court ABC Parking Area	exterior	["parking", "exterior"]	f	3	t	\N	\N	t	\N	\N	\N	2025-11-10 21:48:11.094212	2025-11-10 21:48:11.094212	\N
\.


--
-- Data for Name: venue_reviews; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.venue_reviews (id, tenant_id, venue_id, booking_id, guest_booking_id, user_id, reviewer_name, reviewer_email, reviewer_phone, is_verified_booking, verified_at, overall_rating, court_quality_rating, facilities_rating, staff_service_rating, value_for_money_rating, cleanliness_rating, title, comment, pros, cons, photos, would_recommend, visit_date, visit_type, status, moderation_reason, moderated_at, moderated_by, is_flagged, flag_count, flag_reasons, venue_response, venue_responded_at, venue_responded_by, helpful_count, not_helpful_count, display_priority, is_featured, featured_until, created_at, updated_at, deleted_at) FROM stdin;
774c07a3-8fa9-4f98-91fe-c9f534fe097e	11111111-1111-1111-1111-111111111111	22222222-2222-2222-2222-222222222222	\N	66666666-6666-6666-6666-666666666666	\N	Trần Văn B	tranvanb@example.com	+84912345678	t	\N	5	5	5	5	4	5	Sân đẹp, nhân viên thân thiện!	Tôi rất hài lòng với chất lượng sân và dịch vụ tại đây. Sân sạch sẽ, đèn chiếu sáng tốt. Nhân viên nhiệt tình hướng dẫn.	Sân đẹp, sạch sẽ; Đèn chiếu sáng tốt; Nhân viên thân thiện; Giá cả hợp lý	Bãi đỗ xe hơi nhỏ vào cuối tuần	[]	t	2025-11-05	friends	approved	\N	\N	\N	f	0	[]	\N	\N	\N	12	1	0	f	\N	2025-11-10 21:48:11.094212	2025-11-10 21:48:11.094212	\N
ae8930a8-36a2-4536-9e68-c4d52678accb	11111111-1111-1111-1111-111111111111	22222222-2222-2222-2222-222222222222	\N	66666666-6666-6666-6666-666666666666	\N	Nguyễn Thị C	nguyenthic@example.com	+84987654321	f	\N	4	4	4	5	4	4	Sân tốt, giá hơi cao	Chất lượng sân tốt, nhưng giá hơi cao so với các sân khác. Tuy nhiên vị trí thuận tiện nên vẫn đáng để book.	Vị trí thuận tiện; Sân chất lượng; Booking online tiện lợi	Giá hơi cao vào giờ peak	[]	t	2025-10-31	solo	approved	\N	\N	\N	f	0	[]	\N	\N	\N	8	2	0	f	\N	2025-11-10 21:48:11.094212	2025-11-10 21:48:11.094212	\N
\.


--
-- Data for Name: venue_search_logs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.venue_search_logs (id, user_id, session_id, search_term, location_query, latitude, longitude, radius_km, sport_type, date_from, date_to, time_range, price_min, price_max, court_type, facilities, rating_min, instant_booking_only, sort_by, results_count, results_shown, top_results, clicked_venue_id, clicked_position, converted_to_booking, booking_id, device_type, ip_address, searched_at) FROM stdin;
\.


--
-- Data for Name: venue_view_logs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.venue_view_logs (id, tenant_id, venue_id, public_listing_id, user_id, session_id, ip_address, user_agent, device_type, browser, os, country_code, city, latitude, longitude, referrer_url, referrer_domain, landing_page, utm_source, utm_medium, utm_campaign, utm_term, utm_content, time_on_page_seconds, scrolled_percentage, clicked_phone, clicked_directions, clicked_booking, converted_to_booking, booking_id, viewed_at) FROM stdin;
\.


--
-- Data for Name: venues; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.venues (id, tenant_id, name, slug, description, phone, email, address_line1, ward, district, city, latitude, longitude, opening_hours, status, created_at, updated_at, deleted_at, is_publicly_listed, public_listing_id, avg_rating, total_reviews, primary_photo_url) FROM stdin;
22222222-2222-2222-2222-222222222222	11111111-1111-1111-1111-111111111111	Court ABC Pickleball Hà Nội	court-abc-pickleball-ha-noi	Cụm sân Pickleball chuyên nghiệp tại Hà Nội với 6 sân indoor chất lượng cao, đầy đủ tiện nghi.	0901234567	info@courtabc.vn	123 Đường Láng	Phường Láng Thượng	Đống Đa	Hà Nội	21.02850000	105.85420000	{"friday": {"open": "06:00", "close": "22:00"}, "monday": {"open": "06:00", "close": "22:00"}, "sunday": {"open": "06:00", "close": "23:00"}, "tuesday": {"open": "06:00", "close": "22:00"}, "saturday": {"open": "06:00", "close": "23:00"}, "thursday": {"open": "06:00", "close": "22:00"}, "wednesday": {"open": "06:00", "close": "22:00"}}	active	2025-11-10 21:48:11.094212	2025-11-10 21:48:11.094212	\N	t	55555555-5555-5555-5555-555555555555	4.50	2	https://picsum.photos/800/600?random=1
\.


--
-- Data for Name: voucher_usage; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.voucher_usage (id, voucher_id, user_id, booking_id, discount_amount, used_at) FROM stdin;
\.


--
-- Data for Name: vouchers; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.vouchers (id, tenant_id, code, name, discount_type, discount_value, valid_from, valid_to, usage_limit, usage_count, is_active, created_at, updated_at, deleted_at) FROM stdin;
\.


--
-- Data for Name: wallet_transactions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.wallet_transactions (id, wallet_id, transaction_type, amount, balance_before, balance_after, description, created_at) FROM stdin;
\.


--
-- Name: ab_tests ab_tests_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ab_tests
    ADD CONSTRAINT ab_tests_pkey PRIMARY KEY (id);


--
-- Name: ab_tests ab_tests_test_code_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ab_tests
    ADD CONSTRAINT ab_tests_test_code_key UNIQUE (test_code);


--
-- Name: attendance_logs attendance_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attendance_logs
    ADD CONSTRAINT attendance_logs_pkey PRIMARY KEY (id);


--
-- Name: booking_lock_sessions booking_lock_sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.booking_lock_sessions
    ADD CONSTRAINT booking_lock_sessions_pkey PRIMARY KEY (id);


--
-- Name: booking_lock_sessions booking_lock_sessions_session_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.booking_lock_sessions
    ADD CONSTRAINT booking_lock_sessions_session_id_key UNIQUE (session_id);


--
-- Name: booking_locks booking_locks_court_id_booking_date_start_time_end_time_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.booking_locks
    ADD CONSTRAINT booking_locks_court_id_booking_date_start_time_end_time_key UNIQUE (court_id, booking_date, start_time, end_time);


--
-- Name: booking_locks booking_locks_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.booking_locks
    ADD CONSTRAINT booking_locks_pkey PRIMARY KEY (id);


--
-- Name: bookings bookings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bookings
    ADD CONSTRAINT bookings_pkey PRIMARY KEY (id);


--
-- Name: bookings bookings_qr_code_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bookings
    ADD CONSTRAINT bookings_qr_code_key UNIQUE (qr_code);


--
-- Name: certificates certificates_certificate_number_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.certificates
    ADD CONSTRAINT certificates_certificate_number_key UNIQUE (certificate_number);


--
-- Name: certificates certificates_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.certificates
    ADD CONSTRAINT certificates_pkey PRIMARY KEY (id);


--
-- Name: commissions commissions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.commissions
    ADD CONSTRAINT commissions_pkey PRIMARY KEY (id);


--
-- Name: court_utilization_stats court_utilization_stats_court_id_stat_date_hour_of_day_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.court_utilization_stats
    ADD CONSTRAINT court_utilization_stats_court_id_stat_date_hour_of_day_key UNIQUE (court_id, stat_date, hour_of_day);


--
-- Name: court_utilization_stats court_utilization_stats_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.court_utilization_stats
    ADD CONSTRAINT court_utilization_stats_pkey PRIMARY KEY (id);


--
-- Name: courts courts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.courts
    ADD CONSTRAINT courts_pkey PRIMARY KEY (id);


--
-- Name: custom_reports custom_reports_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.custom_reports
    ADD CONSTRAINT custom_reports_pkey PRIMARY KEY (id);


--
-- Name: customer_communications customer_communications_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.customer_communications
    ADD CONSTRAINT customer_communications_pkey PRIMARY KEY (id);


--
-- Name: customer_lifetime_value customer_lifetime_value_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.customer_lifetime_value
    ADD CONSTRAINT customer_lifetime_value_pkey PRIMARY KEY (id);


--
-- Name: customer_lifetime_value customer_lifetime_value_user_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.customer_lifetime_value
    ADD CONSTRAINT customer_lifetime_value_user_id_key UNIQUE (user_id);


--
-- Name: customer_segment_members customer_segment_members_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.customer_segment_members
    ADD CONSTRAINT customer_segment_members_pkey PRIMARY KEY (id);


--
-- Name: customer_segment_members customer_segment_members_segment_id_user_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.customer_segment_members
    ADD CONSTRAINT customer_segment_members_segment_id_user_id_key UNIQUE (segment_id, user_id);


--
-- Name: customer_segments customer_segments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.customer_segments
    ADD CONSTRAINT customer_segments_pkey PRIMARY KEY (id);


--
-- Name: customer_timeline customer_timeline_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.customer_timeline
    ADD CONSTRAINT customer_timeline_pkey PRIMARY KEY (id);


--
-- Name: debt_management debt_management_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.debt_management
    ADD CONSTRAINT debt_management_pkey PRIMARY KEY (id);


--
-- Name: email_templates email_templates_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.email_templates
    ADD CONSTRAINT email_templates_pkey PRIMARY KEY (id);


--
-- Name: email_templates email_templates_template_code_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.email_templates
    ADD CONSTRAINT email_templates_template_code_key UNIQUE (template_code);


--
-- Name: equipment_maintenance equipment_maintenance_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.equipment_maintenance
    ADD CONSTRAINT equipment_maintenance_pkey PRIMARY KEY (id);


--
-- Name: equipment equipment_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.equipment
    ADD CONSTRAINT equipment_pkey PRIMARY KEY (id);


--
-- Name: equipment_rentals equipment_rentals_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.equipment_rentals
    ADD CONSTRAINT equipment_rentals_pkey PRIMARY KEY (id);


--
-- Name: guest_bookings guest_bookings_booking_code_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.guest_bookings
    ADD CONSTRAINT guest_bookings_booking_code_key UNIQUE (booking_code);


--
-- Name: guest_bookings guest_bookings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.guest_bookings
    ADD CONSTRAINT guest_bookings_pkey PRIMARY KEY (id);


--
-- Name: guest_passes guest_passes_pass_code_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.guest_passes
    ADD CONSTRAINT guest_passes_pass_code_key UNIQUE (pass_code);


--
-- Name: guest_passes guest_passes_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.guest_passes
    ADD CONSTRAINT guest_passes_pkey PRIMARY KEY (id);


--
-- Name: inventory_counts inventory_counts_count_number_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.inventory_counts
    ADD CONSTRAINT inventory_counts_count_number_key UNIQUE (count_number);


--
-- Name: inventory_counts inventory_counts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.inventory_counts
    ADD CONSTRAINT inventory_counts_pkey PRIMARY KEY (id);


--
-- Name: inventory_transactions inventory_transactions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.inventory_transactions
    ADD CONSTRAINT inventory_transactions_pkey PRIMARY KEY (id);


--
-- Name: invoice_items invoice_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.invoice_items
    ADD CONSTRAINT invoice_items_pkey PRIMARY KEY (id);


--
-- Name: invoices invoices_invoice_number_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.invoices
    ADD CONSTRAINT invoices_invoice_number_key UNIQUE (invoice_number);


--
-- Name: invoices invoices_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.invoices
    ADD CONSTRAINT invoices_pkey PRIMARY KEY (id);


--
-- Name: loyalty_point_transactions loyalty_point_transactions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.loyalty_point_transactions
    ADD CONSTRAINT loyalty_point_transactions_pkey PRIMARY KEY (id);


--
-- Name: loyalty_points loyalty_points_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.loyalty_points
    ADD CONSTRAINT loyalty_points_pkey PRIMARY KEY (id);


--
-- Name: loyalty_points loyalty_points_user_id_tenant_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.loyalty_points
    ADD CONSTRAINT loyalty_points_user_id_tenant_id_key UNIQUE (user_id, tenant_id);


--
-- Name: marketing_campaigns marketing_campaigns_campaign_code_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.marketing_campaigns
    ADD CONSTRAINT marketing_campaigns_campaign_code_key UNIQUE (campaign_code);


--
-- Name: marketing_campaigns marketing_campaigns_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.marketing_campaigns
    ADD CONSTRAINT marketing_campaigns_pkey PRIMARY KEY (id);


--
-- Name: match_scores match_scores_match_id_set_number_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.match_scores
    ADD CONSTRAINT match_scores_match_id_set_number_key UNIQUE (match_id, set_number);


--
-- Name: match_scores match_scores_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.match_scores
    ADD CONSTRAINT match_scores_pkey PRIMARY KEY (id);


--
-- Name: membership_freeze_requests membership_freeze_requests_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.membership_freeze_requests
    ADD CONSTRAINT membership_freeze_requests_pkey PRIMARY KEY (id);


--
-- Name: membership_plans membership_plans_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.membership_plans
    ADD CONSTRAINT membership_plans_pkey PRIMARY KEY (id);


--
-- Name: membership_upgrades membership_upgrades_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.membership_upgrades
    ADD CONSTRAINT membership_upgrades_pkey PRIMARY KEY (id);


--
-- Name: membership_usage_logs membership_usage_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.membership_usage_logs
    ADD CONSTRAINT membership_usage_logs_pkey PRIMARY KEY (id);


--
-- Name: memberships memberships_membership_number_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.memberships
    ADD CONSTRAINT memberships_membership_number_key UNIQUE (membership_number);


--
-- Name: memberships memberships_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.memberships
    ADD CONSTRAINT memberships_pkey PRIMARY KEY (id);


--
-- Name: payment_reminders payment_reminders_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payment_reminders
    ADD CONSTRAINT payment_reminders_pkey PRIMARY KEY (id);


--
-- Name: payment_transactions payment_transactions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payment_transactions
    ADD CONSTRAINT payment_transactions_pkey PRIMARY KEY (id);


--
-- Name: payment_transactions payment_transactions_transaction_code_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payment_transactions
    ADD CONSTRAINT payment_transactions_transaction_code_key UNIQUE (transaction_code);


--
-- Name: payroll payroll_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payroll
    ADD CONSTRAINT payroll_pkey PRIMARY KEY (id);


--
-- Name: payroll payroll_user_id_payroll_period_start_payroll_period_end_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payroll
    ADD CONSTRAINT payroll_user_id_payroll_period_start_payroll_period_end_key UNIQUE (user_id, payroll_period_start, payroll_period_end);


--
-- Name: pricing_rules pricing_rules_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pricing_rules
    ADD CONSTRAINT pricing_rules_pkey PRIMARY KEY (id);


--
-- Name: public_court_availability public_court_availability_court_id_available_date_time_slot_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.public_court_availability
    ADD CONSTRAINT public_court_availability_court_id_available_date_time_slot_key UNIQUE (court_id, available_date, time_slot);


--
-- Name: public_court_availability public_court_availability_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.public_court_availability
    ADD CONSTRAINT public_court_availability_pkey PRIMARY KEY (id);


--
-- Name: public_venue_listings public_venue_listings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.public_venue_listings
    ADD CONSTRAINT public_venue_listings_pkey PRIMARY KEY (id);


--
-- Name: public_venue_listings public_venue_listings_slug_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.public_venue_listings
    ADD CONSTRAINT public_venue_listings_slug_key UNIQUE (slug);


--
-- Name: public_venue_listings public_venue_listings_venue_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.public_venue_listings
    ADD CONSTRAINT public_venue_listings_venue_id_key UNIQUE (venue_id);


--
-- Name: purchase_orders purchase_orders_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.purchase_orders
    ADD CONSTRAINT purchase_orders_pkey PRIMARY KEY (id);


--
-- Name: purchase_orders purchase_orders_po_number_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.purchase_orders
    ADD CONSTRAINT purchase_orders_po_number_key UNIQUE (po_number);


--
-- Name: push_notifications push_notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.push_notifications
    ADD CONSTRAINT push_notifications_pkey PRIMARY KEY (id);


--
-- Name: recurring_bookings recurring_bookings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.recurring_bookings
    ADD CONSTRAINT recurring_bookings_pkey PRIMARY KEY (id);


--
-- Name: referrals referrals_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.referrals
    ADD CONSTRAINT referrals_pkey PRIMARY KEY (id);


--
-- Name: referrals referrals_referral_code_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.referrals
    ADD CONSTRAINT referrals_referral_code_key UNIQUE (referral_code);


--
-- Name: refunds refunds_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.refunds
    ADD CONSTRAINT refunds_pkey PRIMARY KEY (id);


--
-- Name: revenue_stats revenue_stats_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.revenue_stats
    ADD CONSTRAINT revenue_stats_pkey PRIMARY KEY (id);


--
-- Name: revenue_stats revenue_stats_tenant_id_stat_date_stat_type_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.revenue_stats
    ADD CONSTRAINT revenue_stats_tenant_id_stat_date_stat_type_key UNIQUE (tenant_id, stat_date, stat_type);


--
-- Name: scheduled_reports scheduled_reports_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.scheduled_reports
    ADD CONSTRAINT scheduled_reports_pkey PRIMARY KEY (id);


--
-- Name: shift_templates shift_templates_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shift_templates
    ADD CONSTRAINT shift_templates_pkey PRIMARY KEY (id);


--
-- Name: sms_logs sms_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sms_logs
    ADD CONSTRAINT sms_logs_pkey PRIMARY KEY (id);


--
-- Name: staff_performance staff_performance_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.staff_performance
    ADD CONSTRAINT staff_performance_pkey PRIMARY KEY (id);


--
-- Name: staff_performance staff_performance_user_id_period_month_period_year_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.staff_performance
    ADD CONSTRAINT staff_performance_user_id_period_month_period_year_key UNIQUE (user_id, period_month, period_year);


--
-- Name: staff_shifts staff_shifts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.staff_shifts
    ADD CONSTRAINT staff_shifts_pkey PRIMARY KEY (id);


--
-- Name: stock_alerts stock_alerts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stock_alerts
    ADD CONSTRAINT stock_alerts_pkey PRIMARY KEY (id);


--
-- Name: subscription_plans subscription_plans_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.subscription_plans
    ADD CONSTRAINT subscription_plans_pkey PRIMARY KEY (id);


--
-- Name: subscription_plans subscription_plans_slug_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.subscription_plans
    ADD CONSTRAINT subscription_plans_slug_key UNIQUE (slug);


--
-- Name: support_tickets support_tickets_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.support_tickets
    ADD CONSTRAINT support_tickets_pkey PRIMARY KEY (id);


--
-- Name: support_tickets support_tickets_ticket_number_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.support_tickets
    ADD CONSTRAINT support_tickets_ticket_number_key UNIQUE (ticket_number);


--
-- Name: system_health_metrics system_health_metrics_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.system_health_metrics
    ADD CONSTRAINT system_health_metrics_pkey PRIMARY KEY (id);


--
-- Name: tenant_audit_logs tenant_audit_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tenant_audit_logs
    ADD CONSTRAINT tenant_audit_logs_pkey PRIMARY KEY (id);


--
-- Name: tenant_invoice_items tenant_invoice_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tenant_invoice_items
    ADD CONSTRAINT tenant_invoice_items_pkey PRIMARY KEY (id);


--
-- Name: tenant_invoices tenant_invoices_invoice_number_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tenant_invoices
    ADD CONSTRAINT tenant_invoices_invoice_number_key UNIQUE (invoice_number);


--
-- Name: tenant_invoices tenant_invoices_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tenant_invoices
    ADD CONSTRAINT tenant_invoices_pkey PRIMARY KEY (id);


--
-- Name: tenant_payments tenant_payments_payment_code_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tenant_payments
    ADD CONSTRAINT tenant_payments_payment_code_key UNIQUE (payment_code);


--
-- Name: tenant_payments tenant_payments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tenant_payments
    ADD CONSTRAINT tenant_payments_pkey PRIMARY KEY (id);


--
-- Name: tenant_subscriptions tenant_subscriptions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tenant_subscriptions
    ADD CONSTRAINT tenant_subscriptions_pkey PRIMARY KEY (id);


--
-- Name: tenant_usage_logs tenant_usage_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tenant_usage_logs
    ADD CONSTRAINT tenant_usage_logs_pkey PRIMARY KEY (id);


--
-- Name: tenant_usage_logs tenant_usage_logs_tenant_id_log_date_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tenant_usage_logs
    ADD CONSTRAINT tenant_usage_logs_tenant_id_log_date_key UNIQUE (tenant_id, log_date);


--
-- Name: tenants tenants_owner_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tenants
    ADD CONSTRAINT tenants_owner_email_key UNIQUE (owner_email);


--
-- Name: tenants tenants_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tenants
    ADD CONSTRAINT tenants_pkey PRIMARY KEY (id);


--
-- Name: tenants tenants_slug_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tenants
    ADD CONSTRAINT tenants_slug_key UNIQUE (slug);


--
-- Name: time_off_requests time_off_requests_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.time_off_requests
    ADD CONSTRAINT time_off_requests_pkey PRIMARY KEY (id);


--
-- Name: tournament_brackets tournament_brackets_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tournament_brackets
    ADD CONSTRAINT tournament_brackets_pkey PRIMARY KEY (id);


--
-- Name: tournament_matches tournament_matches_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tournament_matches
    ADD CONSTRAINT tournament_matches_pkey PRIMARY KEY (id);


--
-- Name: tournament_participants tournament_participants_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tournament_participants
    ADD CONSTRAINT tournament_participants_pkey PRIMARY KEY (id);


--
-- Name: tournament_participants tournament_participants_tournament_id_user_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tournament_participants
    ADD CONSTRAINT tournament_participants_tournament_id_user_id_key UNIQUE (tournament_id, user_id);


--
-- Name: tournament_photos tournament_photos_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tournament_photos
    ADD CONSTRAINT tournament_photos_pkey PRIMARY KEY (id);


--
-- Name: tournaments tournaments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tournaments
    ADD CONSTRAINT tournaments_pkey PRIMARY KEY (id);


--
-- Name: user_roles user_roles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_roles
    ADD CONSTRAINT user_roles_pkey PRIMARY KEY (id);


--
-- Name: user_roles user_roles_user_id_venue_id_role_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_roles
    ADD CONSTRAINT user_roles_user_id_venue_id_role_key UNIQUE (user_id, venue_id, role);


--
-- Name: user_wallets user_wallets_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_wallets
    ADD CONSTRAINT user_wallets_pkey PRIMARY KEY (id);


--
-- Name: user_wallets user_wallets_user_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_wallets
    ADD CONSTRAINT user_wallets_user_id_key UNIQUE (user_id);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: users users_tenant_id_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_tenant_id_email_key UNIQUE (tenant_id, email);


--
-- Name: venue_photos venue_photos_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.venue_photos
    ADD CONSTRAINT venue_photos_pkey PRIMARY KEY (id);


--
-- Name: venue_reviews venue_reviews_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.venue_reviews
    ADD CONSTRAINT venue_reviews_pkey PRIMARY KEY (id);


--
-- Name: venue_search_logs venue_search_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.venue_search_logs
    ADD CONSTRAINT venue_search_logs_pkey PRIMARY KEY (id);


--
-- Name: venue_view_logs venue_view_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.venue_view_logs
    ADD CONSTRAINT venue_view_logs_pkey PRIMARY KEY (id);


--
-- Name: venues venues_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.venues
    ADD CONSTRAINT venues_pkey PRIMARY KEY (id);


--
-- Name: venues venues_tenant_id_slug_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.venues
    ADD CONSTRAINT venues_tenant_id_slug_key UNIQUE (tenant_id, slug);


--
-- Name: voucher_usage voucher_usage_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.voucher_usage
    ADD CONSTRAINT voucher_usage_pkey PRIMARY KEY (id);


--
-- Name: vouchers vouchers_code_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vouchers
    ADD CONSTRAINT vouchers_code_key UNIQUE (code);


--
-- Name: vouchers vouchers_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vouchers
    ADD CONSTRAINT vouchers_pkey PRIMARY KEY (id);


--
-- Name: wallet_transactions wallet_transactions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wallet_transactions
    ADD CONSTRAINT wallet_transactions_pkey PRIMARY KEY (id);


--
-- Name: idx_ab_tests_dates; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_ab_tests_dates ON public.ab_tests USING btree (start_date, end_date);


--
-- Name: idx_ab_tests_tenant; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_ab_tests_tenant ON public.ab_tests USING btree (tenant_id, status);


--
-- Name: idx_attendance_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_attendance_date ON public.attendance_logs USING btree (log_date);


--
-- Name: idx_attendance_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_attendance_user ON public.attendance_logs USING btree (user_id, log_date);


--
-- Name: idx_audit_tenant; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_audit_tenant ON public.tenant_audit_logs USING btree (tenant_id, created_at DESC);


--
-- Name: idx_availability_court_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_availability_court_date ON public.public_court_availability USING btree (court_id, available_date, time_slot);


--
-- Name: idx_availability_date_range; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_availability_date_range ON public.public_court_availability USING btree (available_date, time_slot);


--
-- Name: idx_availability_expired_locks; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_availability_expired_locks ON public.public_court_availability USING btree (is_locked, locked_until) WHERE (is_locked = true);


--
-- Name: idx_availability_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_availability_status ON public.public_court_availability USING btree (status, available_date) WHERE ((status)::text = 'available'::text);


--
-- Name: idx_availability_tenant; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_availability_tenant ON public.public_court_availability USING btree (tenant_id);


--
-- Name: idx_availability_venue_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_availability_venue_date ON public.public_court_availability USING btree (venue_id, available_date, time_slot);


--
-- Name: idx_booking_locks_expires; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_booking_locks_expires ON public.booking_locks USING btree (expires_at);


--
-- Name: idx_bookings_court_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_bookings_court_date ON public.bookings USING btree (court_id, booking_date);


--
-- Name: idx_bookings_public_source; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_bookings_public_source ON public.bookings USING btree (venue_id, is_public_booking, booking_date) WHERE (is_public_booking = true);


--
-- Name: idx_bookings_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_bookings_status ON public.bookings USING btree (status);


--
-- Name: idx_bookings_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_bookings_user ON public.bookings USING btree (user_id);


--
-- Name: idx_brackets_tournament; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_brackets_tournament ON public.tournament_brackets USING btree (tournament_id, round_number);


--
-- Name: idx_campaigns_dates; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_campaigns_dates ON public.marketing_campaigns USING btree (start_date, end_date);


--
-- Name: idx_campaigns_tenant; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_campaigns_tenant ON public.marketing_campaigns USING btree (tenant_id, status);


--
-- Name: idx_certificates_number; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX idx_certificates_number ON public.certificates USING btree (certificate_number);


--
-- Name: idx_certificates_participant; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_certificates_participant ON public.certificates USING btree (participant_id);


--
-- Name: idx_certificates_tournament; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_certificates_tournament ON public.certificates USING btree (tournament_id);


--
-- Name: idx_clv_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_clv_user ON public.customer_lifetime_value USING btree (user_id);


--
-- Name: idx_commissions_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_commissions_status ON public.commissions USING btree (status);


--
-- Name: idx_commissions_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_commissions_user ON public.commissions USING btree (user_id, commission_period_start);


--
-- Name: idx_comms_type; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_comms_type ON public.customer_communications USING btree (communication_type, status);


--
-- Name: idx_comms_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_comms_user ON public.customer_communications USING btree (user_id, created_at DESC);


--
-- Name: idx_courts_publicly_bookable; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_courts_publicly_bookable ON public.courts USING btree (venue_id, is_publicly_bookable) WHERE ((is_publicly_bookable = true) AND (deleted_at IS NULL));


--
-- Name: idx_courts_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_courts_status ON public.courts USING btree (status);


--
-- Name: idx_courts_venue; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_courts_venue ON public.courts USING btree (venue_id);


--
-- Name: idx_custom_reports_tenant; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_custom_reports_tenant ON public.custom_reports USING btree (tenant_id, created_at DESC);


--
-- Name: idx_debt_due_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_debt_due_date ON public.debt_management USING btree (due_date, status);


--
-- Name: idx_debt_overdue; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_debt_overdue ON public.debt_management USING btree (is_overdue, remaining_amount) WHERE (is_overdue = true);


--
-- Name: idx_debt_tenant; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_debt_tenant ON public.debt_management USING btree (tenant_id, status);


--
-- Name: idx_debt_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_debt_user ON public.debt_management USING btree (user_id, status);


--
-- Name: idx_email_templates_code; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX idx_email_templates_code ON public.email_templates USING btree (template_code);


--
-- Name: idx_email_templates_tenant; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_email_templates_tenant ON public.email_templates USING btree (tenant_id, is_active);


--
-- Name: idx_equip_maint_equipment; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_equip_maint_equipment ON public.equipment_maintenance USING btree (equipment_id, completed_date DESC);


--
-- Name: idx_equipment_venue; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_equipment_venue ON public.equipment USING btree (venue_id);


--
-- Name: idx_fin_reports_tenant_month; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX idx_fin_reports_tenant_month ON public.financial_reports USING btree (tenant_id, report_month);


--
-- Name: idx_freeze_dates; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_freeze_dates ON public.membership_freeze_requests USING btree (freeze_start_date, freeze_end_date);


--
-- Name: idx_freeze_membership; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_freeze_membership ON public.membership_freeze_requests USING btree (membership_id, status);


--
-- Name: idx_guest_bookings_code; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_guest_bookings_code ON public.guest_bookings USING btree (booking_code);


--
-- Name: idx_guest_bookings_court_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_guest_bookings_court_date ON public.guest_bookings USING btree (court_id, booking_date);


--
-- Name: idx_guest_bookings_guest_email; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_guest_bookings_guest_email ON public.guest_bookings USING btree (guest_email);


--
-- Name: idx_guest_bookings_guest_phone; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_guest_bookings_guest_phone ON public.guest_bookings USING btree (guest_phone);


--
-- Name: idx_guest_bookings_pending_approval; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_guest_bookings_pending_approval ON public.guest_bookings USING btree (venue_id, status, created_at) WHERE (((status)::text = 'pending'::text) AND (requires_approval = true));


--
-- Name: idx_guest_bookings_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_guest_bookings_status ON public.guest_bookings USING btree (status, booking_date);


--
-- Name: idx_guest_bookings_tenant; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_guest_bookings_tenant ON public.guest_bookings USING btree (tenant_id);


--
-- Name: idx_guest_bookings_upcoming; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_guest_bookings_upcoming ON public.guest_bookings USING btree (venue_id, booking_date, start_time) WHERE ((status)::text = ANY ((ARRAY['confirmed'::character varying, 'checked_in'::character varying])::text[]));


--
-- Name: idx_guest_bookings_venue_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_guest_bookings_venue_date ON public.guest_bookings USING btree (venue_id, booking_date, status);


--
-- Name: idx_guest_passes_code; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_guest_passes_code ON public.guest_passes USING btree (pass_code);


--
-- Name: idx_guest_passes_membership; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_guest_passes_membership ON public.guest_passes USING btree (membership_id);


--
-- Name: idx_guest_passes_validity; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_guest_passes_validity ON public.guest_passes USING btree (valid_to, status);


--
-- Name: idx_health_measured; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_health_measured ON public.system_health_metrics USING btree (measured_at DESC);


--
-- Name: idx_inv_counts_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_inv_counts_date ON public.inventory_counts USING btree (count_date DESC);


--
-- Name: idx_inv_counts_number; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX idx_inv_counts_number ON public.inventory_counts USING btree (count_number);


--
-- Name: idx_inv_trans_equipment; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_inv_trans_equipment ON public.inventory_transactions USING btree (equipment_id);


--
-- Name: idx_invoice_items_invoice; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_invoice_items_invoice ON public.invoice_items USING btree (invoice_id);


--
-- Name: idx_invoices_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_invoices_user ON public.invoices USING btree (user_id);


--
-- Name: idx_lock_sessions_active; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_lock_sessions_active ON public.booking_lock_sessions USING btree (is_active, expires_at) WHERE (is_active = true);


--
-- Name: idx_lock_sessions_expired; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_lock_sessions_expired ON public.booking_lock_sessions USING btree (is_active, expires_at) WHERE (is_active = true);


--
-- Name: idx_lock_sessions_session; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_lock_sessions_session ON public.booking_lock_sessions USING btree (session_id);


--
-- Name: idx_loyalty_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_loyalty_user ON public.loyalty_points USING btree (user_id);


--
-- Name: idx_match_scores_match; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_match_scores_match ON public.match_scores USING btree (match_id, set_number);


--
-- Name: idx_matches_tournament; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_matches_tournament ON public.tournament_matches USING btree (tournament_id);


--
-- Name: idx_membership_plans_venue; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_membership_plans_venue ON public.membership_plans USING btree (venue_id);


--
-- Name: idx_memberships_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_memberships_user ON public.memberships USING btree (user_id);


--
-- Name: idx_participants_tournament; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_participants_tournament ON public.tournament_participants USING btree (tournament_id);


--
-- Name: idx_payment_reminders_debt; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_payment_reminders_debt ON public.payment_reminders USING btree (debt_id);


--
-- Name: idx_payment_reminders_scheduled; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_payment_reminders_scheduled ON public.payment_reminders USING btree (scheduled_at, status);


--
-- Name: idx_payments_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_payments_status ON public.payment_transactions USING btree (status);


--
-- Name: idx_payments_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_payments_user ON public.payment_transactions USING btree (user_id);


--
-- Name: idx_payroll_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_payroll_status ON public.payroll USING btree (payment_status, payment_date);


--
-- Name: idx_payroll_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_payroll_user ON public.payroll USING btree (user_id, payroll_period_start);


--
-- Name: idx_performance_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_performance_user ON public.staff_performance USING btree (user_id);


--
-- Name: idx_po_number; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX idx_po_number ON public.purchase_orders USING btree (po_number);


--
-- Name: idx_po_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_po_status ON public.purchase_orders USING btree (status);


--
-- Name: idx_po_tenant; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_po_tenant ON public.purchase_orders USING btree (tenant_id, order_date DESC);


--
-- Name: idx_point_trans_loyalty; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_point_trans_loyalty ON public.loyalty_point_transactions USING btree (loyalty_points_id);


--
-- Name: idx_pricing_venue; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_pricing_venue ON public.pricing_rules USING btree (venue_id);


--
-- Name: idx_public_listings_featured; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_public_listings_featured ON public.public_venue_listings USING btree (is_featured, featured_position) WHERE (is_featured = true);


--
-- Name: idx_public_listings_published; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_public_listings_published ON public.public_venue_listings USING btree (is_published, published_at DESC) WHERE ((is_published = true) AND (deleted_at IS NULL));


--
-- Name: idx_public_listings_rating; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_public_listings_rating ON public.public_venue_listings USING btree (avg_rating DESC) WHERE ((is_published = true) AND (deleted_at IS NULL));


--
-- Name: idx_public_listings_slug; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_public_listings_slug ON public.public_venue_listings USING btree (slug) WHERE (deleted_at IS NULL);


--
-- Name: idx_public_listings_tenant; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_public_listings_tenant ON public.public_venue_listings USING btree (tenant_id);


--
-- Name: idx_push_campaign; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_push_campaign ON public.push_notifications USING btree (campaign_id);


--
-- Name: idx_push_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_push_user ON public.push_notifications USING btree (user_id, sent_at DESC);


--
-- Name: idx_recurring_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_recurring_user ON public.recurring_bookings USING btree (user_id);


--
-- Name: idx_referrals_referrer; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_referrals_referrer ON public.referrals USING btree (referrer_id);


--
-- Name: idx_refunds_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_refunds_status ON public.refunds USING btree (status, created_at);


--
-- Name: idx_refunds_transaction; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_refunds_transaction ON public.refunds USING btree (original_transaction_id);


--
-- Name: idx_refunds_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_refunds_user ON public.refunds USING btree (user_id, status);


--
-- Name: idx_rentals_equipment; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_rentals_equipment ON public.equipment_rentals USING btree (equipment_id);


--
-- Name: idx_revenue_stats_tenant; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_revenue_stats_tenant ON public.revenue_stats USING btree (tenant_id, stat_date);


--
-- Name: idx_sched_reports_next_run; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_sched_reports_next_run ON public.scheduled_reports USING btree (next_run_at, is_active);


--
-- Name: idx_search_logs_conversion; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_search_logs_conversion ON public.venue_search_logs USING btree (converted_to_booking) WHERE (converted_to_booking = true);


--
-- Name: idx_search_logs_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_search_logs_date ON public.venue_search_logs USING btree (searched_at DESC);


--
-- Name: idx_search_logs_session; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_search_logs_session ON public.venue_search_logs USING btree (session_id);


--
-- Name: idx_search_logs_zero_results; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_search_logs_zero_results ON public.venue_search_logs USING btree (results_count) WHERE (results_count = 0);


--
-- Name: idx_segment_members_segment; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_segment_members_segment ON public.customer_segment_members USING btree (segment_id);


--
-- Name: idx_segments_tenant; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_segments_tenant ON public.customer_segments USING btree (tenant_id);


--
-- Name: idx_shift_templates_tenant; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_shift_templates_tenant ON public.shift_templates USING btree (tenant_id, is_active);


--
-- Name: idx_shifts_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_shifts_user ON public.staff_shifts USING btree (user_id, shift_date);


--
-- Name: idx_sms_logs_campaign; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_sms_logs_campaign ON public.sms_logs USING btree (campaign_id);


--
-- Name: idx_sms_logs_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_sms_logs_user ON public.sms_logs USING btree (user_id, sent_at DESC);


--
-- Name: idx_stock_alerts_equipment; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_stock_alerts_equipment ON public.stock_alerts USING btree (equipment_id, status);


--
-- Name: idx_stock_alerts_severity; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_stock_alerts_severity ON public.stock_alerts USING btree (severity, status);


--
-- Name: idx_subscription_plans_active; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_subscription_plans_active ON public.subscription_plans USING btree (is_active);


--
-- Name: idx_tenant_invoices_tenant; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_tenant_invoices_tenant ON public.tenant_invoices USING btree (tenant_id);


--
-- Name: idx_tenant_items_invoice; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_tenant_items_invoice ON public.tenant_invoice_items USING btree (invoice_id);


--
-- Name: idx_tenant_payments_tenant; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_tenant_payments_tenant ON public.tenant_payments USING btree (tenant_id);


--
-- Name: idx_tenant_subs_tenant; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_tenant_subs_tenant ON public.tenant_subscriptions USING btree (tenant_id);


--
-- Name: idx_tenants_email; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_tenants_email ON public.tenants USING btree (owner_email);


--
-- Name: idx_tenants_slug; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_tenants_slug ON public.tenants USING btree (slug) WHERE (deleted_at IS NULL);


--
-- Name: idx_tickets_assigned; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_tickets_assigned ON public.support_tickets USING btree (assigned_to, status);


--
-- Name: idx_tickets_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_tickets_status ON public.support_tickets USING btree (status, priority, created_at);


--
-- Name: idx_tickets_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_tickets_user ON public.support_tickets USING btree (user_id, status);


--
-- Name: idx_time_off_dates; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_time_off_dates ON public.time_off_requests USING btree (start_date, end_date);


--
-- Name: idx_time_off_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_time_off_user ON public.time_off_requests USING btree (user_id, status);


--
-- Name: idx_timeline_type; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_timeline_type ON public.customer_timeline USING btree (event_type, created_at DESC);


--
-- Name: idx_timeline_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_timeline_user ON public.customer_timeline USING btree (user_id, created_at DESC);


--
-- Name: idx_tournament_photos_tournament; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_tournament_photos_tournament ON public.tournament_photos USING btree (tournament_id, display_order);


--
-- Name: idx_tournaments_venue; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_tournaments_venue ON public.tournaments USING btree (venue_id);


--
-- Name: idx_upgrades_from_plan; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_upgrades_from_plan ON public.membership_upgrades USING btree (from_plan_id);


--
-- Name: idx_upgrades_to_plan; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_upgrades_to_plan ON public.membership_upgrades USING btree (to_plan_id);


--
-- Name: idx_upgrades_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_upgrades_user ON public.membership_upgrades USING btree (user_id, upgrade_date);


--
-- Name: idx_usage_logs_membership; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_usage_logs_membership ON public.membership_usage_logs USING btree (membership_id);


--
-- Name: idx_usage_logs_tenant; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_usage_logs_tenant ON public.tenant_usage_logs USING btree (tenant_id, log_date);


--
-- Name: idx_user_roles_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_user_roles_user ON public.user_roles USING btree (user_id);


--
-- Name: idx_users_email; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_users_email ON public.users USING btree (tenant_id, email);


--
-- Name: idx_users_tenant; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_users_tenant ON public.users USING btree (tenant_id);


--
-- Name: idx_utilization_court; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_utilization_court ON public.court_utilization_stats USING btree (court_id, stat_date);


--
-- Name: idx_venue_photos_primary; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_venue_photos_primary ON public.venue_photos USING btree (venue_id, is_primary) WHERE ((is_primary = true) AND (deleted_at IS NULL));


--
-- Name: idx_venue_photos_tenant; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_venue_photos_tenant ON public.venue_photos USING btree (tenant_id);


--
-- Name: idx_venue_photos_unique_primary; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX idx_venue_photos_unique_primary ON public.venue_photos USING btree (venue_id, is_primary) WHERE ((is_primary = true) AND (deleted_at IS NULL));


--
-- Name: idx_venue_photos_venue; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_venue_photos_venue ON public.venue_photos USING btree (venue_id, display_order);


--
-- Name: idx_venue_reviews_pending; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_venue_reviews_pending ON public.venue_reviews USING btree (tenant_id, status, created_at) WHERE ((status)::text = 'pending'::text);


--
-- Name: idx_venue_reviews_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_venue_reviews_status ON public.venue_reviews USING btree (status, created_at);


--
-- Name: idx_venue_reviews_tenant; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_venue_reviews_tenant ON public.venue_reviews USING btree (tenant_id);


--
-- Name: idx_venue_reviews_venue; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_venue_reviews_venue ON public.venue_reviews USING btree (venue_id, created_at DESC);


--
-- Name: idx_venue_reviews_venue_approved; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_venue_reviews_venue_approved ON public.venue_reviews USING btree (venue_id, overall_rating DESC, created_at DESC) WHERE (((status)::text = 'approved'::text) AND (deleted_at IS NULL));


--
-- Name: idx_venue_view_logs_conversion; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_venue_view_logs_conversion ON public.venue_view_logs USING btree (venue_id, converted_to_booking) WHERE (converted_to_booking = true);


--
-- Name: idx_venue_view_logs_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_venue_view_logs_date ON public.venue_view_logs USING btree (viewed_at);


--
-- Name: idx_venue_view_logs_session; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_venue_view_logs_session ON public.venue_view_logs USING btree (session_id);


--
-- Name: idx_venue_view_logs_tenant; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_venue_view_logs_tenant ON public.venue_view_logs USING btree (tenant_id, viewed_at DESC);


--
-- Name: idx_venue_view_logs_venue; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_venue_view_logs_venue ON public.venue_view_logs USING btree (venue_id, viewed_at DESC);


--
-- Name: idx_venues_city; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_venues_city ON public.venues USING btree (city);


--
-- Name: idx_venues_public_listed; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_venues_public_listed ON public.venues USING btree (is_publicly_listed, avg_rating DESC) WHERE ((is_publicly_listed = true) AND (deleted_at IS NULL));


--
-- Name: idx_venues_tenant; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_venues_tenant ON public.venues USING btree (tenant_id);


--
-- Name: idx_voucher_usage_voucher; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_voucher_usage_voucher ON public.voucher_usage USING btree (voucher_id);


--
-- Name: idx_vouchers_code; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_vouchers_code ON public.vouchers USING btree (code);


--
-- Name: idx_wallet_trans_wallet; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_wallet_trans_wallet ON public.wallet_transactions USING btree (wallet_id);


--
-- Name: idx_wallets_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_wallets_user ON public.user_wallets USING btree (user_id);


--
-- Name: guest_bookings generate_guest_booking_code; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER generate_guest_booking_code BEFORE INSERT ON public.guest_bookings FOR EACH ROW EXECUTE FUNCTION public.set_guest_booking_code();


--
-- Name: TRIGGER generate_guest_booking_code ON guest_bookings; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TRIGGER generate_guest_booking_code ON public.guest_bookings IS 'Auto-generate booking code if not provided';


--
-- Name: public_court_availability update_availability_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER update_availability_updated_at BEFORE UPDATE ON public.public_court_availability FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: guest_bookings update_guest_bookings_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER update_guest_bookings_updated_at BEFORE UPDATE ON public.guest_bookings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: public_venue_listings update_public_listings_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER update_public_listings_updated_at BEFORE UPDATE ON public.public_venue_listings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: venue_photos update_venue_photos_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER update_venue_photos_updated_at BEFORE UPDATE ON public.venue_photos FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: venue_reviews update_venue_rating_on_review_change; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER update_venue_rating_on_review_change AFTER INSERT OR DELETE OR UPDATE ON public.venue_reviews FOR EACH ROW EXECUTE FUNCTION public.trigger_update_venue_rating();


--
-- Name: TRIGGER update_venue_rating_on_review_change ON venue_reviews; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TRIGGER update_venue_rating_on_review_change ON public.venue_reviews IS 'Update venue rating cache when reviews change';


--
-- Name: venue_reviews update_venue_reviews_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER update_venue_reviews_updated_at BEFORE UPDATE ON public.venue_reviews FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: ab_tests ab_tests_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ab_tests
    ADD CONSTRAINT ab_tests_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- Name: ab_tests ab_tests_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ab_tests
    ADD CONSTRAINT ab_tests_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: attendance_logs attendance_logs_shift_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attendance_logs
    ADD CONSTRAINT attendance_logs_shift_id_fkey FOREIGN KEY (shift_id) REFERENCES public.staff_shifts(id);


--
-- Name: attendance_logs attendance_logs_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attendance_logs
    ADD CONSTRAINT attendance_logs_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: attendance_logs attendance_logs_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attendance_logs
    ADD CONSTRAINT attendance_logs_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: booking_lock_sessions booking_lock_sessions_booking_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.booking_lock_sessions
    ADD CONSTRAINT booking_lock_sessions_booking_id_fkey FOREIGN KEY (booking_id) REFERENCES public.guest_bookings(id);


--
-- Name: booking_lock_sessions booking_lock_sessions_court_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.booking_lock_sessions
    ADD CONSTRAINT booking_lock_sessions_court_id_fkey FOREIGN KEY (court_id) REFERENCES public.courts(id);


--
-- Name: booking_lock_sessions booking_lock_sessions_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.booking_lock_sessions
    ADD CONSTRAINT booking_lock_sessions_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: booking_lock_sessions booking_lock_sessions_venue_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.booking_lock_sessions
    ADD CONSTRAINT booking_lock_sessions_venue_id_fkey FOREIGN KEY (venue_id) REFERENCES public.venues(id);


--
-- Name: booking_locks booking_locks_court_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.booking_locks
    ADD CONSTRAINT booking_locks_court_id_fkey FOREIGN KEY (court_id) REFERENCES public.courts(id);


--
-- Name: booking_locks booking_locks_locked_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.booking_locks
    ADD CONSTRAINT booking_locks_locked_by_fkey FOREIGN KEY (locked_by) REFERENCES public.users(id);


--
-- Name: bookings bookings_court_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bookings
    ADD CONSTRAINT bookings_court_id_fkey FOREIGN KEY (court_id) REFERENCES public.courts(id);


--
-- Name: bookings bookings_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bookings
    ADD CONSTRAINT bookings_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: bookings bookings_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bookings
    ADD CONSTRAINT bookings_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: bookings bookings_venue_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bookings
    ADD CONSTRAINT bookings_venue_id_fkey FOREIGN KEY (venue_id) REFERENCES public.venues(id);


--
-- Name: certificates certificates_participant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.certificates
    ADD CONSTRAINT certificates_participant_id_fkey FOREIGN KEY (participant_id) REFERENCES public.tournament_participants(id);


--
-- Name: certificates certificates_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.certificates
    ADD CONSTRAINT certificates_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: certificates certificates_tournament_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.certificates
    ADD CONSTRAINT certificates_tournament_id_fkey FOREIGN KEY (tournament_id) REFERENCES public.tournaments(id) ON DELETE CASCADE;


--
-- Name: commissions commissions_approved_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.commissions
    ADD CONSTRAINT commissions_approved_by_fkey FOREIGN KEY (approved_by) REFERENCES public.users(id);


--
-- Name: commissions commissions_payroll_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.commissions
    ADD CONSTRAINT commissions_payroll_id_fkey FOREIGN KEY (payroll_id) REFERENCES public.payroll(id);


--
-- Name: commissions commissions_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.commissions
    ADD CONSTRAINT commissions_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: commissions commissions_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.commissions
    ADD CONSTRAINT commissions_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: court_utilization_stats court_utilization_stats_court_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.court_utilization_stats
    ADD CONSTRAINT court_utilization_stats_court_id_fkey FOREIGN KEY (court_id) REFERENCES public.courts(id);


--
-- Name: courts courts_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.courts
    ADD CONSTRAINT courts_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: courts courts_venue_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.courts
    ADD CONSTRAINT courts_venue_id_fkey FOREIGN KEY (venue_id) REFERENCES public.venues(id) ON DELETE CASCADE;


--
-- Name: custom_reports custom_reports_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.custom_reports
    ADD CONSTRAINT custom_reports_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- Name: custom_reports custom_reports_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.custom_reports
    ADD CONSTRAINT custom_reports_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: customer_communications customer_communications_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.customer_communications
    ADD CONSTRAINT customer_communications_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- Name: customer_communications customer_communications_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.customer_communications
    ADD CONSTRAINT customer_communications_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: customer_communications customer_communications_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.customer_communications
    ADD CONSTRAINT customer_communications_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: customer_lifetime_value customer_lifetime_value_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.customer_lifetime_value
    ADD CONSTRAINT customer_lifetime_value_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: customer_lifetime_value customer_lifetime_value_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.customer_lifetime_value
    ADD CONSTRAINT customer_lifetime_value_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: customer_segment_members customer_segment_members_segment_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.customer_segment_members
    ADD CONSTRAINT customer_segment_members_segment_id_fkey FOREIGN KEY (segment_id) REFERENCES public.customer_segments(id) ON DELETE CASCADE;


--
-- Name: customer_segment_members customer_segment_members_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.customer_segment_members
    ADD CONSTRAINT customer_segment_members_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: customer_segments customer_segments_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.customer_segments
    ADD CONSTRAINT customer_segments_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: customer_timeline customer_timeline_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.customer_timeline
    ADD CONSTRAINT customer_timeline_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- Name: customer_timeline customer_timeline_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.customer_timeline
    ADD CONSTRAINT customer_timeline_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: customer_timeline customer_timeline_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.customer_timeline
    ADD CONSTRAINT customer_timeline_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: debt_management debt_management_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.debt_management
    ADD CONSTRAINT debt_management_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- Name: debt_management debt_management_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.debt_management
    ADD CONSTRAINT debt_management_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: debt_management debt_management_updated_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.debt_management
    ADD CONSTRAINT debt_management_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES public.users(id);


--
-- Name: debt_management debt_management_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.debt_management
    ADD CONSTRAINT debt_management_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: email_templates email_templates_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.email_templates
    ADD CONSTRAINT email_templates_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- Name: email_templates email_templates_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.email_templates
    ADD CONSTRAINT email_templates_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: equipment_maintenance equipment_maintenance_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.equipment_maintenance
    ADD CONSTRAINT equipment_maintenance_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- Name: equipment_maintenance equipment_maintenance_equipment_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.equipment_maintenance
    ADD CONSTRAINT equipment_maintenance_equipment_id_fkey FOREIGN KEY (equipment_id) REFERENCES public.equipment(id) ON DELETE CASCADE;


--
-- Name: equipment_maintenance equipment_maintenance_performed_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.equipment_maintenance
    ADD CONSTRAINT equipment_maintenance_performed_by_fkey FOREIGN KEY (performed_by) REFERENCES public.users(id);


--
-- Name: equipment_maintenance equipment_maintenance_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.equipment_maintenance
    ADD CONSTRAINT equipment_maintenance_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: equipment_rentals equipment_rentals_equipment_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.equipment_rentals
    ADD CONSTRAINT equipment_rentals_equipment_id_fkey FOREIGN KEY (equipment_id) REFERENCES public.equipment(id);


--
-- Name: equipment_rentals equipment_rentals_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.equipment_rentals
    ADD CONSTRAINT equipment_rentals_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: equipment equipment_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.equipment
    ADD CONSTRAINT equipment_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: equipment equipment_venue_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.equipment
    ADD CONSTRAINT equipment_venue_id_fkey FOREIGN KEY (venue_id) REFERENCES public.venues(id);


--
-- Name: public_court_availability fk_availability_guest_booking; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.public_court_availability
    ADD CONSTRAINT fk_availability_guest_booking FOREIGN KEY (guest_booking_id) REFERENCES public.guest_bookings(id);


--
-- Name: marketing_campaigns fk_campaigns_template; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.marketing_campaigns
    ADD CONSTRAINT fk_campaigns_template FOREIGN KEY (template_id) REFERENCES public.email_templates(id);


--
-- Name: guest_bookings fk_guest_bookings_review; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.guest_bookings
    ADD CONSTRAINT fk_guest_bookings_review FOREIGN KEY (review_id) REFERENCES public.venue_reviews(id);


--
-- Name: guest_bookings guest_bookings_approved_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.guest_bookings
    ADD CONSTRAINT guest_bookings_approved_by_fkey FOREIGN KEY (approved_by) REFERENCES public.users(id);


--
-- Name: guest_bookings guest_bookings_checked_in_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.guest_bookings
    ADD CONSTRAINT guest_bookings_checked_in_by_fkey FOREIGN KEY (checked_in_by) REFERENCES public.users(id);


--
-- Name: guest_bookings guest_bookings_court_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.guest_bookings
    ADD CONSTRAINT guest_bookings_court_id_fkey FOREIGN KEY (court_id) REFERENCES public.courts(id) ON DELETE RESTRICT;


--
-- Name: guest_bookings guest_bookings_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.guest_bookings
    ADD CONSTRAINT guest_bookings_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- Name: guest_bookings guest_bookings_payment_transaction_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.guest_bookings
    ADD CONSTRAINT guest_bookings_payment_transaction_id_fkey FOREIGN KEY (payment_transaction_id) REFERENCES public.payment_transactions(id);


--
-- Name: guest_bookings guest_bookings_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.guest_bookings
    ADD CONSTRAINT guest_bookings_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: guest_bookings guest_bookings_updated_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.guest_bookings
    ADD CONSTRAINT guest_bookings_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES public.users(id);


--
-- Name: guest_bookings guest_bookings_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.guest_bookings
    ADD CONSTRAINT guest_bookings_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: guest_bookings guest_bookings_venue_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.guest_bookings
    ADD CONSTRAINT guest_bookings_venue_id_fkey FOREIGN KEY (venue_id) REFERENCES public.venues(id) ON DELETE RESTRICT;


--
-- Name: guest_bookings guest_bookings_voucher_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.guest_bookings
    ADD CONSTRAINT guest_bookings_voucher_id_fkey FOREIGN KEY (voucher_id) REFERENCES public.vouchers(id);


--
-- Name: guest_passes guest_passes_membership_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.guest_passes
    ADD CONSTRAINT guest_passes_membership_id_fkey FOREIGN KEY (membership_id) REFERENCES public.memberships(id) ON DELETE CASCADE;


--
-- Name: guest_passes guest_passes_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.guest_passes
    ADD CONSTRAINT guest_passes_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: guest_passes guest_passes_used_for_booking_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.guest_passes
    ADD CONSTRAINT guest_passes_used_for_booking_id_fkey FOREIGN KEY (used_for_booking_id) REFERENCES public.bookings(id);


--
-- Name: guest_passes guest_passes_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.guest_passes
    ADD CONSTRAINT guest_passes_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: inventory_counts inventory_counts_approved_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.inventory_counts
    ADD CONSTRAINT inventory_counts_approved_by_fkey FOREIGN KEY (approved_by) REFERENCES public.users(id);


--
-- Name: inventory_counts inventory_counts_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.inventory_counts
    ADD CONSTRAINT inventory_counts_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- Name: inventory_counts inventory_counts_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.inventory_counts
    ADD CONSTRAINT inventory_counts_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: inventory_counts inventory_counts_venue_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.inventory_counts
    ADD CONSTRAINT inventory_counts_venue_id_fkey FOREIGN KEY (venue_id) REFERENCES public.venues(id);


--
-- Name: inventory_transactions inventory_transactions_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.inventory_transactions
    ADD CONSTRAINT inventory_transactions_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- Name: inventory_transactions inventory_transactions_equipment_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.inventory_transactions
    ADD CONSTRAINT inventory_transactions_equipment_id_fkey FOREIGN KEY (equipment_id) REFERENCES public.equipment(id);


--
-- Name: inventory_transactions inventory_transactions_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.inventory_transactions
    ADD CONSTRAINT inventory_transactions_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: invoice_items invoice_items_invoice_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.invoice_items
    ADD CONSTRAINT invoice_items_invoice_id_fkey FOREIGN KEY (invoice_id) REFERENCES public.invoices(id) ON DELETE CASCADE;


--
-- Name: invoices invoices_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.invoices
    ADD CONSTRAINT invoices_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: invoices invoices_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.invoices
    ADD CONSTRAINT invoices_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: loyalty_point_transactions loyalty_point_transactions_loyalty_points_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.loyalty_point_transactions
    ADD CONSTRAINT loyalty_point_transactions_loyalty_points_id_fkey FOREIGN KEY (loyalty_points_id) REFERENCES public.loyalty_points(id);


--
-- Name: loyalty_points loyalty_points_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.loyalty_points
    ADD CONSTRAINT loyalty_points_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: loyalty_points loyalty_points_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.loyalty_points
    ADD CONSTRAINT loyalty_points_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: marketing_campaigns marketing_campaigns_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.marketing_campaigns
    ADD CONSTRAINT marketing_campaigns_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- Name: marketing_campaigns marketing_campaigns_target_segment_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.marketing_campaigns
    ADD CONSTRAINT marketing_campaigns_target_segment_id_fkey FOREIGN KEY (target_segment_id) REFERENCES public.customer_segments(id);


--
-- Name: marketing_campaigns marketing_campaigns_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.marketing_campaigns
    ADD CONSTRAINT marketing_campaigns_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: match_scores match_scores_match_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.match_scores
    ADD CONSTRAINT match_scores_match_id_fkey FOREIGN KEY (match_id) REFERENCES public.tournament_matches(id) ON DELETE CASCADE;


--
-- Name: match_scores match_scores_set_winner_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.match_scores
    ADD CONSTRAINT match_scores_set_winner_id_fkey FOREIGN KEY (set_winner_id) REFERENCES public.tournament_participants(id);


--
-- Name: match_scores match_scores_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.match_scores
    ADD CONSTRAINT match_scores_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: match_scores match_scores_tournament_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.match_scores
    ADD CONSTRAINT match_scores_tournament_id_fkey FOREIGN KEY (tournament_id) REFERENCES public.tournaments(id) ON DELETE CASCADE;


--
-- Name: membership_freeze_requests membership_freeze_requests_approved_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.membership_freeze_requests
    ADD CONSTRAINT membership_freeze_requests_approved_by_fkey FOREIGN KEY (approved_by) REFERENCES public.users(id);


--
-- Name: membership_freeze_requests membership_freeze_requests_membership_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.membership_freeze_requests
    ADD CONSTRAINT membership_freeze_requests_membership_id_fkey FOREIGN KEY (membership_id) REFERENCES public.memberships(id) ON DELETE CASCADE;


--
-- Name: membership_freeze_requests membership_freeze_requests_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.membership_freeze_requests
    ADD CONSTRAINT membership_freeze_requests_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: membership_freeze_requests membership_freeze_requests_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.membership_freeze_requests
    ADD CONSTRAINT membership_freeze_requests_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: membership_plans membership_plans_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.membership_plans
    ADD CONSTRAINT membership_plans_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: membership_plans membership_plans_venue_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.membership_plans
    ADD CONSTRAINT membership_plans_venue_id_fkey FOREIGN KEY (venue_id) REFERENCES public.venues(id);


--
-- Name: membership_upgrades membership_upgrades_from_membership_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.membership_upgrades
    ADD CONSTRAINT membership_upgrades_from_membership_id_fkey FOREIGN KEY (from_membership_id) REFERENCES public.memberships(id);


--
-- Name: membership_upgrades membership_upgrades_from_plan_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.membership_upgrades
    ADD CONSTRAINT membership_upgrades_from_plan_id_fkey FOREIGN KEY (from_plan_id) REFERENCES public.membership_plans(id);


--
-- Name: membership_upgrades membership_upgrades_new_membership_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.membership_upgrades
    ADD CONSTRAINT membership_upgrades_new_membership_id_fkey FOREIGN KEY (new_membership_id) REFERENCES public.memberships(id);


--
-- Name: membership_upgrades membership_upgrades_payment_transaction_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.membership_upgrades
    ADD CONSTRAINT membership_upgrades_payment_transaction_id_fkey FOREIGN KEY (payment_transaction_id) REFERENCES public.payment_transactions(id);


--
-- Name: membership_upgrades membership_upgrades_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.membership_upgrades
    ADD CONSTRAINT membership_upgrades_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: membership_upgrades membership_upgrades_to_plan_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.membership_upgrades
    ADD CONSTRAINT membership_upgrades_to_plan_id_fkey FOREIGN KEY (to_plan_id) REFERENCES public.membership_plans(id);


--
-- Name: membership_upgrades membership_upgrades_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.membership_upgrades
    ADD CONSTRAINT membership_upgrades_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: membership_usage_logs membership_usage_logs_booking_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.membership_usage_logs
    ADD CONSTRAINT membership_usage_logs_booking_id_fkey FOREIGN KEY (booking_id) REFERENCES public.bookings(id);


--
-- Name: membership_usage_logs membership_usage_logs_membership_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.membership_usage_logs
    ADD CONSTRAINT membership_usage_logs_membership_id_fkey FOREIGN KEY (membership_id) REFERENCES public.memberships(id);


--
-- Name: memberships memberships_plan_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.memberships
    ADD CONSTRAINT memberships_plan_id_fkey FOREIGN KEY (plan_id) REFERENCES public.membership_plans(id);


--
-- Name: memberships memberships_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.memberships
    ADD CONSTRAINT memberships_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: memberships memberships_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.memberships
    ADD CONSTRAINT memberships_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: payment_reminders payment_reminders_debt_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payment_reminders
    ADD CONSTRAINT payment_reminders_debt_id_fkey FOREIGN KEY (debt_id) REFERENCES public.debt_management(id) ON DELETE CASCADE;


--
-- Name: payment_reminders payment_reminders_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payment_reminders
    ADD CONSTRAINT payment_reminders_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: payment_reminders payment_reminders_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payment_reminders
    ADD CONSTRAINT payment_reminders_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: payment_transactions payment_transactions_booking_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payment_transactions
    ADD CONSTRAINT payment_transactions_booking_id_fkey FOREIGN KEY (booking_id) REFERENCES public.bookings(id);


--
-- Name: payment_transactions payment_transactions_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payment_transactions
    ADD CONSTRAINT payment_transactions_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: payment_transactions payment_transactions_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payment_transactions
    ADD CONSTRAINT payment_transactions_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: payroll payroll_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payroll
    ADD CONSTRAINT payroll_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- Name: payroll payroll_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payroll
    ADD CONSTRAINT payroll_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: payroll payroll_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payroll
    ADD CONSTRAINT payroll_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: pricing_rules pricing_rules_court_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pricing_rules
    ADD CONSTRAINT pricing_rules_court_id_fkey FOREIGN KEY (court_id) REFERENCES public.courts(id);


--
-- Name: pricing_rules pricing_rules_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pricing_rules
    ADD CONSTRAINT pricing_rules_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: pricing_rules pricing_rules_venue_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pricing_rules
    ADD CONSTRAINT pricing_rules_venue_id_fkey FOREIGN KEY (venue_id) REFERENCES public.venues(id) ON DELETE CASCADE;


--
-- Name: public_court_availability public_court_availability_booking_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.public_court_availability
    ADD CONSTRAINT public_court_availability_booking_id_fkey FOREIGN KEY (booking_id) REFERENCES public.bookings(id);


--
-- Name: public_court_availability public_court_availability_court_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.public_court_availability
    ADD CONSTRAINT public_court_availability_court_id_fkey FOREIGN KEY (court_id) REFERENCES public.courts(id) ON DELETE CASCADE;


--
-- Name: public_court_availability public_court_availability_pricing_rule_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.public_court_availability
    ADD CONSTRAINT public_court_availability_pricing_rule_id_fkey FOREIGN KEY (pricing_rule_id) REFERENCES public.pricing_rules(id);


--
-- Name: public_court_availability public_court_availability_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.public_court_availability
    ADD CONSTRAINT public_court_availability_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: public_court_availability public_court_availability_venue_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.public_court_availability
    ADD CONSTRAINT public_court_availability_venue_id_fkey FOREIGN KEY (venue_id) REFERENCES public.venues(id) ON DELETE CASCADE;


--
-- Name: public_venue_listings public_venue_listings_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.public_venue_listings
    ADD CONSTRAINT public_venue_listings_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- Name: public_venue_listings public_venue_listings_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.public_venue_listings
    ADD CONSTRAINT public_venue_listings_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: public_venue_listings public_venue_listings_updated_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.public_venue_listings
    ADD CONSTRAINT public_venue_listings_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES public.users(id);


--
-- Name: public_venue_listings public_venue_listings_venue_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.public_venue_listings
    ADD CONSTRAINT public_venue_listings_venue_id_fkey FOREIGN KEY (venue_id) REFERENCES public.venues(id) ON DELETE CASCADE;


--
-- Name: purchase_orders purchase_orders_approved_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.purchase_orders
    ADD CONSTRAINT purchase_orders_approved_by_fkey FOREIGN KEY (approved_by) REFERENCES public.users(id);


--
-- Name: purchase_orders purchase_orders_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.purchase_orders
    ADD CONSTRAINT purchase_orders_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- Name: purchase_orders purchase_orders_received_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.purchase_orders
    ADD CONSTRAINT purchase_orders_received_by_fkey FOREIGN KEY (received_by) REFERENCES public.users(id);


--
-- Name: purchase_orders purchase_orders_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.purchase_orders
    ADD CONSTRAINT purchase_orders_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: purchase_orders purchase_orders_venue_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.purchase_orders
    ADD CONSTRAINT purchase_orders_venue_id_fkey FOREIGN KEY (venue_id) REFERENCES public.venues(id);


--
-- Name: push_notifications push_notifications_campaign_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.push_notifications
    ADD CONSTRAINT push_notifications_campaign_id_fkey FOREIGN KEY (campaign_id) REFERENCES public.marketing_campaigns(id);


--
-- Name: push_notifications push_notifications_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.push_notifications
    ADD CONSTRAINT push_notifications_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: push_notifications push_notifications_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.push_notifications
    ADD CONSTRAINT push_notifications_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: recurring_bookings recurring_bookings_court_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.recurring_bookings
    ADD CONSTRAINT recurring_bookings_court_id_fkey FOREIGN KEY (court_id) REFERENCES public.courts(id);


--
-- Name: recurring_bookings recurring_bookings_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.recurring_bookings
    ADD CONSTRAINT recurring_bookings_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: recurring_bookings recurring_bookings_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.recurring_bookings
    ADD CONSTRAINT recurring_bookings_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: recurring_bookings recurring_bookings_venue_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.recurring_bookings
    ADD CONSTRAINT recurring_bookings_venue_id_fkey FOREIGN KEY (venue_id) REFERENCES public.venues(id);


--
-- Name: referrals referrals_referee_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.referrals
    ADD CONSTRAINT referrals_referee_id_fkey FOREIGN KEY (referee_id) REFERENCES public.users(id);


--
-- Name: referrals referrals_referrer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.referrals
    ADD CONSTRAINT referrals_referrer_id_fkey FOREIGN KEY (referrer_id) REFERENCES public.users(id);


--
-- Name: referrals referrals_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.referrals
    ADD CONSTRAINT referrals_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: refunds refunds_approved_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.refunds
    ADD CONSTRAINT refunds_approved_by_fkey FOREIGN KEY (approved_by) REFERENCES public.users(id);


--
-- Name: refunds refunds_booking_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.refunds
    ADD CONSTRAINT refunds_booking_id_fkey FOREIGN KEY (booking_id) REFERENCES public.bookings(id);


--
-- Name: refunds refunds_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.refunds
    ADD CONSTRAINT refunds_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- Name: refunds refunds_original_transaction_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.refunds
    ADD CONSTRAINT refunds_original_transaction_id_fkey FOREIGN KEY (original_transaction_id) REFERENCES public.payment_transactions(id);


--
-- Name: refunds refunds_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.refunds
    ADD CONSTRAINT refunds_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: refunds refunds_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.refunds
    ADD CONSTRAINT refunds_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: revenue_stats revenue_stats_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.revenue_stats
    ADD CONSTRAINT revenue_stats_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: scheduled_reports scheduled_reports_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.scheduled_reports
    ADD CONSTRAINT scheduled_reports_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- Name: scheduled_reports scheduled_reports_report_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.scheduled_reports
    ADD CONSTRAINT scheduled_reports_report_id_fkey FOREIGN KEY (report_id) REFERENCES public.custom_reports(id);


--
-- Name: scheduled_reports scheduled_reports_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.scheduled_reports
    ADD CONSTRAINT scheduled_reports_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: shift_templates shift_templates_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shift_templates
    ADD CONSTRAINT shift_templates_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- Name: shift_templates shift_templates_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shift_templates
    ADD CONSTRAINT shift_templates_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: shift_templates shift_templates_venue_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shift_templates
    ADD CONSTRAINT shift_templates_venue_id_fkey FOREIGN KEY (venue_id) REFERENCES public.venues(id);


--
-- Name: sms_logs sms_logs_campaign_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sms_logs
    ADD CONSTRAINT sms_logs_campaign_id_fkey FOREIGN KEY (campaign_id) REFERENCES public.marketing_campaigns(id);


--
-- Name: sms_logs sms_logs_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sms_logs
    ADD CONSTRAINT sms_logs_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: sms_logs sms_logs_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sms_logs
    ADD CONSTRAINT sms_logs_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: staff_performance staff_performance_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.staff_performance
    ADD CONSTRAINT staff_performance_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: staff_performance staff_performance_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.staff_performance
    ADD CONSTRAINT staff_performance_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: staff_shifts staff_shifts_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.staff_shifts
    ADD CONSTRAINT staff_shifts_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: staff_shifts staff_shifts_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.staff_shifts
    ADD CONSTRAINT staff_shifts_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: staff_shifts staff_shifts_venue_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.staff_shifts
    ADD CONSTRAINT staff_shifts_venue_id_fkey FOREIGN KEY (venue_id) REFERENCES public.venues(id);


--
-- Name: stock_alerts stock_alerts_acknowledged_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stock_alerts
    ADD CONSTRAINT stock_alerts_acknowledged_by_fkey FOREIGN KEY (acknowledged_by) REFERENCES public.users(id);


--
-- Name: stock_alerts stock_alerts_equipment_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stock_alerts
    ADD CONSTRAINT stock_alerts_equipment_id_fkey FOREIGN KEY (equipment_id) REFERENCES public.equipment(id) ON DELETE CASCADE;


--
-- Name: stock_alerts stock_alerts_resolved_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stock_alerts
    ADD CONSTRAINT stock_alerts_resolved_by_fkey FOREIGN KEY (resolved_by) REFERENCES public.users(id);


--
-- Name: stock_alerts stock_alerts_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stock_alerts
    ADD CONSTRAINT stock_alerts_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: support_tickets support_tickets_assigned_to_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.support_tickets
    ADD CONSTRAINT support_tickets_assigned_to_fkey FOREIGN KEY (assigned_to) REFERENCES public.users(id);


--
-- Name: support_tickets support_tickets_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.support_tickets
    ADD CONSTRAINT support_tickets_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: support_tickets support_tickets_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.support_tickets
    ADD CONSTRAINT support_tickets_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: system_health_metrics system_health_metrics_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.system_health_metrics
    ADD CONSTRAINT system_health_metrics_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: tenant_audit_logs tenant_audit_logs_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tenant_audit_logs
    ADD CONSTRAINT tenant_audit_logs_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: tenant_invoice_items tenant_invoice_items_invoice_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tenant_invoice_items
    ADD CONSTRAINT tenant_invoice_items_invoice_id_fkey FOREIGN KEY (invoice_id) REFERENCES public.tenant_invoices(id) ON DELETE CASCADE;


--
-- Name: tenant_invoices tenant_invoices_subscription_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tenant_invoices
    ADD CONSTRAINT tenant_invoices_subscription_id_fkey FOREIGN KEY (subscription_id) REFERENCES public.tenant_subscriptions(id);


--
-- Name: tenant_invoices tenant_invoices_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tenant_invoices
    ADD CONSTRAINT tenant_invoices_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: tenant_payments tenant_payments_invoice_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tenant_payments
    ADD CONSTRAINT tenant_payments_invoice_id_fkey FOREIGN KEY (invoice_id) REFERENCES public.tenant_invoices(id);


--
-- Name: tenant_payments tenant_payments_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tenant_payments
    ADD CONSTRAINT tenant_payments_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: tenant_subscriptions tenant_subscriptions_subscription_plan_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tenant_subscriptions
    ADD CONSTRAINT tenant_subscriptions_subscription_plan_id_fkey FOREIGN KEY (subscription_plan_id) REFERENCES public.subscription_plans(id);


--
-- Name: tenant_subscriptions tenant_subscriptions_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tenant_subscriptions
    ADD CONSTRAINT tenant_subscriptions_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: tenant_usage_logs tenant_usage_logs_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tenant_usage_logs
    ADD CONSTRAINT tenant_usage_logs_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: time_off_requests time_off_requests_approved_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.time_off_requests
    ADD CONSTRAINT time_off_requests_approved_by_fkey FOREIGN KEY (approved_by) REFERENCES public.users(id);


--
-- Name: time_off_requests time_off_requests_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.time_off_requests
    ADD CONSTRAINT time_off_requests_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: time_off_requests time_off_requests_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.time_off_requests
    ADD CONSTRAINT time_off_requests_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: tournament_brackets tournament_brackets_match_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tournament_brackets
    ADD CONSTRAINT tournament_brackets_match_id_fkey FOREIGN KEY (match_id) REFERENCES public.tournament_matches(id);


--
-- Name: tournament_brackets tournament_brackets_participant1_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tournament_brackets
    ADD CONSTRAINT tournament_brackets_participant1_id_fkey FOREIGN KEY (participant1_id) REFERENCES public.tournament_participants(id);


--
-- Name: tournament_brackets tournament_brackets_participant2_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tournament_brackets
    ADD CONSTRAINT tournament_brackets_participant2_id_fkey FOREIGN KEY (participant2_id) REFERENCES public.tournament_participants(id);


--
-- Name: tournament_brackets tournament_brackets_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tournament_brackets
    ADD CONSTRAINT tournament_brackets_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: tournament_brackets tournament_brackets_tournament_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tournament_brackets
    ADD CONSTRAINT tournament_brackets_tournament_id_fkey FOREIGN KEY (tournament_id) REFERENCES public.tournaments(id) ON DELETE CASCADE;


--
-- Name: tournament_brackets tournament_brackets_winner_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tournament_brackets
    ADD CONSTRAINT tournament_brackets_winner_id_fkey FOREIGN KEY (winner_id) REFERENCES public.tournament_participants(id);


--
-- Name: tournament_matches tournament_matches_court_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tournament_matches
    ADD CONSTRAINT tournament_matches_court_id_fkey FOREIGN KEY (court_id) REFERENCES public.courts(id);


--
-- Name: tournament_matches tournament_matches_participant1_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tournament_matches
    ADD CONSTRAINT tournament_matches_participant1_id_fkey FOREIGN KEY (participant1_id) REFERENCES public.tournament_participants(id);


--
-- Name: tournament_matches tournament_matches_participant2_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tournament_matches
    ADD CONSTRAINT tournament_matches_participant2_id_fkey FOREIGN KEY (participant2_id) REFERENCES public.tournament_participants(id);


--
-- Name: tournament_matches tournament_matches_tournament_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tournament_matches
    ADD CONSTRAINT tournament_matches_tournament_id_fkey FOREIGN KEY (tournament_id) REFERENCES public.tournaments(id) ON DELETE CASCADE;


--
-- Name: tournament_matches tournament_matches_winner_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tournament_matches
    ADD CONSTRAINT tournament_matches_winner_id_fkey FOREIGN KEY (winner_id) REFERENCES public.tournament_participants(id);


--
-- Name: tournament_participants tournament_participants_tournament_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tournament_participants
    ADD CONSTRAINT tournament_participants_tournament_id_fkey FOREIGN KEY (tournament_id) REFERENCES public.tournaments(id) ON DELETE CASCADE;


--
-- Name: tournament_participants tournament_participants_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tournament_participants
    ADD CONSTRAINT tournament_participants_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: tournament_photos tournament_photos_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tournament_photos
    ADD CONSTRAINT tournament_photos_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: tournament_photos tournament_photos_tournament_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tournament_photos
    ADD CONSTRAINT tournament_photos_tournament_id_fkey FOREIGN KEY (tournament_id) REFERENCES public.tournaments(id) ON DELETE CASCADE;


--
-- Name: tournament_photos tournament_photos_uploaded_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tournament_photos
    ADD CONSTRAINT tournament_photos_uploaded_by_fkey FOREIGN KEY (uploaded_by) REFERENCES public.users(id);


--
-- Name: tournaments tournaments_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tournaments
    ADD CONSTRAINT tournaments_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: tournaments tournaments_venue_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tournaments
    ADD CONSTRAINT tournaments_venue_id_fkey FOREIGN KEY (venue_id) REFERENCES public.venues(id);


--
-- Name: user_roles user_roles_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_roles
    ADD CONSTRAINT user_roles_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: user_roles user_roles_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_roles
    ADD CONSTRAINT user_roles_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: user_roles user_roles_venue_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_roles
    ADD CONSTRAINT user_roles_venue_id_fkey FOREIGN KEY (venue_id) REFERENCES public.venues(id);


--
-- Name: user_wallets user_wallets_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_wallets
    ADD CONSTRAINT user_wallets_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: user_wallets user_wallets_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_wallets
    ADD CONSTRAINT user_wallets_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: users users_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: venue_photos venue_photos_approved_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.venue_photos
    ADD CONSTRAINT venue_photos_approved_by_fkey FOREIGN KEY (approved_by) REFERENCES public.users(id);


--
-- Name: venue_photos venue_photos_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.venue_photos
    ADD CONSTRAINT venue_photos_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: venue_photos venue_photos_uploaded_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.venue_photos
    ADD CONSTRAINT venue_photos_uploaded_by_fkey FOREIGN KEY (uploaded_by) REFERENCES public.users(id);


--
-- Name: venue_photos venue_photos_venue_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.venue_photos
    ADD CONSTRAINT venue_photos_venue_id_fkey FOREIGN KEY (venue_id) REFERENCES public.venues(id) ON DELETE CASCADE;


--
-- Name: venue_reviews venue_reviews_booking_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.venue_reviews
    ADD CONSTRAINT venue_reviews_booking_id_fkey FOREIGN KEY (booking_id) REFERENCES public.bookings(id);


--
-- Name: venue_reviews venue_reviews_guest_booking_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.venue_reviews
    ADD CONSTRAINT venue_reviews_guest_booking_id_fkey FOREIGN KEY (guest_booking_id) REFERENCES public.guest_bookings(id);


--
-- Name: venue_reviews venue_reviews_moderated_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.venue_reviews
    ADD CONSTRAINT venue_reviews_moderated_by_fkey FOREIGN KEY (moderated_by) REFERENCES public.users(id);


--
-- Name: venue_reviews venue_reviews_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.venue_reviews
    ADD CONSTRAINT venue_reviews_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: venue_reviews venue_reviews_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.venue_reviews
    ADD CONSTRAINT venue_reviews_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: venue_reviews venue_reviews_venue_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.venue_reviews
    ADD CONSTRAINT venue_reviews_venue_id_fkey FOREIGN KEY (venue_id) REFERENCES public.venues(id) ON DELETE CASCADE;


--
-- Name: venue_reviews venue_reviews_venue_responded_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.venue_reviews
    ADD CONSTRAINT venue_reviews_venue_responded_by_fkey FOREIGN KEY (venue_responded_by) REFERENCES public.users(id);


--
-- Name: venue_search_logs venue_search_logs_clicked_venue_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.venue_search_logs
    ADD CONSTRAINT venue_search_logs_clicked_venue_id_fkey FOREIGN KEY (clicked_venue_id) REFERENCES public.venues(id);


--
-- Name: venue_search_logs venue_search_logs_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.venue_search_logs
    ADD CONSTRAINT venue_search_logs_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: venue_view_logs venue_view_logs_booking_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.venue_view_logs
    ADD CONSTRAINT venue_view_logs_booking_id_fkey FOREIGN KEY (booking_id) REFERENCES public.guest_bookings(id);


--
-- Name: venue_view_logs venue_view_logs_public_listing_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.venue_view_logs
    ADD CONSTRAINT venue_view_logs_public_listing_id_fkey FOREIGN KEY (public_listing_id) REFERENCES public.public_venue_listings(id);


--
-- Name: venue_view_logs venue_view_logs_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.venue_view_logs
    ADD CONSTRAINT venue_view_logs_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: venue_view_logs venue_view_logs_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.venue_view_logs
    ADD CONSTRAINT venue_view_logs_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: venue_view_logs venue_view_logs_venue_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.venue_view_logs
    ADD CONSTRAINT venue_view_logs_venue_id_fkey FOREIGN KEY (venue_id) REFERENCES public.venues(id) ON DELETE CASCADE;


--
-- Name: venues venues_public_listing_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.venues
    ADD CONSTRAINT venues_public_listing_id_fkey FOREIGN KEY (public_listing_id) REFERENCES public.public_venue_listings(id);


--
-- Name: venues venues_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.venues
    ADD CONSTRAINT venues_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: voucher_usage voucher_usage_booking_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.voucher_usage
    ADD CONSTRAINT voucher_usage_booking_id_fkey FOREIGN KEY (booking_id) REFERENCES public.bookings(id);


--
-- Name: voucher_usage voucher_usage_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.voucher_usage
    ADD CONSTRAINT voucher_usage_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: voucher_usage voucher_usage_voucher_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.voucher_usage
    ADD CONSTRAINT voucher_usage_voucher_id_fkey FOREIGN KEY (voucher_id) REFERENCES public.vouchers(id);


--
-- Name: vouchers vouchers_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vouchers
    ADD CONSTRAINT vouchers_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: wallet_transactions wallet_transactions_wallet_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wallet_transactions
    ADD CONSTRAINT wallet_transactions_wallet_id_fkey FOREIGN KEY (wallet_id) REFERENCES public.user_wallets(id);


--
-- Name: guest_bookings; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.guest_bookings ENABLE ROW LEVEL SECURITY;

--
-- Name: public_court_availability; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.public_court_availability ENABLE ROW LEVEL SECURITY;

--
-- Name: public_venue_listings; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.public_venue_listings ENABLE ROW LEVEL SECURITY;

--
-- Name: guest_bookings tenant_isolation_policy; Type: POLICY; Schema: public; Owner: postgres
--

CREATE POLICY tenant_isolation_policy ON public.guest_bookings USING ((tenant_id = public.current_tenant_id()));


--
-- Name: public_court_availability tenant_isolation_policy; Type: POLICY; Schema: public; Owner: postgres
--

CREATE POLICY tenant_isolation_policy ON public.public_court_availability USING ((tenant_id = public.current_tenant_id()));


--
-- Name: public_venue_listings tenant_isolation_policy; Type: POLICY; Schema: public; Owner: postgres
--

CREATE POLICY tenant_isolation_policy ON public.public_venue_listings USING ((tenant_id = public.current_tenant_id()));


--
-- Name: venue_photos tenant_isolation_policy; Type: POLICY; Schema: public; Owner: postgres
--

CREATE POLICY tenant_isolation_policy ON public.venue_photos USING ((tenant_id = public.current_tenant_id()));


--
-- Name: venue_reviews tenant_isolation_policy; Type: POLICY; Schema: public; Owner: postgres
--

CREATE POLICY tenant_isolation_policy ON public.venue_reviews USING ((tenant_id = public.current_tenant_id()));


--
-- Name: venue_view_logs tenant_isolation_policy; Type: POLICY; Schema: public; Owner: postgres
--

CREATE POLICY tenant_isolation_policy ON public.venue_view_logs USING ((tenant_id = public.current_tenant_id()));


--
-- Name: venue_photos; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.venue_photos ENABLE ROW LEVEL SECURITY;

--
-- Name: venue_reviews; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.venue_reviews ENABLE ROW LEVEL SECURITY;

--
-- Name: venue_view_logs; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.venue_view_logs ENABLE ROW LEVEL SECURITY;

--
-- Name: SCHEMA public; Type: ACL; Schema: -; Owner: postgres
--

REVOKE USAGE ON SCHEMA public FROM PUBLIC;


--
-- Name: financial_reports; Type: MATERIALIZED VIEW DATA; Schema: public; Owner: postgres
--

REFRESH MATERIALIZED VIEW public.financial_reports;


--
-- PostgreSQL database dump complete
--

\unrestrict boMfs0wf95DcXHIflKdyAMVkhqf0TNhWS3c2HBuvFgv1q99feykrtXEExoh49l5


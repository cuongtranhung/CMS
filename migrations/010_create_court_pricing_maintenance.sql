-- Migration: Create Court Pricing and Maintenance Tables
-- Module: 1 - Court Management
-- Date: 2025-11-11
-- Description: Add pricing rules and maintenance tracking for courts

-- =====================================================
-- 1. COURT PRICING RULES TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS court_pricing (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    court_id UUID NOT NULL,
    pricing_type VARCHAR(20) NOT NULL, -- 'standard', 'peak', 'offpeak', 'weekend', 'holiday'
    day_of_week SMALLINT, -- 0=Sunday, 1=Monday, ..., 6=Saturday (NULL for all days)
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    price NUMERIC(10,2) NOT NULL,
    is_active BOOLEAN DEFAULT true,
    valid_from DATE,
    valid_to DATE,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

-- Foreign key constraint
ALTER TABLE court_pricing
    ADD CONSTRAINT fk_court_pricing_court
    FOREIGN KEY (court_id) REFERENCES courts(id) ON DELETE CASCADE;

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_court_pricing_court ON court_pricing(court_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_court_pricing_active ON court_pricing(is_active) WHERE deleted_at IS NULL AND is_active = true;
CREATE INDEX IF NOT EXISTS idx_court_pricing_dates ON court_pricing(valid_from, valid_to) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_court_pricing_time ON court_pricing(start_time, end_time) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_court_pricing_dow ON court_pricing(day_of_week) WHERE deleted_at IS NULL;

-- Trigger for updated_at
CREATE TRIGGER update_court_pricing_updated_at
    BEFORE UPDATE ON court_pricing
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

COMMENT ON TABLE court_pricing IS 'Dynamic pricing rules for courts based on time, day, and special conditions';
COMMENT ON COLUMN court_pricing.pricing_type IS 'Type: standard, peak, offpeak, weekend, holiday';
COMMENT ON COLUMN court_pricing.day_of_week IS '0=Sunday, 1=Monday, ..., 6=Saturday. NULL means all days';

-- =====================================================
-- 2. COURT MAINTENANCE TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS court_maintenance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    court_id UUID NOT NULL,
    maintenance_type VARCHAR(20) NOT NULL, -- 'routine', 'emergency', 'repair', 'upgrade', 'cleaning'
    status VARCHAR(20) NOT NULL DEFAULT 'scheduled', -- 'scheduled', 'in_progress', 'completed', 'cancelled'
    scheduled_date TIMESTAMP NOT NULL,
    completed_date TIMESTAMP,
    description TEXT,
    estimated_cost NUMERIC(15,2),
    actual_cost NUMERIC(15,2),
    performed_by VARCHAR(255),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

-- Foreign key constraint
ALTER TABLE court_maintenance
    ADD CONSTRAINT fk_court_maintenance_court
    FOREIGN KEY (court_id) REFERENCES courts(id) ON DELETE CASCADE;

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_court_maintenance_court ON court_maintenance(court_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_court_maintenance_status ON court_maintenance(status) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_court_maintenance_scheduled ON court_maintenance(scheduled_date) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_court_maintenance_type ON court_maintenance(maintenance_type) WHERE deleted_at IS NULL;

-- Trigger for updated_at
CREATE TRIGGER update_court_maintenance_updated_at
    BEFORE UPDATE ON court_maintenance
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

COMMENT ON TABLE court_maintenance IS 'Maintenance records and schedule for courts';
COMMENT ON COLUMN court_maintenance.maintenance_type IS 'Type: routine, emergency, repair, upgrade, cleaning';
COMMENT ON COLUMN court_maintenance.status IS 'Status: scheduled, in_progress, completed, cancelled';

-- =====================================================
-- 3. SAMPLE DATA (Optional - for testing)
-- =====================================================

-- Insert sample pricing rules
INSERT INTO court_pricing (tenant_id, court_id, pricing_type, day_of_week, start_time, end_time, price, description)
SELECT
    c.tenant_id,
    c.id,
    'peak',
    NULL,
    '17:00:00',
    '22:00:00',
    CASE WHEN c.sport_type = 'pickleball' THEN 180000 ELSE 250000 END,
    'Giá giờ cao điểm (17:00-22:00)'
FROM courts c
WHERE c.deleted_at IS NULL
ON CONFLICT DO NOTHING;

INSERT INTO court_pricing (tenant_id, court_id, pricing_type, day_of_week, start_time, end_time, price, description)
SELECT
    c.tenant_id,
    c.id,
    'offpeak',
    NULL,
    '06:00:00',
    '17:00:00',
    CASE WHEN c.sport_type = 'pickleball' THEN 120000 ELSE 180000 END,
    'Giá giờ thấp điểm (06:00-17:00)'
FROM courts c
WHERE c.deleted_at IS NULL
ON CONFLICT DO NOTHING;

-- Verify tables created
SELECT 'court_pricing' as table_name, COUNT(*) as row_count FROM court_pricing
UNION ALL
SELECT 'court_maintenance', COUNT(*) FROM court_maintenance;

-- Success message
DO $$
BEGIN
    RAISE NOTICE 'Migration 010 completed successfully';
    RAISE NOTICE 'Created tables: court_pricing, court_maintenance';
    RAISE NOTICE 'Added indexes and triggers';
END $$;

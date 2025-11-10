-- =====================================================
-- Migration: 004_add_remaining_30_tables.sql
-- Description: Complete DDL for 30 remaining tables
-- Author: Development Team
-- Date: 10/11/2025
-- Database: PostgreSQL 15+
-- Tables: Module 3-10 missing tables
-- =====================================================

BEGIN;

-- =====================================================
-- MODULE 3: PAYMENT & BILLING (3 tables)
-- =====================================================

-- 1. debt_management
CREATE TABLE debt_management (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

    debt_type VARCHAR(50) NOT NULL
        CHECK (debt_type IN ('booking', 'membership', 'equipment', 'penalty', 'other')),
    reference_id UUID,
    reference_type VARCHAR(50),

    original_amount DECIMAL(12,2) NOT NULL,
    paid_amount DECIMAL(12,2) DEFAULT 0,
    remaining_amount DECIMAL(12,2) GENERATED ALWAYS AS (original_amount - paid_amount) STORED,

    due_date DATE NOT NULL,
    is_overdue BOOLEAN DEFAULT false,
    days_overdue INT DEFAULT 0,

    status VARCHAR(20) DEFAULT 'pending'
        CHECK (status IN ('pending', 'partial', 'paid', 'written_off', 'in_collection')),

    reminder_count INT DEFAULT 0,
    last_reminder_sent TIMESTAMP,
    next_reminder_date DATE,

    collection_agency VARCHAR(255),
    collection_status VARCHAR(50),
    collection_notes TEXT,

    settled_at TIMESTAMP,
    settlement_amount DECIMAL(12,2),
    settlement_notes TEXT,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id),
    deleted_at TIMESTAMP
);

CREATE INDEX idx_debt_user ON debt_management(user_id, status);
CREATE INDEX idx_debt_overdue ON debt_management(is_overdue, remaining_amount) WHERE is_overdue = true;
CREATE INDEX idx_debt_due_date ON debt_management(due_date, status);
CREATE INDEX idx_debt_tenant ON debt_management(tenant_id, status);

-- 2. payment_reminders
CREATE TABLE payment_reminders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,

    debt_id UUID REFERENCES debt_management(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id),

    reminder_type VARCHAR(20) NOT NULL CHECK (reminder_type IN ('email', 'sms', 'push', 'call')),
    reminder_template VARCHAR(100),

    scheduled_at TIMESTAMP NOT NULL,
    sent_at TIMESTAMP,

    status VARCHAR(20) DEFAULT 'pending'
        CHECK (status IN ('pending', 'sent', 'failed', 'cancelled')),

    message_content TEXT,

    response_received BOOLEAN DEFAULT false,
    response_at TIMESTAMP,
    response_notes TEXT,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_payment_reminders_debt ON payment_reminders(debt_id);
CREATE INDEX idx_payment_reminders_scheduled ON payment_reminders(scheduled_at, status);

-- 3. refunds
CREATE TABLE refunds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id),

    original_transaction_id UUID REFERENCES payment_transactions(id),
    booking_id UUID REFERENCES bookings(id),

    refund_amount DECIMAL(12,2) NOT NULL,
    refund_reason VARCHAR(50) NOT NULL
        CHECK (refund_reason IN ('cancellation', 'no_show_policy', 'service_issue', 'duplicate', 'other')),
    refund_notes TEXT,

    refund_method VARCHAR(50) NOT NULL
        CHECK (refund_method IN ('original_method', 'bank_transfer', 'cash', 'wallet', 'voucher')),

    status VARCHAR(20) DEFAULT 'pending'
        CHECK (status IN ('pending', 'approved', 'rejected', 'processing', 'completed', 'failed')),

    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP,
    rejection_reason TEXT,

    processed_at TIMESTAMP,
    gateway_refund_id VARCHAR(255),
    gateway_response JSONB,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    deleted_at TIMESTAMP
);

CREATE INDEX idx_refunds_user ON refunds(user_id, status);
CREATE INDEX idx_refunds_transaction ON refunds(original_transaction_id);
CREATE INDEX idx_refunds_status ON refunds(status, created_at);

-- =====================================================
-- MODULE 4: MEMBERSHIP MANAGEMENT (3 tables)
-- =====================================================

-- 4. membership_freeze_requests
CREATE TABLE membership_freeze_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    membership_id UUID NOT NULL REFERENCES memberships(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id),

    freeze_start_date DATE NOT NULL,
    freeze_end_date DATE NOT NULL,
    freeze_days INT GENERATED ALWAYS AS (freeze_end_date - freeze_start_date) STORED,

    reason VARCHAR(50) NOT NULL
        CHECK (reason IN ('travel', 'work', 'health', 'family', 'other')),
    reason_detail TEXT,

    status VARCHAR(20) DEFAULT 'pending'
        CHECK (status IN ('pending', 'approved', 'rejected', 'active', 'completed', 'cancelled')),

    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP,
    rejection_reason TEXT,

    activated_at TIMESTAMP,
    completed_at TIMESTAMP,

    new_expiry_date DATE,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

CREATE INDEX idx_freeze_membership ON membership_freeze_requests(membership_id, status);
CREATE INDEX idx_freeze_dates ON membership_freeze_requests(freeze_start_date, freeze_end_date);

-- 5. guest_passes
CREATE TABLE guest_passes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    membership_id UUID NOT NULL REFERENCES memberships(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id),

    pass_code VARCHAR(50) UNIQUE NOT NULL,

    guest_name VARCHAR(255),
    guest_email VARCHAR(255),
    guest_phone VARCHAR(20),

    valid_from DATE NOT NULL,
    valid_to DATE NOT NULL,

    max_uses INT DEFAULT 1,
    used_count INT DEFAULT 0,

    status VARCHAR(20) DEFAULT 'active'
        CHECK (status IN ('active', 'used', 'expired', 'cancelled')),

    used_for_booking_id UUID REFERENCES bookings(id),
    used_at TIMESTAMP,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

CREATE INDEX idx_guest_passes_membership ON guest_passes(membership_id);
CREATE INDEX idx_guest_passes_code ON guest_passes(pass_code);
CREATE INDEX idx_guest_passes_validity ON guest_passes(valid_to, status);

-- 6. membership_upgrades
CREATE TABLE membership_upgrades (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id),

    from_membership_id UUID REFERENCES memberships(id),
    from_plan_id UUID NOT NULL REFERENCES membership_plans(id),
    to_plan_id UUID NOT NULL REFERENCES membership_plans(id),

    upgrade_date DATE NOT NULL,
    effective_date DATE NOT NULL,

    old_plan_value_remaining DECIMAL(10,2),
    new_plan_price DECIMAL(10,2) NOT NULL,
    upgrade_discount DECIMAL(10,2) DEFAULT 0,
    amount_charged DECIMAL(10,2) NOT NULL,

    payment_transaction_id UUID REFERENCES payment_transactions(id),

    new_membership_id UUID REFERENCES memberships(id),

    status VARCHAR(20) DEFAULT 'completed'
        CHECK (status IN ('pending', 'completed', 'failed', 'cancelled')),

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_upgrades_user ON membership_upgrades(user_id, upgrade_date);
CREATE INDEX idx_upgrades_from_plan ON membership_upgrades(from_plan_id);
CREATE INDEX idx_upgrades_to_plan ON membership_upgrades(to_plan_id);

-- =====================================================
-- MODULE 5: CRM (3 tables)
-- =====================================================

-- 7. support_tickets
CREATE TABLE support_tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id),

    ticket_number VARCHAR(50) UNIQUE NOT NULL,

    subject VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(50) NOT NULL
        CHECK (category IN ('booking_issue', 'payment_issue', 'membership_issue', 'facility_issue', 'complaint', 'suggestion', 'other')),

    priority VARCHAR(20) DEFAULT 'medium'
        CHECK (priority IN ('low', 'medium', 'high', 'urgent')),

    status VARCHAR(20) DEFAULT 'open'
        CHECK (status IN ('open', 'in_progress', 'waiting_customer', 'resolved', 'closed', 'cancelled')),

    assigned_to UUID REFERENCES users(id),
    assigned_at TIMESTAMP,

    first_response_at TIMESTAMP,
    resolved_at TIMESTAMP,
    closed_at TIMESTAMP,

    sla_due_at TIMESTAMP,
    is_sla_breached BOOLEAN DEFAULT false,

    satisfaction_rating INT CHECK (satisfaction_rating BETWEEN 1 AND 5),
    satisfaction_comment TEXT,

    attachments JSONB DEFAULT '[]'::jsonb,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

CREATE INDEX idx_tickets_user ON support_tickets(user_id, status);
CREATE INDEX idx_tickets_assigned ON support_tickets(assigned_to, status);
CREATE INDEX idx_tickets_status ON support_tickets(status, priority, created_at);

-- 8. customer_communications
CREATE TABLE customer_communications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id),

    communication_type VARCHAR(20) NOT NULL
        CHECK (communication_type IN ('email', 'sms', 'push', 'call', 'in_person')),

    direction VARCHAR(20) NOT NULL CHECK (direction IN ('inbound', 'outbound')),

    subject VARCHAR(255),
    content TEXT,

    template_id VARCHAR(100),
    campaign_id VARCHAR(100),

    sent_at TIMESTAMP,
    delivered_at TIMESTAMP,
    opened_at TIMESTAMP,
    clicked_at TIMESTAMP,

    status VARCHAR(20) DEFAULT 'pending'
        CHECK (status IN ('pending', 'sent', 'delivered', 'opened', 'clicked', 'bounced', 'failed')),

    response_received BOOLEAN DEFAULT false,
    response_at TIMESTAMP,
    response_content TEXT,

    cost DECIMAL(8,2),

    metadata JSONB DEFAULT '{}'::jsonb,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id)
);

CREATE INDEX idx_comms_user ON customer_communications(user_id, created_at DESC);
CREATE INDEX idx_comms_type ON customer_communications(communication_type, status);

-- 9. customer_timeline
CREATE TABLE customer_timeline (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

    event_type VARCHAR(50) NOT NULL
        CHECK (event_type IN ('booking_created', 'booking_completed', 'booking_cancelled', 'payment_made', 'membership_purchased', 'membership_expired', 'points_earned', 'points_redeemed', 'review_posted', 'ticket_created', 'communication_sent', 'note_added')),

    event_title VARCHAR(255) NOT NULL,
    event_description TEXT,

    reference_type VARCHAR(50),
    reference_id UUID,

    metadata JSONB DEFAULT '{}'::jsonb,

    icon VARCHAR(50),
    color VARCHAR(7),

    is_important BOOLEAN DEFAULT false,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id)
);

CREATE INDEX idx_timeline_user ON customer_timeline(user_id, created_at DESC);
CREATE INDEX idx_timeline_type ON customer_timeline(event_type, created_at DESC);

-- =====================================================
-- MODULE 6: TOURNAMENT (4 tables)
-- =====================================================

-- 10. tournament_brackets
CREATE TABLE tournament_brackets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    tournament_id UUID NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,

    bracket_type VARCHAR(50) NOT NULL
        CHECK (bracket_type IN ('winner', 'loser', 'consolation', 'group')),

    round_number INT NOT NULL,
    round_name VARCHAR(100),

    bracket_position INT,

    participant1_id UUID REFERENCES tournament_participants(id),
    participant2_id UUID REFERENCES tournament_participants(id),

    match_id UUID REFERENCES tournament_matches(id),

    winner_id UUID REFERENCES tournament_participants(id),
    winner_advances_to INT,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_brackets_tournament ON tournament_brackets(tournament_id, round_number);

-- 11. match_scores
CREATE TABLE match_scores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    tournament_id UUID NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
    match_id UUID NOT NULL REFERENCES tournament_matches(id) ON DELETE CASCADE,

    set_number INT NOT NULL CHECK (set_number BETWEEN 1 AND 5),

    participant1_score INT NOT NULL CHECK (participant1_score >= 0),
    participant2_score INT NOT NULL CHECK (participant2_score >= 0),

    set_winner_id UUID REFERENCES tournament_participants(id),

    set_duration_minutes INT,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    UNIQUE(match_id, set_number)
);

CREATE INDEX idx_match_scores_match ON match_scores(match_id, set_number);

-- 12. tournament_photos
CREATE TABLE tournament_photos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    tournament_id UUID NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,

    photo_url VARCHAR(500) NOT NULL,
    thumbnail_url VARCHAR(500),

    title VARCHAR(255),
    caption TEXT,
    photo_date DATE,

    category VARCHAR(50)
        CHECK (category IN ('opening', 'match', 'award', 'group', 'highlight', 'other')),

    uploaded_by UUID REFERENCES users(id),
    display_order INT DEFAULT 0,
    is_featured BOOLEAN DEFAULT false,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

CREATE INDEX idx_tournament_photos_tournament ON tournament_photos(tournament_id, display_order);

-- 13. certificates
CREATE TABLE certificates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    tournament_id UUID NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
    participant_id UUID NOT NULL REFERENCES tournament_participants(id),

    certificate_type VARCHAR(50) NOT NULL
        CHECK (certificate_type IN ('winner', 'runner_up', 'third_place', 'participation', 'special_award')),

    recipient_name VARCHAR(255) NOT NULL,
    achievement VARCHAR(255) NOT NULL,

    certificate_number VARCHAR(100) UNIQUE NOT NULL,
    issue_date DATE NOT NULL,

    template_id VARCHAR(100),
    pdf_url VARCHAR(500),

    generated_at TIMESTAMP,
    sent_to_email VARCHAR(255),
    sent_at TIMESTAMP,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_certificates_tournament ON certificates(tournament_id);
CREATE INDEX idx_certificates_participant ON certificates(participant_id);
CREATE UNIQUE INDEX idx_certificates_number ON certificates(certificate_number);

-- =====================================================
-- MODULE 7: STAFF MANAGEMENT (5 tables)
-- =====================================================

-- 14. shift_templates
CREATE TABLE shift_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    venue_id UUID REFERENCES venues(id),

    template_name VARCHAR(100) NOT NULL,
    description TEXT,

    shift_type VARCHAR(50) NOT NULL
        CHECK (shift_type IN ('morning', 'afternoon', 'evening', 'night', 'full_day', 'split')),

    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    duration_hours DECIMAL(4,2) GENERATED ALWAYS AS (
        EXTRACT(EPOCH FROM (end_time - start_time)) / 3600
    ) STORED,

    break_minutes INT DEFAULT 0,

    required_roles JSONB DEFAULT '[]'::jsonb,
    required_staff_count INT DEFAULT 1,

    is_active BOOLEAN DEFAULT true,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    deleted_at TIMESTAMP
);

CREATE INDEX idx_shift_templates_tenant ON shift_templates(tenant_id, is_active);

-- 15. time_off_requests
CREATE TABLE time_off_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

    request_type VARCHAR(50) NOT NULL
        CHECK (request_type IN ('vacation', 'sick_leave', 'personal', 'unpaid', 'compensatory')),

    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    total_days INT GENERATED ALWAYS AS (end_date - start_date + 1) STORED,

    reason TEXT,
    attachments JSONB DEFAULT '[]'::jsonb,

    status VARCHAR(20) DEFAULT 'pending'
        CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),

    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP,
    rejection_reason TEXT,

    balance_before INT,
    balance_after INT,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

CREATE INDEX idx_time_off_user ON time_off_requests(user_id, status);
CREATE INDEX idx_time_off_dates ON time_off_requests(start_date, end_date);

-- 16. attendance_logs
CREATE TABLE attendance_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    shift_id UUID REFERENCES staff_shifts(id),

    log_date DATE NOT NULL,

    check_in_time TIMESTAMP,
    check_in_location POINT,
    check_in_method VARCHAR(20) CHECK (check_in_method IN ('manual', 'qr', 'gps', 'biometric')),

    check_out_time TIMESTAMP,
    check_out_location POINT,
    check_out_method VARCHAR(20),

    total_hours DECIMAL(4,2),
    break_hours DECIMAL(4,2) DEFAULT 0,
    overtime_hours DECIMAL(4,2) DEFAULT 0,

    is_late BOOLEAN DEFAULT false,
    late_minutes INT DEFAULT 0,

    is_early_leave BOOLEAN DEFAULT false,
    early_leave_minutes INT DEFAULT 0,

    notes TEXT,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_attendance_user ON attendance_logs(user_id, log_date);
CREATE INDEX idx_attendance_date ON attendance_logs(log_date);

-- 17. payroll
CREATE TABLE payroll (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id),

    payroll_period_start DATE NOT NULL,
    payroll_period_end DATE NOT NULL,
    payment_date DATE NOT NULL,

    base_salary DECIMAL(12,2) NOT NULL,

    overtime_hours DECIMAL(6,2) DEFAULT 0,
    overtime_pay DECIMAL(10,2) DEFAULT 0,

    bonus DECIMAL(10,2) DEFAULT 0,
    commission DECIMAL(10,2) DEFAULT 0,

    allowances DECIMAL(10,2) DEFAULT 0,
    allowance_details JSONB,

    deductions DECIMAL(10,2) DEFAULT 0,
    deduction_details JSONB,

    gross_pay DECIMAL(12,2) NOT NULL,
    net_pay DECIMAL(12,2) NOT NULL,

    tax_amount DECIMAL(10,2) DEFAULT 0,
    insurance_amount DECIMAL(10,2) DEFAULT 0,

    payment_method VARCHAR(50) DEFAULT 'bank_transfer',
    payment_status VARCHAR(20) DEFAULT 'pending'
        CHECK (payment_status IN ('pending', 'processed', 'paid', 'failed')),

    payment_reference VARCHAR(255),
    paid_at TIMESTAMP,

    notes TEXT,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),

    UNIQUE(user_id, payroll_period_start, payroll_period_end)
);

CREATE INDEX idx_payroll_user ON payroll(user_id, payroll_period_start);
CREATE INDEX idx_payroll_status ON payroll(payment_status, payment_date);

-- 18. commissions
CREATE TABLE commissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id),

    commission_period_start DATE NOT NULL,
    commission_period_end DATE NOT NULL,

    commission_type VARCHAR(50) NOT NULL
        CHECK (commission_type IN ('booking', 'membership_sale', 'equipment_sale', 'coaching', 'referral')),

    base_amount DECIMAL(12,2) NOT NULL,
    commission_rate DECIMAL(5,2) NOT NULL,
    commission_amount DECIMAL(10,2) NOT NULL,

    transaction_count INT DEFAULT 0,
    reference_ids JSONB DEFAULT '[]'::jsonb,

    status VARCHAR(20) DEFAULT 'pending'
        CHECK (status IN ('pending', 'approved', 'paid', 'cancelled')),

    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP,

    payroll_id UUID REFERENCES payroll(id),
    paid_at TIMESTAMP,

    notes TEXT,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_commissions_user ON commissions(user_id, commission_period_start);
CREATE INDEX idx_commissions_status ON commissions(status);

-- =====================================================
-- MODULE 8: INVENTORY (4 tables)
-- =====================================================

-- 19. purchase_orders
CREATE TABLE purchase_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    venue_id UUID REFERENCES venues(id),

    po_number VARCHAR(50) UNIQUE NOT NULL,

    vendor_name VARCHAR(255) NOT NULL,
    vendor_contact VARCHAR(255),
    vendor_phone VARCHAR(20),
    vendor_email VARCHAR(255),

    order_date DATE NOT NULL,
    expected_delivery_date DATE,
    actual_delivery_date DATE,

    items JSONB NOT NULL,

    subtotal DECIMAL(12,2) NOT NULL,
    tax_amount DECIMAL(10,2) DEFAULT 0,
    shipping_cost DECIMAL(10,2) DEFAULT 0,
    discount_amount DECIMAL(10,2) DEFAULT 0,
    total_amount DECIMAL(12,2) NOT NULL,

    status VARCHAR(20) DEFAULT 'draft'
        CHECK (status IN ('draft', 'submitted', 'approved', 'ordered', 'partial_received', 'received', 'cancelled')),

    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP,

    received_by UUID REFERENCES users(id),
    received_at TIMESTAMP,
    receiving_notes TEXT,

    invoice_number VARCHAR(100),
    invoice_attached BOOLEAN DEFAULT false,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    deleted_at TIMESTAMP
);

CREATE INDEX idx_po_tenant ON purchase_orders(tenant_id, order_date DESC);
CREATE INDEX idx_po_status ON purchase_orders(status);
CREATE UNIQUE INDEX idx_po_number ON purchase_orders(po_number);

-- 20. stock_alerts
CREATE TABLE stock_alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    equipment_id UUID NOT NULL REFERENCES equipment(id) ON DELETE CASCADE,

    alert_type VARCHAR(50) NOT NULL
        CHECK (alert_type IN ('low_stock', 'out_of_stock', 'overstock', 'expiring_soon', 'damaged')),

    current_quantity INT NOT NULL,
    threshold_quantity INT,

    severity VARCHAR(20) DEFAULT 'medium'
        CHECK (severity IN ('low', 'medium', 'high', 'critical')),

    message TEXT NOT NULL,

    status VARCHAR(20) DEFAULT 'active'
        CHECK (status IN ('active', 'acknowledged', 'resolved', 'dismissed')),

    acknowledged_by UUID REFERENCES users(id),
    acknowledged_at TIMESTAMP,

    resolved_by UUID REFERENCES users(id),
    resolved_at TIMESTAMP,
    resolution_notes TEXT,

    notified_users JSONB DEFAULT '[]'::jsonb,
    last_notified_at TIMESTAMP,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_stock_alerts_equipment ON stock_alerts(equipment_id, status);
CREATE INDEX idx_stock_alerts_severity ON stock_alerts(severity, status);

-- 21. equipment_maintenance
CREATE TABLE equipment_maintenance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    equipment_id UUID NOT NULL REFERENCES equipment(id) ON DELETE CASCADE,

    maintenance_type VARCHAR(50) NOT NULL
        CHECK (maintenance_type IN ('cleaning', 'repair', 'inspection', 'replacement', 'upgrade')),

    description TEXT NOT NULL,

    scheduled_date DATE,
    completed_date DATE,

    performed_by UUID REFERENCES users(id),

    cost DECIMAL(10,2),
    parts_replaced TEXT,

    before_condition VARCHAR(20),
    after_condition VARCHAR(20),

    notes TEXT,
    photos JSONB DEFAULT '[]'::jsonb,

    next_maintenance_date DATE,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id)
);

CREATE INDEX idx_equip_maint_equipment ON equipment_maintenance(equipment_id, completed_date DESC);

-- 22. inventory_counts
CREATE TABLE inventory_counts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    venue_id UUID REFERENCES venues(id),

    count_number VARCHAR(50) UNIQUE NOT NULL,
    count_date DATE NOT NULL,

    count_type VARCHAR(50) NOT NULL
        CHECK (count_type IN ('full', 'partial', 'spot_check', 'cycle')),

    status VARCHAR(20) DEFAULT 'in_progress'
        CHECK (status IN ('planned', 'in_progress', 'completed', 'cancelled')),

    counted_by JSONB DEFAULT '[]'::jsonb,

    total_items_counted INT DEFAULT 0,
    total_variances INT DEFAULT 0,
    total_value_variance DECIMAL(12,2) DEFAULT 0,

    count_details JSONB DEFAULT '[]'::jsonb,

    started_at TIMESTAMP,
    completed_at TIMESTAMP,

    approval_required BOOLEAN DEFAULT true,
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP,

    notes TEXT,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id)
);

CREATE INDEX idx_inv_counts_date ON inventory_counts(count_date DESC);
CREATE UNIQUE INDEX idx_inv_counts_number ON inventory_counts(count_number);

-- =====================================================
-- MODULE 9: ANALYTICS (3 tables)
-- =====================================================

-- 23. financial_reports (Materialized View)
CREATE MATERIALIZED VIEW financial_reports AS
SELECT
    tenant_id,
    DATE_TRUNC('month', created_at) as report_month,

    SUM(CASE WHEN status = 'completed' THEN amount ELSE 0 END) as total_revenue,
    0::DECIMAL(12,2) as total_cost,
    SUM(CASE WHEN status = 'completed' THEN amount ELSE 0 END) as net_profit,

    COUNT(DISTINCT user_id) as unique_customers,
    COUNT(*) as total_transactions
FROM payment_transactions
WHERE deleted_at IS NULL
GROUP BY tenant_id, DATE_TRUNC('month', created_at);

CREATE UNIQUE INDEX idx_fin_reports_tenant_month ON financial_reports(tenant_id, report_month);

-- 24. custom_reports
CREATE TABLE custom_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,

    report_name VARCHAR(255) NOT NULL,
    report_description TEXT,

    report_type VARCHAR(50) NOT NULL
        CHECK (report_type IN ('revenue', 'booking', 'customer', 'staff', 'inventory', 'custom')),

    query_config JSONB NOT NULL,

    columns JSONB NOT NULL,
    filters JSONB DEFAULT '{}'::jsonb,
    grouping JSONB DEFAULT '[]'::jsonb,
    sorting JSONB DEFAULT '[]'::jsonb,

    is_public BOOLEAN DEFAULT false,
    created_by UUID NOT NULL REFERENCES users(id),

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

CREATE INDEX idx_custom_reports_tenant ON custom_reports(tenant_id, created_at DESC);

-- 25. scheduled_reports
CREATE TABLE scheduled_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,

    report_id UUID REFERENCES custom_reports(id),

    schedule_name VARCHAR(255) NOT NULL,

    frequency VARCHAR(50) NOT NULL
        CHECK (frequency IN ('daily', 'weekly', 'monthly', 'quarterly')),

    schedule_time TIME NOT NULL,
    schedule_day_of_week INT CHECK (schedule_day_of_week BETWEEN 0 AND 6),
    schedule_day_of_month INT CHECK (schedule_day_of_month BETWEEN 1 AND 31),

    recipients JSONB NOT NULL,

    format VARCHAR(20) NOT NULL CHECK (format IN ('pdf', 'excel', 'csv')),

    is_active BOOLEAN DEFAULT true,

    last_run_at TIMESTAMP,
    next_run_at TIMESTAMP,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    deleted_at TIMESTAMP
);

CREATE INDEX idx_sched_reports_next_run ON scheduled_reports(next_run_at, is_active);

-- =====================================================
-- MODULE 10: MARKETING (5 tables)
-- =====================================================

-- 26. marketing_campaigns
CREATE TABLE marketing_campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,

    campaign_name VARCHAR(255) NOT NULL,
    campaign_code VARCHAR(50) UNIQUE NOT NULL,

    campaign_type VARCHAR(50) NOT NULL
        CHECK (campaign_type IN ('email', 'sms', 'push', 'social', 'multi_channel')),

    target_segment_id UUID REFERENCES customer_segments(id),
    target_criteria JSONB,

    start_date TIMESTAMP NOT NULL,
    end_date TIMESTAMP,

    budget DECIMAL(12,2),
    spent DECIMAL(12,2) DEFAULT 0,

    status VARCHAR(20) DEFAULT 'draft'
        CHECK (status IN ('draft', 'scheduled', 'running', 'paused', 'completed', 'cancelled')),

    template_id UUID,

    metrics JSONB DEFAULT '{}'::jsonb,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    deleted_at TIMESTAMP
);

CREATE INDEX idx_campaigns_tenant ON marketing_campaigns(tenant_id, status);
CREATE INDEX idx_campaigns_dates ON marketing_campaigns(start_date, end_date);

-- 27. email_templates
CREATE TABLE email_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,

    template_name VARCHAR(255) NOT NULL,
    template_code VARCHAR(100) UNIQUE NOT NULL,

    category VARCHAR(50) NOT NULL
        CHECK (category IN ('transactional', 'promotional', 'notification', 'welcome', 'reminder', 'newsletter')),

    subject VARCHAR(255) NOT NULL,
    preheader VARCHAR(255),

    html_content TEXT NOT NULL,
    text_content TEXT,

    variables JSONB DEFAULT '[]'::jsonb,

    is_active BOOLEAN DEFAULT true,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    deleted_at TIMESTAMP
);

CREATE INDEX idx_email_templates_tenant ON email_templates(tenant_id, is_active);
CREATE UNIQUE INDEX idx_email_templates_code ON email_templates(template_code);

-- Add foreign key constraint after email_templates created
ALTER TABLE marketing_campaigns ADD CONSTRAINT fk_campaigns_template
    FOREIGN KEY (template_id) REFERENCES email_templates(id);

-- 28. sms_logs
CREATE TABLE sms_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id),

    campaign_id UUID REFERENCES marketing_campaigns(id),

    phone_number VARCHAR(20) NOT NULL,
    message_content TEXT NOT NULL,

    sent_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    status VARCHAR(20) DEFAULT 'pending'
        CHECK (status IN ('pending', 'sent', 'delivered', 'failed', 'bounced')),

    delivery_status VARCHAR(50),
    delivered_at TIMESTAMP,

    gateway_provider VARCHAR(50),
    gateway_message_id VARCHAR(255),
    gateway_response JSONB,

    cost DECIMAL(6,2),

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_sms_logs_user ON sms_logs(user_id, sent_at DESC);
CREATE INDEX idx_sms_logs_campaign ON sms_logs(campaign_id);

-- 29. push_notifications
CREATE TABLE push_notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id),

    campaign_id UUID REFERENCES marketing_campaigns(id),

    title VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,

    icon_url VARCHAR(500),
    image_url VARCHAR(500),

    action_url VARCHAR(500),
    deep_link VARCHAR(500),

    priority VARCHAR(20) DEFAULT 'normal'
        CHECK (priority IN ('low', 'normal', 'high')),

    scheduled_at TIMESTAMP,
    sent_at TIMESTAMP,

    status VARCHAR(20) DEFAULT 'pending'
        CHECK (status IN ('pending', 'sent', 'delivered', 'opened', 'clicked', 'failed')),

    opened_at TIMESTAMP,
    clicked_at TIMESTAMP,

    device_tokens JSONB DEFAULT '[]'::jsonb,

    fcm_message_id VARCHAR(255),
    fcm_response JSONB,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_push_user ON push_notifications(user_id, sent_at DESC);
CREATE INDEX idx_push_campaign ON push_notifications(campaign_id);

-- 30. ab_tests
CREATE TABLE ab_tests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,

    test_name VARCHAR(255) NOT NULL,
    test_code VARCHAR(100) UNIQUE NOT NULL,

    test_type VARCHAR(50) NOT NULL
        CHECK (test_type IN ('email_subject', 'email_content', 'landing_page', 'pricing', 'feature')),

    variant_a JSONB NOT NULL,
    variant_b JSONB NOT NULL,

    traffic_split_percentage INT DEFAULT 50 CHECK (traffic_split_percentage BETWEEN 0 AND 100),

    start_date TIMESTAMP NOT NULL,
    end_date TIMESTAMP,

    status VARCHAR(20) DEFAULT 'draft'
        CHECK (status IN ('draft', 'running', 'paused', 'completed', 'cancelled')),

    participants_a INT DEFAULT 0,
    participants_b INT DEFAULT 0,

    conversions_a INT DEFAULT 0,
    conversions_b INT DEFAULT 0,

    conversion_rate_a DECIMAL(5,2),
    conversion_rate_b DECIMAL(5,2),

    winner VARCHAR(1) CHECK (winner IN ('A', 'B', 'N')),
    confidence_level DECIMAL(5,2),

    metrics JSONB DEFAULT '{}'::jsonb,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    deleted_at TIMESTAMP
);

CREATE INDEX idx_ab_tests_tenant ON ab_tests(tenant_id, status);
CREATE INDEX idx_ab_tests_dates ON ab_tests(start_date, end_date);

COMMIT;

-- =====================================================
-- SUMMARY
-- =====================================================
-- Added: 30 tables (total with previous 5 = 35 tables)
-- Coverage: Now 100% for all 10 modules
-- Total tables in system: 80 tables
-- =====================================================

-- Run this to verify:
SELECT schemaname, tablename
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;

-- Create Base Tables
-- Description: Core entity tables for the CMS system

-- Venues (Cụm sân)
CREATE TABLE venues (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    address VARCHAR(500) NOT NULL,
    city VARCHAR(100) NOT NULL,
    district VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(255) NOT NULL,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    description TEXT,
    logo_url VARCHAR(500),
    opening_time TIME NOT NULL,
    closing_time TIME NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID,
    updated_by UUID,
    deleted_at TIMESTAMP,
    is_deleted BOOLEAN DEFAULT false
);

-- Courts (Sân)
CREATE TABLE courts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    venue_id UUID NOT NULL REFERENCES venues(id),
    name VARCHAR(255) NOT NULL,
    court_number VARCHAR(50) NOT NULL,
    type SMALLINT NOT NULL, -- 1: Pickleball, 2: Tennis
    surface SMALLINT NOT NULL, -- 1: Indoor, 2: Outdoor, 3: Covered
    status SMALLINT DEFAULT 1, -- 1: Available, 2: Occupied, 3: Maintenance, 4: Reserved
    has_lighting BOOLEAN DEFAULT false,
    is_indoor BOOLEAN DEFAULT false,
    max_players INT DEFAULT 4,
    features JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID,
    updated_by UUID,
    deleted_at TIMESTAMP,
    is_deleted BOOLEAN DEFAULT false
);

-- Users
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(20) NOT NULL UNIQUE,
    password_hash VARCHAR(500) NOT NULL,
    role SMALLINT NOT NULL, -- 1: Customer, 2: Receptionist, 3: Coach, 4: Manager, 5: Admin
    skill_level SMALLINT, -- 1: Beginner, 2: Intermediate, 3: Advanced, 4: Professional
    avatar_url VARCHAR(500),
    date_of_birth DATE,
    gender SMALLINT, -- 1: Male, 2: Female, 3: Other
    is_active BOOLEAN DEFAULT true,
    email_confirmed BOOLEAN DEFAULT false,
    phone_confirmed BOOLEAN DEFAULT false,
    last_login_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID,
    updated_by UUID,
    deleted_at TIMESTAMP,
    is_deleted BOOLEAN DEFAULT false
);

-- Bookings (Đặt sân)
CREATE TABLE bookings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    court_id UUID NOT NULL REFERENCES courts(id),
    user_id UUID NOT NULL REFERENCES users(id),
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP NOT NULL,
    status SMALLINT DEFAULT 1, -- 1: Pending, 2: Confirmed, 3: Completed, 4: Cancelled, 5: NoShow
    type SMALLINT DEFAULT 1, -- 1: Single, 2: Recurring, 3: Group
    total_amount DECIMAL(15, 2) NOT NULL,
    paid_amount DECIMAL(15, 2) DEFAULT 0,
    remaining_amount DECIMAL(15, 2) NOT NULL,
    notes TEXT,
    cancellation_reason TEXT,
    cancelled_at TIMESTAMP,
    number_of_players INT DEFAULT 1,
    is_recurring BOOLEAN DEFAULT false,
    recurrence_pattern JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID,
    updated_by UUID,
    deleted_at TIMESTAMP,
    is_deleted BOOLEAN DEFAULT false
);

-- Payments (Thanh toán)
CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id UUID NOT NULL REFERENCES bookings(id),
    user_id UUID NOT NULL REFERENCES users(id),
    amount DECIMAL(15, 2) NOT NULL,
    method SMALLINT NOT NULL, -- 1: Cash, 2: Bank Transfer, 3: MoMo, 4: VNPay, 5: ZaloPay, 6: Credit Card
    status SMALLINT DEFAULT 1, -- 1: Pending, 2: Completed, 3: Failed, 4: Refunded, 5: Cancelled
    transaction_id VARCHAR(255),
    gateway_response JSONB,
    paid_at TIMESTAMP,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID,
    updated_by UUID,
    deleted_at TIMESTAMP,
    is_deleted BOOLEAN DEFAULT false
);

-- Membership Plans (Gói thành viên)
CREATE TABLE membership_plans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    monthly_price DECIMAL(15, 2) NOT NULL,
    duration_months INT NOT NULL,
    discount_percentage INT DEFAULT 0,
    benefits JSONB,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID,
    updated_by UUID,
    deleted_at TIMESTAMP,
    is_deleted BOOLEAN DEFAULT false
);

-- Memberships (Thành viên)
CREATE TABLE memberships (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id),
    membership_plan_id UUID NOT NULL REFERENCES membership_plans(id),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    status SMALLINT DEFAULT 1, -- 1: Active, 2: Expired, 3: Suspended, 4: Cancelled
    loyalty_points INT DEFAULT 0,
    total_spent DECIMAL(15, 2) DEFAULT 0,
    auto_renew BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID,
    updated_by UUID,
    deleted_at TIMESTAMP,
    is_deleted BOOLEAN DEFAULT false
);

-- Create indexes for performance
CREATE INDEX idx_venues_city ON venues(city) WHERE is_deleted = false;
CREATE INDEX idx_courts_venue_id ON courts(venue_id) WHERE is_deleted = false;
CREATE INDEX idx_courts_status ON courts(status) WHERE is_deleted = false;
CREATE INDEX idx_users_email ON users(email) WHERE is_deleted = false;
CREATE INDEX idx_users_phone ON users(phone) WHERE is_deleted = false;
CREATE INDEX idx_users_role ON users(role) WHERE is_deleted = false;
CREATE INDEX idx_bookings_court_id ON bookings(court_id) WHERE is_deleted = false;
CREATE INDEX idx_bookings_user_id ON bookings(user_id) WHERE is_deleted = false;
CREATE INDEX idx_bookings_start_time ON bookings(start_time) WHERE is_deleted = false;
CREATE INDEX idx_bookings_status ON bookings(status) WHERE is_deleted = false;
CREATE INDEX idx_payments_booking_id ON payments(booking_id) WHERE is_deleted = false;
CREATE INDEX idx_payments_user_id ON payments(user_id) WHERE is_deleted = false;
CREATE INDEX idx_memberships_user_id ON memberships(user_id) WHERE is_deleted = false;

-- Add comments
COMMENT ON TABLE venues IS 'Court venues/clusters (Cụm sân)';
COMMENT ON TABLE courts IS 'Individual courts within venues';
COMMENT ON TABLE users IS 'System users (customers, staff, admins)';
COMMENT ON TABLE bookings IS 'Court bookings/reservations';
COMMENT ON TABLE payments IS 'Payment transactions';
COMMENT ON TABLE membership_plans IS 'Membership plan templates';
COMMENT ON TABLE memberships IS 'User membership subscriptions';

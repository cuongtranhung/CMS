# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Hệ thống Quản lý Cụm Sân Thể thao** - Sports Court Management System for Pickleball & Tennis venues in Vietnam.

This is a comprehensive SaaS platform targeting Vietnamese Pickleball and Tennis court owners, consisting of:
- **Web Admin Dashboard** (React + ASP.NET Core) - for venue owners/staff
- **Mobile Apps** (Flutter) - for customers (iOS/Android)
- **Kiosk Display** (PWA) - for on-site check-in and display

### Primary Markets
- Pickleball & Tennis court clusters in Hanoi and Ho Chi Minh City
- Private sports clubs in urban areas and apartment complexes
- 5-50 court venues looking to increase revenue by 30% through digital transformation

## Tech Stack Architecture

### Backend (ASP.NET Core)
- **Language**: C# 12
- **Framework**: ASP.NET Core 8.0
- **API**: RESTful with Swagger/OpenAPI documentation
- **ORM**: Entity Framework Core with PostgreSQL
- **Authentication**: JWT + OAuth 2.0
- **Real-time**: SignalR for live court status updates
- **Background Jobs**: Hangfire for billing, reminders, reports
- **Caching**: Redis 7+ for sessions, court availability, pricing rules

### Frontend (React)
- **Framework**: React 18+
- **State**: Redux Toolkit
- **UI Library**: Material-UI (MUI) or Ant Design
- **Styling**: Tailwind CSS
- **Build**: Vite
- **Forms**: React Hook Form + Yup validation
- **Charts**: Recharts / Chart.js
- **Real-time**: Socket.io-client

### Mobile (Flutter)
- **Framework**: Flutter 3.x
- **State**: Riverpod or Bloc
- **UI**: Material Design 3
- **Storage**: Hive or SQLite
- **HTTP**: Dio
- **Push**: Firebase Cloud Messaging

### Database
- **Primary**: PostgreSQL 15+ (Production: DB_HOST=125.212.235.148, DB_PORT=63432)
- **Schema**: Normalized (3NF) with soft deletes, audit columns, UUID primary keys
- **Caching**: Redis (sessions, court availability, pricing, user profiles)
- **Search**: Elasticsearch (Phase 2)
- **Analytics**: BigQuery for data warehouse

### Infrastructure
- **Cloud**: AWS (ap-southeast-1 Singapore region)
- **CI/CD**: GitHub Actions / GitLab CI
- **Containers**: Docker
- **Orchestration**: Kubernetes/ECS (future)
- **IaC**: Terraform
- **CDN**: CloudFront
- **File Storage**: AWS S3

## Core System Architecture

### Multi-Tier Architecture
```
Users (Customers, Staff, Owners, Coaches)
    ↓
CDN / CloudFlare (Static Assets)
    ↓
Load Balancer (AWS ELB / Nginx)
    ↓
┌─────────────────┬─────────────────┐
│  Web Servers    │  API Servers    │
│  (React SPA)    │  (ASP.NET Core) │
└─────────────────┴────────┬────────┘
                           │
    ┌──────────────────────┼──────────────────────┐
    │                      │                      │
┌───────────┐    ┌─────────────────┐    ┌────────────────┐
│ Mobile    │    │ Background Jobs │    │ Real-time      │
│ (Flutter) │    │ (Hangfire)      │    │ (SignalR)      │
└───────────┘    └─────────────────┘    └────────────────┘
                           │
    ┌──────────────────────┼──────────────────────┐
    │                      │                      │
┌──────────┐         ┌─────────┐          ┌─────────┐
│PostgreSQL│         │ Redis   │          │ AWS S3  │
│(Master + │         │ Cache   │          │ Files   │
│ Slave)   │         └─────────┘          └─────────┘
└──────────┘
```

### External Integrations
- **Payment Gateways**: MoMo, VNPay, ZaloPay
- **Messaging**: SMS (Esms), Email (SendGrid), Push (FCM)
- **Other**: Google Maps, Weather API, E-invoice

## Core Domain Model

### 10 Primary Modules

1. **Court Management** - Court info, status, scheduling, maintenance
2. **Booking System** - Online/offline reservations, recurring bookings, group bookings
3. **Payment & Accounting** - Multi-channel payments, invoicing, debt tracking
4. **Membership Management** - Subscription plans, recurring billing, loyalty points
5. **Customer Management** - CRM, customer profiles, booking history
6. **Staff Management** - Roles, schedules, performance, commissions
7. **Inventory & Equipment** - Rackets, balls, rental management
8. **Reporting & Analytics** - Revenue, occupancy, customer insights
9. **Marketing & Communication** - Email/SMS campaigns, vouchers, promotions
10. **System Administration** - Settings, permissions, audit logs

### Key Database Entities

**Core Tables** (use soft deletes, audit columns, UUID PKs):
- `venues` - Court clusters (cụm sân)
- `courts` - Individual courts with type (pickleball/tennis), surface, features
- `users` - Customers, staff, owners with skill levels
- `user_roles` - RBAC (customer, admin, manager, receptionist, coach)
- `bookings` - Reservations with status (confirmed, pending, cancelled, completed)
- `payments` - Transactions with payment method tracking
- `memberships` - Subscription plans and customer memberships
- `transactions` - Financial ledger with double-entry accounting

**Timezone & Localization**:
- All staff location updates stored in `staffs.updatedAt` (UTC+0)
- Display timezone: Asia/Ho_Chi_Minh
- Currency: VND with thousand separators (1,000,000đ)
- Date format: DD/MM/YYYY, 24-hour time

## Performance Requirements

### Response Time Targets
- **API P50**: < 200ms
- **API P95**: < 500ms
- **API P99**: < 1,000ms
- **Page Load (LCP)**: < 2.5s
- **Simple DB queries**: < 10ms
- **Complex queries**: < 100ms

### Scalability Targets
- **Year 1**: 10,000 concurrent users, 100 TPS (bookings)
- **Year 3**: 50,000 concurrent users
- **Auto-scaling**: CPU > 70% (scale up), CPU < 30% (scale down)

### Availability
- **SLA**: 99.5% uptime (≈ 3.6 hours downtime/month)
- **Maintenance**: Sundays 2-5 AM (7-day advance notice)
- **Backup**: Daily full + 6-hour incremental, 30-day retention
- **RTO**: < 1 hour, **RPO**: < 6 hours

## Security Standards

### Authentication
- MFA for admin accounts
- Password: min 8 chars, bcrypt cost 12
- Session timeout: 30 min inactivity
- Max failed logins: 5 (then CAPTCHA/lock)

### Data Protection
- **At rest**: AES-256 for databases
- **In transit**: TLS 1.3 for all connections
- **No credit card storage** (PCI DSS compliance)
- **GDPR-like**: Right to be forgotten, data minimization

### OWASP Top 10 Protection
- SQL Injection → Parameterized queries (EF Core)
- XSS → Input sanitization, CSP headers
- CSRF → CSRF tokens
- Secure RBAC enforcement

### Required Security Headers
```
Strict-Transport-Security: max-age=31536000
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Content-Security-Policy: default-src 'self'
X-XSS-Protection: 1; mode=block
```

## Development Guidelines

### Code Quality Standards
- Follow SOLID principles and DRY
- Use dependency injection for testability
- Implement repository pattern for data access
- Use async/await for I/O operations
- Normalize database schema to 3NF
- All entities include: `created_at`, `updated_at`, `created_by`, `updated_by`, `deleted_at`

### API Design
- RESTful conventions with proper HTTP verbs
- Consistent error responses with proper status codes
- API versioning via URL path (/api/v1/)
- OpenAPI/Swagger documentation required
- Pagination for list endpoints (default: 20 items)

### Caching Strategy
```
Redis TTLs:
- Sessions: 24 hours
- Court availability: 10 seconds (real-time critical)
- Pricing rules: 1 hour
- User profiles: 30 minutes
```

### Real-time Updates
Use SignalR for:
- Court status changes (available → occupied)
- New bookings/cancellations
- Payment confirmations
- Live notifications to staff

### Testing Requirements
- Unit tests for business logic
- Integration tests for API endpoints
- E2E tests for critical booking/payment flows
- Load testing for scalability validation

## Language & Localization

### Primary Language: Vietnamese
- All user-facing content in Vietnamese
- Technical documentation can be in English
- Only create documentation files when explicitly requested
- Database supports Vietnamese text (UTF-8)

### Vietnamese Context
- Target cities: Hanoi (Hà Nội) and Ho Chi Minh City (Thành phố Hồ Chí Minh)
- Phone format: +84 prefix
- Payment methods popular in Vietnam: MoMo, VNPay, ZaloPay
- SMS provider: Esms.vn

## Production Database

**Connection Info**:
```
DB_HOST=125.212.235.148
DB_PORT=63432
DB_NAME=911db
DB_USER=postgres
DB_PASSWORD=password
```

**Important**: Staff location updates are stored in `staffs.updatedAt` column with UTC+0 timezone.

## Key Business Rules

### Booking Rules
- Minimum slot: 30 minutes
- Max advance booking: 30 days
- Recurring bookings supported (daily, weekly)
- No-show tracking with penalties
- Cancellation policy enforcement

### Pricing
- Dynamic pricing support (peak/off-peak)
- Different rates per court type and time slot
- Membership discounts
- Promotional codes/vouchers

### Payment
- Multi-channel: Cash, bank transfer, e-wallets
- Partial payments allowed
- Debt tracking with automatic reminders
- Refund workflow for cancellations

### Membership
- Monthly/quarterly/annual plans
- Recurring billing automation
- Loyalty points system
- Member-only benefits and priority booking

## Documentation Policy

**IMPORTANT**: Only create documentation (*.md files, README files) when explicitly requested by the user. Do not proactively generate documentation.

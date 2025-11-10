# 📚 DOCUMENTATION INDEX
# Hệ thống Quản lý Cụm Sân Thể thao
## Sports Court Management System - Complete Documentation

---

**Last Updated:** 09/11/2025
**Project Status:** Planning & Design Phase
**Target Launch:** Q1-Q2 2026

---

## 📋 MỤC LỤC TÀI LIỆU

### 1. BUSINESS & PRODUCT REQUIREMENTS

| Document | Size | Description | Status |
|----------|------|-------------|--------|
| [PRD_Part1_Business_Product.md](./PRD_Part1_Business_Product.md) | 105KB | Business strategy, market analysis, user requirements (Sections 1-7) | ✅ Complete |
| [PRD_Part2_Technical_Implementation.md](./PRD_Part2_Technical_Implementation.md) | 113KB | Technical specs, architecture, security (Sections 8-18) | ✅ Complete |
| [Presentation_Deck.md](./Presentation_Deck.md) | 26KB | Investor/stakeholder presentation (28 slides) | ✅ Complete |

---

### 2. DATABASE DESIGN

| Document | Size | Description | Status |
|----------|------|-------------|--------|
| [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) | 52KB | Single-tenant database schema (40+ tables) | ✅ Complete |
| [DATABASE_SCHEMA_SAAS.md](./DATABASE_SCHEMA_SAAS.md) | 34KB | Multi-tenant SaaS architecture with RLS | ✅ Complete |
| [DATABASE_SCHEMA_PUBLIC_BOOKING.md](./DATABASE_SCHEMA_PUBLIC_BOOKING.md) | 53KB | Public booking system tables & indexes | ✅ Complete |

---

### 3. FEATURE SPECIFICATIONS

| Document | Size | Description | Status |
|----------|------|-------------|--------|
| [FEATURE_PUBLIC_BOOKING_SYSTEM.md](./FEATURE_PUBLIC_BOOKING_SYSTEM.md) | 57KB | Public court booking & discovery system | ✅ Complete |

---

### 4. PROJECT MANAGEMENT

| Document | Size | Description | Status |
|----------|------|-------------|--------|
| [PROJECT_TRACKER.md](./PROJECT_TRACKER.md) | 12KB | 2026 project timeline & milestones | ✅ Complete |

---

### 5. DATABASE MIGRATIONS

| File | Size | Description | Status |
|------|------|-------------|--------|
| [001_create_public_booking_tables.sql](./migrations/001_create_public_booking_tables.sql) | 23KB | Create 8 new tables for public booking | ✅ Ready |
| [002_create_functions_triggers.sql](./migrations/002_create_functions_triggers.sql) | 13KB | Functions, triggers, and RLS policies | ✅ Ready |
| [003_seed_sample_data.sql](./migrations/003_seed_sample_data.sql) | 12KB | Sample data for testing | ✅ Ready |

---

## 🎯 QUICK START GUIDE

### For Product Managers
1. Start with [PRD_Part1_Business_Product.md](./PRD_Part1_Business_Product.md) - Business overview
2. Review [Presentation_Deck.md](./Presentation_Deck.md) - Stakeholder presentation
3. Check [PROJECT_TRACKER.md](./PROJECT_TRACKER.md) - Timeline & milestones

### For Developers
1. Read [PRD_Part2_Technical_Implementation.md](./PRD_Part2_Technical_Implementation.md) - Technical specs
2. Study [DATABASE_SCHEMA_SAAS.md](./DATABASE_SCHEMA_SAAS.md) - Database architecture
3. Review [FEATURE_PUBLIC_BOOKING_SYSTEM.md](./FEATURE_PUBLIC_BOOKING_SYSTEM.md) - Feature specs
4. Run migrations in `./migrations/` folder in order

### For Designers
1. Review UI requirements in [PRD_Part2_Technical_Implementation.md](./PRD_Part2_Technical_Implementation.md#11)
2. Study user flows in [FEATURE_PUBLIC_BOOKING_SYSTEM.md](./FEATURE_PUBLIC_BOOKING_SYSTEM.md#3)
3. Check wireframes and mockups section

---

## 📖 DOCUMENT RELATIONSHIPS

```
Presentation_Deck.md
    └─> High-level overview

PRD_Part1_Business_Product.md
    ├─> Business strategy & market analysis
    ├─> 10 core modules detailed
    └─> User stories & functional requirements

PRD_Part2_Technical_Implementation.md
    ├─> Technical architecture
    ├─> Non-functional requirements
    ├─> Security & compliance
    └─> API specifications

DATABASE_SCHEMA_SAAS.md
    ├─> Multi-tenant architecture
    ├─> Tenant management
    └─> Subscription & billing

DATABASE_SCHEMA_PUBLIC_BOOKING.md
    ├─> Public booking tables
    ├─> Real-time availability
    └─> Guest checkout flow

FEATURE_PUBLIC_BOOKING_SYSTEM.md
    ├─> Feature specification
    ├─> User stories
    ├─> API endpoints
    └─> Success metrics

migrations/
    ├─> 001_create_public_booking_tables.sql
    ├─> 002_create_functions_triggers.sql
    └─> 003_seed_sample_data.sql
```

---

## 📊 PROJECT OVERVIEW

### Vision
**"Xây dựng nền tảng quản lý cụm sân thể thao toàn diện, giúp chủ sân Pickleball & Tennis tăng doanh thu 30% và nâng cao trải nghiệm khách hàng."**

### Target Market
- 🎯 **Primary:** 500 Pickleball & Tennis venues in Vietnam
- 🎯 **Launch:** 10 pilot venues (Q1 2026)
- 🎯 **Year 1:** 150 venues, $180K ARR
- 🎯 **Geography:** Hanoi & Ho Chi Minh City

### Tech Stack
- **Backend:** ASP.NET Core 8.0 (C#)
- **Frontend:** React 18+ TypeScript
- **Mobile:** Flutter 3.x
- **Database:** PostgreSQL 15+
- **Cache:** Redis 7+
- **Cloud:** AWS (Singapore region)

---

## 🗂️ DATABASE SUMMARY

### Total Tables: 48+

**Core Tables (12):**
- tenants, subscription_plans, venues, courts
- users, user_roles, bookings, payments
- memberships, loyalty_points, vouchers, invoices

**Public Booking Tables (8):**
- public_venue_listings
- public_court_availability
- guest_bookings
- venue_reviews
- venue_photos
- venue_view_logs
- venue_search_logs
- booking_lock_sessions

**CRM & Marketing (8):**
- customer_segments, referrals, campaigns
- email_templates, sms_logs, notifications

**Tournament (5):**
- tournaments, tournament_participants
- tournament_matches, tournament_brackets

**Staff & Inventory (6):**
- staff_shifts, staff_performance
- equipment, equipment_rentals, inventory_transactions

**Analytics (9):**
- court_utilization_stats, revenue_stats
- customer_lifetime_value, tenant_usage_logs
- system_health_metrics

---

## 🎯 KEY FEATURES

### 1. Multi-Tenant SaaS
- ✅ Shared database with RLS
- ✅ Subscription plans: Basic, Professional, Enterprise
- ✅ Usage tracking & billing
- ✅ Tenant isolation & security

### 2. Public Booking Platform
- ✅ Search & discover courts by location
- ✅ Real-time availability calendar
- ✅ Guest checkout (no account required)
- ✅ Online payment (MoMo, VNPay, ZaloPay)
- ✅ Reviews & ratings

### 3. Admin Dashboard
- ✅ Court management
- ✅ Booking management
- ✅ Payment & billing
- ✅ Membership management
- ✅ Analytics & reporting

### 4. Mobile App
- ✅ Customer booking
- ✅ QR check-in
- ✅ Payment wallet
- ✅ Loyalty points
- ✅ Push notifications

---

## 📈 SUCCESS METRICS

### Year 1 Targets (2026)
- 💰 **Revenue:** $180,000 ARR
- 🏢 **Customers:** 150 venues
- 📊 **Market Share:** 10% of VN market
- ⭐ **NPS:** >50
- 📉 **Churn:** <10%

### Product KPIs
- **Uptime:** 99.5%
- **API P95:** <500ms
- **Page Load:** <2s
- **Online Booking %:** 80%
- **Online Payment %:** 70%

---

## 🚀 DEVELOPMENT ROADMAP

### Phase 1: MVP (Q1 2026 - 3 months)
**Target:** 10 pilot venues, 30M VND MRR

- Month 1: Foundation & core API
- Month 2: Payment integration & web admin
- Month 3: Mobile app & beta launch

### Phase 2: Version 1.0 (Q2 2026 - 3 months)
**Target:** 50 venues, 160M VND MRR

- Month 4: Advanced features
- Month 5: Performance optimization
- Month 6: Public launch

### Phase 3: Growth (Q3-Q4 2026 - 6 months)
**Target:** 150 venues, 360M VND MRR

- Q3: Advanced analytics & community
- Q4: White-label & regional expansion

---

## 🔧 TECHNICAL ARCHITECTURE

### Multi-Tier Architecture
```
Users (Web/Mobile/Kiosk)
    ↓
CDN / CloudFlare
    ↓
Load Balancer
    ↓
┌─────────────────┬─────────────────┐
│  Web (React)    │  API (ASP.NET)  │
└─────────────────┴────────┬────────┘
                           │
    ┌──────────────────────┼──────────────┐
    ↓                      ↓              ↓
PostgreSQL            Redis Cache    AWS S3
(Master+Slave)        (Session)      (Files)
```

### Database Architecture
- **Isolation:** Row-Level Security (RLS)
- **Partitioning:** By tenant_id for large tables
- **Replication:** Master-Slave for read scaling
- **Backup:** Daily full + 6-hour incremental

---

## 📞 SUPPORT & CONTACT

### Development Team
- **Tech Lead:** [Contact]
- **Product Manager:** [Contact]
- **Backend Team:** 2 developers
- **Frontend Team:** 2 developers
- **Mobile Team:** 1 developer

### Project Links
- **GitHub:** [Repository URL]
- **Jira:** [Project Board]
- **Figma:** [Design Files]
- **Staging:** [Environment URL]

---

## 🔄 DOCUMENT VERSION CONTROL

All documents follow semantic versioning:
- **Major.Minor** (e.g., 1.0, 1.1, 2.0)
- Major = Breaking changes
- Minor = Additions/improvements

### Change Log
| Date | Version | Document | Changes |
|------|---------|----------|---------|
| 2025-11-09 | 1.0 | All docs | Initial creation |
| 2025-11-09 | 1.1 | PRD | Split into Part 1 & Part 2 |
| 2025-11-09 | 2.0 | Database | Added SaaS multi-tenant schema |
| 2025-11-09 | 1.0 | Feature | Added public booking system |

---

## ✅ CHECKLIST: Before Development

### Documentation Review
- [ ] All stakeholders reviewed PRD Part 1
- [ ] Tech team reviewed PRD Part 2
- [ ] Database schema approved by DBA
- [ ] UI/UX designs approved
- [ ] API contracts defined

### Environment Setup
- [ ] Development environment ready
- [ ] Staging environment configured
- [ ] CI/CD pipeline set up
- [ ] Database migrations tested
- [ ] Third-party API keys obtained

### Team Alignment
- [ ] Sprint planning completed
- [ ] User stories in backlog
- [ ] Technical tasks estimated
- [ ] Definition of Done agreed
- [ ] Communication channels set up

---

## 📝 NOTES

### Key Decisions
1. **Multi-tenant architecture:** Shared database with RLS for cost efficiency
2. **Public booking:** Instant booking mode for faster conversion
3. **Payment:** Require 30% deposit for online bookings
4. **Technology:** ASP.NET Core + React for team expertise

### Assumptions
1. All venues have stable internet (4G/WiFi)
2. 90%+ customers have smartphones
3. Payment gateways (MoMo, VNPay) remain stable
4. Pickleball market continues growing in Vietnam

### Constraints
1. Budget: ≤1.2B VND (~$50K USD)
2. Timeline: 6 months to Version 1.0
3. Team: 13 members
4. Compliance: Vietnamese tax & e-invoice regulations

---

## 🆘 TROUBLESHOOTING

### Can't find specific information?
- Search across all docs using Ctrl+F
- Check the related documents section
- Review the cross-references

### Need technical details?
- Check PRD Part 2 for architecture
- Review DATABASE_SCHEMA_SAAS.md for data model
- See FEATURE docs for specific features

### Need business context?
- Check PRD Part 1 for market analysis
- Review Presentation_Deck.md for overview
- See PROJECT_TRACKER.md for timeline

---

**Happy Building! 🚀**

For questions or clarifications, contact the Product Team.

# MIGRATION COVERAGE REPORT
# Analysis of SQL Migration Files

**Date:** 10/11/2025 19:35
**Location:** /migrations/
**Total Files:** 4 SQL files
**Status:** ⚠️ THIẾU 43 CORE TABLES

---

## 📊 FILES HIỆN CÓ

| File | Size | Tables | Status |
|------|------|--------|--------|
| 001_create_public_booking_tables.sql | 23KB | 8 | ✅ |
| 002_create_functions_triggers.sql | 13KB | 0 | ✅ |
| 003_seed_sample_data.sql | 12KB | 0 | ✅ |
| 004_add_remaining_30_tables.sql | 36KB | 29 | ✅ |

**TOTAL:** 37 tables trong migrations

---

## ⚠️ THIẾU 43 CORE TABLES

**Các tables core từ DATABASE_SCHEMA.md CHƯA CÓ trong migrations:**

### Core (4):
- tenants, venues, courts, users

### Booking (3):
- bookings, recurring_bookings, booking_locks

### Payment (6):
- payment_transactions, invoices, invoice_items
- user_wallets, wallet_transactions, pricing_rules

### Membership (3):
- membership_plans, memberships, membership_usage_logs

### CRM (6):
- customer_segments, customer_segment_members
- loyalty_points, loyalty_point_transactions
- vouchers, voucher_usage

### Tournament (3):
- tournaments, tournament_participants, tournament_matches

### Staff (3):
- user_roles, staff_shifts, staff_performance

### Inventory (3):
- equipment, equipment_rentals, inventory_transactions

### Analytics (3):
- court_utilization_stats, revenue_stats, customer_lifetime_value

### Court Management (3):
- Đã có trong DATABASE_SCHEMA.md nhưng chưa có migration

### SAAS (6):
- subscription_plans, tenant_subscriptions
- tenant_invoices, tenant_invoice_items, tenant_payments, tenant_usage_logs

**TOTAL THIẾU:** 43 tables

---

## 🎯 CẦN TẠO

**Migration 000_create_core_schema.sql**
- 43 core tables
- Essential for system to run
- Priority: URGENT

**Current:** 37/80 = 46% coverage
**Target:** 80/80 = 100%

---

**Status:** ⚠️ CRITICAL - Need core tables migration

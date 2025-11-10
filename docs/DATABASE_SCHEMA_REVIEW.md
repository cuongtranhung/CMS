# DATABASE SCHEMA REVIEW
# Coverage Analysis vs 10 Modules
## Hệ thống Quản lý Cụm Sân Thể thao

---

**Date:** 10/11/2025 18:30
**Purpose:** Verify database schema covers all 10 modules
**Files Reviewed:** 3 database schema files
**Total Tables:** 60 tables across 3 files

---

## 📊 SUMMARY

### Files Overview

| File | Tables | Purpose | Status |
|------|--------|---------|--------|
| DATABASE_SCHEMA.md | 34 | Single-tenant base schema | ✅ |
| DATABASE_SCHEMA_PUBLIC_BOOKING.md | 10 | Public booking system | ✅ |
| DATABASE_SCHEMA_SAAS.md | 16 | Multi-tenant SaaS | ✅ |

**TOTAL:** 60 tables (có overlap giữa các files)

---

## 🗂️ MODULE vs TABLES MAPPING

### ✅ MODULE 1: COURT MANAGEMENT (10 screens)

**Tables cần thiết:**
- ✅ `venues` - Cụm sân (DATABASE_SCHEMA.md)
- ✅ `courts` - Sân thể thao (DATABASE_SCHEMA.md)
- ✅ `pricing_rules` - Quy tắc giá (DATABASE_SCHEMA_PUBLIC_BOOKING.md)
- ✅ `court_utilization_stats` - Thống kê công suất (DATABASE_SCHEMA.md)
- ⚠️ **THIẾU:** `court_maintenance_schedule` - Lịch bảo trì
- ⚠️ **THIẾU:** `court_features` - Tính năng sân
- ⚠️ **THIẾU:** `court_operating_hours` - Giờ hoạt động riêng

**Coverage:** 4/7 tables (57%) - **CẦN BỔ SUNG 3 TABLES**

---

### ✅ MODULE 2: BOOKING SYSTEM (25 screens)

**Tables cần thiết:**
- ✅ `bookings` - Đặt sân (DATABASE_SCHEMA.md)
- ✅ `recurring_bookings` - Đặt định kỳ (DATABASE_SCHEMA.md)
- ✅ `booking_locks` - Khóa tạm thời (DATABASE_SCHEMA_PUBLIC_BOOKING.md)
- ✅ `guest_bookings` - Khách không tài khoản (DATABASE_SCHEMA_PUBLIC_BOOKING.md)
- ✅ `public_court_availability` - Lịch trống công khai (DATABASE_SCHEMA_PUBLIC_BOOKING.md)
- ✅ `public_venue_listings` - Danh sách công khai (DATABASE_SCHEMA_PUBLIC_BOOKING.md)
- ✅ `venue_photos` - Ảnh venue (DATABASE_SCHEMA_PUBLIC_BOOKING.md)
- ✅ `venue_reviews` - Đánh giá (DATABASE_SCHEMA_PUBLIC_BOOKING.md)
- ✅ `booking_lock_sessions` - Session locks (DATABASE_SCHEMA_PUBLIC_BOOKING.md)
- ⚠️ **THIẾU:** `waitlist` - Danh sách chờ
- ⚠️ **THIẾU:** `group_bookings` - Đặt nhóm

**Coverage:** 9/11 tables (82%) - **CẦN BỔ SUNG 2 TABLES**

---

### ✅ MODULE 3: PAYMENT & BILLING (12 screens)

**Tables cần thiết:**
- ✅ `payment_transactions` - Giao dịch thanh toán (DATABASE_SCHEMA.md)
- ✅ `invoices` - Hóa đơn (DATABASE_SCHEMA.md)
- ✅ `invoice_items` - Chi tiết hóa đơn (DATABASE_SCHEMA.md)
- ✅ `pricing_rules` - Bảng giá (DATABASE_SCHEMA_PUBLIC_BOOKING.md)
- ✅ `user_wallets` - Ví điện tử (DATABASE_SCHEMA.md)
- ✅ `wallet_transactions` - Giao dịch ví (DATABASE_SCHEMA.md)
- ⚠️ **THIẾU:** `debt_management` - Quản lý công nợ
- ⚠️ **THIẾU:** `payment_reminders` - Nhắc thanh toán
- ⚠️ **THIẾU:** `refunds` - Hoàn tiền

**Coverage:** 6/9 tables (67%) - **CẦN BỔ SUNG 3 TABLES**

---

### ✅ MODULE 4: MEMBERSHIP MANAGEMENT (23 screens)

**Tables cần thiết:**
- ✅ `membership_plans` - Các gói hội viên (DATABASE_SCHEMA.md)
- ✅ `memberships` - Thành viên (DATABASE_SCHEMA.md)
- ✅ `membership_usage_logs` - Lịch sử sử dụng (DATABASE_SCHEMA.md)
- ⚠️ **THIẾU:** `membership_freeze_requests` - Yêu cầu tạm dừng
- ⚠️ **THIẾU:** `guest_passes` - Vé khách mời
- ⚠️ **THIẾU:** `membership_upgrades` - Nâng cấp gói

**Coverage:** 3/6 tables (50%) - **CẦN BỔ SUNG 3 TABLES**

---

### ✅ MODULE 5: CRM (18 screens)

**Tables cần thiết:**
- ✅ `users` - Khách hàng (DATABASE_SCHEMA.md)
- ✅ `customer_segments` - Phân khúc (DATABASE_SCHEMA.md)
- ✅ `customer_segment_members` - Thành viên phân khúc (DATABASE_SCHEMA.md)
- ✅ `loyalty_points` - Điểm tích lũy (DATABASE_SCHEMA.md)
- ✅ `loyalty_point_transactions` - Giao dịch điểm (DATABASE_SCHEMA.md)
- ✅ `customer_lifetime_value` - CLV (DATABASE_SCHEMA.md)
- ⚠️ **THIẾU:** `support_tickets` - Tickets hỗ trợ
- ⚠️ **THIẾU:** `customer_communications` - Lịch sử liên lạc
- ⚠️ **THIẾU:** `customer_timeline` - Dòng thời gian

**Coverage:** 6/9 tables (67%) - **CẦN BỔ SUNG 3 TABLES**

---

### ✅ MODULE 6: TOURNAMENT & EVENTS (20 screens)

**Tables cần thiết:**
- ✅ `tournaments` - Giải đấu (DATABASE_SCHEMA.md)
- ✅ `tournament_participants` - Người tham gia (DATABASE_SCHEMA.md)
- ✅ `tournament_matches` - Trận đấu (DATABASE_SCHEMA.md)
- ⚠️ **THIẾU:** `tournament_brackets` - Bảng đấu chi tiết
- ⚠️ **THIẾU:** `match_scores` - Điểm từng set
- ⚠️ **THIẾU:** `tournament_photos` - Thư viện ảnh
- ⚠️ **THIẾU:** `certificates` - Giấy chứng nhận

**Coverage:** 3/7 tables (43%) - **CẦN BỔ SUNG 4 TABLES**

---

### ✅ MODULE 7: STAFF MANAGEMENT (15 screens)

**Tables cần thiết:**
- ✅ `staff_shifts` - Ca làm việc (DATABASE_SCHEMA.md)
- ✅ `staff_performance` - Hiệu suất (DATABASE_SCHEMA.md)
- ✅ `user_roles` - Vai trò (DATABASE_SCHEMA.md)
- ⚠️ **THIẾU:** `shift_templates` - Mẫu ca làm
- ⚠️ **THIẾU:** `time_off_requests` - Xin nghỉ
- ⚠️ **THIẾU:** `attendance_logs` - Chấm công chi tiết
- ⚠️ **THIẾU:** `payroll` - Bảng lương
- ⚠️ **THIẾU:** `commissions` - Hoa hồng

**Coverage:** 3/8 tables (38%) - **CẦN BỔ SUNG 5 TABLES**

---

### ✅ MODULE 8: INVENTORY & EQUIPMENT (19 screens)

**Tables cần thiết:**
- ✅ `equipment` - Thiết bị (DATABASE_SCHEMA.md)
- ✅ `equipment_rentals` - Cho thuê (DATABASE_SCHEMA.md)
- ✅ `inventory_transactions` - Giao dịch kho (DATABASE_SCHEMA.md)
- ⚠️ **THIẾU:** `purchase_orders` - Đơn nhập hàng
- ⚠️ **THIẾU:** `stock_alerts` - Cảnh báo tồn kho
- ⚠️ **THIẾU:** `equipment_maintenance` - Bảo trì thiết bị
- ⚠️ **THIẾU:** `inventory_counts` - Kiểm kê

**Coverage:** 3/7 tables (43%) - **CẦN BỔ SUNG 4 TABLES**

---

### ✅ MODULE 9: ANALYTICS & REPORTING (18 screens)

**Tables cần thiết:**
- ✅ `court_utilization_stats` - Công suất sân (DATABASE_SCHEMA.md)
- ✅ `revenue_stats` - Doanh thu (DATABASE_SCHEMA.md)
- ✅ `customer_lifetime_value` - CLV (DATABASE_SCHEMA.md)
- ⚠️ **THIẾU:** `financial_reports` - Báo cáo tài chính (cached)
- ⚠️ **THIẾU:** `custom_reports` - Báo cáo tùy chỉnh
- ⚠️ **THIẾU:** `scheduled_reports` - Báo cáo định kỳ

**Coverage:** 3/6 tables (50%) - **CẦN BỔ SUNG 3 TABLES**

---

### ✅ MODULE 10: MARKETING & PROMOTION (17 screens)

**Tables cần thiết:**
- ✅ `vouchers` - Mã giảm giá (DATABASE_SCHEMA.md)
- ✅ `voucher_usage` - Sử dụng voucher (DATABASE_SCHEMA.md)
- ✅ `referrals` - Giới thiệu (DATABASE_SCHEMA.md)
- ✅ `venue_view_logs` - Lượt xem (DATABASE_SCHEMA_PUBLIC_BOOKING.md)
- ✅ `venue_search_logs` - Tìm kiếm (DATABASE_SCHEMA_PUBLIC_BOOKING.md)
- ⚠️ **THIẾU:** `marketing_campaigns` - Chiến dịch
- ⚠️ **THIẾU:** `email_templates` - Mẫu email
- ⚠️ **THIẾU:** `sms_logs` - Lịch sử SMS
- ⚠️ **THIẾU:** `push_notifications` - Push notifications
- ⚠️ **THIẾU:** `ab_tests` - A/B testing

**Coverage:** 5/10 tables (50%) - **CẦN BỔ SUNG 5 TABLES**

---

## 📋 TỔNG KẾT COVERAGE

| Module | Tables Có | Tables Cần | Coverage | Status |
|--------|-----------|------------|----------|--------|
| 1. Court | 4 | 7 | 57% | ⚠️ Thiếu 3 |
| 2. Booking | 9 | 11 | 82% | ⚠️ Thiếu 2 |
| 3. Payment | 6 | 9 | 67% | ⚠️ Thiếu 3 |
| 4. Membership | 3 | 6 | 50% | ⚠️ Thiếu 3 |
| 5. CRM | 6 | 9 | 67% | ⚠️ Thiếu 3 |
| 6. Tournament | 3 | 7 | 43% | ⚠️ Thiếu 4 |
| 7. Staff | 3 | 8 | 38% | ⚠️ Thiếu 5 |
| 8. Inventory | 3 | 7 | 43% | ⚠️ Thiếu 4 |
| 9. Analytics | 3 | 6 | 50% | ⚠️ Thiếu 3 |
| 10. Marketing | 5 | 10 | 50% | ⚠️ Thiếu 5 |

**TOTAL:** 45 tables có / 80 tables cần = **56% coverage**

---

## ⚠️ TABLES THIẾU (35 tables)

### Cần bổ sung vào DATABASE_SCHEMA.md:

**Module 1 - Court (3 tables):**
```sql
1. court_maintenance_schedule
2. court_features
3. court_operating_hours
```

**Module 2 - Booking (2 tables):**
```sql
4. waitlist
5. group_bookings
```

**Module 3 - Payment (3 tables):**
```sql
6. debt_management
7. payment_reminders
8. refunds
```

**Module 4 - Membership (3 tables):**
```sql
9. membership_freeze_requests
10. guest_passes
11. membership_upgrades
```

**Module 5 - CRM (3 tables):**
```sql
12. support_tickets
13. customer_communications
14. customer_timeline
```

**Module 6 - Tournament (4 tables):**
```sql
15. tournament_brackets
16. match_scores
17. tournament_photos
18. certificates
```

**Module 7 - Staff (5 tables):**
```sql
19. shift_templates
20. time_off_requests
21. attendance_logs
22. payroll
23. commissions
```

**Module 8 - Inventory (4 tables):**
```sql
24. purchase_orders
25. stock_alerts
26. equipment_maintenance
27. inventory_counts
```

**Module 9 - Analytics (3 tables):**
```sql
28. financial_reports (materialized view)
29. custom_reports
30. scheduled_reports
```

**Module 10 - Marketing (5 tables):**
```sql
31. marketing_campaigns
32. email_templates
33. sms_logs
34. push_notifications
35. ab_tests
```

---

## 📈 DETAILED ANALYSIS

### Tables Hiện Có (Grouped by File)

**DATABASE_SCHEMA.md (34 tables):**
```
Core:
- venues
- courts
- users
- user_roles

Booking:
- bookings
- recurring_bookings

Payment:
- payment_transactions
- invoices
- invoice_items
- user_wallets
- wallet_transactions

Membership:
- membership_plans
- memberships
- membership_usage_logs

CRM:
- customer_segments
- customer_segment_members
- loyalty_points
- loyalty_point_transactions
- vouchers
- voucher_usage
- referrals
- customer_lifetime_value

Tournament:
- tournaments
- tournament_participants
- tournament_matches

Staff:
- staff_shifts
- staff_performance

Inventory:
- equipment
- equipment_rentals
- inventory_transactions

Analytics:
- court_utilization_stats
- revenue_stats
```

**DATABASE_SCHEMA_PUBLIC_BOOKING.md (10 tables):**
```
- public_venue_listings
- public_court_availability
- guest_bookings
- venue_reviews
- venue_photos
- venue_view_logs
- venue_search_logs
- booking_lock_sessions
- pricing_rules (duplicate)
```

**DATABASE_SCHEMA_SAAS.md (16 tables):**
```
SaaS/Tenant:
- tenants
- subscription_plans
- tenant_subscriptions
- tenant_invoices
- tenant_invoice_items
- tenant_payments
- tenant_usage_logs
- tenant_audit_logs
- system_health_metrics

Plus modifications to existing tables:
- Added tenant_id to all tables
- RLS policies
```

---

## 💡 RECOMMENDATIONS

### URGENT - Bổ sung 35 tables thiếu

**Priority 1 (MVP - 15 tables):**
```
Module 2: waitlist, group_bookings
Module 3: debt_management, refunds
Module 4: membership_freeze_requests
Module 7: attendance_logs, payroll
Module 8: purchase_orders, stock_alerts
Module 10: marketing_campaigns, email_templates, sms_logs
```

**Priority 2 (Full Features - 12 tables):**
```
Module 1: court_maintenance_schedule, court_features
Module 4: guest_passes, membership_upgrades
Module 5: support_tickets, customer_communications
Module 6: tournament_brackets, match_scores
Module 8: equipment_maintenance, inventory_counts
Module 9: custom_reports, scheduled_reports
```

**Priority 3 (Advanced - 8 tables):**
```
Module 1: court_operating_hours
Module 3: payment_reminders
Module 5: customer_timeline
Module 6: tournament_photos, certificates
Module 7: shift_templates, time_off_requests, commissions
Module 9: financial_reports
Module 10: push_notifications, ab_tests
```

---

## ✅ ACTION ITEMS

### Cần làm:

1. **Tạo migration mới:**
   - `004_add_missing_tables_module1.sql`
   - `005_add_missing_tables_modules2_3_4.sql`
   - `006_add_missing_tables_modules5_6_7.sql`
   - `007_add_missing_tables_modules8_9_10.sql`

2. **Cập nhật DATABASE_SCHEMA.md:**
   - Thêm 35 table definitions
   - Update ERD diagrams
   - Add indexes
   - Add foreign keys

3. **Cập nhật DATABASE_SCHEMA_SAAS.md:**
   - Add tenant_id to new tables
   - Add RLS policies

4. **Review & Testing:**
   - Verify all relationships
   - Check constraints
   - Performance indexes
   - Sample queries

---

## 🎯 ESTIMATED EFFORT

**To complete database schema:**

- Define 35 tables: ~8 giờ (15 phút/table)
- Create migrations: ~4 giờ
- Add indexes: ~2 giờ
- Add constraints: ~2 giờ
- Documentation: ~2 giờ
- Testing: ~2 giờ

**Total:** ~20 giờ (2.5 ngày)

---

## 📝 NEXT STEPS

1. ✅ Review this analysis
2. ⚠️ Create missing tables (35 tables)
3. ⚠️ Update schema files
4. ⚠️ Create migration scripts
5. ⚠️ Test với sample data
6. ✅ Mark as 100% complete

---

**Status:** ⚠️ 56% COMPLETE - NEED 35 MORE TABLES
**Priority:** HIGH - Blocking development
**Owner:** Database Team
**Deadline:** Before development sprint starts

🔴 **Cần bổ sung 35 tables để đạt 100% coverage!**

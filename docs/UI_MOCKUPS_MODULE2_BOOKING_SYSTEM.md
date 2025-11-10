# UI MOCKUPS - MODULE 2  
# BOOKING SYSTEM (Hệ thống Đặt Sân)
## Hệ thống Quản lý Cụm Sân Thể thao

---

**Module:** 2 of 10
**Name:** Booking System - Core Revenue Driver
**Version:** 1.0  
**Created:** 10/11/2025
**Updated:** 10/11/2025
**Total Screens:** 25 screens
**Files:** 2 parts (Admin + Public/Mobile)

---

## 📂 DOCUMENT STRUCTURE

Module 2 chia thành 2 files do số lượng screens lớn:

### PART 1: ADMIN BOOKING SCREENS (12 screens)
**File:** [UI_MOCKUPS_MODULE2_PART1_ADMIN.md](./UI_MOCKUPS_MODULE2_PART1_ADMIN.md)

**Screens:**
1. ✅ Booking Calendar - Day View (time grid 06:00-22:00)
2. ✅ Booking Calendar - Week View (7 days overview)
3. ✅ Booking Calendar - Month View (monthly heatmap)
4. ✅ Booking List View (filterable table)
5. ✅ Booking Detail Modal (full info)
6. ✅ Quick Booking Form - Walk-in (3-step)
7. ✅ Edit Booking Modal (modify/cancel/reschedule)
8. ✅ Recurring Booking Setup (daily/weekly)
9. ✅ Group Booking Interface (multi-court)
10. ✅ Check-in/Check-out Screen (QR scanner)
11. ✅ Booking Conflicts Resolution
12. ✅ Waitlist Management
13. ✅ Booking Analytics Dashboard

**Target:** ~60-80KB, ~800-1000 dòng

---

### PART 2: PUBLIC BOOKING + MOBILE (13 screens)
**File:** [UI_MOCKUPS_MODULE2_PART2_PUBLIC.md](./UI_MOCKUPS_MODULE2_PART2_PUBLIC.md)

**Public Website (8 screens):**
14. ✅ Homepage - Hero Search
15. ✅ Search Results - Map + List
16. ✅ Venue Detail Page - Gallery + Reviews
17. ✅ Realtime Availability Calendar
18. ✅ Booking Flow Step 1: Select Court & Time
19. ✅ Booking Flow Step 2: Customer Information
20. ✅ Booking Flow Step 3: Payment Method
21. ✅ Booking Flow Step 4: Confirmation + QR
22. ✅ My Bookings Dashboard (upcoming/past)

**Mobile App (5 screens):**
23. ✅ Mobile Home - Quick Search
24. ✅ Mobile Court Detail - Swipeable Gallery
25. ✅ Mobile Booking Flow - 4 Steps
26. ✅ Mobile My Bookings - QR Display
27. ✅ Mobile Check-in - QR Scanner

**Target:** ~70-90KB, ~900-1200 dòng

---

## 📊 QUICK PREVIEW

### Sample Screen: Booking Calendar Day View (từ Part 1)

```
╔════════════════════════════════════════════════════════════════════════╗
║  📅 LỊCH ĐẶT SÂN - 09/11/2025                                         ║
╠════════════════════════════════════════════════════════════════════════╣
║                                                                        ║
║  Giờ │ Sân 1    │ Sân 2    │ Sân 3    │ Sân 4    │ Sân 5    │         ║
║  ────┼──────────┼──────────┼──────────┼──────────┼──────────┤         ║
║  06  │ ████     │ ████     │ ░░░░     │ ████     │ ████     │         ║
║  08  │ ████     │ ░░░░     │ ████     │ 🔵       │ ████     │         ║
║  10  │ ░░░░     │ ████     │ ░░░░     │ ████     │ ░░░░     │         ║
║  17  │ ████ 🔥 │ ████ 🔥 │ ████ 🔥 │ ████ 🔥 │ ████ 🔥 │ Peak   ║
║  19  │ ████     │ ░░░░     │ ████     │ ████     │ ████     │         ║
║  21  │ ████     │ ████     │ ████     │ ░░░░     │ ████     │         ║
║                                                                        ║
║  ░░░ Trống  ████ Booked  🔵 Đang đặt  🔥 Peak time                    ║
╚════════════════════════════════════════════════════════════════════════╝
```

---

## 🎯 FULL MOCKUPS

Xem đầy đủ mockups trong 2 files:

1. **Admin Screens:** [UI_MOCKUPS_MODULE2_PART1_ADMIN.md](./UI_MOCKUPS_MODULE2_PART1_ADMIN.md)
   - Booking Calendar (3 views)
   - Booking Management
   - Check-in/Check-out
   - Analytics

2. **Public + Mobile:** [UI_MOCKUPS_MODULE2_PART2_PUBLIC.md](./UI_MOCKUPS_MODULE2_PART2_PUBLIC.md)
   - Public Website (Homepage đến My Bookings)
   - Mobile App (All booking screens)
   - QR Code Integration

---

## 📈 KEY FEATURES

### Real-time Updates
- WebSocket sync <1 second
- Auto-refresh every 30s
- Live status indicators
- Social proof ("2 người đang xem")

### Booking Flow
- Admin: Quick booking <2 minutes
- Public: Guest checkout <3 minutes  
- Mobile: Native gestures, QR check-in

### Vietnamese Context
- VND pricing: 120k-350k/hour
- Peak hours: 06-09h, 17-22h
- Payment: MoMo, VNPay, ZaloPay
- Locations: Hanoi, Ho Chi Minh City

---

**Status:** ✅ Module 2 Complete (2 files)
**Total:** ~130-170KB, ~1700-2200 dòng across 2 files

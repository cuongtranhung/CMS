# TÍNH NĂNG: PUBLIC COURT BOOKING SYSTEM
# Hệ thống Check & Đặt Sân Online Công Khai

---

**Version:** 1.0
**Created:** 09/11/2025
**Feature Priority:** P0 (Must Have - Revenue Driver)
**Epic:** Online Booking & Discovery

---

## 📋 MỤC LỤC

1. [Tổng quan tính năng](#1-tổng-quan-tính-năng)
2. [User Stories](#2-user-stories)
3. [Luồng hoạt động](#3-luồng-hoạt-động)
4. [Yêu cầu chức năng](#4-yêu-cầu-chức-năng)
5. [Giao diện người dùng](#5-giao-diện-người-dùng)
6. [Technical Implementation](#6-technical-implementation)
7. [Database Schema](#7-database-schema)
8. [API Endpoints](#8-api-endpoints)
9. [Security & Performance](#9-security--performance)
10. [Success Metrics](#10-success-metrics)

---

## 1. TỔNG QUAN TÍNH NĂNG

### 1.1 Vấn đề cần giải quyết

**Pain Points hiện tại:**
- ❌ Khách hàng không biết sân nào đang trống
- ❌ Phải gọi điện hoặc inbox hỏi từng sân
- ❌ Mất thời gian so sánh giá giữa các sân
- ❌ Không thể đặt sân ngoài giờ hành chính
- ❌ Chủ sân mất nhiều cuộc gọi hỏi lịch trống

**Impact:**
- 📉 Mất 30-40% khách hàng tiềm năng do không tiện tra cứu
- 📉 Tỷ lệ fill court chỉ 60-70% do khách không biết giờ trống
- 📉 Chi phí nhân sự cao để trả lời điện thoại

---

### 1.2 Giải pháp

**Public Court Booking System** - Hệ thống công khai cho phép:

✅ **Cho chủ sân:**
- Publish lịch sân trống lên platform
- Hiển thị giá theo từng khung giờ
- Tự động cập nhật trạng thái real-time
- Nhận booking online 24/7

✅ **Cho khách hàng:**
- Search & filter sân theo: vị trí, giá, loại sân, thời gian
- Xem lịch trống real-time
- So sánh giá giữa các sân
- Đặt sân online ngay lập tức
- Thanh toán online hoặc tại sân

---

### 1.3 Business Value

**Revenue Impact:**
- 📈 Tăng 40-50% booking online
- 📈 Tăng 25% court utilization (fill giờ trống)
- 📈 Tăng 20% khách hàng mới từ search

**Operational Impact:**
- ⏱️ Giảm 70% cuộc gọi hỏi lịch
- ⏱️ Tự động hóa 90% booking process
- ⏱️ Giảm 3-4 giờ/ngày cho nhân viên

**Customer Experience:**
- 😊 Book sân chỉ trong 2 phút
- 😊 Transparent pricing
- 😊 No phone calls needed
- 😊 Instant confirmation

---

## 2. USER STORIES

### 2.1 Chủ sân (Venue Owner)

**US-001: Publish lịch sân**
```
Là chủ sân,
Tôi muốn publish lịch sân trống lên hệ thống công khai
Để khách hàng có thể tự tìm và đặt sân online

Acceptance Criteria:
- [x] Toggle ON/OFF public booking cho từng venue
- [x] Choose which courts to publish (select all hoặc chọn từng sân)
- [x] Set blackout dates (ngày không cho đặt online)
- [x] Preview public listing trước khi publish
- [x] Real-time sync availability mỗi khi có booking mới
```

**US-002: Quản lý public visibility**
```
Là chủ sân,
Tôi muốn kiểm soát những gì hiển thị công khai
Để bảo vệ thông tin nhạy cảm và marketing strategy

Acceptance Criteria:
- [x] Show/hide pricing publicly
- [x] Show/hide photos
- [x] Show/hide facilities/amenities
- [x] Set minimum advance booking time (e.g., 2 hours ahead)
- [x] Set maximum advance booking window (e.g., 14 days)
```

**US-003: Instant booking vs Request to book**
```
Là chủ sân,
Tôi muốn chọn giữa instant booking hoặc require approval
Để kiểm soát chất lượng khách hàng

Options:
1. Instant Booking: Khách book và pay → Auto confirm
2. Request to Book: Khách request → Chủ sân approve/reject trong 2h
3. Hybrid: Instant cho member, Request cho new customers
```

---

### 2.2 Khách hàng (Customer)

**US-004: Tìm sân gần tôi**
```
Là khách hàng,
Tôi muốn tìm sân Pickleball/Tennis gần vị trí của tôi
Để chọn sân tiện lợi nhất

Acceptance Criteria:
- [x] Search by location (GPS auto-detect hoặc nhập địa chỉ)
- [x] Filter by distance (1km, 3km, 5km, 10km)
- [x] Map view với markers
- [x] List view với distance displayed
```

**US-005: Filter & Sort sân**
```
Là khách hàng,
Tôi muốn filter và sort kết quả tìm kiếm
Để nhanh chóng tìm được sân phù hợp

Filters:
- Sport type: Pickleball, Tennis, Both
- Court surface: Indoor, Outdoor, Clay, Hard
- Price range: <100k, 100-150k, 150-200k, >200k
- Availability: Today, Tomorrow, This weekend, Choose date
- Time slot: Morning (6-12h), Afternoon (12-17h), Evening (17-22h)
- Facilities: Parking, Shower, Equipment rental, Food & Drinks
- Rating: 4+ stars, 4.5+ stars

Sort by:
- Distance (nearest first)
- Price (lowest first)
- Rating (highest first)
- Availability (most available first)
```

**US-006: Xem chi tiết sân**
```
Là khách hàng,
Tôi muốn xem thông tin chi tiết về sân
Để đưa ra quyết định có đặt hay không

Information displayed:
- [x] Photos (gallery 5-10 ảnh)
- [x] Name, address, directions link (Google Maps)
- [x] Rating & reviews (from previous customers)
- [x] Court specifications (số sân, loại sân, surface)
- [x] Facilities & amenities
- [x] Opening hours
- [x] Pricing (peak/off-peak)
- [x] Real-time availability calendar
- [x] Cancellation policy
- [x] Contact info (phone, email)
```

**US-007: Check lịch trống real-time**
```
Là khách hàng,
Tôi muốn xem lịch trống real-time của sân
Để chọn giờ phù hợp với lịch của mình

Acceptance Criteria:
- [x] Calendar view: Day, Week, Month
- [x] Time slots displayed in 30-min increments
- [x] Color coding: Available (green), Booked (gray), Selected (blue)
- [x] Price displayed per slot
- [x] Click to select multiple consecutive slots
- [x] Real-time update (WebSocket) khi có booking mới
```

**US-008: Đặt sân online**
```
Là khách hàng,
Tôi muốn đặt sân online không cần gọi điện
Để tiết kiệm thời gian và đặt được ngay

Booking flow:
1. Select court & time slots
2. Enter customer info (name, phone, email)
3. Choose payment method
4. Review booking details
5. Confirm & pay
6. Receive confirmation (SMS + Email with QR code)

Acceptance Criteria:
- [x] Guest checkout (no account required) or Login
- [x] Auto-fill info if logged in
- [x] Apply voucher/promo code
- [x] Pay online (MoMo/VNPay/ZaloPay) hoặc Pay at venue
- [x] Get instant confirmation với booking code
```

**US-009: Quản lý booking của tôi**
```
Là khách hàng,
Tôi muốn xem và quản lý các booking của mình
Để theo dõi lịch chơi và có thể hủy/đổi lịch

Acceptance Criteria:
- [x] View upcoming bookings
- [x] View past bookings
- [x] View booking details (QR code, court info, price)
- [x] Cancel booking (nếu còn trong cancellation window)
- [x] Reschedule booking
- [x] Add to calendar (Google/Apple)
- [x] Get directions to venue
```

---

## 3. LUỒNG HOẠT ĐỘNG

### 3.1 Chủ sân: Publish Court

```mermaid
graph TD
    A[Chủ sân login Admin Dashboard] --> B[Navigate to Public Booking Settings]
    B --> C{Enable Public Booking?}
    C -->|Yes| D[Select courts to publish]
    C -->|No| Z[End]
    D --> E[Configure settings]
    E --> F[Set pricing visibility]
    F --> G[Set booking rules]
    G --> H[Upload photos]
    H --> I[Preview public listing]
    I --> J{Looks good?}
    J -->|Yes| K[Click Publish]
    J -->|No| E
    K --> L[Court appears on public platform]
    L --> M[Real-time availability sync]
```

**Configuration Options:**
```yaml
public_booking_enabled: true
published_courts: [court_1, court_2, court_3]
booking_mode: instant  # instant, request, hybrid
show_pricing: true
show_photos: true
min_advance_hours: 2
max_advance_days: 14
blackout_dates: [2025-12-25, 2025-12-31]
auto_accept_members: true
require_deposit: true
deposit_percentage: 30
cancellation_policy: flexible  # flexible, moderate, strict
```

---

### 3.2 Khách hàng: Tìm & Đặt sân

```mermaid
graph TD
    A[Customer opens website/app] --> B[Homepage with search bar]
    B --> C[Enter: Location, Sport, Date, Time]
    C --> D[Click Search]
    D --> E[View search results with map/list]
    E --> F{Found suitable court?}
    F -->|No| C
    F -->|Yes| G[Click on court to view details]
    G --> H[View photos, pricing, availability]
    H --> I{Like this court?}
    I -->|No| E
    I -->|Yes| J[Select date & time slots]
    J --> K[Choose payment method]
    K --> L{Guest or Member?}
    L -->|Guest| M[Enter contact info]
    L -->|Member| N[Auto-fill from profile]
    M --> O[Review booking]
    N --> O
    O --> P[Apply voucher if any]
    P --> Q[Confirm & Pay]
    Q --> R{Payment successful?}
    R -->|Yes| S[Booking confirmed]
    R -->|No| Q
    S --> T[Receive SMS/Email confirmation]
    T --> U[QR code for check-in]
```

---

### 3.3 Real-time Availability Sync

```mermaid
sequenceDiagram
    participant Customer
    participant WebApp
    participant API
    participant Database
    participant WebSocket
    participant AllClients

    Customer->>WebApp: Views availability calendar
    WebApp->>API: GET /venues/{id}/availability
    API->>Database: Query available slots
    Database-->>API: Return slots
    API-->>WebApp: Return availability data
    WebApp->>WebSocket: Subscribe to venue updates

    Note over Customer,AllClients: Another customer books a slot

    Database->>WebSocket: Booking created event
    WebSocket->>AllClients: Broadcast availability update
    AllClients->>WebApp: Update calendar UI (slot turns gray)
    WebApp-->>Customer: See real-time update
```

---

## 4. YÊU CẦU CHỨC NĂNG

### 4.1 FR-PUB-001: Public Venue Listing

**Description:** Hiển thị danh sách venue công khai cho khách tìm kiếm

**Requirements:**

**4.1.1 Search & Discovery**
```yaml
Search Parameters:
  - location: GPS coordinates hoặc địa chỉ
  - radius: 1-50km
  - sport_type: pickleball, tennis, badminton
  - date: YYYY-MM-DD
  - time_range: start_time - end_time
  - price_range: min - max (VND)

Filters:
  - court_type: indoor, outdoor
  - surface: clay, hard, grass
  - facilities: [parking, shower, equipment_rental, food]
  - rating: 1-5 stars
  - instant_booking: true/false

Sort Options:
  - distance_asc
  - price_asc
  - rating_desc
  - availability_desc
```

**4.1.2 Venue Public Profile**
```yaml
Basic Info:
  - name
  - slug (for SEO-friendly URL)
  - address
  - latitude, longitude
  - phone, email
  - website

Details:
  - description (rich text)
  - photos: [array of image URLs]
  - video_url (optional)
  - opening_hours: JSON object
  - facilities: [array of amenities]
  - parking_info

Courts Info:
  - number_of_courts
  - court_types: [list of available courts]
  - specifications: surface, dimensions

Pricing:
  - show_pricing: boolean
  - price_range: "100,000đ - 200,000đ/giờ"
  - peak_hours_label
  - offpeak_hours_label

Reviews:
  - average_rating: 4.5
  - total_reviews: 125
  - recent_reviews: [array of 5 latest]

Availability:
  - realtime_availability_endpoint
  - booking_advance_notice: "2 hours"
  - max_booking_advance: "14 days"
```

---

### 4.2 FR-PUB-002: Real-time Availability Calendar

**Description:** Hiển thị lịch trống real-time cho customer chọn

**Requirements:**

**4.2.1 Calendar Views**
```
Day View:
  - Show all courts in columns
  - Time slots in rows (30-min increments)
  - 06:00 - 22:00 (configurable)
  - Color-coded availability

Week View:
  - 7 days horizontal
  - Courts grouped
  - Quick glance at availability pattern

Month View:
  - Calendar grid
  - Dots indicating availability
  - Click date to see details
```

**4.2.2 Slot States**
```typescript
enum SlotStatus {
  AVAILABLE = 'available',      // Green - có thể book
  BOOKED = 'booked',            // Gray - đã có người book
  SELECTED = 'selected',        // Blue - customer đang chọn
  LOCKED = 'locked',            // Orange - đang có người book (10 min)
  MAINTENANCE = 'maintenance',  // Red - sân bảo trì
  BLOCKED = 'blocked'           // Black - chủ sân block
}
```

**4.2.3 Real-time Updates**
```javascript
// WebSocket subscription
ws.subscribe(`venue:${venueId}:availability`, (update) => {
  // Update calendar UI
  updateSlot(update.courtId, update.date, update.timeSlot, update.status);
});

// Events to broadcast:
- booking_created
- booking_cancelled
- booking_modified
- court_status_changed
- pricing_updated
```

---

### 4.3 FR-PUB-003: Guest Booking Flow

**Description:** Cho phép khách đặt sân mà không cần tạo tài khoản

**Requirements:**

**4.3.1 Guest Checkout**
```yaml
Step 1 - Select:
  - court_id
  - booking_date
  - time_slots: [array of consecutive slots]
  - duration_minutes: calculated

Step 2 - Customer Info:
  - first_name: required
  - last_name: required
  - phone: required, validate VN format
  - email: required, validate format
  - notes: optional

Step 3 - Payment:
  - payment_method: online, at_venue, wallet
  - apply_voucher: optional
  - total_price: calculated with discounts

Step 4 - Confirmation:
  - review_all_details
  - agree_terms_and_conditions
  - agree_cancellation_policy
  - submit_booking

Step 5 - Receipt:
  - booking_code: unique ID
  - qr_code: for check-in
  - confirmation_sms
  - confirmation_email
  - add_to_calendar_link
```

**4.3.2 Payment Options**
```yaml
Online Payment:
  - MoMo: Redirect to MoMo app/web
  - VNPay: Redirect to VNPay gateway
  - ZaloPay: Redirect to ZaloPay
  - Credit/Debit Card: via OnePay

Pay at Venue:
  - Require deposit: 30-50% of total
  - Pay remaining on arrival
  - Show payment instructions

Member Wallet:
  - Deduct from wallet balance
  - Show current balance
  - Option to top-up if insufficient
```

---

### 4.4 FR-PUB-004: Booking Policies

**Description:** Các chính sách đặt và hủy sân

**4.4.1 Cancellation Policies**
```yaml
Flexible:
  - Full refund if cancelled 24h before
  - 50% refund if cancelled 12h before
  - No refund if cancelled < 12h before

Moderate:
  - Full refund if cancelled 48h before
  - 50% refund if cancelled 24h before
  - No refund if cancelled < 24h before

Strict:
  - Full refund if cancelled 72h before
  - No refund if cancelled < 72h before
```

**4.4.2 No-Show Policy**
```yaml
No-Show:
  - Forfeit 100% of payment
  - Mark in customer profile
  - After 3 no-shows: ban from platform for 30 days

Late Arrival:
  - Grace period: 15 minutes
  - After 15 min: venue can release slot
  - No refund for late arrival
```

**4.4.3 Rescheduling**
```yaml
Reschedule Rules:
  - Free if > 24h before booking
  - Fee 50,000đ if < 24h before
  - Max 1 reschedule per booking
  - Subject to availability
```

---

### 4.5 FR-PUB-005: Reviews & Ratings

**Description:** Khách hàng có thể review và rate venue sau khi chơi

**4.5.1 Review Collection**
```yaml
Trigger:
  - After booking is completed
  - Send review request email/SMS after 24h

Rating Aspects:
  - overall_rating: 1-5 stars (required)
  - court_quality: 1-5 stars
  - facilities: 1-5 stars
  - staff_service: 1-5 stars
  - value_for_money: 1-5 stars

Review Content:
  - title: max 100 chars (optional)
  - comment: max 500 chars (optional)
  - photos: up to 5 images (optional)
  - would_recommend: yes/no

Verification:
  - Only verified bookings can review
  - One review per booking
  - Venue can respond to reviews
```

**4.5.2 Review Display**
```yaml
Venue Profile:
  - Average rating: 4.5/5.0
  - Total reviews: 125
  - Rating distribution: [5★: 60%, 4★: 30%, ...]
  - Recent reviews: display 5 most recent
  - Sort by: Recent, Highest, Lowest

Review Moderation:
  - Auto-filter profanity
  - Venue can flag inappropriate reviews
  - Admin review flagged content
```

---

## 5. GIAO DIỆN NGƯỜI DÙNG

### 5.1 Public Website/App

**Homepage**
```
┌─────────────────────────────────────────────────────────┐
│  [Logo] SportCourt.vn                    [Login] [Sign Up] │
├─────────────────────────────────────────────────────────┤
│                                                          │
│          Tìm & Đặt Sân Pickleball/Tennis               │
│                  Chỉ Trong 2 Phút                       │
│                                                          │
│  ┌──────────────────────────────────────────────────┐  │
│  │ 📍 Vị trí    🎾 Loại sân   📅 Ngày    🕐 Giờ   │  │
│  │ [Hà Nội    ] [Pickleball] [Hôm nay] [17:00]  │  │
│  │                               [🔍 Tìm Sân]     │  │
│  └──────────────────────────────────────────────────┘  │
│                                                          │
│  Hoặc duyệt theo:                                       │
│  [Gần tôi] [Giá rẻ] [Đánh giá cao] [Sẵn sàng ngay]   │
│                                                          │
│  ─────────────────────────────────────────────────    │
│                                                          │
│  Sân nổi bật                                            │
│  [Court Card 1] [Court Card 2] [Court Card 3]          │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

---

**Search Results Page**
```
┌─────────────────────────────────────────────────────────┐
│  [Back] Kết quả tìm kiếm: 12 sân              [Map View] │
├─────────────────────────────────────────────────────────┤
│  Filters:                │  Results:                     │
│  ☐ Indoor                │  ┌──────────────────────────┐│
│  ☐ Outdoor               │  │ 📷 [Court Image]         ││
│  ☐ Có đỗ xe              │  │ ⭐ 4.5 (125 reviews)    ││
│  ☐ Cho thuê vợt          │  │ Court ABC - 2.5km        ││
│  Price: 50k [===] 200k   │  │ 123 Đường XYZ, Hà Nội   ││
│  Rating: 4+ ⭐           │  │ 🎾 6 sân Pickleball      ││
│                          │  │ ✅ Còn trống hôm nay    ││
│  Sort by:                │  │ 💰 120k - 180k/giờ      ││
│  ⚫ Distance              │  │ [Xem chi tiết]          ││
│  ○ Price                 │  └──────────────────────────┘│
│  ○ Rating                │                               │
│                          │  [Similar cards for 11 more] │
└─────────────────────────────────────────────────────────┘
```

---

**Court Detail Page**
```
┌─────────────────────────────────────────────────────────┐
│  [Back to Results]        Court ABC Pickleball          │
├─────────────────────────────────────────────────────────┤
│  ┌──────────────────┐     ⭐ 4.5 (125 đánh giá)        │
│  │                  │     📍 123 Đường XYZ, Hà Nội     │
│  │  [Photo Gallery] │     📞 0901234567                 │
│  │   5 ảnh         │     🕐 6:00 - 22:00 hàng ngày     │
│  │                  │                                    │
│  └──────────────────┘     💰 Giá: 120k - 180k/giờ     │
│                                                          │
│  Tabs: [Giới thiệu] [Lịch trống] [Đánh giá] [Chính sách]│
│                                                          │
│  ── Giới thiệu Tab ──                                   │
│  Mô tả sân:                                             │
│  Lorem ipsum dolor sit amet...                          │
│                                                          │
│  Tiện ích:                                              │
│  ✓ Bãi đỗ xe miễn phí  ✓ Phòng thay đồ                │
│  ✓ Nhà vệ sinh         ✓ Nước uống                     │
│  ✓ Cho thuê vợt        ✓ WiFi miễn phí                 │
│                                                          │
│  ── Lịch trống Tab ──                                   │
│  Chọn ngày: [< Hôm nay 09/11 >]                        │
│                                                          │
│  Sân 1  Sân 2  Sân 3                                    │
│  06:00  ✅    ✅    ⬜                                  │
│  06:30  ✅    ✅    ⬜                                  │
│  07:00  ✅    ⬜    ⬜                                  │
│  ...                                                     │
│  17:00  ✅    ✅    ✅   ← 180k/giờ (Peak)            │
│  17:30  ✅    ✅    ✅                                  │
│                                                          │
│  [Chú thích: ✅ Trống | ⬜ Đã đặt | 🔵 Đang chọn]     │
│                                                          │
│  [Đặt sân ngay] ←────────────────────────────────────  │
└─────────────────────────────────────────────────────────┘
```

---

**Booking Flow**
```
Step 1: Select Time
┌──────────────────────────────────────┐
│  Bạn đã chọn:                        │
│  📅 Thứ 7, 09/11/2025               │
│  🎾 Sân 2 - Pickleball Indoor        │
│  🕐 17:00 - 18:30 (1.5 giờ)         │
│  💰 270,000đ                         │
│                                       │
│  [< Quay lại] [Tiếp tục >]          │
└──────────────────────────────────────┘

Step 2: Customer Info
┌──────────────────────────────────────┐
│  Thông tin người đặt:                │
│  Họ và tên: [____________]           │
│  Số điện thoại: [____________]       │
│  Email: [____________]               │
│  Ghi chú: [____________]             │
│                                       │
│  [< Quay lại] [Tiếp tục >]          │
└──────────────────────────────────────┘

Step 3: Payment
┌──────────────────────────────────────┐
│  Chọn hình thức thanh toán:          │
│  ○ Thanh toán online (MoMo/VNPay)    │
│  ○ Thanh toán tại sân                │
│                                       │
│  Mã giảm giá: [______] [Áp dụng]     │
│                                       │
│  Tổng tiền: 270,000đ                 │
│  Giảm giá: -50,000đ                  │
│  ───────────────────                 │
│  Thanh toán: 220,000đ                │
│                                       │
│  ☑ Tôi đồng ý với chính sách hủy    │
│                                       │
│  [< Quay lại] [Xác nhận đặt sân]    │
└──────────────────────────────────────┘

Step 4: Confirmation
┌──────────────────────────────────────┐
│  ✅ Đặt sân thành công!              │
│                                       │
│  Mã đặt sân: #BC123456               │
│  [QR Code]                            │
│                                       │
│  📧 Đã gửi xác nhận qua email        │
│  📱 Đã gửi SMS đến 0901234567        │
│                                       │
│  [Thêm vào lịch] [Xem chi tiết]     │
│  [Về trang chủ]                      │
└──────────────────────────────────────┘
```

---

### 5.2 Admin Dashboard (Venue Owner)

**Public Booking Settings**
```
┌─────────────────────────────────────────────────────────┐
│  Cài đặt Đặt sân Online Công khai                       │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  Trạng thái: ⚫ Đang bật    [Tắt đặt sân công khai]   │
│                                                          │
│  ──────────────────────────────────────────────────    │
│                                                          │
│  Sân được phép đặt online:                              │
│  ☑ Sân 1 - Pickleball Indoor                           │
│  ☑ Sân 2 - Pickleball Indoor                           │
│  ☐ Sân 3 - Tennis (Đang bảo trì)                       │
│  ☑ Sân 4 - Pickleball Outdoor                          │
│                                                          │
│  ──────────────────────────────────────────────────    │
│                                                          │
│  Chế độ đặt sân:                                        │
│  ○ Đặt ngay (Instant Booking)                          │
│     → Khách book và thanh toán → Tự động xác nhận      │
│                                                          │
│  ⚫ Yêu cầu phê duyệt (Request to Book)                │
│     → Khách đặt → Bạn phê duyệt trong 2 giờ           │
│                                                          │
│  ○ Kết hợp (Hybrid)                                    │
│     → Hội viên: Đặt ngay                               │
│     → Khách mới: Yêu cầu phê duyệt                     │
│                                                          │
│  ──────────────────────────────────────────────────    │
│                                                          │
│  Hiển thị công khai:                                    │
│  ☑ Hiển thị giá                                        │
│  ☑ Hiển thị ảnh sân                                    │
│  ☑ Hiển thị tiện ích                                   │
│  ☑ Cho phép đánh giá                                   │
│                                                          │
│  ──────────────────────────────────────────────────    │
│                                                          │
│  Quy định đặt sân:                                      │
│  Đặt trước tối thiểu: [2] giờ                          │
│  Đặt trước tối đa: [14] ngày                            │
│  Yêu cầu đặt cọc: ☑ Có [30]%                           │
│                                                          │
│  Chính sách hủy: [Linh hoạt ▼]                         │
│                                                          │
│  Ngày không cho đặt (Blackout dates):                  │
│  + Thêm ngày: [Calendar picker]                         │
│  - 25/12/2025 (Giáng sinh)                             │
│  - 31/12/2025 (Tết Dương lịch)                         │
│                                                          │
│  ──────────────────────────────────────────────────    │
│                                                          │
│  [Xem trước trang công khai] [Lưu cài đặt]            │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

---

## 6. TECHNICAL IMPLEMENTATION

### 6.1 Architecture Overview

```
┌──────────────────────────────────────────────────────────┐
│                    PUBLIC LAYER                          │
│  (Unauthenticated / Guest Access)                        │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  Public Website/App                                      │
│  ├─ Search & Discovery                                  │
│  ├─ Venue Listing                                       │
│  ├─ Real-time Availability                              │
│  ├─ Guest Booking                                       │
│  └─ Reviews & Ratings                                   │
│                                                          │
└────────────────┬─────────────────────────────────────────┘
                 │
                 ↓
┌──────────────────────────────────────────────────────────┐
│                    API GATEWAY                           │
│  (Public API Endpoints)                                  │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  REST API:                                               │
│  ├─ GET /api/public/venues/search                       │
│  ├─ GET /api/public/venues/{slug}                       │
│  ├─ GET /api/public/venues/{slug}/availability          │
│  ├─ POST /api/public/bookings/guest                     │
│  └─ POST /api/public/reviews                            │
│                                                          │
│  WebSocket:                                              │
│  └─ ws://api/public/venues/{id}/availability-stream     │
│                                                          │
└────────────────┬─────────────────────────────────────────┘
                 │
                 ↓
┌──────────────────────────────────────────────────────────┐
│                BUSINESS LOGIC LAYER                      │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  Services:                                               │
│  ├─ VenueSearchService                                  │
│  ├─ AvailabilityService (with Redis cache)             │
│  ├─ GuestBookingService                                 │
│  ├─ PaymentGatewayService                               │
│  ├─ NotificationService (SMS/Email)                     │
│  └─ ReviewService                                       │
│                                                          │
└────────────────┬─────────────────────────────────────────┘
                 │
                 ↓
┌──────────────────────────────────────────────────────────┐
│                   DATA LAYER                             │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  PostgreSQL (Primary)     Redis (Cache)                 │
│  ├─ venues                ├─ availability_cache         │
│  ├─ courts                ├─ pricing_cache              │
│  ├─ bookings              └─ search_results_cache       │
│  ├─ public_listings                                     │
│  └─ reviews               Elasticsearch (Optional)      │
│                           └─ venue_search_index         │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

---

### 6.2 Technology Stack

**Backend:**
```yaml
Framework: ASP.NET Core 8.0 (C#)
API Style: RESTful + WebSocket
Authentication: JWT (optional for guest checkout)
Caching: Redis 7+ (in-memory + persistence)
Search: PostgreSQL Full-Text Search + Elasticsearch (optional)
Real-time: SignalR (WebSocket)
Background Jobs: Hangfire (availability sync, notifications)
```

**Frontend:**
```yaml
Web: React 18+ / Next.js (for SSR & SEO)
Mobile: Flutter 3.x (single codebase)
State Management: Redux Toolkit / Zustand
UI Library: Material-UI / Tailwind CSS
Maps: Google Maps API / Mapbox
Real-time: Socket.io client
```

**Infrastructure:**
```yaml
CDN: CloudFlare (static assets, images)
Image Storage: AWS S3 / Cloudinary
Database: PostgreSQL 15+
Cache: Redis Cluster
Load Balancer: AWS ALB / Nginx
Monitoring: Datadog / New Relic
```

---

## 7. DATABASE SCHEMA

### 7.1 New Tables

**public_venue_listings**
```sql
CREATE TABLE public_venue_listings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Tenant & Venue
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    venue_id UUID NOT NULL REFERENCES venues(id) ON DELETE CASCADE,

    -- Public Settings
    is_published BOOLEAN DEFAULT false,
    published_at TIMESTAMP,
    unpublished_at TIMESTAMP,

    -- Booking Mode
    booking_mode VARCHAR(20) DEFAULT 'request'
        CHECK (booking_mode IN ('instant', 'request', 'hybrid')),

    -- Visibility Settings
    show_pricing BOOLEAN DEFAULT true,
    show_photos BOOLEAN DEFAULT true,
    show_facilities BOOLEAN DEFAULT true,
    show_contact BOOLEAN DEFAULT true,

    -- Booking Rules
    min_advance_hours INT DEFAULT 2,
    max_advance_days INT DEFAULT 14,
    require_deposit BOOLEAN DEFAULT true,
    deposit_percentage INT DEFAULT 30,

    -- Policies
    cancellation_policy VARCHAR(20) DEFAULT 'flexible'
        CHECK (cancellation_policy IN ('flexible', 'moderate', 'strict')),

    -- SEO
    slug VARCHAR(255) UNIQUE NOT NULL,
    meta_title VARCHAR(255),
    meta_description TEXT,
    meta_keywords TEXT,

    -- Stats (cached)
    total_views INT DEFAULT 0,
    total_bookings INT DEFAULT 0,
    avg_rating DECIMAL(3,2) DEFAULT 0,
    total_reviews INT DEFAULT 0,

    -- Blackout Dates
    blackout_dates JSONB DEFAULT '[]'::jsonb,  -- ["2025-12-25", "2025-12-31"]

    -- Audit
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP,

    UNIQUE(venue_id)
);

CREATE INDEX idx_public_listings_published ON public_venue_listings(is_published, published_at);
CREATE INDEX idx_public_listings_slug ON public_venue_listings(slug) WHERE deleted_at IS NULL;
CREATE INDEX idx_public_listings_tenant ON public_venue_listings(tenant_id);
```

---

**public_court_availability**
```sql
CREATE TABLE public_court_availability (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    venue_id UUID NOT NULL REFERENCES venues(id) ON DELETE CASCADE,
    court_id UUID NOT NULL REFERENCES courts(id) ON DELETE CASCADE,

    -- Availability Date & Time
    available_date DATE NOT NULL,
    time_slot TIME NOT NULL,  -- 06:00, 06:30, 07:00, ...
    duration_minutes INT DEFAULT 30,

    -- Status
    status VARCHAR(20) DEFAULT 'available'
        CHECK (status IN ('available', 'booked', 'locked', 'blocked', 'maintenance')),

    -- Pricing
    price DECIMAL(10,2) NOT NULL,
    original_price DECIMAL(10,2),  -- For showing discounts
    price_type VARCHAR(20),  -- 'peak', 'off_peak', 'weekend'

    -- Booking Reference (if booked)
    booking_id UUID REFERENCES bookings(id),

    -- Lock (temporary reservation while booking in progress)
    locked_by UUID REFERENCES users(id),
    locked_until TIMESTAMP,

    -- Audit
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    UNIQUE(court_id, available_date, time_slot)
);

CREATE INDEX idx_public_availability_venue_date
    ON public_court_availability(venue_id, available_date, time_slot);
CREATE INDEX idx_public_availability_court_date
    ON public_court_availability(court_id, available_date);
CREATE INDEX idx_public_availability_status
    ON public_court_availability(status) WHERE status = 'available';
CREATE INDEX idx_public_availability_locked
    ON public_court_availability(locked_until) WHERE locked_until IS NOT NULL;
```

---

**guest_bookings**
```sql
CREATE TABLE guest_bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Tenant & Venue
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    venue_id UUID NOT NULL REFERENCES venues(id),
    court_id UUID NOT NULL REFERENCES courts(id),

    -- Booking Details
    booking_code VARCHAR(20) UNIQUE NOT NULL,  -- BC123456
    booking_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    duration_minutes INT NOT NULL,

    -- Guest Information
    guest_first_name VARCHAR(100) NOT NULL,
    guest_last_name VARCHAR(100) NOT NULL,
    guest_phone VARCHAR(20) NOT NULL,
    guest_email VARCHAR(255) NOT NULL,
    guest_notes TEXT,

    -- Linked User (if guest later signs up)
    user_id UUID REFERENCES users(id),

    -- Pricing
    base_price DECIMAL(10,2) NOT NULL,
    discount_amount DECIMAL(10,2) DEFAULT 0,
    final_price DECIMAL(10,2) NOT NULL,

    -- Payment
    payment_method VARCHAR(50),
    payment_status VARCHAR(20) DEFAULT 'pending'
        CHECK (payment_status IN ('pending', 'paid', 'partially_paid', 'refunded')),
    paid_amount DECIMAL(10,2) DEFAULT 0,
    payment_transaction_id UUID REFERENCES payment_transactions(id),

    -- Status
    status VARCHAR(20) DEFAULT 'pending'
        CHECK (status IN ('pending', 'confirmed', 'checked_in', 'completed', 'cancelled', 'no_show')),

    -- Confirmation
    confirmed_at TIMESTAMP,
    qr_code VARCHAR(255) UNIQUE,

    -- Check-in
    checked_in_at TIMESTAMP,

    -- Cancellation
    cancelled_at TIMESTAMP,
    cancellation_reason TEXT,
    refund_amount DECIMAL(10,2) DEFAULT 0,

    -- Review
    has_reviewed BOOLEAN DEFAULT false,

    -- Audit
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

CREATE INDEX idx_guest_bookings_code ON guest_bookings(booking_code);
CREATE INDEX idx_guest_bookings_venue_date ON guest_bookings(venue_id, booking_date);
CREATE INDEX idx_guest_bookings_guest_phone ON guest_bookings(guest_phone);
CREATE INDEX idx_guest_bookings_status ON guest_bookings(status);
```

---

**venue_reviews**
```sql
CREATE TABLE venue_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    venue_id UUID NOT NULL REFERENCES venues(id) ON DELETE CASCADE,

    -- Reviewer
    booking_id UUID REFERENCES bookings(id),
    guest_booking_id UUID REFERENCES guest_bookings(id),
    user_id UUID REFERENCES users(id),
    reviewer_name VARCHAR(255) NOT NULL,

    -- Ratings
    overall_rating INT NOT NULL CHECK (overall_rating BETWEEN 1 AND 5),
    court_quality_rating INT CHECK (court_quality_rating BETWEEN 1 AND 5),
    facilities_rating INT CHECK (facilities_rating BETWEEN 1 AND 5),
    staff_service_rating INT CHECK (staff_service_rating BETWEEN 1 AND 5),
    value_for_money_rating INT CHECK (value_for_money_rating BETWEEN 1 AND 5),

    -- Review Content
    title VARCHAR(100),
    comment TEXT,
    photos JSONB DEFAULT '[]'::jsonb,  -- Array of image URLs
    would_recommend BOOLEAN,

    -- Verification
    is_verified_booking BOOLEAN DEFAULT false,

    -- Moderation
    status VARCHAR(20) DEFAULT 'pending'
        CHECK (status IN ('pending', 'approved', 'rejected', 'flagged')),
    moderation_notes TEXT,
    moderated_at TIMESTAMP,
    moderated_by UUID REFERENCES users(id),

    -- Venue Response
    venue_response TEXT,
    venue_responded_at TIMESTAMP,

    -- Helpfulness
    helpful_count INT DEFAULT 0,
    not_helpful_count INT DEFAULT 0,

    -- Audit
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

CREATE INDEX idx_venue_reviews_venue_id ON venue_reviews(venue_id, created_at DESC);
CREATE INDEX idx_venue_reviews_status ON venue_reviews(status);
CREATE INDEX idx_venue_reviews_rating ON venue_reviews(overall_rating);
```

---

**venue_view_logs**
```sql
CREATE TABLE venue_view_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    venue_id UUID NOT NULL REFERENCES venues(id) ON DELETE CASCADE,

    -- Viewer Info
    user_id UUID REFERENCES users(id),  -- NULL for guests
    session_id VARCHAR(100),
    ip_address INET,
    user_agent TEXT,

    -- Source
    referrer_url TEXT,
    utm_source VARCHAR(100),
    utm_medium VARCHAR(100),
    utm_campaign VARCHAR(100),

    -- Audit
    viewed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_venue_view_logs_venue ON venue_view_logs(venue_id, viewed_at DESC);
CREATE INDEX idx_venue_view_logs_session ON venue_view_logs(session_id);
```

---

### 7.2 Updated Tables

**Add to venues table:**
```sql
ALTER TABLE venues ADD COLUMN is_publicly_listed BOOLEAN DEFAULT false;
ALTER TABLE venues ADD COLUMN public_listing_id UUID REFERENCES public_venue_listings(id);
ALTER TABLE venues ADD COLUMN avg_rating DECIMAL(3,2) DEFAULT 0;
ALTER TABLE venues ADD COLUMN total_reviews INT DEFAULT 0;

CREATE INDEX idx_venues_public ON venues(is_publicly_listed) WHERE is_publicly_listed = true;
```

---

## 8. API ENDPOINTS

### 8.1 Public Venue APIs

**Search Venues**
```http
GET /api/public/venues/search

Query Parameters:
  - location: string (address or "lat,lng")
  - radius: number (km, default: 10)
  - sport_type: string (pickleball, tennis, badminton)
  - date: date (YYYY-MM-DD, default: today)
  - time_range: string ("17:00-19:00")
  - price_min: number (VND)
  - price_max: number (VND)
  - court_type: string (indoor, outdoor)
  - facilities: array ([parking, shower, equipment])
  - rating_min: number (1-5)
  - instant_booking: boolean
  - page: number (default: 1)
  - limit: number (default: 20)
  - sort: string (distance, price_asc, rating_desc)

Response:
{
  "success": true,
  "data": {
    "venues": [
      {
        "id": "uuid",
        "slug": "court-abc-ha-noi",
        "name": "Court ABC Pickleball",
        "address": "123 Đường XYZ, Hà Nội",
        "distance_km": 2.5,
        "latitude": 21.0285,
        "longitude": 105.8542,
        "avg_rating": 4.5,
        "total_reviews": 125,
        "price_range": "120,000đ - 180,000đ/giờ",
        "thumbnail_url": "https://...",
        "facilities": ["parking", "shower", "equipment_rental"],
        "is_instant_booking": true,
        "available_today": true,
        "next_available_slot": "2025-11-09T17:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 45,
      "total_pages": 3
    }
  }
}
```

---

**Get Venue Details**
```http
GET /api/public/venues/{slug}

Response:
{
  "success": true,
  "data": {
    "venue": {
      "id": "uuid",
      "slug": "court-abc-ha-noi",
      "name": "Court ABC Pickleball",
      "description": "...",
      "address": "123 Đường XYZ, Hà Nội",
      "latitude": 21.0285,
      "longitude": 105.8542,
      "phone": "0901234567",
      "email": "info@courtabc.vn",
      "website": "https://courtabc.vn",
      "opening_hours": {
        "monday": {"open": "06:00", "close": "22:00"},
        ...
      },
      "photos": ["url1", "url2", ...],
      "video_url": "https://youtube.com/...",
      "facilities": [
        {"name": "parking", "label": "Bãi đỗ xe", "icon": "🅿️"},
        ...
      ],
      "courts": [
        {
          "id": "uuid",
          "name": "Sân 1",
          "sport_type": "pickleball",
          "surface": "indoor",
          "is_available_for_booking": true
        }
      ],
      "pricing": {
        "show_pricing": true,
        "price_range": "120,000đ - 180,000đ/giờ",
        "peak_hours": "06:00-09:00, 17:00-22:00",
        "offpeak_hours": "09:00-17:00"
      },
      "booking_settings": {
        "booking_mode": "instant",
        "min_advance_hours": 2,
        "max_advance_days": 14,
        "require_deposit": true,
        "deposit_percentage": 30,
        "cancellation_policy": "flexible"
      },
      "ratings": {
        "avg_rating": 4.5,
        "total_reviews": 125,
        "rating_distribution": {
          "5": 75,
          "4": 30,
          "3": 15,
          "2": 3,
          "1": 2
        }
      },
      "stats": {
        "total_views": 5420,
        "total_bookings": 890
      }
    }
  }
}
```

---

**Get Availability**
```http
GET /api/public/venues/{venueId}/availability

Query Parameters:
  - date: date (YYYY-MM-DD, required)
  - court_ids: array (optional, filter specific courts)

Response:
{
  "success": true,
  "data": {
    "date": "2025-11-09",
    "courts": [
      {
        "court_id": "uuid",
        "court_name": "Sân 1",
        "slots": [
          {
            "time": "06:00",
            "duration_minutes": 30,
            "status": "available",
            "price": 120000,
            "price_type": "peak"
          },
          {
            "time": "06:30",
            "duration_minutes": 30,
            "status": "booked",
            "price": null
          },
          ...
        ]
      }
    ]
  }
}
```

---

**WebSocket: Real-time Availability**
```javascript
// Connect to WebSocket
const ws = new WebSocket('ws://api.example.com/public/venues/{venueId}/availability-stream');

// Subscribe to date
ws.send(JSON.stringify({
  action: 'subscribe',
  date: '2025-11-09'
}));

// Receive updates
ws.onmessage = (event) => {
  const update = JSON.parse(event.data);
  /*
  {
    "event": "slot_updated",
    "court_id": "uuid",
    "date": "2025-11-09",
    "time_slot": "17:00",
    "status": "booked",
    "updated_at": "2025-11-09T10:30:00Z"
  }
  */
};
```

---

**Create Guest Booking**
```http
POST /api/public/bookings/guest

Request Body:
{
  "venue_id": "uuid",
  "court_id": "uuid",
  "booking_date": "2025-11-09",
  "time_slots": ["17:00", "17:30", "18:00"],  // 1.5 hours
  "guest_info": {
    "first_name": "Nguyễn",
    "last_name": "Văn A",
    "phone": "+84901234567",
    "email": "nguyenvana@example.com",
    "notes": "Tôi sẽ đến sớm 10 phút"
  },
  "payment_method": "online",  // online, at_venue
  "voucher_code": "WELCOME2025"
}

Response:
{
  "success": true,
  "data": {
    "booking": {
      "booking_code": "BC123456",
      "status": "pending",  // pending if require_approval, confirmed if instant
      "venue_name": "Court ABC",
      "court_name": "Sân 1",
      "booking_date": "2025-11-09",
      "start_time": "17:00",
      "end_time": "18:30",
      "duration_minutes": 90,
      "base_price": 270000,
      "discount_amount": 50000,
      "final_price": 220000,
      "qr_code": "https://api.qrserver.com/v1/create-qr-code/?data=BC123456",
      "cancellation_deadline": "2025-11-08T17:00:00Z"
    },
    "payment": {
      "payment_url": "https://momo.vn/payment/...",  // If online payment
      "payment_deadline": "2025-11-09T10:30:00Z"
    }
  }
}
```

---

**Create Review**
```http
POST /api/public/reviews

Request Body:
{
  "booking_code": "BC123456",  // For verification
  "venue_id": "uuid",
  "overall_rating": 5,
  "court_quality_rating": 5,
  "facilities_rating": 4,
  "staff_service_rating": 5,
  "value_for_money_rating": 4,
  "title": "Sân đẹp, nhân viên thân thiện",
  "comment": "Tôi rất hài lòng với chất lượng sân...",
  "would_recommend": true,
  "photos": ["base64_image_data", ...]  // Optional
}

Response:
{
  "success": true,
  "message": "Cảm ơn bạn đã đánh giá! Review của bạn sẽ được hiển thị sau khi kiểm duyệt.",
  "data": {
    "review_id": "uuid",
    "status": "pending"
  }
}
```

---

## 9. SECURITY & PERFORMANCE

### 9.1 Security Measures

**Rate Limiting**
```csharp
// Per IP address
[RateLimit(requests: 100, per: "1 minute")]
public async Task<IActionResult> SearchVenues() { ... }

// Guest booking (prevent spam)
[RateLimit(requests: 5, per: "1 hour")]
public async Task<IActionResult> CreateGuestBooking() { ... }
```

**Input Validation**
```csharp
// Validate phone number format
public bool IsValidVietnamesePhone(string phone)
{
    var regex = new Regex(@"^(\+84|0)[3|5|7|8|9][0-9]{8}$");
    return regex.IsMatch(phone);
}

// Sanitize user input
public string SanitizeInput(string input)
{
    return HtmlEncoder.Default.Encode(input.Trim());
}
```

**Payment Security**
```csharp
// Never store credit card info
// Use payment gateway tokens only
// Implement 3D Secure for card payments
// Log all payment attempts for fraud detection
```

---

### 9.2 Performance Optimization

**Caching Strategy**
```csharp
// Cache venue listings for 5 minutes
[ResponseCache(Duration = 300, VaryByQueryKeys = new[] { "location", "date" })]
public async Task<IActionResult> SearchVenues() { ... }

// Cache availability for 10 seconds (critical real-time data)
services.AddDistributedMemoryCache();
var cacheKey = $"availability:{venueId}:{date}";
var availability = await cache.GetOrSetAsync(
    cacheKey,
    async () => await GetAvailabilityFromDb(venueId, date),
    TimeSpan.FromSeconds(10)
);
```

**Database Indexing**
```sql
-- Geospatial index for location search
CREATE INDEX idx_venues_location ON venues USING GIST (
    ll_to_earth(latitude, longitude)
);

-- Full-text search index
CREATE INDEX idx_venues_search ON venues USING GIN (
    to_tsvector('simple',
        COALESCE(name, '') || ' ' ||
        COALESCE(description, '') || ' ' ||
        COALESCE(address, '')
    )
);
```

**CDN for Static Assets**
```
- All venue photos served via CloudFlare CDN
- Image optimization (WebP format, lazy loading)
- Thumbnail generation (multiple sizes)
```

---

### 9.3 Scalability

**Horizontal Scaling**
```yaml
Web Servers:
  - Load balanced across 3+ instances
  - Stateless design (JWT tokens, no session affinity)
  - Auto-scaling based on CPU (>70% add instance)

Database:
  - PostgreSQL with read replicas
  - Write to master, read from replicas
  - Connection pooling (50-100 connections)

Redis Cache:
  - Redis Cluster (3 master + 3 replica nodes)
  - Sharding by venue_id
```

**Background Jobs**
```csharp
// Update availability cache every minute
[RecurringJob("*/1 * * * *")]
public async Task UpdateAvailabilityCache()
{
    var publishedVenues = await GetPublishedVenues();
    foreach (var venue in publishedVenues)
    {
        await RefreshAvailabilityCache(venue.Id);
    }
}

// Send booking reminders
[RecurringJob("0 */1 * * *")]  // Every hour
public async Task SendBookingReminders()
{
    var upcomingBookings = await GetBookingsIn24Hours();
    foreach (var booking in upcomingBookings)
    {
        await SendReminderSMS(booking);
    }
}
```

---

## 10. SUCCESS METRICS

### 10.1 Product Metrics

**Adoption**
- % of venues with public booking enabled: Target >70% by Q2
- % of bookings via public platform: Target >40% by Q2

**Engagement**
- Venue page views per day: Track & optimize
- Search → Detail page conversion: Target >50%
- Detail page → Booking conversion: Target >30%

**Booking Flow**
- Guest booking completion rate: Target >60%
- Average time to complete booking: Target <3 minutes
- Booking cancellation rate: Target <10%

---

### 10.2 Business Metrics

**Revenue**
- Additional bookings from public platform: Target +40%
- Revenue from new customers: Track monthly
- Average booking value (public vs direct): Compare

**Customer Acquisition**
- New customers per month: Track growth
- Cost per acquisition (CPA): Monitor marketing ROI
- Customer lifetime value (LTV): Track cohorts

**Operational**
- Phone calls reduction: Target -70%
- Booking processing time: Target -90%
- No-show rate: Target <5% (with deposit)

---

### 10.3 Technical Metrics

**Performance**
- Search API response time: Target P95 <500ms
- Availability API response time: Target P95 <200ms
- WebSocket latency: Target <100ms
- Page load time: Target <2 seconds

**Reliability**
- API uptime: Target >99.9%
- Successful payment rate: Target >95%
- Cache hit rate: Target >80%

**Security**
- Rate limit violations: Monitor & alert
- Failed booking attempts: Track patterns
- Fraud detection rate: Track & improve

---

## SUMMARY

### ✅ What We Built

1. **Public Venue Discovery**
   - Search & filter by location, price, time
   - Map view with real-time availability
   - SEO-optimized venue pages

2. **Real-time Availability**
   - WebSocket-based live updates
   - 10-second cache refresh
   - Booking lock mechanism

3. **Guest Booking Flow**
   - No login required
   - 4-step booking process
   - Multiple payment options
   - QR code check-in

4. **Reviews & Ratings**
   - Verified booking reviews
   - Multi-aspect ratings
   - Venue response capability

5. **Admin Controls**
   - Publish/unpublish toggle
   - Booking mode selection
   - Visibility settings
   - Blackout dates

---

### 🚀 Next Steps

1. **Development**
   - [ ] Implement API endpoints
   - [ ] Build frontend UI
   - [ ] WebSocket integration
   - [ ] Payment gateway testing

2. **Testing**
   - [ ] Load testing (1000 concurrent users)
   - [ ] Security audit
   - [ ] Cross-browser compatibility
   - [ ] Mobile responsiveness

3. **Launch**
   - [ ] Beta with 10 venues
   - [ ] Marketing campaign
   - [ ] SEO optimization
   - [ ] Monitor & iterate

---

**Document Version:** 1.0
**Created:** 09/11/2025
**Related Documents:**
- [PRD Part 1 - Business & Product](./PRD_Part1_Business_Product.md)
- [PRD Part 2 - Technical Implementation](./PRD_Part2_Technical_Implementation.md)
- [DATABASE_SCHEMA_SAAS.md](./DATABASE_SCHEMA_SAAS.md)

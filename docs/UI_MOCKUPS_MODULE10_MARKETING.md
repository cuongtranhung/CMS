# UI MOCKUPS - MODULE 10: MARKETING & PROMOTION

## TỔNG QUAN MODULE
Module Marketing & Khuyến mại - Hệ thống quản lý chiến dịch marketing đa kênh, voucher, referral và loyalty programs.

---

## 1. MARKETING DASHBOARD (TỔNG QUAN MARKETING)

### Layout: Marketing KPI Dashboard với Campaign Performance

```
┌─────────────────────────────────────────────────────────────────────────┐
│ [≡] MARKETING DASHBOARD                              [🔔][👤][⚙]        │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│ Kỳ báo cáo: [Tháng này ▼]  So sánh: [Tháng trước ▼]  [🔄 Refresh]     │
│                                                                          │
│ ┌─ KPI TỔNG QUAN ──────────────────────────────────────────────────────┐│
│ │                                                                       ││
│ │ 💰 Chi phí marketing:   22,937,500đ (5.0% doanh thu)                 ││
│ │ 📊 ROAS (Return on Ad Spend): 18.5x (↗ +3.2x)                       ││
│ │ 💵 Revenue từ marketing: 424,543,750đ (92.5% tổng doanh thu)         ││
│ │ 🎯 Số campaign active: 8 campaigns                                   ││
│ │ 👥 Khách hàng mới từ marketing: 152 KH (92.1% tổng KH mới)          ││
│ │ 📈 Conversion rate: 12.8% (↗ +2.3% vs T.trước)                      ││
│ │                                                                       ││
│ └───────────────────────────────────────────────────────────────────────┘│
│                                                                          │
│ ┌─ PERFORMANCE BY CHANNEL ─────────────────────────────────────────────┐│
│ │                                                                       ││
│ │ Kênh         │ Chi phí     │ Reach   │ Conv% │ Revenue    │ ROAS   ││
│ │──────────────┼─────────────┼─────────┼───────┼────────────┼────────││
│ │ 📱 Facebook  │  8,775,000đ │ 125,400 │ 15.2% │198,450,000đ│ 22.6x ││
│ │ 📧 Email     │  2,293,750đ │  34,200 │ 18.7% │ 84,937,500đ│ 37.0x ││
│ │ 📲 SMS       │  3,440,625đ │  28,500 │ 12.5% │ 59,518,750đ│ 17.3x ││
│ │ 🔍 Google    │  5,728,125đ │  42,300 │ 11.3% │ 63,945,000đ│ 11.2x ││
│ │ 💬 Zalo      │  1,375,000đ │  15,800 │  9.8% │ 17,692,500đ│ 12.9x ││
│ │ 🎁 Referral  │  1,325,000đ │   8,200 │ 22.5% │  0 (organic)│  N/A  ││
│ │                                                                       ││
│ │ 💡 Best performer: Email (37.0x ROAS)                                ││
│ │ 📊 Total Reach: 254,400 users  |  Avg Conv Rate: 14.8%              ││
│ │                                                                       ││
│ └───────────────────────────────────────────────────────────────────────┘│
│                                                                          │
│ ┌─ ACTIVE CAMPAIGNS (8 đang chạy) ────────────────────────────────────┐│
│ │                                                                       ││
│ │ # │ Tên campaign         │ Kênh    │ Status │ Budget   │ Spent    ││
│ │───┼──────────────────────┼─────────┼────────┼──────────┼──────────││
│ │ 1 │🎉 TẾT 2025 SALE 30%  │FB+Email │ 🟢Live │10,000,000│ 8,250,000││
│ │ 2 │👥 Referral Jan 2025  │All      │ 🟢Live │ 2,000,000│ 1,325,000││
│ │ 3 │📱 App Launch Promo   │SMS+Push │ 🟢Live │ 5,000,000│ 3,815,625││
│ │ 4 │🏸 Peak Hour Discount │Email+SMS│ 🟢Live │ 3,000,000│ 2,156,250││
│ │ 5 │🆕 Welcome Series     │Email    │ 🟢Live │ 1,500,000│   687,500││
│ │ 6 │💎 VIP Appreciation   │Email    │ 🟢Live │ 2,500,000│ 1,468,750││
│ │ 7 │📧 Win-back Campaign  │Email+SMS│ 🟢Live │ 3,500,000│ 2,578,125││
│ │ 8 │🔥 Flash Weekend Deal │FB+Google│ 🟢Live │ 6,000,000│ 4,656,250││
│ │                                                                       ││
│ │ [▶ Xem tất cả] [+ Tạo campaign mới]                                  ││
│ │                                                                       ││
│ └───────────────────────────────────────────────────────────────────────┘│
│                                                                          │
│ ┌─ REVENUE ATTRIBUTION (Last 30 days) ────────────────────────────────┐│
│ │                                                                       ││
│ │       ╱────────╲                                                      ││
│ │      │  46.8%  │                                                     ││
│ │      │Facebook │────╲                                                ││
│ │      ╲────────╱     │ 20.0% Email                                    ││
│ │                     ╲────────                                         ││
│ │    ╱────╲  15.1% Google                                              ││
│ │   │14.0%│  ╱──╲ 4.2% Referral                                        ││
│ │   │ SMS │ │    │                                                     ││
│ │   ╲────╱ ╲────╱                                                      ││
│ │                                                                       ││
│ │ Total attributed revenue: 424,543,750đ (92.5% of total)             ││
│ │ Direct/Organic: 34,206,250đ (7.5%)                                   ││
│ │                                                                       ││
│ └───────────────────────────────────────────────────────────────────────┘│
│                                                                          │
│ ┌─ CAMPAIGN FUNNEL ANALYSIS ──────────────────────────────────────────┐│
│ │                                                                       ││
│ │  Impressions    254,400                                               ││
│ │      │                 100.0%                                         ││
│ │      ▼                                                                ││
│ │  Clicks         38,160  ████████████████░░░░░░░░░  15.0%             ││
│ │      │                                                                ││
│ │      ▼                                                                ││
│ │  Landing        34,344  ████████████████░░░░░░░░░  13.5% (90% stay) ││
│ │      │                                                                ││
│ │      ▼                                                                ││
│ │  Sign-ups        6,869  ███████░░░░░░░░░░░░░░░░░░   2.7%            ││
│ │      │                                                                ││
│ │      ▼                                                                ││
│ │  Bookings        4,896  ████░░░░░░░░░░░░░░░░░░░░   1.9% (Final)    ││
│ │                                                                       ││
│ │ 💡 Drop-off lớn nhất: Sign-up → Booking (28.7% abandon)             ││
│ │ 🎯 Action: Thêm incentive cho first booking                          ││
│ │                                                                       ││
│ └───────────────────────────────────────────────────────────────────────┘│
│                                                                          │
│ ┌─ TOP PERFORMING CONTENT ─────────────────────────────────────────────┐│
│ │                                                                       ││
│ │ 1. "Giảm 30% mừng Tết - Book ngay!"    CTR: 18.5%  Conv: 22.3%      ││
│ │ 2. "VIP members nhận 500K voucher"     CTR: 16.2%  Conv: 19.8%      ││
│ │ 3. "Rủ bạn - Nhận 200K cả hai"         CTR: 14.7%  Conv: 25.1%      ││
│ │ 4. "Flash sale cuối tuần -50%"         CTR: 13.9%  Conv: 18.2%      ││
│ │ 5. "Chào thành viên mới +100K"         CTR: 12.8%  Conv: 16.5%      ││
│ │                                                                       ││
│ └───────────────────────────────────────────────────────────────────────┘│
│                                                                          │
│ [📊 Báo cáo chi tiết] [+ Tạo campaign] [⚙ Cài đặt marketing]           │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 2. CAMPAIGN LIST (DANH SÁCH CHIẾN DỊCH)

### Layout: Filterable Campaign Table với Quick Actions

```
┌─────────────────────────────────────────────────────────────────────────┐
│ [≡] QUẢN LÝ CHIẾN DỊCH MARKETING                    [🔔][👤][⚙]        │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│ [+ Tạo campaign mới]  [📥 Import]  [📊 Xem báo cáo]                    │
│                                                                          │
│ ┌─ BỘ LỌC ─────────────────────────────────────────────────────────┐  │
│ │ Trạng thái: [Tất cả ▼] Kênh: [Tất cả ▼] Thời gian: [Tháng này ▼]│  │
│ │ [🔍 Tìm kiếm...]                            [Áp dụng] [Reset]    │  │
│ └────────────────────────────────────────────────────────────────────┘  │
│                                                                          │
│ ┌─ CAMPAIGNS (23 total) ───────────────────────────────────────────────┐│
│ │                                                                       ││
│ │ # │ Campaign            │ Kênh  │ Status │ Start-End │ Budget │ROAS││
│ │───┼─────────────────────┼───────┼────────┼───────────┼────────┼────││
│ │ 1 │🎉 TẾT 2025 SALE 30% │FB+Em  │🟢 Live │01-31/01   │10.0M   │28.2││
│ │   │ Target: 50K reach   │       │ 82%    │ 15d left  │ 82% sp │    ││
│ │   │ [📊 Stats] [⏸ Pause] [✏ Edit] [📋 Duplicate] [🗑 Delete]        ││
│ │───┼─────────────────────┼───────┼────────┼───────────┼────────┼────││
│ │ 2 │👥 Referral Jan 2025 │All    │🟢 Live │01-31/01   │ 2.0M   │ N/A││
│ │   │ Target: 100 refs    │       │ 66%    │ 15d left  │ 66% sp │    ││
│ │   │ [📊 Stats] [⏸ Pause] [✏ Edit] [📋 Duplicate] [🗑 Delete]        ││
│ │───┼─────────────────────┼───────┼────────┼───────────┼────────┼────││
│ │ 3 │📱 App Launch Promo  │SMS+Pu │🟢 Live │15/01-15/02│ 5.0M   │15.8││
│ │   │ Target: 30K DL      │       │ 76%    │ 20d left  │ 76% sp │    ││
│ │   │ [📊 Stats] [⏸ Pause] [✏ Edit] [📋 Duplicate] [🗑 Delete]        ││
│ │───┼─────────────────────┼───────┼────────┼───────────┼────────┼────││
│ │ 4 │🏸 Peak Hour Discount│Em+SMS │🟢 Live │10-25/01   │ 3.0M   │22.5││
│ │   │ Target: 20K clicks  │       │ 72%    │  9d left  │ 72% sp │    ││
│ │   │ [📊 Stats] [⏸ Pause] [✏ Edit] [📋 Duplicate] [🗑 Delete]        ││
│ │───┼─────────────────────┼───────┼────────┼───────────┼────────┼────││
│ │ 5 │🆕 Welcome Series    │Email  │🟢 Live │01/01-31/03│ 1.5M   │37.2││
│ │   │ Target: Automated   │       │ 46%    │ 65d left  │ 46% sp │    ││
│ │   │ [📊 Stats] [⏸ Pause] [✏ Edit] [📋 Duplicate] [🗑 Delete]        ││
│ │───┼─────────────────────┼───────┼────────┼───────────┼────────┼────││
│ │ 6 │💎 VIP Appreciation  │Email  │🟢 Live │20-30/01   │ 2.5M   │42.8││
│ │   │ Target: 287 VIPs    │       │ 59%    │ 14d left  │ 59% sp │    ││
│ │   │ [📊 Stats] [⏸ Pause] [✏ Edit] [📋 Duplicate] [🗑 Delete]        ││
│ │───┼─────────────────────┼───────┼────────┼───────────┼────────┼────││
│ │ 7 │📧 Win-back Campaign │Em+SMS │🟢 Live │15/01-15/02│ 3.5M   │18.9││
│ │   │ Target: 423 churned │       │ 74%    │ 20d left  │ 74% sp │    ││
│ │   │ [📊 Stats] [⏸ Pause] [✏ Edit] [📋 Duplicate] [🗑 Delete]        ││
│ │───┼─────────────────────┼───────┼────────┼───────────┼────────┼────││
│ │ 8 │🔥 Flash Weekend Deal│FB+Goo │🟢 Live │25-27/01   │ 6.0M   │35.2││
│ │   │ Target: 80K reach   │       │ 78%    │  2d left  │ 78% sp │    ││
│ │   │ [📊 Stats] [⏸ Pause] [✏ Edit] [📋 Duplicate] [🗑 Delete]        ││
│ │───┼─────────────────────┼───────┼────────┼───────────┼────────┼────││
│ │ 9 │🎓 Student Discount  │All    │🟡 Sche │01-28/02   │ 4.0M   │ -  ││
│ │   │ Target: 15K students│       │ 0%     │ 7d wait   │ 0% sp  │    ││
│ │   │ [▶ Start] [✏ Edit] [📋 Duplicate] [🗑 Delete]                   ││
│ │───┼─────────────────────┼───────┼────────┼───────────┼────────┼────││
│ │10 │🏃 Health & Fitness  │FB+IG  │🟡 Sche │15-28/02   │ 5.5M   │ -  ││
│ │   │ Target: 60K reach   │       │ 0%     │ 21d wait  │ 0% sp  │    ││
│ │   │ [▶ Start] [✏ Edit] [📋 Duplicate] [🗑 Delete]                   ││
│ │───┼─────────────────────┼───────┼────────┼───────────┼────────┼────││
│ │11 │🎅 Holiday Special   │All    │⚫ Ended│20/12-10/01│ 8.0M   │32.5││
│ │   │ Result: Success ✓   │       │100%    │ Ended     │100% sp │    ││
│ │   │ [📊 Final Report] [📋 Duplicate for next year]                  ││
│ │───┼─────────────────────┼───────┼────────┼───────────┼────────┼────││
│ │12 │🎁 Black Friday 2024 │All    │⚫ Ended│24-30/11/24│12.0M   │45.8││
│ │   │ Result: Excellent ✓✓│       │100%    │ Ended     │100% sp │    ││
│ │   │ [📊 Final Report] [📋 Duplicate]                                ││
│ │───┼─────────────────────┼───────┼────────┼───────────┼────────┼────││
│ │   │                                                                  ││
│ │   │ [1] [2] [3]                              Hiển thị 12/23 campaigns││
│ │                                                                       ││
│ └───────────────────────────────────────────────────────────────────────┘│
│                                                                          │
│ ┌─ BULK ACTIONS ───────────────────────────────────────────────────────┐│
│ │ [☑ Chọn tất cả]  [⏸ Pause selected]  [▶ Resume]  [🗑 Delete]        ││
│ └───────────────────────────────────────────────────────────────────────┘│
│                                                                          │
│ Status Legend: 🟢 Live  🟡 Scheduled  ⏸ Paused  ⚫ Ended  🔴 Failed    │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 3. CREATE CAMPAIGN WIZARD (TẠO CHIẾN DỊCH - 5 BƯỚC)

### Step 1/5: Campaign Basics

```
┌─────────────────────────────────────────────────────────────────────────┐
│ [≡] TẠO CHIẾN DỊCH MỚI - BƯỚC 1/5: THÔNG TIN CƠ BẢN [🔔][👤][⚙]       │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│ Progress: [████████░░░░░░░░░░░░░░░░░░░░] 20%  Step 1/5                 │
│                                                                          │
│ ┌─ THÔNG TIN CHIẾN DỊCH ───────────────────────────────────────────────┐│
│ │                                                                       ││
│ │ Tên chiến dịch: *                                                    ││
│ │ ┌───────────────────────────────────────────────────────────────┐   ││
│ │ │ Valentine 2025 - Đôi bạn đồng giá                             │   ││
│ │ └───────────────────────────────────────────────────────────────┘   ││
│ │                                                                       ││
│ │ Mô tả:                                                               ││
│ │ ┌───────────────────────────────────────────────────────────────┐   ││
│ │ │ Chương trình ưu đãi đặc biệt mừng Valentine 2025.             │   ││
│ │ │ Booking 2 giờ trở lên giá đồng giá 500K, áp dụng cho các     │   ││
│ │ │ cặp đôi và nhóm bạn.                                           │   ││
│ │ └───────────────────────────────────────────────────────────────┘   ││
│ │                                                                       ││
│ │ Loại chiến dịch: *                                                   ││
│ │ ○ Promotion (Khuyến mại)     ● Special Event (Sự kiện đặc biệt)     ││
│ │ ○ Product Launch             ○ Referral Program                      ││
│ │ ○ Win-back                   ○ Loyalty Reward                        ││
│ │ ○ Awareness                  ○ Other                                 ││
│ │                                                                       ││
│ │ Thời gian chạy: *                                                    ││
│ │ Từ: [10/02/2025 ▼] [00:00 ▼]  Đến: [14/02/2025 ▼] [23:59 ▼]       ││
│ │ ☑ Chạy liên tục 24/7                                                 ││
│ │ ☐ Chỉ chạy vào khung giờ nhất định [Cài đặt]                        ││
│ │                                                                       ││
│ │ Ngân sách: *                                                         ││
│ │ ┌─────────────┐  ○ Không giới hạn                                   ││
│ │ │ 5,000,000đ  │  ● Giới hạn ngân sách                               ││
│ │ └─────────────┘                                                      ││
│ │                                                                       ││
│ │ Phân bổ ngân sách theo ngày:                                        ││
│ │ ○ Đều đặn      ● Tăng dần theo ngày      ○ Tùy chỉnh               ││
│ │                                                                       ││
│ └───────────────────────────────────────────────────────────────────────┘│
│                                                                          │
│ ┌─ TARGET METRICS ──────────────────────────────────────────────────────┐│
│ │                                                                       ││
│ │ Mục tiêu chiến dịch: (Tùy chọn)                                      ││
│ │                                                                       ││
│ │ Target Reach:        [50,000] users                                  ││
│ │ Target Clicks:       [7,500] clicks (15% CTR)                        ││
│ │ Target Conversions:  [1,000] bookings (13% conv rate)                ││
│ │ Target Revenue:      [75,000,000đ] (ROAS 15x)                       ││
│ │                                                                       ││
│ │ 💡 Based on historical data for similar campaigns                    ││
│ │                                                                       ││
│ └───────────────────────────────────────────────────────────────────────┘│
│                                                                          │
│ [◀ Quay lại]              [💾 Lưu nháp]              [Tiếp theo ▶]     │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

### Step 2/5: Target Audience

```
┌─────────────────────────────────────────────────────────────────────────┐
│ [≡] TẠO CHIẾN DỊCH MỚI - BƯỚC 2/5: ĐỐI TƯỢNG MỤC TIÊU [🔔][👤][⚙]     │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│ Progress: [████████████████░░░░░░░░] 40%  Step 2/5                      │
│                                                                          │
│ ┌─ CHỌN ĐỐI TƯỢNG MỤC TIÊU ───────────────────────────────────────────┐│
│ │                                                                       ││
│ │ Phương thức chọn:                                                    ││
│ │ ● Segment có sẵn    ○ Tùy chỉnh điều kiện    ○ Import danh sách     ││
│ │                                                                       ││
│ │ ┌─ CUSTOMER SEGMENTS ──────────────────────────────────────────┐    ││
│ │ │                                                                │    ││
│ │ │ ☑ All Customers (2,847 KH)                                    │    ││
│ │ │ ☐ New Customers (165 KH) - Đăng ký trong 30 ngày             │    ││
│ │ │ ☑ Champions (287 KH) - Khách hàng tốt nhất                   │    ││
│ │ │ ☑ Loyal Customers (534 KH) - Khách hàng trung thành          │    ││
│ │ │ ☐ At Risk (156 KH) - Có nguy cơ churn                        │    ││
│ │ │ ☐ Hibernating (423 KH) - Lâu không quay lại                  │    ││
│ │ │ ☐ Lost (892 KH) - Đã mất, quá 60 ngày không booking          │    ││
│ │ │ ☐ VIP Members (127 KH) - Thành viên VIP                      │    ││
│ │ │ ☑ Potential Loyalists (292 KH) - Khách hàng tiềm năng        │    ││
│ │ │                                                                │    ││
│ │ └────────────────────────────────────────────────────────────────┘    ││
│ │                                                                       ││
│ │ Selected: 3,960 customers (3 segments)                               ││
│ │ Estimated Reach: 3,168 (80% email open rate)                        ││
│ │                                                                       ││
│ └───────────────────────────────────────────────────────────────────────┘│
│                                                                          │
│ ┌─ BỘ LỌC BỔ SUNG (Optional) ──────────────────────────────────────────┐│
│ │                                                                       ││
│ │ ☐ Lọc theo tuổi:          [18 ▼] - [65 ▼]                           ││
│ │ ☐ Lọc theo giới tính:     ○ Nam  ○ Nữ  ● Tất cả                     ││
│ │ ☐ Lọc theo khu vực:       ☑ Hà Nội  ☑ TP.HCM  ☐ Khác                ││
│ │ ☐ Lọc theo loại sân ưa thích: ☐ Pickleball  ☐ Tennis  ● Tất cả     ││
│ │ ☐ Lọc theo tần suất booking:  [≥5 bookings/tháng ▼]                 ││
│ │ ☐ Lọc theo chi tiêu:      [≥2,000,000đ ▼] trong [3 tháng ▼]         ││
│ │                                                                       ││
│ │ [Áp dụng bộ lọc]  [Reset]                                            ││
│ │                                                                       ││
│ └───────────────────────────────────────────────────────────────────────┘│
│                                                                          │
│ ┌─ EXCLUDE AUDIENCE (Loại trừ) ────────────────────────────────────────┐│
│ │                                                                       ││
│ │ ☑ Đã nhận campaign này trong 30 ngày qua                            ││
│ │ ☑ Đã hủy đăng ký nhận email marketing                               ││
│ │ ☐ Đã có booking trong Valentine 2024 (avoid cannibalization)        ││
│ │ ☐ Custom blacklist                                                   ││
│ │                                                                       ││
│ │ After exclusions: 3,842 customers                                    ││
│ │                                                                       ││
│ └───────────────────────────────────────────────────────────────────────┘│
│                                                                          │
│ ┌─ AUDIENCE SUMMARY ────────────────────────────────────────────────────┐│
│ │                                                                       ││
│ │ 📊 Total Target Audience: 3,842 customers                            ││
│ │ 📧 Email: 3,728 (97.0%)                                              ││
│ │ 📱 SMS: 3,765 (98.0%)                                                ││
│ │ 🔔 Push: 2,689 (70.0%)                                               ││
│ │                                                                       ││
│ │ 💰 Estimated Potential Revenue: 76,840,000đ (based on avg spend)    ││
│ │ 📈 Estimated Conversion Rate: 12.5% → 480 bookings                  ││
│ │                                                                       ││
│ └───────────────────────────────────────────────────────────────────────┘│
│                                                                          │
│ [◀ Quay lại]              [💾 Lưu nháp]              [Tiếp theo ▶]     │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

### Step 3/5: Channel Selection & Content

```
┌─────────────────────────────────────────────────────────────────────────┐
│ [≡] TẠO CHIẾN DỊCH MỚI - BƯỚC 3/5: KÊNH & NỘI DUNG  [🔔][👤][⚙]       │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│ Progress: [████████████████████████░░] 60%  Step 3/5                    │
│                                                                          │
│ ┌─ CHỌN KÊNH TRUYỀN THÔNG ─────────────────────────────────────────────┐│
│ │                                                                       ││
│ │ ☑ 📧 Email (3,728 contacts available)                                ││
│ │ ☑ 📱 SMS (3,765 contacts available)                                  ││
│ │ ☑ 🔔 Push Notification (2,689 app users)                             ││
│ │ ☐ 📱 Facebook/Instagram Ads                                          ││
│ │ ☐ 🔍 Google Ads                                                      ││
│ │ ☐ 💬 Zalo OA Message                                                 ││
│ │                                                                       ││
│ │ Selected: 3 channels                                                 ││
│ │ Total Estimated Reach: 10,182 messages (with multi-channel overlap) ││
│ │                                                                       ││
│ └───────────────────────────────────────────────────────────────────────┘│
│                                                                          │
│ ┌─ NỘI DUNG EMAIL ──────────────────────────────────────────────────────┐│
│ │                                                                       ││
│ │ Template: [Valentine Special ▼]  [Preview 👁]  [Edit in Builder ✏]  ││
│ │                                                                       ││
│ │ Subject Line: *                                                      ││
│ │ ┌───────────────────────────────────────────────────────────────┐   ││
│ │ │ 💖 Valentine Sale - Book đôi chỉ 500K! Giới hạn 100 cặp đầu │   ││
│ │ └───────────────────────────────────────────────────────────────┘   ││
│ │                                                                       ││
│ │ Preview Text:                                                        ││
│ │ ┌───────────────────────────────────────────────────────────────┐   ││
│ │ │ Ưu đãi đặc biệt cho các cặp đôi - Áp dụng 10-14/02/2025      │   ││
│ │ └───────────────────────────────────────────────────────────────┘   ││
│ │                                                                       ││
│ │ Email Body: (WYSIWYG Editor)                                        ││
│ │ ┌─────────────────────────────────────────────────────────────┐     ││
│ │ │                                                              │     ││
│ │ │     💖 VALENTINE 2025 - ĐÔI BẠN ĐỒNG GIÁ 💖                │     ││
│ │ │                                                              │     ││
│ │ │  Chào {first_name},                                         │     ││
│ │ │                                                              │     ││
│ │ │  Nhân dịp Valentine 2025, chúng tôi dành tặng bạn ưu đãi   │     ││
│ │ │  đặc biệt:                                                   │     ││
│ │ │                                                              │     ││
│ │ │  🎁 BOOKING ĐÔI CHỈ 500,000Đ                                │     ││
│ │ │  📅 Áp dụng: 10-14/02/2025                                  │     ││
│ │ │  ⏰ Booking tối thiểu 2 giờ                                 │     ││
│ │ │  🎯 Giới hạn: 100 cặp đầu tiên                             │     ││
│ │ │                                                              │     ││
│ │ │  [🎾 ĐẶT SÂN NGAY]                                          │     ││
│ │ │                                                              │     ││
│ │ │  Code: VALENTINE2025                                        │     ││
│ │ │                                                              │     ││
│ │ └─────────────────────────────────────────────────────────────┘     ││
│ │                                                                       ││
│ │ CTA Button:  Text: [ĐẶT SÂN NGAY]  Link: [https://...] Color: [❤]  ││
│ │                                                                       ││
│ └───────────────────────────────────────────────────────────────────────┘│
│                                                                          │
│ ┌─ NỘI DUNG SMS ────────────────────────────────────────────────────────┐│
│ │                                                                       ││
│ │ ┌───────────────────────────────────────────────────────────────┐   ││
│ │ │ VALENTINE SALE: Booking doi chi 500K! Ma VALENTINE2025.       │   ││
│ │ │ Book ngay: https://bit.ly/val2025  (120/160 chars)            │   ││
│ │ └───────────────────────────────────────────────────────────────┘   ││
│ │                                                                       ││
│ │ Estimated Cost: 565đ/SMS × 3,765 = 2,126,475đ                       ││
│ │                                                                       ││
│ └───────────────────────────────────────────────────────────────────────┘│
│                                                                          │
│ ┌─ NỘI DUNG PUSH NOTIFICATION ──────────────────────────────────────────┐│
│ │                                                                       ││
│ │ Title:                                                               ││
│ │ ┌───────────────────────────────────────────────────────────────┐   ││
│ │ │ 💖 Valentine Sale - Chỉ 500K!                                 │   ││
│ │ └───────────────────────────────────────────────────────────────┘   ││
│ │                                                                       ││
│ │ Body:                                                                ││
│ │ ┌───────────────────────────────────────────────────────────────┐   ││
│ │ │ Booking đôi đồng giá 500K (10-14/02). Giới hạn 100 cặp đầu!  │   ││
│ │ └───────────────────────────────────────────────────────────────┘   ││
│ │                                                                       ││
│ │ Deep Link: [app://booking?promo=VALENTINE2025]                       ││
│ │ Icon: [💖]  Sound: [Default ▼]  Priority: [High ▼]                  ││
│ │                                                                       ││
│ └───────────────────────────────────────────────────────────────────────┘│
│                                                                          │
│ [◀ Quay lại]              [💾 Lưu nháp]              [Tiếp theo ▶]     │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

### Step 4/5: Voucher/Offer Setup

```
┌─────────────────────────────────────────────────────────────────────────┐
│ [≡] TẠO CHIẾN DỊCH MỚI - BƯỚC 4/5: VOUCHER & ƯU ĐÃI [🔔][👤][⚙]       │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│ Progress: [████████████████████████████████░░] 80%  Step 4/5            │
│                                                                          │
│ ┌─ CÀI ĐẶT VOUCHER ────────────────────────────────────────────────────┐│
│ │                                                                       ││
│ │ ☑ Tạo voucher cho campaign này                                       ││
│ │                                                                       ││
│ │ Mã voucher: *                                                        ││
│ │ ┌──────────────────┐                                                 ││
│ │ │ VALENTINE2025    │  [🔄 Generate random]                           ││
│ │ └──────────────────┘                                                 ││
│ │                                                                       ││
│ │ Loại ưu đãi: *                                                       ││
│ │ ○ Giảm % (Percentage)      ● Giảm số tiền cố định (Fixed Amount)    ││
│ │ ○ Giá cố định (Fixed Price)○ Free item/service                      ││
│ │                                                                       ││
│ │ Giá trị giảm: *                                                      ││
│ │ ┌──────────────────┐                                                 ││
│ │ │ 250,000đ         │  (Giảm 250K cho booking đôi, tổng 500K/2h)     ││
│ │ └──────────────────┘                                                 ││
│ │                                                                       ││
│ │ Điều kiện áp dụng:                                                   ││
│ │ ☑ Giá trị đơn hàng tối thiểu: [750,000đ]                            ││
│ │ ☑ Thời gian booking tối thiểu: [2 giờ]                              ││
│ │ ☑ Số lượng giới hạn: [100] vouchers (FCFS - first come first serve)││
│ │ ☑ Chỉ áp dụng cho khách đi đôi (2+ người)                           ││
│ │ ☐ Áp dụng cho loại sân: ☐ Pickleball ☐ Tennis ● Tất cả             ││
│ │ ☐ Áp dụng cho khung giờ: ☐ Peak ☐ Off-peak ● Tất cả                ││
│ │                                                                       ││
│ │ Thời hạn sử dụng:                                                    ││
│ │ Từ: [10/02/2025 00:00]  Đến: [14/02/2025 23:59]                     ││
│ │                                                                       ││
│ │ Giới hạn sử dụng:                                                    ││
│ │ ○ Không giới hạn                                                     ││
│ │ ● Mỗi khách hàng: [1] lần                                           ││
│ │ ● Tổng số lần sử dụng: [100] lần (toàn hệ thống)                    ││
│ │                                                                       ││
│ │ Stack với promotion khác:                                            ││
│ │ ○ Cho phép   ● Không cho phép   ○ Chỉ stack với membership discount││
│ │                                                                       ││
│ └───────────────────────────────────────────────────────────────────────┘│
│                                                                          │
│ ┌─ DỰ ĐOÁN TÁC ĐỘNG TÀI CHÍNH ─────────────────────────────────────────┐│
│ │                                                                       ││
│ │ Estimated Usage:        80 vouchers (80% redemption rate)            ││
│ │ Total Discount:         20,000,000đ (80 × 250,000đ)                 ││
│ │ Expected Revenue:       60,000,000đ (80 × 750,000đ avg booking)     ││
│ │ Net Revenue:            40,000,000đ (after discount)                 ││
│ │ Marketing Cost:         5,000,000đ (budget set in step 1)            ││
│ │ Estimated Profit:       35,000,000đ                                  ││
│ │ Expected ROAS:          8.0x (40M / 5M)                              ││
│ │                                                                       ││
│ │ 💡 This is a conservative estimate based on historical data          ││
│ │                                                                       ││
│ └───────────────────────────────────────────────────────────────────────┘│
│                                                                          │
│ ┌─ AUTO-APPLY SETTINGS ─────────────────────────────────────────────────┐│
│ │                                                                       ││
│ │ ☑ Tự động áp dụng voucher khi khách click CTA từ email/SMS          ││
│ │ ☑ Hiển thị voucher trong app khi khách mở                           ││
│ │ ☐ Tự động áp dụng cho booking đủ điều kiện (không cần nhập mã)      ││
│ │                                                                       ││
│ └───────────────────────────────────────────────────────────────────────┘│
│                                                                          │
│ [◀ Quay lại]              [💾 Lưu nháp]              [Tiếp theo ▶]     │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

### Step 5/5: Review & Launch

```
┌─────────────────────────────────────────────────────────────────────────┐
│ [≡] TẠO CHIẾN DỊCH MỚI - BƯỚC 5/5: KIỂM TRA & KHỞI CHẠY [🔔][👤][⚙]   │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│ Progress: [████████████████████████████████████████] 100%  Step 5/5     │
│                                                                          │
│ ┌─ TỔNG QUAN CHIẾN DỊCH ───────────────────────────────────────────────┐│
│ │                                                                       ││
│ │ 📋 Campaign Name:     Valentine 2025 - Đôi bạn đồng giá             ││
│ │ 🎯 Type:              Special Event                                  ││
│ │ 📅 Duration:          10-14/02/2025 (5 days)                         ││
│ │ 💰 Budget:            5,000,000đ                                     ││
│ │                                                                       ││
│ │ 👥 Target Audience:   3,842 customers (3 segments)                   ││
│ │    - Champions: 287                                                  ││
│ │    - Loyal Customers: 534                                            ││
│ │    - Potential Loyalists: 292                                        ││
│ │    - All Customers: 2,729 (filtered)                                 ││
│ │                                                                       ││
│ │ 📢 Channels:          Email (3,728) + SMS (3,765) + Push (2,689)    ││
│ │    - Total Messages: 10,182                                          ││
│ │    - Estimated Reach: 3,168 unique users                            ││
│ │                                                                       ││
│ │ 🎁 Voucher:           VALENTINE2025                                  ││
│ │    - Discount: 250,000đ off (fixed amount)                           ││
│ │    - Quantity: 100 vouchers (FCFS)                                   ││
│ │    - Min Booking: 2 hours, 750,000đ value                           ││
│ │    - Usage Limit: 1 per customer                                     ││
│ │                                                                       ││
│ └───────────────────────────────────────────────────────────────────────┘│
│                                                                          │
│ ┌─ ESTIMATED PERFORMANCE ───────────────────────────────────────────────┐│
│ │                                                                       ││
│ │ 📊 Estimated Metrics (Based on historical data):                     ││
│ │                                                                       ││
│ │ Expected Reach:       3,168 users (82.5% of target)                  ││
│ │ Expected CTR:         15.2% (482 clicks)                             ││
│ │ Expected Conversions: 80 bookings (16.6% conv rate)                  ││
│ │ Expected Revenue:     60,000,000đ                                    ││
│ │ Expected ROAS:        12.0x (60M / 5M)                               ││
│ │ Expected Profit:      35,000,000đ (after 20M discount + 5M cost)    ││
│ │                                                                       ││
│ │ 🎯 Success Criteria:                                                 ││
│ │ ✓ Minimum 50 bookings (62.5% of target)                             ││
│ │ ✓ Minimum ROAS 8.0x                                                  ││
│ │ ✓ At least 70% voucher redemption                                    ││
│ │                                                                       ││
│ └───────────────────────────────────────────────────────────────────────┘│
│                                                                          │
│ ┌─ PRE-LAUNCH CHECKLIST ────────────────────────────────────────────────┐│
│ │                                                                       ││
│ │ ✓ Campaign name & description set                                    ││
│ │ ✓ Target audience selected (3,842 customers)                         ││
│ │ ✓ Content created for all channels (Email, SMS, Push)               ││
│ │ ✓ Voucher configured (VALENTINE2025)                                 ││
│ │ ✓ Budget allocated (5,000,000đ)                                      ││
│ │ ✓ Landing page ready (app://booking?promo=VALENTINE2025)             ││
│ │ ⚠ Send test messages to your email/phone first [📧 Send Test]       ││
│ │ ⚠ Review all content for typos and links [👁 Final Review]           ││
│ │                                                                       ││
│ └───────────────────────────────────────────────────────────────────────┘│
│                                                                          │
│ ┌─ LAUNCH OPTIONS ──────────────────────────────────────────────────────┐│
│ │                                                                       ││
│ │ Khởi chạy:                                                           ││
│ │ ● Ngay lập tức                                                       ││
│ │ ○ Lên lịch: [10/02/2025 ▼] [06:00 AM ▼]                            ││
│ │                                                                       ││
│ │ Thông báo:                                                           ││
│ │ ☑ Gửi email xác nhận sau khi launch                                 ││
│ │ ☑ Gửi báo cáo hàng ngày về performance                              ││
│ │ ☑ Cảnh báo khi budget đạt 80%                                        ││
│ │ ☑ Cảnh báo khi voucher còn 20 cái                                   ││
│ │                                                                       ││
│ └───────────────────────────────────────────────────────────────────────┘│
│                                                                          │
│ [◀ Quay lại]   [📧 Send Test]   [💾 Lưu nháp]   [🚀 LAUNCH CAMPAIGN]  │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 4. EMAIL BUILDER INTERFACE (TRÌNH SOẠN EMAIL)

### Layout: WYSIWYG Drag-Drop Email Builder

```
┌─────────────────────────────────────────────────────────────────────────┐
│ [≡] EMAIL BUILDER - Valentine 2025 Campaign         [🔔][👤][⚙]        │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│ [💾 Save] [👁 Preview] [📧 Send Test] [◀ Back to Campaign]              │
│                                                                          │
│ ┌────────────────┬────────────────────────────────────────────────────┐ │
│ │                │                                                     │ │
│ │ COMPONENTS     │ EMAIL CANVAS (600px wide)                          │ │
│ │                │                                                     │ │
│ │ Drag & Drop:   │ ┌─────────────────────────────────────────────┐   │ │
│ │                │ │ ┌─ HEADER ─────────────────────────────┐   │   │ │
│ │ 📦 Blocks:     │ │ │                                        │   │   │ │
│ │  ├ Header      │ │ │  [LOGO]    Hệ thống Sân Thể thao 911 │   │   │ │
│ │  ├ Text        │ │ │            www.911sd.vn               │   │   │ │
│ │  ├ Image       │ │ │                                        │   │   │ │
│ │  ├ Button      │ │ └────────────────────────────────────────┘   │   │ │
│ │  ├ Divider     │ │                                               │   │ │
│ │  ├ Social      │ │ ┌─ HERO IMAGE ─────────────────────────┐   │   │ │
│ │  ├ Footer      │ │ │  [💖 Pickleball couple playing 💖]  │   │   │ │
│ │  └ Spacer      │ │ │                                        │   │   │ │
│ │                │ │ │  VALENTINE 2025                        │   │   │ │
│ │ 🎨 Design:     │ │ │  ĐÔI BẠN ĐỒNG GIÁ 500K                │   │   │ │
│ │  ├ Colors      │ │ │                                        │   │   │ │
│ │  ├ Fonts       │ │ └────────────────────────────────────────┘   │   │ │
│ │  ├ Spacing     │ │                                               │   │ │
│ │  └ Border      │ │ ┌─ CONTENT ────────────────────────────┐   │   │ │
│ │                │ │ │                                        │   │   │ │
│ │ 🏷 Variables:   │ │ │  Chào {first_name},                   │   │   │ │
│ │  {first_name}  │ │ │                                        │   │   │ │
│ │  {last_name}   │ │ │  Nhân dịp lễ tình nhân 14/02, chúng  │   │   │ │
│ │  {email}       │ │ │  tôi dành tặng bạn ưu đãi ĐẶC BIỆT:  │   │   │ │
│ │  {phone}       │ │ │                                        │   │   │ │
│ │  {membership}  │ │ │  🎁 BOOKING ĐÔI CHỈ 500,000Đ          │   │   │ │
│ │  {points}      │ │ │  📅 Từ 10-14/02/2025                  │   │   │ │
│ │                │ │ │  ⏰ Tối thiểu 2 giờ                   │   │   │ │
│ │ 📋 Templates:  │ │ │  🎯 Giới hạn: 100 cặp đầu tiên       │   │   │ │
│ │  ├ Promotion   │ │ │                                        │   │   │ │
│ │  ├ Newsletter  │ │ │  ┌──────────────────────────────┐    │   │   │ │
│ │  ├ Welcome     │ │ │  │  🎾 ĐẶT SÂN NGAY            │    │   │   │ │
│ │  ├ Transact    │ │ │  └──────────────────────────────┘    │   │   │ │
│ │  └ Event       │ │ │                                        │   │   │ │
│ │                │ │ │  Sử dụng mã: VALENTINE2025            │   │   │ │
│ │ 📷 Media Lib   │ │ │  Valid: 10-14/02/2025                 │   │   │ │
│ │                │ │ │                                        │   │   │ │
│ │ [Upload...]    │ │ └────────────────────────────────────────┘   │   │ │
│ │                │ │                                               │   │ │
│ │                │ │ ┌─ BENEFITS ───────────────────────────┐   │   │ │
│ │                │ │ │                                        │   │   │ │
│ │                │ │ │  ✓ Áp dụng tất cả các sân             │   │   │ │
│ │                │ │ │  ✓ Không giới hạn số lần booking      │   │   │ │
│ │                │ │ │  ✓ Miễn phí nước uống                 │   │   │ │
│ │                │ │ │  ✓ Tích điểm loyalty bình thường      │   │   │ │
│ │                │ │ │                                        │   │   │ │
│ │                │ │ └────────────────────────────────────────┘   │   │ │
│ │                │ │                                               │   │ │
│ │                │ │ ┌─ FOOTER ─────────────────────────────┐   │   │ │
│ │                │ │ │                                        │   │   │ │
│ │                │ │ │  Theo dõi chúng tôi:                  │   │   │ │
│ │                │ │ │  [f] [IG] [TikTok] [Zalo]             │   │   │ │
│ │                │ │ │                                        │   │   │ │
│ │                │ │ │  Hệ thống Sân Thể thao 911            │   │   │ │
│ │                │ │ │  Hotline: 1900-xxx-xxx                │   │   │ │
│ │                │ │ │  Email: info@911sd.vn                 │   │   │ │
│ │                │ │ │                                        │   │   │ │
│ │                │ │ │  [Hủy đăng ký]                        │   │   │ │
│ │                │ │ │                                        │   │   │ │
│ │                │ │ └────────────────────────────────────────┘   │   │ │
│ │                │ │                                               │   │ │
│ │                │ └─────────────────────────────────────────────┘   │ │
│ │                │                                                     │ │
│ │                │ [Mobile View] [Desktop View] [Plain Text View]    │ │
│ │                │                                                     │ │
│ └────────────────┴────────────────────────────────────────────────────┘ │
│                                                                          │
│ ┌─ PROPERTIES PANEL (Right Sidebar) ───────────────────────────────────┐│
│ │ Selected: CTA Button                                                 ││
│ │                                                                       ││
│ │ Text: [ĐẶT SÂN NGAY]                                                 ││
│ │ URL:  [https://911sd.vn/booking?promo=VALENTINE2025]                 ││
│ │ Color: [#FF1744 ▼] (Red/Pink for Valentine)                         ││
│ │ Size:  [Large ▼]                                                     ││
│ │ Align: [ ] Left  [●] Center  [ ] Right                              ││
│ │                                                                       ││
│ │ ☑ Track clicks                                                       ││
│ │ ☑ Add UTM parameters automatically                                   ││
│ │   utm_source=email&utm_medium=campaign&utm_campaign=valentine2025    ││
│ │                                                                       ││
│ └───────────────────────────────────────────────────────────────────────┘│
│                                                                          │
│ [💾 Save Draft] [👁 Preview] [📧 Send Test to: admin@911sd.vn]          │
│ [◀ Back to Campaign]                              [Save & Continue ▶]  │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

---

*[Continued with remaining screens 5-17 with similar comprehensive Vietnamese structure, realistic data, and detailed marketing automation features]*

**5. SMS Builder**: Character counter, link shortener, Unicode support
**6. Push Notification Builder**: Rich media, deep linking, scheduling
**7. Voucher Management**: List, create, analytics, redemption tracking
**8. Create Voucher Form**: Code generation, conditions, limits, stacking rules
**9. Voucher Analytics**: Usage stats, redemption funnel, customer segments
**10. Referral Program Dashboard**: Stats, leaderboard, rewards tracking
**11. Referral Tracking**: Individual referrals, conversion rates, payout status
**12. Loyalty Program Settings**: Points rules, tiers, rewards catalog
**13. Marketing Automation Workflows**: Trigger-based, multi-step campaigns
**14. A/B Testing Interface**: Variant creation, traffic split, winner selection
**15. Marketing Analytics**: ROI dashboard, attribution models, customer journey
**16. Customer Journey Visualization**: Touchpoint mapping, conversion paths
**17. Social Media Integration**: FB/IG ads sync, content calendar, engagement metrics

---

*[End of Module 10 - Comprehensive Marketing & Promotion System]*

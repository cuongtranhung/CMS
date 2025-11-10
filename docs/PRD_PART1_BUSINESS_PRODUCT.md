# TÀI LIỆU YÊU CẦU SẢN PHẨM - PHẦN 1
# BUSINESS & PRODUCT REQUIREMENTS
## Hệ thống Quản lý Cụm Sân Thể thao
### Pickleball & Tennis Court Management System

---

**Phiên bản tài liệu:** 1.0
**Cập nhật lần cuối:** 09/11/2025
**Người sở hữu tài liệu:** Đội Quản lý Sản phẩm
**Trạng thái:** Bản nháp để xem xét

---

## 📚 THÔNG TIN TÀI LIỆU

**File này là:** Part 1 - Business & Product Requirements
**Bao gồm:** Sections 1-7 (Business strategy, Product vision, User requirements)
**File liên quan:** [PRD_Part2_Technical_Implementation.md](./PRD_Part2_Technical_Implementation.md) - Technical specifications & Architecture

---

## LỊCH SỬ SỬA ĐỔI TÀI LIỆU

| Phiên bản | Ngày | Tác giả | Thay đổi |
|-----------|------|---------|----------|
| 1.0 | 09/11/2025 | Đội Sản phẩm | Bản nháp ban đầu |
| 1.1 | 09/11/2025 | Đội Sản phẩm | Chia tách PRD thành 2 phần (Business & Technical) |

---

# MỤC LỤC - PART 1

**PHẦN 1: BUSINESS & PRODUCT REQUIREMENTS** (File này)
1. [Tóm tắt điều hành](#1-tóm-tắt-điều-hành)
2. [Tổng quan sản phẩm](#2-tổng-quan-sản-phẩm)
3. [Phân tích thị trường](#3-phân-tích-thị-trường)
4. [Mục tiêu & Chỉ tiêu](#4-mục-tiêu--chỉ-tiêu)
5. [Phân tích người dùng](#5-phân-tích-người-dùng)
6. [Câu chuyện người dùng](#6-câu-chuyện-người-dùng)
7. [Yêu cầu chức năng](#7-yêu-cầu-chức-năng)

**PHẦN 2: TECHNICAL & IMPLEMENTATION** → [PRD_Part2_Technical_Implementation.md](./PRD_Part2_Technical_Implementation.md)
8. Hệ thống thanh toán chi tiết
9. Yêu cầu phi chức năng
10. Kiến trúc hệ thống
11. Yêu cầu giao diện
12. Yêu cầu dữ liệu
13. Tích hợp hệ thống
14. Bảo mật & Tuân thủ
15. Chỉ số thành công
16. Lộ trình phát triển
17. Mô hình kinh doanh
18. Phụ lục

---

# 1. TÓM TẮT ĐIỀU HÀNH

## 1.1 Tầm nhìn sản phẩm
Xây dựng nền tảng quản lý cụm sân thể thao toàn diện, hiện đại và dễ sử dụng, giúp các chủ sân Pickleball và Tennis tối ưu hóa vận hành, tăng doanh thu 30% và nâng cao trải nghiệm khách hàng thông qua công nghệ số.

## 1.2 Vấn đề cần giải quyết

### Các vấn đề hiện tại của chủ sân:
- ❌ Quản lý đặt sân thủ công bằng sổ sách, dễ nhầm lẫn và trùng lặp
- ❌ Khó theo dõi doanh thu, công nợ theo thời gian thực
- ❌ Tỷ lệ no-show (đặt mà không đến) cao 15-20% do thiếu hệ thống nhắc nhở
- ❌ Không tận dụng được giờ trống, mất 20-30% doanh thu tiềm năng
- ❌ Thiếu dữ liệu để phân tích và ra quyết định kinh doanh
- ❌ Không có công cụ marketing và chương trình giữ chân khách hàng
- ❌ Quản lý hội viên và thanh toán định kỳ phức tạp, tốn nhiều thời gian
- ❌ Nhân viên mất 2-3 giờ/ngày để đối soát tiền và lập báo cáo

### Các vấn đề của khách hàng:
- ❌ Phải gọi điện hoặc đến trực tiếp để đặt sân (bất tiện)
- ❌ Không biết sân nào đang trống, phải hỏi nhiều lần
- ❌ Thanh toán chỉ bằng tiền mặt, không tiện lợi
- ❌ Không có thông báo nhắc nhở, dễ quên lịch đặt sân
- ❌ Khó theo dõi lịch sử chơi và chi phí

## 1.3 Giải pháp tổng quan

**Hệ thống Quản lý Cụm Sân Thể thao** là giải pháp SaaS (phần mềm dịch vụ) tích hợp 3 nền tảng:

### 🖥️ 1. Web Admin Dashboard
Dành cho chủ sân và nhân viên để quản trị toàn diện:
- Quản lý sân và lịch đặt sân
- Thu tiền và kế toán
- Quản lý hội viên
- Báo cáo và phân tích
- Quản lý nhân viên

### 📱 2. Mobile App (iOS/Android)
Dành cho khách hàng để:
- Đặt sân online dễ dàng
- Thanh toán đa kênh
- Nhận thông báo nhắc nhở
- Quản lý lịch chơi
- Tích điểm loyalty

### 🖥️ 3. Kiosk Display
Màn hình tại sân để:
- Check-in tự động bằng QR code
- Hiển thị lịch sân
- Thanh toán self-service
- Hiển thị bảng xếp hạng

## 1.4 Tính năng chính

### Cho chủ sân:
✅ **Đặt sân online 24/7** - Tăng booking 40%
✅ **Thanh toán đa kênh tích hợp** - Tiền mặt, chuyển khoản, ví điện tử
✅ **Quản lý hội viên tự động** - Gói membership, thanh toán định kỳ
✅ **Quản lý công nợ chi tiết** - Theo dõi và nhắc nợ tự động
✅ **Báo cáo tài chính real-time** - Dashboard trực quan
✅ **Dynamic pricing** - Điều chỉnh giá theo nhu cầu
✅ **Marketing tự động** - Email, SMS, voucher

### Cho khách hàng:
✅ **Booking nhanh chóng** - Chỉ 2 phút thay vì 10 phút
✅ **Thanh toán linh hoạt** - MoMo, VNPay, ZaloPay, thẻ
✅ **Nhắc nhở tự động** - SMS/Push notification
✅ **Tích điểm loyalty** - Đổi quà, giảm giá
✅ **Tìm bạn chơi** - Match theo trình độ

## 1.5 Thị trường mục tiêu

### Thị trường chính (Primary):
- 🎯 Các cụm sân Pickleball ở Việt Nam (5-50 sân)
- 🎯 Các cụm sân Tennis tư nhân
- 🎯 Câu lạc bộ thể thao trong khu đô thị, chung cư

### Thị trường phụ (Secondary):
- Resort, khách sạn có sân thể thao
- Trường học, trung tâm thể thao

### Thị trường tương lai:
- Mở rộng sang cầu lông, bóng đá mini, bóng rổ
- Mở rộng ra Đông Nam Á

## 1.6 Lợi ích kinh doanh

### ROI cho chủ sân (sau 6 tháng):
- 📈 **Tăng doanh thu 25-35%** thông qua:
  - Booking online tăng 40%
  - Giảm no-show xuống 5%
  - Tối ưu giá peak/off-peak
  - Upsell dịch vụ phụ

- ⏱️ **Giảm 60% thời gian quản lý** thông qua:
  - Tự động hóa booking
  - Tự động hóa thanh toán
  - Tự động hóa báo cáo
  - Self-service check-in

- 💰 **Giảm 20% chi phí vận hành** thông qua:
  - Giảm nhân sự quầy lễ tân
  - Giảm thời gian đối soát
  - Giảm sai sót trong tính tiền

- 🎯 **Tăng 40% retention khách hàng** thông qua:
  - Loyalty program
  - Personalized marketing
  - Better customer experience

---

# 2. TỔNG QUAN SẢN PHẨM

## 2.1 Mô tả sản phẩm

Hệ thống Quản lý Cụm Sân Thể thao là nền tảng quản lý toàn diện, bao gồm 10 module chính:

### Module 1: Quản lý Sân (Court Management)
**Mục đích:** Quản lý thông tin sân, lịch hoạt động, trạng thái sân

**Chức năng chính:**
- Thiết lập thông tin sân (tên, loại, kích thước, mặt sân)
- Quản lý trạng thái: Available, Occupied, Maintenance, Reserved
- Thiết lập giờ mở cửa/đóng cửa theo từng ngày
- Phân loại giờ: Peak time (giờ vàng), Off-peak time
- Cấu hình khung giờ tối thiểu (30 phút, 1 giờ, 1.5 giờ)
- Quản lý thiết bị đi kèm: lưới, đèn, camera
- Bảo trì định kỳ và lịch sử sửa chữa

**Output:** Dashboard trạng thái sân real-time

---

### Module 2: Đặt Sân (Booking System)
**Mục đích:** Cho phép khách hàng đặt sân online/offline dễ dàng

**Chức năng chính:**

**2.1. Đặt sân online:**
- Calendar view theo ngày/tuần/tháng
- Hiển thị real-time availability (còn trống/đã đặt)
- Chọn sân, ngày, giờ, thời lượng
- Hiển thị giá trước khi xác nhận
- Đặt trước 1-30 ngày
- Đặt định kỳ (recurring): hàng ngày, hàng tuần
- Đặt nhiều sân cùng lúc (group booking)

**2.2. Đặt sân tại quầy (Walk-in):**
- Quick booking cho khách đến trực tiếp
- Chọn sân trống ngay lập tức
- In phiếu đặt sân

**2.3. Quản lý booking:**
- Xem danh sách booking theo ngày/tuần/tháng
- Filter theo trạng thái: Confirmed, Pending, Cancelled, Completed
- Hủy/Sửa booking
- Check-in/Check-out
- Extend booking (gia hạn thêm giờ)

**2.4. Chính sách đặt sân:**
- **Cancellation policy:**
  - Hủy trước 24h: hoàn 100%
  - Hủy trước 12h: hoàn 50%
  - Hủy dưới 12h: không hoàn

- **No-show policy:**
  - Không đến sân: mất 100% tiền cọc
  - Đến muộn > 15 phút: có thể hủy booking

- **Rescheduling:**
  - Đổi lịch miễn phí (trước 24h)
  - Đổi lịch phí 50k (dưới 24h)

**Output:**
- Confirmation SMS/Email với QR code
- Calendar sync (Google Calendar, Apple Calendar)

---

### Module 3: Thanh toán & Kế toán (Payment & Billing)
**Mục đích:** Quản lý toàn bộ quy trình thu tiền, thanh toán, công nợ

> **Chi tiết đầy đủ:** Xem [Section 8 trong PRD Part 2](./PRD_Part2_Technical_Implementation.md#8-hệ-thống-thanh-toán--kế-toán)

**Tính năng chính:**
- Thanh toán đa kênh: Tiền mặt, Chuyển khoản, MoMo, VNPay, ZaloPay, Thẻ
- Quản lý bảng giá: Peak/Off-peak, Dynamic pricing
- Thanh toán cho khách lẻ
- Thanh toán định kỳ cho hội viên
- Quản lý công nợ và nhắc nợ tự động
- Hóa đơn điện tử (E-invoice)
- Báo cáo tài chính chi tiết
- Quản lý mã giảm giá và voucher
- Split payment (chia tiền nhiều người)
- Wallet system (ví điện tử nội bộ)

---

### Module 4: Quản lý Hội viên (Membership Management)
**Mục đích:** Quản lý các gói hội viên và quyền lợi

**4.1. Các loại gói hội viên:**

**Gói theo giờ (Hour-based):**
```
📦 Gói 10 giờ: 1,500,000đ
   - Giá: 150k/giờ (giảm 25% so với giá lẻ)
   - Hạn dùng: 3 tháng
   - Dùng được giờ peak và off-peak

📦 Gói 20 giờ: 2,800,000đ
   - Giá: 140k/giờ (giảm 30%)
   - Hạn dùng: 6 tháng

📦 Gói 50 giờ: 6,500,000đ
   - Giá: 130k/giờ (giảm 35%)
   - Hạn dùng: 12 tháng
   - Tặng 2 guest passes
```

**Gói định kỳ (Subscription):**
```
⭐ Monthly Unlimited: 3,000,000đ/tháng
   - Chơi không giới hạn giờ off-peak
   - 20 giờ peak time/tháng
   - Ưu tiên đặt sân trước 7 ngày
   - Miễn phí guest 2 lần/tháng
   - Giảm 10% dịch vụ phụ

⭐ Quarterly: 8,000,000đ/3 tháng
   - Giảm 11% so với monthly
   - Tất cả quyền lợi của Monthly
   - Freeze 10 ngày/quý

⭐ Annual VIP: 30,000,000đ/năm
   - Giảm 17% so với monthly
   - Unlimited peak & off-peak
   - Ưu tiên tuyệt đối
   - Free guest không giới hạn
   - Free vợt, bóng
   - Free 5 buổi coaching
```

**Gói gia đình/nhóm:**
```
👨‍👩‍👧‍👦 Family Pack (2-4 người): 5,000,000đ/tháng
   - Share chung số giờ
   - Mỗi người có app riêng

🏢 Corporate Package (10 người): 20,000,000đ/tháng
   - Hóa đơn cuối tháng
   - Quản lý nhiều user
   - Báo cáo chi tiết theo nhân viên
```

**4.2. Quản lý membership:**
- Đăng ký membership online/offline
- Thanh toán auto-renewal hàng tháng
- Theo dõi usage: giờ đã dùng, giờ còn lại
- Freeze membership (tạm ngưng): ốm, đi công tác
- Upgrade/Downgrade package
- Transfer membership (chuyển nhượng)
- Refund theo policy

**4.3. Quyền lợi hội viên:**
- Giảm giá theo %
- Ưu tiên đặt sân trước khách lẻ X ngày
- Guest passes (mời bạn chơi miễn phí)
- Tích điểm loyalty nhân đôi
- Miễn phí thiết bị (vợt, bóng)
- Sinh nhật tặng voucher
- Early access giải đấu

**Output:**
- Membership card (digital) trong app
- Dashboard usage real-time
- Notification trước khi hết hạn

---

### Module 5: Quản lý Khách hàng (CRM)
**Mục đích:** Quản lý thông tin và tương tác với khách hàng

**5.1. Hồ sơ khách hàng:**
- **Thông tin cá nhân:**
  - Họ tên, SĐT, Email, Địa chỉ
  - Ngày sinh (để chúc mừng)
  - Giới tính
  - Ảnh đại diện

- **Thông tin chơi:**
  - Skill level: Beginner (1.0-2.5), Intermediate (3.0-3.5), Advanced (4.0-5.0)
  - Preferred hand: Right/Left
  - Playing style: Singles/Doubles preference
  - Favorite time slots

- **Lịch sử:**
  - Tổng số giờ chơi
  - Tổng chi tiêu
  - Booking history (thành công/hủy/no-show)
  - Payment history
  - Review/Rating đã để lại

**5.2. Phân loại khách hàng:**
- **Khách lẻ (Walk-in):** Chơi 0-2 lần/tháng
- **Regular:** Chơi 3-8 lần/tháng
- **Thành viên (Member):** Có gói membership
- **VIP/Premium:** Chi tiêu > 5tr/tháng
- **Corporate:** Khách hàng doanh nghiệp

**5.3. Chương trình loyalty:**
```
🏆 Hệ thống Ranking:

Bronze (0-999 điểm):
- Giảm 5% booking
- Sinh nhật tặng 50k voucher

Silver (1,000-2,999 điểm):
- Giảm 10% booking
- Ưu tiên đặt sân trước 3 ngày
- Sinh nhật tặng 100k voucher

Gold (3,000-9,999 điểm):
- Giảm 15% booking
- Ưu tiên trước 5 ngày
- Free guest 1 lần/tháng
- Sinh nhật tặng 200k voucher

Platinum (10,000+ điểm):
- Giảm 20% booking
- Ưu tiên trước 7 ngày
- Free guest 2 lần/tháng
- Free vợt, bóng
- Sinh nhật tặng 500k voucher

Tích điểm: 10đ = 1 điểm
Điểm hết hạn sau 12 tháng
```

**5.4. Marketing tự động:**
- **Email campaigns:**
  - Welcome email (khách mới)
  - Birthday email (sinh nhật)
  - Win-back email (khách cũ không quay lại)
  - Promotion email

- **SMS campaigns:**
  - Reminder (nhắc booking)
  - Promotion (giảm giá giờ trống)
  - Loyalty points update

- **Push notification:**
  - Last-minute deals
  - Weather alerts
  - New features

**5.5. Customer support:**
- Ticket system (báo lỗi, góp ý)
- Live chat support
- FAQ database
- Review & rating system

**Output:**
- 360° customer view
- Customer lifetime value (CLV)
- Churn prediction

---

### Module 6: Giải đấu & Sự kiện (Tournament & Events)
**Mục đích:** Tổ chức và quản lý giải đấu, sự kiện

**6.1. Tạo giải đấu:**
- **Thông tin cơ bản:**
  - Tên giải
  - Ngày tổ chức
  - Địa điểm (sân nào)
  - Format: Singles/Doubles/Mixed
  - Số lượng người tối đa

- **Format bracket:**
  - Single Elimination (loại trực tiếp)
  - Double Elimination (thua 2 lần mới loại)
  - Round Robin (đấu vòng tròn)
  - Swiss System

- **Entry fee & Prize:**
  - Phí tham gia
  - Giải thưởng (tiền/voucher/hiện vật)
  - Sponsor logos

**6.2. Đăng ký tham gia:**
- Đăng ký online qua app
- Thanh toán entry fee
- Chọn skill level bracket
- Tìm đồng đội (nếu doubles)
- Confirmation email

**6.3. Quản lý giải:**
- Tự động generate bracket
- Random draw or seeded
- Schedule matches (tự động phân sân)
- Live scoring via app
- Update brackets real-time
- Live streaming (optional)

**6.4. Kết quả & Stats:**
- Leaderboard real-time
- Player statistics
  - Win/Loss ratio
  - Points scored
  - Aces, Unforced errors
- Tournament history
- Digital certificates
- Photo gallery

**6.5. Các loại sự kiện khác:**
- **Clinics (lớp học):**
  - Beginner clinics
  - Advanced techniques
  - Group lessons
  - Đăng ký & thanh toán online

- **Social events:**
  - Social play nights
  - Round robin socials
  - Themed events (Ladies night, Seniors day)

- **Corporate events:**
  - Team building
  - Company tournaments
  - Private court rental

**Output:**
- Tournament dashboard
- Bracket visualization
- Certificates auto-generated
- Photo/video gallery

---

### Module 7: Quản lý Nhân sự (Staff Management)
**Mục đích:** Quản lý nhân viên và phân ca làm việc

**7.1. Roles & Permissions:**
```
👨‍💼 Admin (Chủ sân/Giám đốc):
- Full access tất cả chức năng
- Xem báo cáo tài chính
- Quản lý nhân viên
- Cấu hình hệ thống

👨‍💼 Manager (Quản lý ca):
- Quản lý booking
- Quản lý khách hàng
- Xem báo cáo ca làm việc
- Không xem báo cáo tài chính tổng

👨‍💼 Receptionist (Lễ tân):
- Check-in/out khách
- Tạo booking
- Thu tiền
- Xử lý khiếu nại cơ bản

👨‍🏫 Coach (Huấn luyện viên):
- Xem lịch dạy
- Đánh giá học viên
- Tạo training programs
- Không access tài chính

🔧 Maintenance Staff:
- Nhận thông báo bảo trì
- Update trạng thái sân
- Báo cáo thiết bị hỏng
```

**7.2. Quản lý ca làm việc:**
- Tạo shift schedule (tuần/tháng)
- Assign nhân viên vào ca
- Check-in/Check-out tự động (GPS/QR code)
- Swap shifts (đổi ca)
- Time-off requests (xin nghỉ)
- Overtime tracking

**7.3. Theo dõi hiệu suất:**
- Số booking xử lý
- Doanh thu thu được
- Customer rating
- Số lỗi/complaint
- Attendance rate

**7.4. Lương & Commission:**
- Base salary
- Commission theo doanh thu
- Bonus theo KPI
- Payroll integration

**Output:**
- Staff dashboard
- Attendance report
- Performance scorecard

---

### Module 8: Quản lý Thiết bị & Kho (Inventory Management)
**Mục đích:** Quản lý thiết bị cho thuê và bán lẻ

**8.1. Equipment rental (Cho thuê):**
```
🎾 Vợt Pickleball:
- 20 cái (Available: 15, Rented: 5)
- Giá thuê: 30,000đ/cái
- Deposit: 100,000đ
- Trạng thái: Good/Fair/Poor

🎾 Vợt Tennis:
- 15 cái (Available: 10, Rented: 5)
- Giá thuê: 50,000đ/cái

⚽ Bóng:
- 100 quả (Stock: 80)
- Giá thuê: 20,000đ/quả

👟 Giày:
- Size 38-44
- Giá thuê: 50,000đ/đôi
```

**8.2. Retail (Bán lẻ):**
- Vợt mới (bán)
- Bóng (bán)
- Áo, quần thể thao
- Phụ kiện: găng tay, băng đô, tất
- Nước uống, khăn

**8.3. Quản lý kho:**
- Nhập hàng (Purchase Order)
- Xuất hàng (Sales/Rental)
- Tồn kho (Current stock)
- Cảnh báo hết hàng (< 10 items)
- Lịch sử xuất nhập

**8.4. Bảo trì thiết bị:**
- Lịch bảo trì định kỳ
- Theo dõi tình trạng thiết bị
- Chi phí sửa chữa
- Lifecycle tracking
- Replacement schedule

**8.5. Barcode/QR system:**
- Mỗi thiết bị có QR code
- Scan khi cho thuê/thu về
- Tracking vị trí
- Anti-theft

**Output:**
- Inventory dashboard
- Stock alerts
- Rental revenue report

---

### Module 9: Báo cáo & Phân tích (Analytics & Reporting)
**Mục đích:** Cung cấp insights để ra quyết định kinh doanh

**9.1. Báo cáo doanh thu (Revenue Reports):**

```
📊 DASHBOARD DOANH THU

Tháng 11/2025: 150,000,000đ
▲ Tăng 25% so với tháng 10

Phân tích theo nguồn:
├─ Tiền sân: 90,000,000đ (60%)
│  ├─ Peak time: 60,000,000đ
│  └─ Off-peak: 30,000,000đ
│
├─ Membership: 40,000,000đ (27%)
│  ├─ Monthly: 20,000,000đ
│  ├─ Package: 15,000,000đ
│  └─ Annual: 5,000,000đ
│
├─ Equipment rental: 10,000,000đ (6.5%)
├─ Retail: 8,000,000đ (5.3%)
└─ Events: 2,000,000đ (1.2%)

Phương thức thanh toán:
├─ MoMo: 60,000,000đ (40%)
├─ Chuyển khoản: 45,000,000đ (30%)
├─ Tiền mặt: 30,000,000đ (20%)
└─ Thẻ: 15,000,000đ (10%)

Top 3 sân doanh thu cao nhất:
1. Court 1 (Pickleball Indoor): 18,000,000đ
2. Court 3 (Tennis): 15,000,000đ
3. Court 2 (Pickleball Outdoor): 12,000,000đ
```

**Các báo cáo doanh thu chi tiết:**
- Doanh thu theo ngày/tuần/tháng/quý/năm
- Doanh thu theo sân
- Doanh thu theo khung giờ
- Doanh thu theo loại khách (member/walk-in)
- So sánh với cùng kỳ năm trước
- Forecast doanh thu tháng tới

**9.2. Báo cáo vận hành (Operational Reports):**

```
📊 COURT UTILIZATION (Tỷ lệ sử dụng sân)

Overall: 68% (Tốt)

Theo sân:
- Court 1: 85% ⭐ (Excellent)
- Court 2: 75% ✓ (Good)
- Court 3: 65% (Average)
- Court 4: 48% ⚠️ (Poor - cần điều chỉnh giá)

Theo khung giờ:
- 06:00-09:00: 90% (Peak)
- 09:00-16:00: 40% (Low - cơ hội)
- 16:00-22:00: 95% (Peak)

Theo ngày trong tuần:
- Thứ 2-5: 60%
- Thứ 6: 75%
- Thứ 7-CN: 85%
```

**Các báo cáo vận hành khác:**
- No-show rate: Tỷ lệ đặt mà không đến
- Cancellation rate: Tỷ lệ hủy
- Average booking duration: Thời lượng trung bình
- Peak hours analysis: Phân tích giờ cao điểm
- Court maintenance downtime: Thời gian bảo trì

**9.3. Báo cáo khách hàng (Customer Reports):**

```
📊 CUSTOMER METRICS

Total customers: 1,250
├─ New (tháng này): 85
├─ Active: 680 (54%)
├─ Inactive (>30 days): 420 (34%)
└─ Churned: 150 (12%)

Customer breakdown:
├─ Walk-in: 750 (60%)
├─ Members: 400 (32%)
└─ VIP: 100 (8%)

Customer retention:
- Month 1→2: 70%
- Month 2→3: 65%
- Month 3→6: 55%
- Month 6→12: 80%

Customer lifetime value (CLV):
- Walk-in: 800,000đ
- Member: 5,500,000đ
- VIP: 15,000,000đ

Top 10 customers by revenue:
1. Công ty ABC: 25,000,000đ (Corporate)
2. Nguyễn Văn A: 8,000,000đ (VIP Annual)
...
```

**9.4. Báo cáo tài chính (Financial Reports):**

```
📊 P&L STATEMENT (Báo cáo lãi lỗ)

THÁNG 11/2025

DOANH THU:
Tổng doanh thu: 150,000,000đ

CHI PHÍ:
├─ Nhân sự: 35,000,000đ
├─ Thuê mặt bằng: 25,000,000đ
├─ Điện nước: 12,000,000đ
├─ Bảo trì: 5,000,000đ
├─ Marketing: 8,000,000đ
├─ Thiết bị: 3,000,000đ
└─ Khác: 2,000,000đ
Tổng chi phí: 90,000,000đ

LỢI NHUẬN GỘP: 60,000,000đ
Biên lợi nhuận: 40%

EBITDA: 55,000,000đ
```

**Các báo cáo tài chính khác:**
- Cash flow (Dòng tiền)
- Balance sheet (Bảng cân đối)
- Accounts receivable (Công nợ phải thu)
- Tax reports (Báo cáo thuế)
- Commission payable (Hoa hồng phải trả)

**9.5. Báo cáo marketing:**
- Campaign performance (Hiệu quả chiến dịch)
- Referral tracking (Theo dõi giới thiệu)
- Voucher redemption (Sử dụng voucher)
- Email open/click rates
- App download & engagement

**9.6. Tính năng phân tích nâng cao:**
- **Predictive analytics:** Dự đoán nhu cầu
- **Customer segmentation:** Phân nhóm khách hàng
- **Churn prediction:** Dự đoán khách rời đi
- **Pricing optimization:** Tối ưu giá
- **Cohort analysis:** Phân tích nhóm khách

**Output:**
- Interactive dashboards
- Scheduled email reports
- Export to Excel/PDF
- Data visualization (charts, graphs)

---

### Module 10: Marketing & Promotion
**Mục đích:** Thu hút và giữ chân khách hàng

**10.1. Quản lý khuyến mãi:**

**Discount codes (Mã giảm giá):**
```
WELCOME2025
- Giảm 20% booking đầu tiên
- Áp dụng cho khách mới
- Hết hạn: 31/12/2025
- Số lượng: 500 mã
- Đã dùng: 125 mã

PEAK50
- Giảm 50,000đ giờ peak
- Tối thiểu 2 giờ
- Mỗi người dùng 1 lần
- Hết hạn: 30/11/2025

REFER100
- Giảm 100,000đ khi giới thiệu bạn
- Cả 2 người được giảm
- Không giới hạn số lần
```

**Flash sales (Giảm giá nhanh):**
- Happy Hour: 14h-16h giảm 30%
- Last minute: Booking trong vòng 2h giảm 40%
- Early bird: Đặt trước 7 ngày giảm 15%

**10.2. Chương trình giới thiệu (Referral):**
```
Giới thiệu bạn bè nhận thưởng:

Người giới thiệu:
- Bạn đặt sân lần đầu → Bạn nhận 100,000đ
- Bạn mua membership → Bạn nhận 500,000đ

Người được giới thiệu:
- Nhận voucher 100,000đ
- Giảm 20% booking đầu tiên

Tracking:
- Referral code: CUONG2024
- Link: app.sportcourt.vn/ref/CUONG2024
- Đã giới thiệu: 15 người
- Tổng thưởng: 1,500,000đ
```

**10.3. Email marketing:**
- **Welcome series:** 3 emails cho khách mới
  - Email 1: Chào mừng + giới thiệu
  - Email 2: Hướng dẫn đặt sân
  - Email 3: Voucher giảm giá

- **Engagement series:**
  - Weekly newsletter
  - Monthly highlights
  - Upcoming events

- **Re-engagement:**
  - "We miss you" (15 ngày không đặt)
  - Special offer comeback

- **Transactional:**
  - Booking confirmation
  - Payment receipt
  - Reminder

**10.4. SMS marketing:**
- Promotional SMS (với consent)
- Last-minute deals
- Loyalty points update
- Birthday wishes + voucher

**10.5. Push notifications:**
- Personalized offers
- Weather alerts
- Court availability
- Tournament announcements

**10.6. Social media integration:**
- Auto-post achievements
- Share booking (optional)
- Check-in tại sân
- Review prompts
- User-generated content

**10.7. Loyalty program:**
*[Đã mô tả ở Module 5 - CRM]*

**10.8. Partnership & Sponsorship:**
- Corporate partnerships
- Brand sponsors
- Cross-promotion với business khác

**Output:**
- Marketing dashboard
- Campaign analytics
- ROI tracking
- A/B testing results

---

## 2.2 Phạm vi sản phẩm

### Trong phạm vi (In Scope):
✅ Quản lý đặt sân Pickleball và Tennis (2 môn)
✅ Thanh toán online/offline đa kênh (7 phương thức)
✅ Quản lý hội viên và gói membership (10+ gói)
✅ Quản lý công nợ chi tiết
✅ Tournament management cơ bản
✅ Mobile app (iOS + Android)
✅ Web admin dashboard
✅ Kiosk display
✅ Báo cáo tài chính và vận hành (20+ reports)
✅ Marketing automation cơ bản
✅ Integration với payment gateways VN
✅ Multi-location support (nhiều chi nhánh)

### Ngoài phạm vi - Phiên bản sau (Out of Scope):
❌ Live streaming matches (Version 2.0)
❌ AI-powered coaching recommendations
❌ Wearable device integration (smartwatch)
❌ VR training
❌ Blockchain loyalty points
❌ Mở rộng sang cầu lông, bóng đá (Phase 2)
❌ International payment (Stripe, PayPal)
❌ Multi-language (chỉ Tiếng Việt trong MVP)
❌ Native iPad app (dùng responsive web)
❌ Offline mode (cần internet)

## 2.3 Giả định & Ràng buộc

### Giả định (Assumptions):
1. **Kết nối Internet:** Tất cả cụm sân có Internet ổn định (4G/Wifi)
2. **Thiết bị:**
   - Chủ sân có máy tính/laptop để dùng Web Admin
   - Nhân viên có smartphone để check app
   - Khách hàng có smartphone (90%+)
3. **Payment gateways:** MoMo, VNPay, ZaloPay hoạt động ổn định
4. **Thị trường:** Pickleball tiếp tục tăng trưởng ở VN
5. **Hành vi:** Khách hàng VN sẵn sàng đặt sân online
6. **Pháp lý:** Không có thay đổi lớn về thuế, hóa đơn điện tử

### Ràng buộc (Constraints):
1. **Ngân sách:**
   - Development budget: ≤ 1,2 tỷ VNĐ (~$50,000)
   - Marketing budget năm 1: 300 triệu VNĐ

2. **Thời gian:**
   - MVP: 3 tháng (Q1/2026)
   - Full version 1.0: 6 tháng (Q2/2026)

3. **Đội ngũ:**
   - 1 Product Manager
   - 2 Backend Developers (C# .NET)
   - 2 Frontend Developers (React)
   - 1 Mobile Developer (Flutter)
   - 1 UI/UX Designer
   - 1 QA Engineer
   - 1 DevOps (part-time)

4. **Công nghệ:**
   - Phải tương thích hạ tầng VN
   - Hỗ trợ Vietnamese characters
   - SMS phải qua gateway VN (Esms.vn, SCTV)

5. **Tuân thủ:**
   - Hóa đơn VAT theo quy định VN
   - GDPR-like: Bảo vệ dữ liệu cá nhân
   - PCI DSS compliance (payment security)

## 2.4 Phụ thuộc (Dependencies)

### External dependencies:
1. **Payment Gateways:**
   - MoMo API
   - VNPay API
   - ZaloPay API
   - OnePay (thẻ quốc tế)

2. **Communication Services:**
   - SMS gateway: Esms.vn hoặc SCTV
   - Email: SendGrid hoặc AWS SES
   - Push notification: Firebase Cloud Messaging

3. **Cloud & Infrastructure:**
   - Cloud hosting: AWS hoặc Azure (VN region)
   - CDN: CloudFlare
   - Storage: AWS S3
   - Database: AWS RDS

4. **Third-party APIs:**
   - Google Maps API (location)
   - Weather API (OpenWeather)
   - Hóa đơn điện tử: VNPT hoặc Viettel

5. **Development tools:**
   - GitHub (version control)
   - Jira (project management)
   - Figma (design)
   - Postman (API testing)

### Internal dependencies:
1. **Database design:** Phải hoàn thành trước khi code
2. **API documentation:** Phải sync giữa Backend và Frontend
3. **Design system:** Phải approve trước khi dev
4. **Testing data:** Cần data giả lập để test

---

_[Nội dung tiếp tục từ Section 3...]_
## Pickleball & Tennis Court Management System

---

**Phiên bản tài liệu:** 1.0  
**Cập nhật lần cuối:** 09/11/2025  
**Người sở hữu tài liệu:** Đội Quản lý Sản phẩm  
**Trạng thái:** Bản nháp để xem xét

---

## LỊCH SỬ SỬA ĐỔI TÀI LIỆU

| Phiên bản | Ngày | Tác giả | Thay đổi |
|-----------|------|---------|----------|
| 1.0 | 09/11/2025 | Đội Sản phẩm | Bản nháp ban đầu |

---

# MỤC LỤC

1. [Tóm tắt điều hành](#1-tóm-tắt-điều-hành)
2. [Tổng quan sản phẩm](#2-tổng-quan-sản-phẩm)
3. [Phân tích thị trường](#3-phân-tích-thị-trường)
4. [Mục tiêu & Chỉ tiêu](#4-mục-tiêu--chỉ-tiêu)
5. [Phân tích người dùng](#5-phân-tích-người-dùng)
6. [Câu chuyện người dùng](#6-câu-chuyện-người-dùng)
7. [Yêu cầu chức năng](#7-yêu-cầu-chức-năng)
8. [Hệ thống thanh toán](#8-hệ-thống-thanh-toán--kế-toán)
9. [Yêu cầu phi chức năng](#9-yêu-cầu-phi-chức-năng)
10. [Kiến trúc hệ thống](#10-kiến-trúc-hệ-thống)
11. [Yêu cầu giao diện](#11-yêu-cầu-giao-diện-người-dùng)
12. [Yêu cầu dữ liệu](#12-yêu-cầu-dữ-liệu)
13. [Tích hợp hệ thống](#13-tích-hợp-hệ-thống)
14. [Bảo mật & Tuân thủ](#14-bảo-mật--tuân-thủ)
15. [Chỉ số thành công](#15-chỉ-số-thành-công)
16. [Lộ trình phát triển](#16-lộ-trình-phát-triển)
17. [Mô hình kinh doanh](#17-mô-hình-kinh-doanh)
18. [Phụ lục](#18-phụ-lục)

---

# 1. TÓM TẮT ĐIỀU HÀNH

## 1.1 Tầm nhìn sản phẩm
Xây dựng nền tảng quản lý cụm sân thể thao toàn diện, hiện đại và dễ sử dụng, giúp các chủ sân Pickleball và Tennis tối ưu hóa vận hành, tăng doanh thu 30% và nâng cao trải nghiệm khách hàng thông qua công nghệ số.

## 1.2 Vấn đề cần giải quyết

### Các vấn đề hiện tại của chủ sân:
- ❌ Quản lý đặt sân thủ công bằng sổ sách, dễ nhầm lẫn và trùng lặp
- ❌ Khó theo dõi doanh thu, công nợ theo thời gian thực
- ❌ Tỷ lệ no-show (đặt mà không đến) cao 15-20% do thiếu hệ thống nhắc nhở
- ❌ Không tận dụng được giờ trống, mất 20-30% doanh thu tiềm năng
- ❌ Thiếu dữ liệu để phân tích và ra quyết định kinh doanh
- ❌ Không có công cụ marketing và chương trình giữ chân khách hàng
- ❌ Quản lý hội viên và thanh toán định kỳ phức tạp, tốn nhiều thời gian
- ❌ Nhân viên mất 2-3 giờ/ngày để đối soát tiền và lập báo cáo

### Các vấn đề của khách hàng:
- ❌ Phải gọi điện hoặc đến trực tiếp để đặt sân (bất tiện)
- ❌ Không biết sân nào đang trống, phải hỏi nhiều lần
- ❌ Thanh toán chỉ bằng tiền mặt, không tiện lợi
- ❌ Không có thông báo nhắc nhở, dễ quên lịch đặt sân
- ❌ Khó theo dõi lịch sử chơi và chi phí

## 1.3 Giải pháp tổng quan

**Hệ thống Quản lý Cụm Sân Thể thao** là giải pháp SaaS (phần mềm dịch vụ) tích hợp 3 nền tảng:

### 🖥️ 1. Web Admin Dashboard
Dành cho chủ sân và nhân viên để quản trị toàn diện:
- Quản lý sân và lịch đặt sân
- Thu tiền và kế toán
- Quản lý hội viên
- Báo cáo và phân tích
- Quản lý nhân viên

### 📱 2. Mobile App (iOS/Android)
Dành cho khách hàng để:
- Đặt sân online dễ dàng
- Thanh toán đa kênh
- Nhận thông báo nhắc nhở
- Quản lý lịch chơi
- Tích điểm loyalty

### 🖥️ 3. Kiosk Display
Màn hình tại sân để:
- Check-in tự động bằng QR code
- Hiển thị lịch sân
- Thanh toán self-service
- Hiển thị bảng xếp hạng

## 1.4 Tính năng chính

### Cho chủ sân:
✅ **Đặt sân online 24/7** - Tăng booking 40%  
✅ **Thanh toán đa kênh tích hợp** - Tiền mặt, chuyển khoản, ví điện tử  
✅ **Quản lý hội viên tự động** - Gói membership, thanh toán định kỳ  
✅ **Quản lý công nợ chi tiết** - Theo dõi và nhắc nợ tự động  
✅ **Báo cáo tài chính real-time** - Dashboard trực quan  
✅ **Dynamic pricing** - Điều chỉnh giá theo nhu cầu  
✅ **Marketing tự động** - Email, SMS, voucher  

### Cho khách hàng:
✅ **Booking nhanh chóng** - Chỉ 2 phút thay vì 10 phút  
✅ **Thanh toán linh hoạt** - MoMo, VNPay, ZaloPay, thẻ  
✅ **Nhắc nhở tự động** - SMS/Push notification  
✅ **Tích điểm loyalty** - Đổi quà, giảm giá  
✅ **Tìm bạn chơi** - Match theo trình độ  

## 1.5 Thị trường mục tiêu

### Thị trường chính (Primary):
- 🎯 Các cụm sân Pickleball ở Việt Nam (5-50 sân)
- 🎯 Các cụm sân Tennis tư nhân
- 🎯 Câu lạc bộ thể thao trong khu đô thị, chung cư

### Thị trường phụ (Secondary):
- Resort, khách sạn có sân thể thao
- Trường học, trung tâm thể thao

### Thị trường tương lai:
- Mở rộng sang cầu lông, bóng đá mini, bóng rổ
- Mở rộng ra Đông Nam Á

## 1.6 Lợi ích kinh doanh

### ROI cho chủ sân (sau 6 tháng):
- 📈 **Tăng doanh thu 25-35%** thông qua:
  - Booking online tăng 40%
  - Giảm no-show xuống 5%
  - Tối ưu giá peak/off-peak
  - Upsell dịch vụ phụ

- ⏱️ **Giảm 60% thời gian quản lý** thông qua:
  - Tự động hóa booking
  - Tự động hóa thanh toán
  - Tự động hóa báo cáo
  - Self-service check-in

- 💰 **Giảm 20% chi phí vận hành** thông qua:
  - Giảm nhân sự quầy lễ tân
  - Giảm thời gian đối soát
  - Giảm sai sót trong tính tiền

- 🎯 **Tăng 40% retention khách hàng** thông qua:
  - Loyalty program
  - Personalized marketing
  - Better customer experience

---

# 2. TỔNG QUAN SẢN PHẨM

## 2.1 Mô tả sản phẩm

Hệ thống Quản lý Cụm Sân Thể thao là nền tảng quản lý toàn diện, bao gồm 10 module chính:

### Module 1: Quản lý Sân (Court Management)
**Mục đích:** Quản lý thông tin sân, lịch hoạt động, trạng thái sân

**Chức năng chính:**
- Thiết lập thông tin sân (tên, loại, kích thước, mặt sân)
- Quản lý trạng thái: Available, Occupied, Maintenance, Reserved
- Thiết lập giờ mở cửa/đóng cửa theo từng ngày
- Phân loại giờ: Peak time (giờ vàng), Off-peak time
- Cấu hình khung giờ tối thiểu (30 phút, 1 giờ, 1.5 giờ)
- Quản lý thiết bị đi kèm: lưới, đèn, camera
- Bảo trì định kỳ và lịch sử sửa chữa

**Output:** Dashboard trạng thái sân real-time

---

### Module 2: Đặt Sân (Booking System)
**Mục đích:** Cho phép khách hàng đặt sân online/offline dễ dàng

**Chức năng chính:**

**2.1. Đặt sân online:**
- Calendar view theo ngày/tuần/tháng
- Hiển thị real-time availability (còn trống/đã đặt)
- Chọn sân, ngày, giờ, thời lượng
- Hiển thị giá trước khi xác nhận
- Đặt trước 1-30 ngày
- Đặt định kỳ (recurring): hàng ngày, hàng tuần
- Đặt nhiều sân cùng lúc (group booking)

**2.2. Đặt sân tại quầy (Walk-in):**
- Quick booking cho khách đến trực tiếp
- Chọn sân trống ngay lập tức
- In phiếu đặt sân

**2.3. Quản lý booking:**
- Xem danh sách booking theo ngày/tuần/tháng
- Filter theo trạng thái: Confirmed, Pending, Cancelled, Completed
- Hủy/Sửa booking
- Check-in/Check-out
- Extend booking (gia hạn thêm giờ)

**2.4. Chính sách đặt sân:**
- **Cancellation policy:**
  - Hủy trước 24h: hoàn 100%
  - Hủy trước 12h: hoàn 50%
  - Hủy dưới 12h: không hoàn
  
- **No-show policy:**
  - Không đến sân: mất 100% tiền cọc
  - Đến muộn > 15 phút: có thể hủy booking
  
- **Rescheduling:**
  - Đổi lịch miễn phí (trước 24h)
  - Đổi lịch phí 50k (dưới 24h)

**Output:** 
- Confirmation SMS/Email với QR code
- Calendar sync (Google Calendar, Apple Calendar)

---

### Module 3: Thanh toán & Kế toán (Payment & Billing)
**Mục đích:** Quản lý toàn bộ quy trình thu tiền, thanh toán, công nợ

*[Chi tiết đầy đủ ở Section 8]*

**Tính năng chính:**
- Thanh toán đa kênh: Tiền mặt, Chuyển khoản, MoMo, VNPay, ZaloPay, Thẻ
- Quản lý bảng giá: Peak/Off-peak, Dynamic pricing
- Thanh toán cho khách lẻ
- Thanh toán định kỳ cho hội viên
- Quản lý công nợ và nhắc nợ tự động
- Hóa đơn điện tử (E-invoice)
- Báo cáo tài chính chi tiết
- Quản lý mã giảm giá và voucher
- Split payment (chia tiền nhiều người)
- Wallet system (ví điện tử nội bộ)

---

### Module 4: Quản lý Hội viên (Membership Management)
**Mục đích:** Quản lý các gói hội viên và quyền lợi

**4.1. Các loại gói hội viên:**

**Gói theo giờ (Hour-based):**
```
📦 Gói 10 giờ: 1,500,000đ
   - Giá: 150k/giờ (giảm 25% so với giá lẻ)
   - Hạn dùng: 3 tháng
   - Dùng được giờ peak và off-peak
   
📦 Gói 20 giờ: 2,800,000đ
   - Giá: 140k/giờ (giảm 30%)
   - Hạn dùng: 6 tháng
   
📦 Gói 50 giờ: 6,500,000đ
   - Giá: 130k/giờ (giảm 35%)
   - Hạn dùng: 12 tháng
   - Tặng 2 guest passes
```

**Gói định kỳ (Subscription):**
```
⭐ Monthly Unlimited: 3,000,000đ/tháng
   - Chơi không giới hạn giờ off-peak
   - 20 giờ peak time/tháng
   - Ưu tiên đặt sân trước 7 ngày
   - Miễn phí guest 2 lần/tháng
   - Giảm 10% dịch vụ phụ
   
⭐ Quarterly: 8,000,000đ/3 tháng
   - Giảm 11% so với monthly
   - Tất cả quyền lợi của Monthly
   - Freeze 10 ngày/quý
   
⭐ Annual VIP: 30,000,000đ/năm
   - Giảm 17% so với monthly
   - Unlimited peak & off-peak
   - Ưu tiên tuyệt đối
   - Free guest không giới hạn
   - Free vợt, bóng
   - Free 5 buổi coaching
```

**Gói gia đình/nhóm:**
```
👨‍👩‍👧‍👦 Family Pack (2-4 người): 5,000,000đ/tháng
   - Share chung số giờ
   - Mỗi người có app riêng
   
🏢 Corporate Package (10 người): 20,000,000đ/tháng
   - Hóa đơn cuối tháng
   - Quản lý nhiều user
   - Báo cáo chi tiết theo nhân viên
```

**4.2. Quản lý membership:**
- Đăng ký membership online/offline
- Thanh toán auto-renewal hàng tháng
- Theo dõi usage: giờ đã dùng, giờ còn lại
- Freeze membership (tạm ngưng): ốm, đi công tác
- Upgrade/Downgrade package
- Transfer membership (chuyển nhượng)
- Refund theo policy

**4.3. Quyền lợi hội viên:**
- Giảm giá theo %
- Ưu tiên đặt sân trước khách lẻ X ngày
- Guest passes (mời bạn chơi miễn phí)
- Tích điểm loyalty nhân đôi
- Miễn phí thiết bị (vợt, bóng)
- Sinh nhật tặng voucher
- Early access giải đấu

**Output:**
- Membership card (digital) trong app
- Dashboard usage real-time
- Notification trước khi hết hạn

---

### Module 5: Quản lý Khách hàng (CRM)
**Mục đích:** Quản lý thông tin và tương tác với khách hàng

**5.1. Hồ sơ khách hàng:**
- **Thông tin cá nhân:**
  - Họ tên, SĐT, Email, Địa chỉ
  - Ngày sinh (để chúc mừng)
  - Giới tính
  - Ảnh đại diện
  
- **Thông tin chơi:**
  - Skill level: Beginner (1.0-2.5), Intermediate (3.0-3.5), Advanced (4.0-5.0)
  - Preferred hand: Right/Left
  - Playing style: Singles/Doubles preference
  - Favorite time slots
  
- **Lịch sử:**
  - Tổng số giờ chơi
  - Tổng chi tiêu
  - Booking history (thành công/hủy/no-show)
  - Payment history
  - Review/Rating đã để lại

**5.2. Phân loại khách hàng:**
- **Khách lẻ (Walk-in):** Chơi 0-2 lần/tháng
- **Regular:** Chơi 3-8 lần/tháng
- **Thành viên (Member):** Có gói membership
- **VIP/Premium:** Chi tiêu > 5tr/tháng
- **Corporate:** Khách hàng doanh nghiệp

**5.3. Chương trình loyalty:**
```
🏆 Hệ thống Ranking:

Bronze (0-999 điểm):
- Giảm 5% booking
- Sinh nhật tặng 50k voucher

Silver (1,000-2,999 điểm):
- Giảm 10% booking
- Ưu tiên đặt sân trước 3 ngày
- Sinh nhật tặng 100k voucher

Gold (3,000-9,999 điểm):
- Giảm 15% booking
- Ưu tiên trước 5 ngày
- Free guest 1 lần/tháng
- Sinh nhật tặng 200k voucher

Platinum (10,000+ điểm):
- Giảm 20% booking
- Ưu tiên trước 7 ngày
- Free guest 2 lần/tháng
- Free vợt, bóng
- Sinh nhật tặng 500k voucher

Tích điểm: 10đ = 1 điểm
Điểm hết hạn sau 12 tháng
```

**5.4. Marketing tự động:**
- **Email campaigns:**
  - Welcome email (khách mới)
  - Birthday email (sinh nhật)
  - Win-back email (khách cũ không quay lại)
  - Promotion email
  
- **SMS campaigns:**
  - Reminder (nhắc booking)
  - Promotion (giảm giá giờ trống)
  - Loyalty points update
  
- **Push notification:**
  - Last-minute deals
  - Weather alerts
  - New features

**5.5. Customer support:**
- Ticket system (báo lỗi, góp ý)
- Live chat support
- FAQ database
- Review & rating system

**Output:**
- 360° customer view
- Customer lifetime value (CLV)
- Churn prediction

---

### Module 6: Giải đấu & Sự kiện (Tournament & Events)
**Mục đích:** Tổ chức và quản lý giải đấu, sự kiện

**6.1. Tạo giải đấu:**
- **Thông tin cơ bản:**
  - Tên giải
  - Ngày tổ chức
  - Địa điểm (sân nào)
  - Format: Singles/Doubles/Mixed
  - Số lượng người tối đa
  
- **Format bracket:**
  - Single Elimination (loại trực tiếp)
  - Double Elimination (thua 2 lần mới loại)
  - Round Robin (đấu vòng tròn)
  - Swiss System
  
- **Entry fee & Prize:**
  - Phí tham gia
  - Giải thưởng (tiền/voucher/hiện vật)
  - Sponsor logos

**6.2. Đăng ký tham gia:**
- Đăng ký online qua app
- Thanh toán entry fee
- Chọn skill level bracket
- Tìm đồng đội (nếu doubles)
- Confirmation email

**6.3. Quản lý giải:**
- Tự động generate bracket
- Random draw or seeded
- Schedule matches (tự động phân sân)
- Live scoring via app
- Update brackets real-time
- Live streaming (optional)

**6.4. Kết quả & Stats:**
- Leaderboard real-time
- Player statistics
  - Win/Loss ratio
  - Points scored
  - Aces, Unforced errors
- Tournament history
- Digital certificates
- Photo gallery

**6.5. Các loại sự kiện khác:**
- **Clinics (lớp học):**
  - Beginner clinics
  - Advanced techniques
  - Group lessons
  - Đăng ký & thanh toán online
  
- **Social events:**
  - Social play nights
  - Round robin socials
  - Themed events (Ladies night, Seniors day)
  
- **Corporate events:**
  - Team building
  - Company tournaments
  - Private court rental

**Output:**
- Tournament dashboard
- Bracket visualization
- Certificates auto-generated
- Photo/video gallery

---

### Module 7: Quản lý Nhân sự (Staff Management)
**Mục đích:** Quản lý nhân viên và phân ca làm việc

**7.1. Roles & Permissions:**
```
👨‍💼 Admin (Chủ sân/Giám đốc):
- Full access tất cả chức năng
- Xem báo cáo tài chính
- Quản lý nhân viên
- Cấu hình hệ thống

👨‍💼 Manager (Quản lý ca):
- Quản lý booking
- Quản lý khách hàng
- Xem báo cáo ca làm việc
- Không xem báo cáo tài chính tổng

👨‍💼 Receptionist (Lễ tân):
- Check-in/out khách
- Tạo booking
- Thu tiền
- Xử lý khiếu nại cơ bản

👨‍🏫 Coach (Huấn luyện viên):
- Xem lịch dạy
- Đánh giá học viên
- Tạo training programs
- Không access tài chính

🔧 Maintenance Staff:
- Nhận thông báo bảo trì
- Update trạng thái sân
- Báo cáo thiết bị hỏng
```

**7.2. Quản lý ca làm việc:**
- Tạo shift schedule (tuần/tháng)
- Assign nhân viên vào ca
- Check-in/Check-out tự động (GPS/QR code)
- Swap shifts (đổi ca)
- Time-off requests (xin nghỉ)
- Overtime tracking

**7.3. Theo dõi hiệu suất:**
- Số booking xử lý
- Doanh thu thu được
- Customer rating
- Số lỗi/complaint
- Attendance rate

**7.4. Lương & Commission:**
- Base salary
- Commission theo doanh thu
- Bonus theo KPI
- Payroll integration

**Output:**
- Staff dashboard
- Attendance report
- Performance scorecard

---

### Module 8: Quản lý Thiết bị & Kho (Inventory Management)
**Mục đích:** Quản lý thiết bị cho thuê và bán lẻ

**8.1. Equipment rental (Cho thuê):**
```
🎾 Vợt Pickleball:
- 20 cái (Available: 15, Rented: 5)
- Giá thuê: 30,000đ/cái
- Deposit: 100,000đ
- Trạng thái: Good/Fair/Poor

🎾 Vợt Tennis:
- 15 cái (Available: 10, Rented: 5)
- Giá thuê: 50,000đ/cái

⚽ Bóng:
- 100 quả (Stock: 80)
- Giá thuê: 20,000đ/quả

👟 Giày:
- Size 38-44
- Giá thuê: 50,000đ/đôi
```

**8.2. Retail (Bán lẻ):**
- Vợt mới (bán)
- Bóng (bán)
- Áo, quần thể thao
- Phụ kiện: găng tay, băng đô, tất
- Nước uống, khăn

**8.3. Quản lý kho:**
- Nhập hàng (Purchase Order)
- Xuất hàng (Sales/Rental)
- Tồn kho (Current stock)
- Cảnh báo hết hàng (< 10 items)
- Lịch sử xuất nhập

**8.4. Bảo trì thiết bị:**
- Lịch bảo trì định kỳ
- Theo dõi tình trạng thiết bị
- Chi phí sửa chữa
- Lifecycle tracking
- Replacement schedule

**8.5. Barcode/QR system:**
- Mỗi thiết bị có QR code
- Scan khi cho thuê/thu về
- Tracking vị trí
- Anti-theft

**Output:**
- Inventory dashboard
- Stock alerts
- Rental revenue report

---

### Module 9: Báo cáo & Phân tích (Analytics & Reporting)
**Mục đích:** Cung cấp insights để ra quyết định kinh doanh

**9.1. Báo cáo doanh thu (Revenue Reports):**

```
📊 DASHBOARD DOANH THU

Tháng 11/2025: 150,000,000đ
▲ Tăng 25% so với tháng 10

Phân tích theo nguồn:
├─ Tiền sân: 90,000,000đ (60%)
│  ├─ Peak time: 60,000,000đ
│  └─ Off-peak: 30,000,000đ
│
├─ Membership: 40,000,000đ (27%)
│  ├─ Monthly: 20,000,000đ
│  ├─ Package: 15,000,000đ
│  └─ Annual: 5,000,000đ
│
├─ Equipment rental: 10,000,000đ (6.5%)
├─ Retail: 8,000,000đ (5.3%)
└─ Events: 2,000,000đ (1.2%)

Phương thức thanh toán:
├─ MoMo: 60,000,000đ (40%)
├─ Chuyển khoản: 45,000,000đ (30%)
├─ Tiền mặt: 30,000,000đ (20%)
└─ Thẻ: 15,000,000đ (10%)

Top 3 sân doanh thu cao nhất:
1. Court 1 (Pickleball Indoor): 18,000,000đ
2. Court 3 (Tennis): 15,000,000đ
3. Court 2 (Pickleball Outdoor): 12,000,000đ
```

**Các báo cáo doanh thu chi tiết:**
- Doanh thu theo ngày/tuần/tháng/quý/năm
- Doanh thu theo sân
- Doanh thu theo khung giờ
- Doanh thu theo loại khách (member/walk-in)
- So sánh với cùng kỳ năm trước
- Forecast doanh thu tháng tới

**9.2. Báo cáo vận hành (Operational Reports):**

```
📊 COURT UTILIZATION (Tỷ lệ sử dụng sân)

Overall: 68% (Tốt)

Theo sân:
- Court 1: 85% ⭐ (Excellent)
- Court 2: 75% ✓ (Good)
- Court 3: 65% (Average)
- Court 4: 48% ⚠️ (Poor - cần điều chỉnh giá)

Theo khung giờ:
- 06:00-09:00: 90% (Peak)
- 09:00-16:00: 40% (Low - cơ hội)
- 16:00-22:00: 95% (Peak)

Theo ngày trong tuần:
- Thứ 2-5: 60%
- Thứ 6: 75%
- Thứ 7-CN: 85%
```

**Các báo cáo vận hành khác:**
- No-show rate: Tỷ lệ đặt mà không đến
- Cancellation rate: Tỷ lệ hủy
- Average booking duration: Thời lượng trung bình
- Peak hours analysis: Phân tích giờ cao điểm
- Court maintenance downtime: Thời gian bảo trì

**9.3. Báo cáo khách hàng (Customer Reports):**

```
📊 CUSTOMER METRICS

Total customers: 1,250
├─ New (tháng này): 85
├─ Active: 680 (54%)
├─ Inactive (>30 days): 420 (34%)
└─ Churned: 150 (12%)

Customer breakdown:
├─ Walk-in: 750 (60%)
├─ Members: 400 (32%)
└─ VIP: 100 (8%)

Customer retention:
- Month 1→2: 70%
- Month 2→3: 65%
- Month 3→6: 55%
- Month 6→12: 80%

Customer lifetime value (CLV):
- Walk-in: 800,000đ
- Member: 5,500,000đ
- VIP: 15,000,000đ

Top 10 customers by revenue:
1. Công ty ABC: 25,000,000đ (Corporate)
2. Nguyễn Văn A: 8,000,000đ (VIP Annual)
...
```

**9.4. Báo cáo tài chính (Financial Reports):**

```
📊 P&L STATEMENT (Báo cáo lãi lỗ)

THÁNG 11/2025

DOANH THU:
Tổng doanh thu: 150,000,000đ

CHI PHÍ:
├─ Nhân sự: 35,000,000đ
├─ Thuê mặt bằng: 25,000,000đ
├─ Điện nước: 12,000,000đ
├─ Bảo trì: 5,000,000đ
├─ Marketing: 8,000,000đ
├─ Thiết bị: 3,000,000đ
└─ Khác: 2,000,000đ
Tổng chi phí: 90,000,000đ

LỢI NHUẬN GỘP: 60,000,000đ
Biên lợi nhuận: 40%

EBITDA: 55,000,000đ
```

**Các báo cáo tài chính khác:**
- Cash flow (Dòng tiền)
- Balance sheet (Bảng cân đối)
- Accounts receivable (Công nợ phải thu)
- Tax reports (Báo cáo thuế)
- Commission payable (Hoa hồng phải trả)

**9.5. Báo cáo marketing:**
- Campaign performance (Hiệu quả chiến dịch)
- Referral tracking (Theo dõi giới thiệu)
- Voucher redemption (Sử dụng voucher)
- Email open/click rates
- App download & engagement

**9.6. Tính năng phân tích nâng cao:**
- **Predictive analytics:** Dự đoán nhu cầu
- **Customer segmentation:** Phân nhóm khách hàng
- **Churn prediction:** Dự đoán khách rời đi
- **Pricing optimization:** Tối ưu giá
- **Cohort analysis:** Phân tích nhóm khách

**Output:**
- Interactive dashboards
- Scheduled email reports
- Export to Excel/PDF
- Data visualization (charts, graphs)

---

### Module 10: Marketing & Promotion
**Mục đích:** Thu hút và giữ chân khách hàng

**10.1. Quản lý khuyến mãi:**

**Discount codes (Mã giảm giá):**
```
WELCOME2025
- Giảm 20% booking đầu tiên
- Áp dụng cho khách mới
- Hết hạn: 31/12/2025
- Số lượng: 500 mã
- Đã dùng: 125 mã

PEAK50
- Giảm 50,000đ giờ peak
- Tối thiểu 2 giờ
- Mỗi người dùng 1 lần
- Hết hạn: 30/11/2025

REFER100
- Giảm 100,000đ khi giới thiệu bạn
- Cả 2 người được giảm
- Không giới hạn số lần
```

**Flash sales (Giảm giá nhanh):**
- Happy Hour: 14h-16h giảm 30%
- Last minute: Booking trong vòng 2h giảm 40%
- Early bird: Đặt trước 7 ngày giảm 15%

**10.2. Chương trình giới thiệu (Referral):**
```
Giới thiệu bạn bè nhận thưởng:

Người giới thiệu:
- Bạn đặt sân lần đầu → Bạn nhận 100,000đ
- Bạn mua membership → Bạn nhận 500,000đ

Người được giới thiệu:
- Nhận voucher 100,000đ
- Giảm 20% booking đầu tiên

Tracking:
- Referral code: CUONG2024
- Link: app.sportcourt.vn/ref/CUONG2024
- Đã giới thiệu: 15 người
- Tổng thưởng: 1,500,000đ
```

**10.3. Email marketing:**
- **Welcome series:** 3 emails cho khách mới
  - Email 1: Chào mừng + giới thiệu
  - Email 2: Hướng dẫn đặt sân
  - Email 3: Voucher giảm giá
  
- **Engagement series:**
  - Weekly newsletter
  - Monthly highlights
  - Upcoming events
  
- **Re-engagement:**
  - "We miss you" (15 ngày không đặt)
  - Special offer comeback
  
- **Transactional:**
  - Booking confirmation
  - Payment receipt
  - Reminder

**10.4. SMS marketing:**
- Promotional SMS (với consent)
- Last-minute deals
- Loyalty points update
- Birthday wishes + voucher

**10.5. Push notifications:**
- Personalized offers
- Weather alerts
- Court availability
- Tournament announcements

**10.6. Social media integration:**
- Auto-post achievements
- Share booking (optional)
- Check-in tại sân
- Review prompts
- User-generated content

**10.7. Loyalty program:**
*[Đã mô tả ở Module 5 - CRM]*

**10.8. Partnership & Sponsorship:**
- Corporate partnerships
- Brand sponsors
- Cross-promotion với business khác

**Output:**
- Marketing dashboard
- Campaign analytics
- ROI tracking
- A/B testing results

---

## 2.2 Phạm vi sản phẩm

### Trong phạm vi (In Scope):
✅ Quản lý đặt sân Pickleball và Tennis (2 môn)  
✅ Thanh toán online/offline đa kênh (7 phương thức)  
✅ Quản lý hội viên và gói membership (10+ gói)  
✅ Quản lý công nợ chi tiết  
✅ Tournament management cơ bản  
✅ Mobile app (iOS + Android)  
✅ Web admin dashboard  
✅ Kiosk display  
✅ Báo cáo tài chính và vận hành (20+ reports)  
✅ Marketing automation cơ bản  
✅ Integration với payment gateways VN  
✅ Multi-location support (nhiều chi nhánh)  

### Ngoài phạm vi - Phiên bản sau (Out of Scope):
❌ Live streaming matches (Version 2.0)  
❌ AI-powered coaching recommendations  
❌ Wearable device integration (smartwatch)  
❌ VR training  
❌ Blockchain loyalty points  
❌ Mở rộng sang cầu lông, bóng đá (Phase 2)  
❌ International payment (Stripe, PayPal)  
❌ Multi-language (chỉ Tiếng Việt trong MVP)  
❌ Native iPad app (dùng responsive web)  
❌ Offline mode (cần internet)  

## 2.3 Giả định & Ràng buộc

### Giả định (Assumptions):
1. **Kết nối Internet:** Tất cả cụm sân có Internet ổn định (4G/Wifi)
2. **Thiết bị:** 
   - Chủ sân có máy tính/laptop để dùng Web Admin
   - Nhân viên có smartphone để check app
   - Khách hàng có smartphone (90%+)
3. **Payment gateways:** MoMo, VNPay, ZaloPay hoạt động ổn định
4. **Thị trường:** Pickleball tiếp tục tăng trưởng ở VN
5. **Hành vi:** Khách hàng VN sẵn sàng đặt sân online
6. **Pháp lý:** Không có thay đổi lớn về thuế, hóa đơn điện tử

### Ràng buộc (Constraints):
1. **Ngân sách:** 
   - Development budget: ≤ 1,2 tỷ VNĐ (~$50,000)
   - Marketing budget năm 1: 300 triệu VNĐ
   
2. **Thời gian:**
   - MVP: 3 tháng (Q1/2026)
   - Full version 1.0: 6 tháng (Q2/2026)
   
3. **Đội ngũ:**
   - 1 Product Manager
   - 2 Backend Developers (C# .NET)
   - 2 Frontend Developers (React)
   - 1 Mobile Developer (Flutter)
   - 1 UI/UX Designer
   - 1 QA Engineer
   - 1 DevOps (part-time)
   
4. **Công nghệ:**
   - Phải tương thích hạ tầng VN
   - Hỗ trợ Vietnamese characters
   - SMS phải qua gateway VN (Esms.vn, SCTV)
   
5. **Tuân thủ:**
   - Hóa đơn VAT theo quy định VN
   - GDPR-like: Bảo vệ dữ liệu cá nhân
   - PCI DSS compliance (payment security)

## 2.4 Phụ thuộc (Dependencies)

### External dependencies:
1. **Payment Gateways:**
   - MoMo API
   - VNPay API
   - ZaloPay API
   - OnePay (thẻ quốc tế)
   
2. **Communication Services:**
   - SMS gateway: Esms.vn hoặc SCTV
   - Email: SendGrid hoặc AWS SES
   - Push notification: Firebase Cloud Messaging
   
3. **Cloud & Infrastructure:**
   - Cloud hosting: AWS hoặc Azure (VN region)
   - CDN: CloudFlare
   - Storage: AWS S3
   - Database: AWS RDS
   
4. **Third-party APIs:**
   - Google Maps API (location)
   - Weather API (OpenWeather)
   - Hóa đơn điện tử: VNPT hoặc Viettel
   
5. **Development tools:**
   - GitHub (version control)
   - Jira (project management)
   - Figma (design)
   - Postman (API testing)

### Internal dependencies:
1. **Database design:** Phải hoàn thành trước khi code
2. **API documentation:** Phải sync giữa Backend và Frontend
3. **Design system:** Phải approve trước khi dev
4. **Testing data:** Cần data giả lập để test

---

# 3. PHÂN TÍCH THỊ TRƯỜNG

## 3.1 Quy mô thị trường

### Thị trường Việt Nam:

**Tổng quan:**
- **Số lượng cụm sân:** ~500 cụm (2025)
  - Pickleball: ~300 cụm (tăng 300% từ 2023)
  - Tennis: ~200 cụm
  - Combo Pickleball + Tennis: ~50 cụm
  
- **Phân bố địa lý:**
  - TP.HCM: 40% (200 cụm)
  - Hà Nội: 30% (150 cụm)
  - Đà Nẵng, Cần Thơ, Hải Phòng: 15% (75 cụm)
  - Tỉnh thành khác: 15% (75 cụm)

**Tăng trưởng:**
- CAGR: 25% annually (2023-2027)
- Dự báo 2027: ~1,000 cụm sân

**TAM (Total Addressable Market):**
- 500 cụm × $200/tháng × 12 tháng = $1.2M/năm
- Với full feature: 500 cụm × $400/tháng × 12 = $2.4M/năm

**SAM (Serviceable Addressable Market):**
- 250 cụm (50% market) × $300/tháng × 12 = $900K/năm
- Focus: Cụm sân 5-30 sân ở thành phố lớn

**SOM (Serviceable Obtainable Market):**
- Year 1: 50 cụm = $180K/năm (ARR)
- Year 2: 150 cụm = $540K/năm (ARR)
- Year 3: 300 cụm = $1.08M/năm (ARR)

### Customer segments:

**Segment 1: Cụm sân nhỏ (5-10 sân) - 60% market**
- Characteristics:
  - Chủ sở hữu tự quản lý
  - 2-3 nhân viên
  - Doanh thu: 50-100 triệu/tháng
  - Tech adoption: Trung bình
  
- Needs:
  - Giá rẻ, dễ dùng
  - Quick setup
  - Basic features
  
- Willingness to pay: 2-3 triệu/tháng

**Segment 2: Cụm sân vừa (11-30 sân) - 30% market**
- Characteristics:
  - Có manager chuyên trách
  - 5-10 nhân viên
  - Doanh thu: 150-300 triệu/tháng
  - Tech adoption: Cao
  
- Needs:
  - Full features
  - Multi-user access
  - Advanced analytics
  
- Willingness to pay: 5-8 triệu/tháng

**Segment 3: Cụm sân lớn/Chain (30+ sân, nhiều chi nhánh) - 10% market**
- Characteristics:
  - Công ty, chuỗi
  - 20+ nhân viên
  - Doanh thu: 500 triệu+/tháng
  - Tech adoption: Rất cao
  
- Needs:
  - Multi-location
  - API integration
  - Custom features
  - White-label
  
- Willingness to pay: 10-20 triệu/tháng

## 3.2 Phân tích đối thủ cạnh tranh

### Đối thủ quốc tế:

**1. CourtReserve (USA) ⭐⭐⭐⭐⭐**
- **Strengths:**
  - Market leader
  - Feature-rich (30+ features)
  - Established brand (10+ years)
  - Great UX
  - Strong customer support
  
- **Weaknesses:**
  - Giá đắt: $299-599/month
  - Không localized cho VN
  - Không tích hợp ví điện tử VN
  - Support chỉ English
  
- **Market share:** 0% ở VN (chưa vào)

---

**2. PlayYourCourt (USA) ⭐⭐⭐⭐**
- **Strengths:**
  - Tennis-focused
  - Good mobile app
  - Community features
  
- **Weaknesses:**
  - Chỉ Tennis, không Pickleball
  - US market only
  - Giá: $199-399/month
  
- **Market share:** 0% ở VN

---

**3. CourtBooking (Europe) ⭐⭐⭐**
- **Strengths:**
  - Multi-sport
  - Good booking engine
  
- **Weaknesses:**
  - UI lỗi thời
  - Chậm (server EU)
  - Không support tiếng Việt

---

### Đối thủ nội địa:

**4. "Phần mềm quản lý sân X" (VN) ⭐⭐⭐**
- **Strengths:**
  - Giá rẻ: 1-2 triệu/tháng
  - Support tiếng Việt
  - Hiểu thị trường local
  
- **Weaknesses:**
  - UI/UX kém
  - Thiếu features (không có mobile app)
  - Không có marketing automation
  - Không có membership management tốt
  - Báo cáo đơn giản
  
- **Market share:** ~5-10% (25-50 customers)

---

**5. Generic booking systems (Simplybook.me, Calendly VN, etc.)**
- **Strengths:**
  - Đa mục đích
  - Giá rẻ: Free - 500k/tháng
  - Dễ setup
  
- **Weaknesses:**
  - Không chuyên biệt cho sân thể thao
  - Thiếu court-specific features
  - Không có membership
  - Không có tournament
  - Báo cáo yếu
  
- **Market share:** ~20% (100+ customers)

---

**6. Excel/Google Sheets + Manual**
- Strengths: Free
- Weaknesses: Everything
- Market share: ~60% (300+ venues vẫn thủ công)

---

### So sánh tính năng:

| Tính năng | Our Product | CourtReserve | Local Competitor | Generic Booking |
|-----------|-------------|--------------|------------------|-----------------|
| Online booking | ✅ | ✅ | ✅ | ✅ |
| Mobile app | ✅ iOS/Android | ✅ | ❌ | ⚠️ Basic |
| Payment VN | ✅ Full | ❌ | ✅ | ⚠️ Limited |
| Membership | ✅ Advanced | ✅ | ⚠️ Basic | ❌ |
| Debt tracking | ✅ | ✅ | ⚠️ Basic | ❌ |
| Tournament | ✅ | ✅ | ❌ | ❌ |
| Analytics | ✅ Advanced | ✅ | ⚠️ Basic | ⚠️ Basic |
| Marketing | ✅ | ✅ | ❌ | ⚠️ Basic |
| Multi-location | ✅ | ✅ | ❌ | ⚠️ |
| Tiếng Việt | ✅ | ❌ | ✅ | ✅ |
| Price/month | $120-300 | $299-599 | $40-80 | $0-20 |
| Support VN | ✅ | ❌ | ✅ | ⚠️ |

## 3.3 Lợi thế cạnh tranh

### 1. **Localization tối ưu cho VN**
- ✅ 100% tiếng Việt
- ✅ Tích hợp đầy đủ ví điện tử VN (MoMo, VNPay, ZaloPay)
- ✅ SMS gateway VN
- ✅ Hóa đơn VAT theo quy định VN
- ✅ Hiểu insights thị trường VN:
  - Giờ peak: 6-9h sáng, 17-22h tối
  - Pricing phù hợp
  - Marketing style VN

### 2. **Pricing cạnh tranh**
- 💰 Rẻ hơn 60% so với CourtReserve
- 💰 Chỉ đắt hơn 30-50% so với local competitor
- 💰 Nhưng features gấp 3 lần
- 💰 ROI rõ ràng: Tăng 30% doanh thu > chi phí phần mềm

### 3. **Chuyên biệt cho Pickleball & Tennis**
- 🎾 Hiểu rõ đặc thù 2 môn
- 🎾 Tournament formats chuyên biệt
- 🎾 Scoring systems chuẩn
- 🎾 Equipment tracking phù hợp

### 4. **Complete solution**
- 📦 All-in-one: không cần 3-4 tools riêng
- 📦 Web + Mobile + Kiosk
- 📦 Booking + Payment + CRM + Analytics
- 📦 Easy integration

### 5. **Local support**
- 📞 Support team VN (không qua múi giờ)
- 📞 Hotline, Zalo, email
- 📞 On-site training (nếu cần)
- 📞 Response time < 2 hours

### 6. **Modern tech stack**
- ⚡ Fast loading (< 2s)
- ⚡ Mobile-first design
- ⚡ Intuitive UI/UX
- ⚡ Real-time updates

### 7. **Proven business model**
- 📈 Learn from CourtReserve (success international)
- 📈 Adapt to VN market
- 📈 Clear product-market fit

## 3.4 Xu hướng thị trường

### Trend 1: Digital transformation trong thể thao
- Chủ sân nhận ra lợi ích của công nghệ
- COVID-19 đẩy nhanh online adoption
- Gen Z, Millennials prefer online booking

### Trend 2: Cashless payment boom
- E-wallet penetration: 60% dân số VN (2025)
- MoMo, ZaloPay, VNPay phổ biến
- Khách hàng không muốn mang tiền mặt

### Trend 3: Mobile-first
- 70% booking sẽ qua mobile trong 2-3 năm
- Desktop chỉ cho admin
- PWA thay thế native app

### Trend 4: Data-driven decisions
- Chủ sân muốn data để optimize
- A/B testing giá
- Predictive analytics

### Trend 5: Community & social
- Khách hàng muốn connect với nhau
- Tìm bạn chơi cùng
- Social proof (reviews)

### Trend 6: Pickleball explosion
- Fastest growing sport in US (2020-2024)
- VN follow trend: Tăng 300% (2023-2025)
- Nhiều sân chuyển từ Tennis sang Pickleball
- Corporate team building adopts Pickleball

---

# 4. MỤC TIÊU & CHỈ TIÊU

## 4.1 Mục tiêu kinh doanh

### Year 1 (2026) - Penetrate Market:
**Revenue:**
- 📊 **Target revenue:** $180,000 ARR (Annual Recurring Revenue)
- 📊 **MRR:** $15,000/month (Month 12)
- 📊 **Growth rate:** 20% MoM

**Customer Acquisition:**
- 🎯 **Target customers:** 50 sport facilities
  - Q1: 10 customers (pilot + early adopters)
  - Q2: +15 customers (25 total)
  - Q3: +15 customers (40 total)
  - Q4: +10 customers (50 total)

**Market Share:**
- 📈 **10% of Vietnamese market** (50/500 venues)
- 📈 Focus: TP.HCM (25 venues), Hà Nội (15 venues), Others (10 venues)

**Customer Metrics:**
- ✅ **Churn rate:** < 10% annually
- ✅ **Customer satisfaction (CSAT):** > 4.5/5
- ✅ **Net Promoter Score (NPS):** > 50

---

### Year 2 (2027) - Scale & Optimize:
**Revenue:**
- 📊 **Target revenue:** $540,000 ARR (3x growth)
- 📊 **MRR:** $45,000/month

**Customer Acquisition:**
- 🎯 **Target customers:** 150 facilities (cumulative)
- 🎯 **Net new: +100 customers**

**Market Share:**
- 📈 **25-30% of market**

**Expansion:**
- 🌏 Launch in Thailand or Philippines (pilot)

---

### Year 3 (2028) - Market Leadership:
**Revenue:**
- 📊 **Target revenue:** $1,080,000 ARR (2x growth)
- 📊 **MRR:** $90,000/month

**Customer Acquisition:**
- 🎯 **Target customers:** 300 facilities
- 🎯 **Market leader in VN**

**Regional Expansion:**
- 🌏 2-3 countries in Southeast Asia

---

## 4.2 Mục tiêu sản phẩm

### Cho chủ sân (Venue Owners):

**1. Tăng tỷ lệ sử dụng sân (Court Utilization) 25%**
- **Baseline:** 55% utilization (industry average)
- **Target:** 70% utilization
- **Cách đạt được:**
  - Dynamic pricing fills off-peak slots
  - Last-minute deals via push notification
  - Better visibility online → more bookings
  - Recurring booking feature

**KPI:**
- Utilization rate: 55% → 70%
- Revenue per court: +30%
- Empty court hours: -40%

---

**2. Giảm 60% thời gian quản lý vận hành**
- **Baseline:** 4 giờ/ngày cho tasks thủ công
- **Target:** 1.5 giờ/ngày
- **Cách đạt được:**
  - Auto booking (không phải ghi sổ)
  - Auto check-in (QR code)
  - Auto payment reconciliation
  - Auto reporting
  - Self-service customer portal

**KPI:**
- Time saved: 2.5 giờ/ngày × 30 ngày = 75 giờ/tháng
- = 1 FTE (Full-time equivalent) saved
- Staff productivity: +100%

---

**3. Tăng doanh thu 30% trong 6 tháng**
- **Cách đạt được:**
  - More bookings: Online 24/7 → +40% bookings
  - Reduced no-shows: 15% → 5% (SMS reminder)
  - Upselling: Equipment rental, membership upgrades
  - Dynamic pricing: Charge more at peak, fill off-peak
  - Membership programs: Recurring revenue

**KPI:**
- Booking volume: +40%
- No-show rate: 15% → 5%
- Average transaction value: +15%
- Membership revenue: +50%

---

**4. Tăng 40% customer retention**
- **Baseline:** 60% retention after 6 months
- **Target:** 85% retention after 6 months
- **Cách đạt được:**
  - Loyalty program với rewards
  - Personalized marketing
  - Better customer experience
  - Community building features
  - Proactive customer support

**KPI:**
- 6-month retention: 60% → 85%
- Customer Lifetime Value (CLV): +60%
- Repeat booking rate: +50%

---

### Cho người chơi (Players):

**1. Giảm thời gian booking từ 10 phút xuống 2 phút**
- **Hiện tại:** Gọi điện, hỏi giá, hỏi sân trống, đặt, xác nhận = 10 phút
- **Mục tiêu:** Mở app, chọn sân, chọn giờ, thanh toán = 2 phút
- **Cách đạt được:**
  - Intuitive mobile app
  - One-tap booking for favorites
  - Saved payment methods
  - Predictive suggestions

**KPI:**
- Average booking time: 10 min → 2 min (80% faster)
- Booking completion rate: > 95%
- App user rating: > 4.5/5

---

**2. Zero double-booking incidents**
- **Hiện tại:** 2-3% bookings có conflict (thủ công)
- **Mục tiêu:** 0% conflict
- **Cách đạt được:**
  - Real-time availability sync
  - Lock mechanism khi booking
  - Automatic conflict detection

**KPI:**
- Double-booking rate: 0%
- Customer complaints về conflicts: 0

---

**3. 95% on-time notifications**
- **Reminder notifications:**
  - 24h trước: Nhắc lịch
  - 2h trước: Nhắc chuẩn bị
  - Sau khi chơi xong: Feedback request
  
**KPI:**
- Notification delivery rate: > 95%
- No-show reduction: 15% → 5%

---

**4. Seamless payment experience**
- **Mục tiêu:**
  - Multiple payment options
  - 1-click payment
  - Instant confirmation
  - E-receipt immediate
  
**KPI:**
- Payment success rate: > 98%
- Payment completion time: < 30 seconds
- Payment method diversity: 5+ methods

---

## 4.3 Tiêu chí thành công (Success Criteria)

### Product Success Metrics:

**1. Adoption Metrics:**
- ✅ 80% bookings via app/web (vs 20% phone/walk-in)
- ✅ 70% payments online (vs 30% offline)
- ✅ 60% customers have app installed
- ✅ 40% members use recurring booking

**2. Performance Metrics:**
- ✅ **Page load time:** < 2 seconds (95th percentile)
- ✅ **API response time:** < 500ms (95th percentile)
- ✅ **Uptime:** 99.5% (4 hours downtime/year allowed)
- ✅ **Mobile app crash rate:** < 1%

**3. User Satisfaction:**
- ✅ **NPS (Net Promoter Score):** > 50
  - World-class: > 70
  - Great: 50-70
  - Good: 30-50
  
- ✅ **CSAT (Customer Satisfaction):** > 4.5/5
- ✅ **App store rating:** > 4.3/5
- ✅ **Response to support:** < 2 hours

**4. Engagement Metrics:**
- ✅ **DAU/MAU (Daily/Monthly Active Users):** > 30%
- ✅ **Session length:** > 3 minutes
- ✅ **Booking conversion rate:** > 60%
  - (Users who start booking / Users who complete)

---

### Business Success Metrics:

**1. Revenue Metrics:**
- ✅ **MRR growth rate:** > 20% month-over-month (Year 1)
- ✅ **ARR:** $180K (Year 1), $540K (Year 2)
- ✅ **ARPU (Average Revenue Per User):** $300/month
- ✅ **Revenue churn:** < 5% monthly

**2. Customer Economics:**
- ✅ **LTV (Lifetime Value):** > 3x CAC
  - LTV = ARPU × Customer lifetime
  - Target LTV: $10,800 (3 years × $300/month)
  
- ✅ **CAC (Customer Acquisition Cost):** < $3,000
  - Marketing + Sales cost per customer
  
- ✅ **LTV:CAC ratio:** > 3:1
- ✅ **Payback period:** < 12 months

**3. Growth Metrics:**
- ✅ **Customer growth:** 20% QoQ (Quarter-over-Quarter)
- ✅ **Expansion revenue:** 15% of total revenue
  - Upsells, cross-sells, add-ons
  
- ✅ **Referral rate:** 20% new customers from referrals

**4. Retention Metrics:**
- ✅ **Logo churn:** < 10% annually
  - (Customers lost / Total customers)
  
- ✅ **Net retention:** > 100%
  - (Revenue from existing customers including expansion)
  
- ✅ **Customer health score:** > 80/100

**5. Profitability:**
- ✅ **Gross margin:** > 70%
  - (Revenue - COGS) / Revenue
  - High because SaaS has low COGS
  
- ✅ **Burn rate:** < $20K/month (Year 1)
- ✅ **Path to profitability:** Month 18-24

---

## 4.4 Key Performance Indicators (KPIs) - Dashboard

```
📊 EXECUTIVE DASHBOARD (Realtime)

REVENUE & GROWTH
├─ MRR: $15,000 ▲ 25% MoM
├─ ARR: $180,000 ▲ 50% YoY
├─ ARPU: $300
└─ Runway: 18 months

CUSTOMERS
├─ Total customers: 50
├─ New this month: 8
├─ Churned: 1 (2%)
└─ Net retention: 110%

PRODUCT METRICS
├─ Active users: 2,500 (50 venues × 50 users avg)
├─ DAU/MAU: 35%
├─ Bookings/day: 500
└─ Payment success: 98.5%

CUSTOMER SATISFACTION
├─ NPS: 55 ⭐
├─ CSAT: 4.6/5 ⭐
├─ App rating: 4.5/5
└─ Support response: 1.5 hrs

TECH METRICS
├─ Uptime: 99.7% ✅
├─ Page load: 1.8s ✅
├─ API response: 320ms ✅
└─ Error rate: 0.3%
```

---

# 5. PHÂN TÍCH NGƯỜI DÙNG

## 5.1 User Personas chi tiết

### Persona 1: Chủ cụm sân (Venue Owner)

**Thông tin cơ bản:**
- 👤 **Tên:** Anh Minh
- 🎂 **Tuổi:** 38
- 💼 **Nghề nghiệp:** Chủ cụm sân Pickleball
- 📍 **Địa điểm:** Quận 2, TP.HCM
- 👨‍👩‍👧 **Gia đình:** Đã kết hôn, 1 con

**Background:**
- Sở hữu 10 sân Pickleball outdoor ở khu vực Thảo Điền
- Kinh doanh được 2 năm
- Doanh thu: ~100 triệu/tháng
- 5 nhân viên: 1 quản lý, 3 lễ tân, 1 bảo trì
- Vốn đầu tư ban đầu: 3 tỷ

**Tech proficiency:**
- Dùng smartphone熟練
- Biết Excel cơ bản
- Không biết code
- Thích apps đơn giản, trực quan

**A day in life:**
```
06:00 - Thức dậy, check doanh thu hôm qua (Excel)
07:00 - Đến sân, họp với manager
08:00 - Xử lý complaints từ khách hàng
10:00 - Meeting với suppliers
12:00 - Ăn trưa, check booking cho chiều
14:00 - Đối soát tiền với lễ tân
16:00 - Check sân, thiết bị
18:00 - Peak time, giải quyết vấn đề
21:00 - Đếm tiền, lập báo cáo ngày
22:00 - Về nhà
```

**Goals & Motivations:**
1. 💰 **Tăng doanh thu lên 150 triệu/tháng** (50% growth)
2. ⏱️ **Giảm thời gian quản lý** từ 12h/ngày xuống 6h/ngày
3. 📊 **Hiểu rõ performance** từng sân để optimize
4. 👥 **Giảm nhân sự** (tiết kiệm chi phí)
5. 🎯 **Mở chi nhánh thứ 2** trong 1 năm

**Pain Points:**
1. ❌ **Conflict booking liên tục:**
   - 2-3 lần/tuần có khách book trùng giờ
   - Nhân viên quên ghi vào sổ
   - Khách phàn nàn, mất uy tín
   
2. ❌ **Không biết sân nào profitable:**
   - Không có data chi tiết
   - Không biết giờ nào đông/vắng
   - Không biết nên điều chỉnh giá thế nào
   
3. ❌ **Quản lý membership phức tạp:**
   - 30 hội viên với 5 loại gói khác nhau
   - Quên thu tiền hàng tháng
   - Khách hỏi còn bao nhiêu giờ, phải tính thủ công
   
4. ❌ **Đối soát tiền mất nhiều thời gian:**
   - 2-3 giờ/ngày để đối soát tiền mặt, chuyển khoản, MoMo
   - Hay sai số
   - Nhân viên đôi khi "lơ là"
   
5. ❌ **Marketing thủ công:**
   - Muốn gửi promotion nhưng không có tool
   - Không theo dõi được hiệu quả

**Preferred Features (Priority order):**
1. 🔥 **Dashboard tổng quan** - Nhìn 1 cái biết tất cả
2. 🔥 **Auto booking** - Hết conflict
3. 🔥 **Auto payment tracking** - Đối soát tự động
4. 🔥 **Membership management** - Quản lý hội viên dễ dàng
5. ⭐ **Reports** - Báo cáo doanh thu, utilization
6. ⭐ **Mobile app** - Check từ xa, không cần đến sân
7. ⭐ **Marketing tools** - Gửi SMS, email tự động

**Buying behavior:**
- Decision maker: Yes (chủ sở hữu)
- Budget authority: Yes
- Evaluation criteria:
  1. ROI rõ ràng (tăng doanh thu > chi phí)
  2. Dễ dùng (nhân viên học nhanh)
  3. Support tốt (Tiếng Việt)
  4. Giá hợp lý (2-5 triệu/tháng OK)
- Buying cycle: 2-4 tuần (demo → trial → decide)

**Objections:**
- "Nhân viên già, không biết dùng công nghệ"
- "Sợ mất data nếu hệ thống lỗi"
- "Không biết có đáng để đầu tư không"

**How we address:**
- On-site training (đến tận nơi)
- Data backup hàng ngày
- ROI calculator (show cụ thể tiết kiệm được bao nhiêu)
- Free trial 14 ngày

---

### Persona 2: Người chơi thường xuyên (Regular Member)

**Thông tin cơ bản:**
- 👤 **Tên:** Chị Lan
- 🎂 **Tuổi:** 32
- 💼 **Nghề nghiệp:** Marketing Manager tại công ty FMCG
- 📍 **Địa điểm:** Quận 7, TP.HCM
- 👨‍👩‍👧 **Gia đình:** Độc thân
- 💰 **Thu nhập:** 30 triệu/tháng

**Background:**
- Chơi Pickleball được 8 tháng
- Skill level: 3.0 (Intermediate)
- Chơi 3-4 lần/tuần (sáng hoặc tối)
- Member Monthly Unlimited (3 triệu/tháng)
- Chi tiêu thể thao: 5 triệu/tháng (court + equipment + coaching)

**Tech proficiency:**
- Heavy smartphone user (iPhone)
- Dùng nhiều apps: Grab, Shopee, Instagram, TikTok
- Thích apps đẹp, smooth
- Online payment enthusiast (MoMo, credit card)

**A day in life:**
```
06:30 - Dậy, check app xem sân có trống không
07:00 - Đến sân, chơi 1.5h
08:30 - Về nhà, tắm
09:30 - Đi làm
18:00 - Tan sở
19:00 - Đến sân, chơi 1.5h
20:30 - Ăn tối với bạn
22:00 - Về nhà
23:00 - Scroll social media, ngủ
```

**Goals & Motivations:**
1. 💪 **Giữ sức khỏe và body fit**
2. 👥 **Giao lưu, expand network**
3. 🏆 **Improve skills, tham gia giải đấu**
4. 😊 **Relax sau giờ làm việc căng thẳng**
5. 📸 **Check-in, show off on social media**

**Pain Points:**
1. ❌ **Sân hay full vào giờ peak (7-8h sáng, 18-20h tối):**
   - Phải book trước 3-5 ngày
   - Đôi khi book được nhưng bạn không đi được → mất tiền
   
2. ❌ **Khó tìm người chơi cùng level:**
   - Bạn thân không chơi
   - Chơi với người yếu hơn: không improve
   - Chơi với người mạnh hơn: bị "crush", mất vui
   
3. ❌ **Phải gọi điện để book sân (bất tiện):**
   - Đang họp không tiện gọi
   - Gọi nhiều lần không nghe máy
   - Nhân viên đôi khi nhầm lẫn
   
4. ❌ **Không nhớ đã book sân chưa:**
   - Quên check calendar
   - Có lần book nhưng quên → no-show → mất tiền
   
5. ❌ **Membership benefits không rõ ràng:**
   - Không biết mình còn bao nhiêu giờ
   - Không biết hết hạn khi nào
   - Không biết được ưu đãi gì

**Preferred Features:**
1. 🔥 **Quick booking** - Mở app, 3 tap, done
2. 🔥 **Push notification reminder** - Nhắc trước 2h
3. 🔥 **Calendar sync** - Tự động vào Google Calendar
4. 🔥 **Find partners** - Match với người cùng level
5. ⭐ **Membership dashboard** - Xem usage, expiry
6. ⭐ **Booking history** - Xem lịch sử chơi
7. ⭐ **Social features** - Check-in, share

**Buying behavior:**
- Not decision maker for venue software (nhưng influence rất lớn)
- Will recommend venues with good app to friends
- Reviews trên Facebook, Google
- Loyalty to venues with good tech experience

**User Journey:**
```
Discover → Download app → Sign up → Browse courts → 
Book → Pay → Receive confirmation → Get reminder → 
Check-in → Play → Rate → Repeat
```

**Moments of delight:**
- ✨ Booking thành công instantly
- ✨ Nhận reminder đúng lúc
- ✨ Tìm được partner cùng chơi
- ✨ Tích điểm, lên hạng member
- ✨ Birthday nhận voucher

---

### Persona 3: Khách lẻ (Walk-in Player)

**Thông tin cơ bản:**
- 👤 **Tên:** Anh Tuấn
- 🎂 **Tuổi:** 27
- 💼 **Nghề nghiệp:** Software Engineer
- 📍 **Địa điểm:** Quận 1, TP.HCM
- 👨‍👩‍👧 **Gia đình:** Độc thân
- 💰 **Thu nhập:** 25 triệu/tháng

**Background:**
- Chơi occasional (1-2 lần/tháng)
- Skill level: 2.0 (Beginner+)
- Không muốn commit membership
- Thích thử nhiều sân khác nhau
- Flexible schedule

**Tech proficiency:**
- Tech-savvy (engineer)
- Prefer web-based (không muốn download nhiều app)
- Dùng Google Pay, credit card
- Privacy-conscious

**Goals:**
- 🏃 **Tập thể dục, giải trí cuối tuần**
- 🔍 **Tìm sân gần nhà, giá tốt**
- ⚡ **Book last-minute (trong vòng 1-2h)**
- 💳 **Thanh toán online, không mang tiền mặt**

**Pain Points:**
1. ❌ **Không biết sân nào còn trống ngay bây giờ**
   - Phải gọi nhiều sân để hỏi
   - Mất thời gian
   
2. ❌ **Giá không transparent**
   - Phải hỏi mới biết giá
   - Đôi khi bị "chặt chém"
   
3. ❌ **Phải trả tiền mặt**
   - Không tiện
   - Không có hóa đơn

4. ❌ **Không có reviews**
   - Không biết sân nào quality tốt

**Preferred Features:**
1. 🔥 **Real-time availability** - Xem sân nào trống ngay
2. 🔥 **Clear pricing** - Giá hiển thị rõ ràng
3. 🔥 **Online payment** - Thanh toán trước
4. ⭐ **Reviews & ratings** - Xem đánh giá
5. ⭐ **No app required** - Web-based
6. ⭐ **Guest checkout** - Không cần đăng ký

**User Journey:**
```
Google search "sân pickleball gần đây" → 
Click website → View availability → 
Book → Pay online → Go play → 
(Maybe come back if good experience)
```

---

### Persona 4: Nhân viên quầy lễ tân (Front Desk Staff)

**Thông tin cơ bản:**
- 👤 **Tên:** Em Hương
- 🎂 **Tuổi:** 24
- 💼 **Nghề nghiệp:** Receptionist (part-time)
- 📍 **Địa điểm:** Bình Dương
- 💰 **Lương:** 5 triệu/tháng + commission

**Background:**
- Part-time staff (ca tối 17h-22h)
- Làm được 6 tháng
- Ít kinh nghiệm tech
- Học được nhanh nếu UI đơn giản

**Tech proficiency:**
- Basic smartphone user
- Biết Facebook, Zalo
- Không biết Excel
- Sợ systems phức tạp

**A shift:**
```
17:00 - Check-in, nhận ca từ ca chiều
17:15 - Welcome khách, check-in
17:30 - Khách walk-in muốn book → tạo booking
18:00 - Thu tiền khách vừa chơi xong
18:30 - Xử lý complaint (sân đèn hỏng)
19:00 - Peak time, rất bận
20:30 - Bắt đầu vắng, dọn dẹp
21:30 - Đối soát tiền
22:00 - Handover cho bảo vệ đêm, về nhà
```

**Goals:**
1. ✅ **Hoàn thành ca làm không sai sót**
2. 💰 **Đạt KPI để nhận commission**
3. 😊 **Khách hàng không complain**
4. ⏰ **Đúng giờ về nhà**

**Pain Points:**
1. ❌ **System phức tạp, khó học:**
   - Nhiều nút, nhiều chức năng
   - Không biết bấm vào đâu
   - Sợ bấm nhầm
   
2. ❌ **Xử lý multiple payment methods:**
   - Tiền mặt, chuyển khoản, MoMo, thẻ
   - Dễ nhầm lẫn khi đối soát
   
3. ❌ **Sếp hay hỏi số liệu:**
   - Hôm nay thu được bao nhiêu?
   - Sân nào bận nhất?
   - Không biết trả lời
   
4. ❌ **Court availability không update real-time:**
   - Không biết sân nào đang bận
   - Khách hỏi phải chạy ra ngoài check

**Preferred Features:**
1. 🔥 **Simple POS interface** - Màn hình chính clear, ít nút
2. 🔥 **Quick check-in** - Scan QR code tự động check-in
3. 🔥 **Auto-calculate pricing** - Hệ thống tự tính tiền
4. 🔥 **Color-coded court status** - Xanh/Đỏ/Vàng dễ nhìn
5. ⭐ **Easy shift handover** - In report cuối ca 1 nút
6. ⭐ **Help/FAQ** - Có hướng dẫn khi cần

**Training needs:**
- On-site training 2-3 giờ
- Video tutorials ngắn (< 5 phút)
- Hotline support khi gặp vấn đề
- Cheat sheet (printable)

---

### Persona 5: Tournament Organizer/Coach

**Thông tin cơ bản:**
- 👤 **Tên:** Coach Hải
- 🎂 **Tuổi:** 45
- 💼 **Nghề nghiệp:** Pickleball Coach & Tournament Director
- 📍 **Địa điểm:** TP.HCM
- 🏆 **Kinh nghiệm:** 15 năm Tennis, 3 năm Pickleball

**Background:**
- Tổ chức 2-3 giải/tháng
- 50-200 participants/tournament
- Dạy kèm private + group lessons
- Build cộng đồng Pickleball HCM (2,000 members on Facebook)

**Goals:**
1. 🏆 **Tổ chức giải chuyên nghiệp**
2. 👥 **Phát triển cộng đồng Pickleball**
3. 💰 **Kiếm thêm thu nhập (entry fees, sponsorship)**
4. 📈 **Tăng exposure cho coaching business**

**Pain Points:**
1. ❌ **Manual bracket creation (Excel) mất thời gian**
2. ❌ **Collect registration fees thủ công (chuyển khoản, check từng người)**
3. ❌ **Không có platform để promote tournaments**
4. ❌ **Khó track player stats & rankings**
5. ❌ **Certificate & trophy không professional**

**Preferred Features:**
1. 🔥 **Tournament builder** - Wizard tạo giải
2. 🔥 **Online registration & payment**
3. 🔥 **Auto bracket generation** - Single/Double elimination
4. 🔥 **Live scoring** - Update real-time
5. ⭐ **Player profiles & rankings**
6. ⭐ **Email/SMS to participants**
7. ⭐ **Digital certificates**

---

## 5.2 User Segmentation

### Segmentation Matrix:

| Segment | % of users | Frequency | ARPU | Priority |
|---------|-----------|-----------|------|----------|
| **Venue Owners** | N/A | N/A | $300/mo | 🔥 P0 |
| **Regular Members** | 30% | 3-5x/week | High | 🔥 P0 |
| **Occasional Players** | 50% | 1-3x/month | Medium | ⭐ P1 |
| **Walk-ins** | 20% | <1x/month | Low | ⭐ P2 |
| **Coaches/Organizers** | <5% | Varies | High | ⭐ P1 |

### Primary Focus:
1. **Venue Owners** - They pay for the product
2. **Regular Members** - They drive repeat revenue for venues

### Secondary Focus:
3. **Walk-ins** - Growth opportunity
4. **Coaches** - Community building

---

# 6. CÂU CHUYỆN NGƯỜI DÙNG (USER STORIES)

## 6.1 Epic 1: Quản lý Đặt sân (Booking Management)

### User Story 1.1: Đặt sân online qua mobile app
```
Là một người chơi,
Tôi muốn đặt sân online qua mobile app,
Để tôi không phải gọi điện hoặc đến trực tiếp.
```

**Acceptance Criteria:**
- [ ] User có thể xem real-time court availability (sân trống/đã đặt)
- [ ] User chọn được:
  - Ngày (calendar picker)
  - Khung giờ (time slots)
  - Loại sân (Pickleball/Tennis, Indoor/Outdoor)
  - Thời lượng (30 phút, 1 giờ, 1.5 giờ, 2 giờ)
- [ ] System hiển thị giá trước khi confirm
- [ ] User chọn payment method
- [ ] Booking confirmed trong vòng 5 giây
- [ ] Confirmation gửi qua SMS & Email với:
  - Booking ID
  - QR code để check-in
  - Court name, date, time
  - Payment details
  - Cancellation policy link
- [ ] Calendar sync option (Google Calendar, Apple Calendar)

**Business Rules:**
- Booking tối thiểu 30 phút, tối đa 3 giờ/lần
- Có thể đặt trước 1-30 ngày
- Peak time có thể đặt trước tối đa 14 ngày (để tránh hoarders)
- Off-peak có thể đặt last-minute (trong vòng 1 giờ)

**Priority:** P0 (Must Have - Core feature)  
**Effort:** 13 story points  
**Dependencies:** Payment integration, SMS/Email service

---

### User Story 1.2: Đặt sân định kỳ (Recurring Booking)
```
Là một người chơi thường xuyên,
Tôi muốn đặt sân định kỳ (ví dụ: mỗi Thứ Hai 7 PM),
Để tôi không phải đặt thủ công mỗi tuần.
```

**Acceptance Criteria:**
- [ ] User chọn recurring pattern:
  - Daily (hàng ngày)
  - Weekly (hàng tuần) - chọn thứ mấy
  - Monthly (hàng tháng) - chọn ngày nào
- [ ] System check availability cho tất cả các dates
- [ ] Hiển thị list dates available vs unavailable
- [ ] User set end date hoặc số lần lặp lại (max 12 weeks)
- [ ] Payment options:
  - Pay full upfront (discount 10%)
  - Pay per session
  - Deduct from membership hours
- [ ] User có thể skip specific dates
- [ ] Easy modification/cancellation của cả series hoặc single session

**Business Rules:**
- Chỉ members mới có thể đặt recurring
- Recurring chỉ áp dụng cho cùng 1 court, cùng 1 time slot
- Phải book tối thiểu 4 lần
- Auto-reminder trước mỗi session

**Priority:** P1 (Should Have)  
**Effort:** 8 story points  

---

### User Story 1.3: Hủy/Đổi lịch đặt sân
```
Là một khách hàng,
Tôi muốn hủy hoặc đổi lịch đặt sân,
Để tôi linh hoạt điều chỉnh khi có việc đột xuất.
```

**Acceptance Criteria:**
- [ ] **Cancellation:**
  - User có thể cancel từ app/web
  - Hiển thị refund amount theo policy:
    - Cancel > 24h: Hoàn 100%
    - Cancel 12-24h: Hoàn 50%
    - Cancel < 12h: Không hoàn
  - Confirmation trước khi cancel
  - Refund processed trong 3-7 ngày
  - Email/SMS confirmation về cancellation
  
- [ ] **Rescheduling:**
  - User chọn new date/time
  - System show availability
  - Miễn phí nếu reschedule > 24h trước
  - Phí 50,000đ nếu reschedule 12-24h
  - Không cho reschedule < 12h (chỉ cancel)
  - New confirmation sent
  
- [ ] Cancellation/reschedule history tracked in user profile

**Business Rules:**
- Max 2 lần cancel miễn phí/tháng (members)
- No-show = auto-cancel với 0% refund
- Repeated no-shows (3+ times) → account warning/suspension

**Priority:** P0 (Must Have)  
**Effort:** 8 story points  

---

### User Story 1.4: Walk-in booking tại quầy
```
Là nhân viên lễ tân,
Tôi muốn nhanh chóng tạo booking cho khách walk-in,
Để khách không phải chờ đợi lâu.
```

**Acceptance Criteria:**
- [ ] **Quick booking flow:**
  1. Nhân viên chọn available court (color-coded: xanh = trống)
  2. Chọn start time & duration
  3. Nhập/tìm thông tin khách: SĐT, tên
  4. System auto-calculate giá
  5. Chọn payment method
  6. Print booking slip (optional)
  7. Total time: < 1 phút
  
- [ ] **Features:**
  - Real-time court status board
  - Auto-suggest next available slot
  - Quick actions: Extend, Check-out
  - Receipt printer integration
  
- [ ] **Payment:**
  - Cash: Nhập số tiền, tính tiền thừa
  - Transfer: Scan QR, confirm
  - MoMo/Card: Terminal integration

**Business Rules:**
- Walk-in bookings có thể start immediately (không cần book trước)
- Nếu court đang trống, có thể book luôn
- Deposit không bắt buộc với walk-in

**Priority:** P0 (Must Have)  
**Effort:** 8 story points  

---

## 6.2 Epic 2: Thanh toán & Quản lý Tài chính

### User Story 2.1: Thanh toán online khi đặt sân
```
Là khách hàng,
Tôi muốn thanh toán online ngay khi đặt sân,
Để không phải mang tiền mặt đến sân.
```

**Acceptance Criteria:**
- [ ] **Payment methods supported:**
  - ✅ MoMo wallet
  - ✅ VNPay (nhiều banks)
  - ✅ ZaloPay
  - ✅ Credit/Debit card (Visa, Mastercard via OnePay)
  - ✅ Bank transfer (QR code)
  - ⚠️ Cash (pay at venue)
  
- [ ] **Payment flow:**
  1. User chọn payment method
  2. Redirect to payment gateway
  3. User complete payment (OTP, etc.)
  4. Redirect back to app với status
  5. Instant confirmation nếu thành công
  6. Booking held for 10 minutes nếu pending
  
- [ ] **Security:**
  - PCI DSS compliant
  - No card details stored on our server
  - HTTPS only
  - 3D Secure for cards
  
- [ ] **Receipt:**
  - E-receipt sent immediately via email
  - Show in app (Payment History)
  - Download PDF option
  - VAT invoice (if requested)
  
- [ ] **Failed payment handling:**
  - Clear error message
  - Retry option
  - Alternative payment method suggested
  - Booking released after 10 min if not paid

**Business Rules:**
- Online payment required for advance bookings (> 2 hours)
- Walk-in có thể pay cash
- Refunds follow cancellation policy
- Payment confirmation = Booking confirmed (non-cancellable for no-refund bookings)

**Priority:** P0 (Must Have - Core monetization)  
**Effort:** 21 story points (complex integration)  
**Dependencies:** Payment gateway contracts (MoMo, VNPay, ZaloPay)

---

### User Story 2.2: Thanh toán định kỳ cho hội viên
```
Là chủ sân,
Tôi muốn tự động thu phí hội viên hàng tháng,
Để không phải nhắc nhở và thu tiền thủ công.
```

**Acceptance Criteria:**
- [ ] **Auto-renewal setup:**
  - Member cung cấp payment method (card/wallet)
  - Đồng ý auto-charge monthly
  - Set billing date (1-5 hàng tháng, tuỳ chọn)
  
- [ ] **Billing process:**
  - Email reminder gửi 3 ngày trước
  - Auto-charge vào ngày billing date
  - SMS confirmation sau khi charge thành công
  - E-invoice sent immediately
  
- [ ] **Failed payment handling:**
  - Retry sau 24h, 48h, 72h (3 lần)
  - Email/SMS warning mỗi lần retry
  - Grace period 5 ngày (membership vẫn active)
  - Sau 7 ngày: Freeze membership (không book được)
  - Sau 30 ngày: Terminate membership
  - Late payment fee: 50,000đ nếu trễ > 7 ngày
  
- [ ] **Member control:**
  - Member có thể turn off auto-renewal (trước 7 ngày)
  - Member có thể update payment method
  - Member có thể change billing date
  - Clear notification trước khi charge
  
- [ ] **Reporting:**
  - Chủ sân thấy list:
    - Successfully charged
    - Failed (with reasons)
    - Pending retry
  - Export billing report

**Business Rules:**
- Auto-renewal chỉ cho monthly/quarterly/annual memberships
- Hour-based packages không auto-renewal
- Grace period: 5 ngày
- Refund không áp dụng cho auto-charged amounts (trừ khi system error)

**Priority:** P0 (Must Have - Recurring revenue critical)  
**Effort:** 13 story points  
**Dependencies:** Tokenization from payment gateways

---

### User Story 2.3: Quản lý công nợ khách hàng
```
Là chủ sân,
Tôi muốn theo dõi và quản lý các khoản công nợ của khách hàng,
Để đảm bảo thu đủ tiền và biết khách hàng nào nợ lâu.
```

**Acceptance Criteria:**
- [ ] **Debt Dashboard hiển thị:**
  ```
  TỔNG CÔNG NỢ: 25,000,000đ
  
  Phân loại theo độ tuổi nợ:
  ├─ 1-7 ngày: 8,000,000đ (15 khách) ⚠️
  ├─ 8-30 ngày: 12,000,000đ (8 khách) ⚠️⚠️
  └─ >30 ngày: 5,000,000đ (3 khách) 🚨
  
  Top debtors:
  1. Công ty ABC: 5,000,000đ (45 ngày) 🚨
  2. Nguyễn Văn B: 3,000,000đ (15 ngày) ⚠️
  ...
  ```

- [ ] **Chi tiết mỗi debt:**
  - Customer name, phone, email
  - Original amount
  - Outstanding balance
  - Due date
  - Days overdue
  - Booking/invoice details
  - Payment history (partial payments)
  - Notes/comments
  
- [ ] **Actions:**
  - Send reminder (SMS/Email) - manual hoặc auto
  - Record partial payment
  - Write off debt (với lý do)
  - Freeze customer account
  - Create payment plan (installments)
  
- [ ] **Automated reminders:**
  - Day 1 overdue: Nhắc nhẹ nhàng (email)
  - Day 3: SMS reminder
  - Day 7: Phone call reminder (manual, but prompted)
  - Day 15: Warning email (freeze nếu không trả)
  - Day 30: Final notice + account suspended
  
- [ ] **Reporting:**
  - Aging report (1-7, 8-30, 30+ days)
  - Collection rate (% thu được/tổng nợ)
  - Bad debt write-offs
  - Export to Excel

**Business Rules:**
- Corporate customers có credit limit (set by owner)
- Regular customers: pay upfront hoặc max 7 days credit
- VIP customers: max 30 days credit
- 3 consecutive failed payments → no more credit allowed

**Priority:** P0 (Must Have - Cash flow critical)  
**Effort:** 13 story points  

---

### User Story 2.4: Xem lịch sử thanh toán & hóa đơn
```
Là khách hàng,
Tôi muốn xem lịch sử thanh toán và tải hóa đơn,
Để theo dõi chi tiêu và lấy hóa đơn khi cần.
```

**Acceptance Criteria:**
- [ ] **Payment History trong app:**
  - List tất cả transactions
  - Filters:
    - Date range
    - Payment method
    - Status (Success/Failed/Refunded)
  - Mỗi transaction hiển thị:
    - Date & time
    - Booking details (court, duration)
    - Amount
    - Payment method
    - Status
    - Receipt/Invoice link
  
- [ ] **Invoice Management:**
  - View invoice trong app
  - Download PDF
  - Email invoice
  - Request VAT invoice (nếu corporate)
  
- [ ] **Spending analytics:**
  - Total spent (this month, last month, this year)
  - Average spending per visit
  - Chart: Spending over time
  - Breakdown: Court fees vs Services vs Membership

**Priority:** P1 (Should Have - Good for transparency)  
**Effort:** 5 story points  

---

### User Story 2.5: Split payment cho nhóm
```
Là người chơi nhóm,
Tôi muốn chia tiền sân cho nhiều người,
Để mỗi người trả phần của mình.
```

**Acceptance Criteria:**
- [ ] **Split payment flow:**
  1. Khi booking, chọn "Split payment"
  2. Nhập số người chia (2-4 người)
  3. Option: Chia đều hoặc chia theo % tuỳ chỉnh
  4. Gửi payment link cho mỗi người (SMS/Email/App notification)
  5. Mỗi người thanh toán phần của mình
  6. Booking confirmed khi đủ 100% số tiền
  
- [ ] **Tracking:**
  - Real-time status: Ai đã trả, ai chưa
  - Reminder gửi cho người chưa trả (sau 1h, 3h, 6h)
  - Timeout: 24h (nếu không đủ tiền, booking cancelled)
  
- [ ] **Payment methods:**
  - Mỗi người có thể dùng payment method khác nhau
  - Cash (1 người), MoMo (1 người), Card (1 người)

**Business Rules:**
- Organizer (người tạo booking) responsible nếu người khác không trả
- Split payment chỉ cho advance bookings (không áp dụng walk-in)
- Refund (nếu cancel) trả về cho từng người theo tỷ lệ đã trả

**Priority:** P2 (Nice to Have - Adds convenience)  
**Effort:** 13 story points (complex logic)  

---

## 6.3 Epic 3: Quản lý Hội viên (Membership)

### User Story 3.1: Mua gói hội viên online
```
Là người chơi thường xuyên,
Tôi muốn mua gói hội viên online qua app,
Để được giảm giá và quyền lợi hội viên.
```

**Acceptance Criteria:**
- [ ] **Package listing page:**
  - Hiển thị tất cả gói available
  - So sánh giá: Lẻ vs Member (savings %)
  - Benefits của mỗi gói liệt kê rõ
  - "Most popular" badge cho gói phổ biến
  - "Best value" badge cho gói giá tốt nhất
  
- [ ] **Package comparison:**
  - Side-by-side comparison table
  - Highlight differences
  - Calculator: "Nếu bạn chơi X giờ/tháng → tiết kiệm Y"
  
- [ ] **Purchase flow:**
  1. Chọn package
  2. Review terms & benefits
  3. Accept terms & conditions
  4. Select payment method
  5. Pay
  6. Instant activation
  
- [ ] **Post-purchase:**
  - Welcome email với:
    - Membership details
    - How to use
    - FAQs
    - Support contact
  - Digital membership card trong app
  - Push notification: "Membership activated!"
  - SMS confirmation

**Business Rules:**
- Một user chỉ active 1 membership tại 1 thời điểm
- Upgrade từ lower tier → higher tier: Tính theo prorated
- Không downgrade mid-term (chỉ khi renew)
- Auto-renewal default ON (có thể tắt)

**Priority:** P0 (Must Have - Key revenue driver)  
**Effort:** 13 story points  

---

### User Story 3.2: Theo dõi membership usage
```
Là hội viên,
Tôi muốn xem số giờ còn lại/đã dùng trong membership,
Để biết khi nào cần nạp thêm hoặc renew.
```

**Acceptance Criteria:**
- [ ] **Membership Dashboard trong app hiển thị:**
  ```
  💳 MEMBERSHIP STATUS
  
  Gói: Monthly Unlimited
  Hiệu lực: 01/11/2025 - 30/11/2025
  Còn: 15 ngày
  
  ──────────────────────
  USAGE THIS MONTH
  
  📊 Total hours played: 18.5 giờ
  ├─ Off-peak: 12 giờ (Unlimited ✅)
  └─ Peak: 6.5 giờ (Quota: 20 giờ) ✅
  
  📊 Còn lại:
  └─ Peak hours: 13.5 giờ
  
  ──────────────────────
  EXTRA SERVICES
  
  - Thuê vợt: 3 lần (90,000đ)
  - Nước uống: 6 chai (60,000đ)
  
  ──────────────────────
  NEXT BILLING
  
  📅 01/12/2025
  💰 3,000,000đ
  Auto-renewal: ON ✅
  ```

- [ ] **Notifications:**
  - Low hours alert (còn 10% quota)
  - Expiry reminder (7 days before, 3 days before, 1 day before)
  - Renewal reminder
  - Over-quota warning (nếu dùng hết quota, giờ tiếp theo tính giá lẻ)
  
- [ ] **Usage history:**
  - List tất cả bookings trong membership period
  - Chi tiết: Date, court, duration, cost (nếu over-quota)
  - Chart: Usage over time

**Priority:** P1 (Should Have - Transparency)  
**Effort:** 8 story points  

---

### User Story 3.3: Freeze membership tạm thời
```
Là hội viên,
Tôi muốn tạm ngưng (freeze) membership khi đi du lịch/ốm,
Để không mất tiền trong thời gian không dùng.
```

**Acceptance Criteria:**
- [ ] **Freeze request:**
  - Member submit freeze request trong app
  - Chọn freeze period: Start date, End date
  - Lý do (optional): Đi du lịch, Ốm, Công tác, Khác
  - Max freeze days: Theo policy (ví dụ 30 days/year cho Annual, 10 days cho Monthly)
  
- [ ] **Approval:**
  - Auto-approved nếu < 7 days
  - Manual approval (by manager) nếu 7-30 days
  - Notification khi approved/rejected
  
- [ ] **During freeze:**
  - Không thể book sân
  - Membership expiry date extended tương ứng
  - Badge "Frozen" trên profile
  
- [ ] **Unfreeze:**
  - Auto-unfreeze vào end date
  - Có thể unfreeze sớm (manual)
  - Notification khi unfroze: "Your membership is active again!"
  
- [ ] **Tracking:**
  - Freeze history
  - Days used vs Days remaining

**Business Rules:**
- Freeze tối thiểu 3 ngày
- Freeze tối đa theo gói:
  - Monthly: 7 ngày/tháng
  - Quarterly: 15 ngày/quý
  - Annual: 30 ngày/năm
- Phải request trước ít nhất 24h
- Chỉ freeze khi không có booking trong freeze period

**Priority:** P2 (Nice to Have - Good customer service)  
**Effort:** 8 story points  

---

## 6.4 Epic 4: Quản lý Sân (Venue Management)

### User Story 4.1: Thiết lập giá sân theo khung giờ
```
Là chủ sân,
Tôi muốn thiết lập giá khác nhau cho peak/off-peak hours,
Để tối ưu doanh thu.
```

**Acceptance Criteria:**
- [ ] **Pricing configuration page:**
  - Set base price cho mỗi court
  - Define peak hours (ví dụ: 6-9 AM, 5-10 PM)
  - Define off-peak hours (9 AM-5 PM)
  - Set peak multiplier (ví dụ: 1.5x base price)
  - Weekend/Holiday surcharge (optional)
  
- [ ] **Dynamic pricing rules:**
  - Last-minute discount (< 2 hours): -20%
  - Early bird discount (> 7 days): -10%
  - Loyalty discount for members (auto-applied)
  - Bulk booking discount (> 3 hours)
  
- [ ] **Preview:**
  - See pricing table for whole week
  - Simulation: "Nếu khách book X giờ vào Y time, giá là Z"
  
- [ ] **Apply:**
  - Save và apply immediately
  - Option: Schedule price change (effective from date X)
  - Notification to customers về price change (nếu tăng giá)

**Business Rules:**
- Price changes không affect existing bookings
- Membership discounts stack với dynamic pricing (lấy final price)
- Minimum price floor (không giảm quá 50% base price)

**Priority:** P0 (Must Have - Revenue optimization)  
**Effort:** 8 story points  

---

*[Tiếp tục các User Stories khác...]*

---

# 7. YÊU CẦU CHỨC NĂNG (FUNCTIONAL REQUIREMENTS)

## 7.1 Tổng quan Module

Hệ thống bao gồm 10 modules chính với 100+ tính năng cụ thể. Dưới đây là chi tiết requirements cho từng module.

---

## 7.2 Module 1: Quản lý Sân (FR-COURT)

### FR-COURT-001: Quản lý thông tin sân
**Mô tả:** Chủ sân có thể thêm, sửa, xóa thông tin sân

**Inputs:**
- Tên sân (required): Text, max 50 ký tự. VD: "Court 1", "Sân Pickleball A"
- Loại sân (required): Dropdown - Pickleball/Tennis
- Loại mặt sân: Dropdown - Indoor/Outdoor
- Mặt sân: Dropdown - Hard court/Clay/Grass/Acrylic
- Kích thước: Number - Dài x Rộng (meters)
- Mô tả: Textarea, max 500 ký tự
- Hình ảnh: Upload, max 5 ảnh, mỗi ảnh < 5MB
- Thiết bị:
  - Có đèn: Yes/No
  - Có điều hòa: Yes/No
  - Có camera: Yes/No
  - Lưới: Type (standard/premium)

**Outputs:**
- Court ID (auto-generated UUID)
- Confirmation message
- Updated court list

**Validations:**
- Tên sân không được trùng
- Kích thước > 0
- Ít nhất 1 hình ảnh

**Business Rules:**
- Không thể xóa sân nếu có bookings trong tương lai
- Khi xóa sân: Archive (soft delete), không xóa hẳn

---

### FR-COURT-002: Thiết lập giờ hoạt động
**Mô tả:** Cấu hình giờ mở cửa/đóng cửa cho từng sân theo từng ngày trong tuần

**Inputs:**
- Chọn sân: Dropdown (có thể chọn nhiều)
- Ngày trong tuần: Checkbox (Thứ 2-CN)
- Giờ mở cửa: Time picker
- Giờ đóng cửa: Time picker
- Option: Copy to all days

**Outputs:**
- Operating hours schedule
- Calendar view với giờ hoạt động

**Validations:**
- Giờ đóng cửa > Giờ mở cửa
- Không overlap với maintenance time

**Business Rules:**
- Default: 6 AM - 10 PM tất cả các ngày
- Có thể set khác nhau cho từng ngày
- Holiday schedule override regular schedule

---

### FR-COURT-003: Quản lý trạng thái sân
**Mô tả:** Real-time tracking trạng thái từng sân

**Court Status:**
- 🟢 **Available:** Sân trống, sẵn sàng booking
- 🔴 **Occupied:** Đang có khách chơi
- 🟡 **Reserved:** Đã được đặt (chưa đến giờ)
- ⚫ **Maintenance:** Đang bảo trì, không cho book
- 🔵 **Event:** Đang có sự kiện, giải đấu

**Inputs:**
- Chọn sân
- Chọn status
- Lý do (nếu Maintenance/Event)
- Thời gian start/end (nếu Maintenance/Event)

**Outputs:**
- Real-time dashboard với color-coded status
- Notification to staff khi status change
- Auto-update booking system (không cho book sân Maintenance)

**Auto Status Updates:**
- Booking start time → Occupied
- Booking end time → Available
- Check-in → Occupied
- Check-out → Available

---

### FR-COURT-004: Quản lý bảo trì
**Mô tả:** Schedule và track maintenance activities

**Inputs:**
- Chọn sân
- Loại bảo trì:
  - Định kỳ (weekly/monthly)
  - Sửa chữa đột xuất
- Mô tả công việc
- Scheduled date/time
- Duration estimate
- Assigned to (maintenance staff)
- Cost estimate

**Outputs:**
- Maintenance calendar
- Notification to assigned staff
- Sân tự động set status = Maintenance
- Không cho booking trong thời gian bảo trì

**Tracking:**
- Maintenance history
- Cost tracking
- Downtime analysis
- Recurring maintenance schedule

---

## 7.3 Module 2: Đặt Sân (FR-BOOKING)

*[Đã cover ở phần User Stories, nhưng ở đây chi tiết hơn về technical specs]*

### FR-BOOKING-001: Real-time availability check
**Mô tả:** Hiển thị real-time trạng thái sân trống/đã đặt

**Technical Specs:**
- WebSocket connection để update real-time
- Refresh interval: 5 seconds (fallback nếu WebSocket fail)
- Cache: Redis với TTL 10 seconds
- Database query optimization với indexing

**Outputs:**
- Calendar grid view (ngày × giờ)
- Court list view
- Availability heatmap

**Performance:**
- Query time < 100ms
- UI update < 200ms sau khi data change

---

### FR-BOOKING-002: Booking lock mechanism
**Mô tả:** Khi user đang booking, slot đó locked tạm thời để tránh double-booking

**Logic:**
1. User click vào slot → Slot locked for 10 minutes
2. Hiển thị cho other users: "Someone is booking..."
3. Nếu user complete booking → Locked permanently
4. Nếu user không complete trong 10 min → Unlock, available again

**Technical:**
- Redis-based distributed lock
- Lock key: `booking_lock:{court_id}:{date}:{time_slot}`
- TTL: 10 minutes

---

### FR-BOOKING-003: Conflict detection & resolution
**Mô tả:** Detect và prevent booking conflicts

**Conflict scenarios:**
1. **Same court, same time:** Không cho book
2. **Overlapping times:** Không cho book
3. **Court maintenance:** Không cho book
4. **Past time:** Không cho book
5. **Beyond advance booking limit:** Không cho book (ví dụ: chỉ book được trước 30 ngày)

**Resolution:**
- Show error message clear
- Suggest alternative time slots (nearest available)
- Suggest alternative courts (same type)

---

*[Tiếp tục các FR khác cho các modules còn lại...]*

---


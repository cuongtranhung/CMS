# UI MOCKUPS - MODULE 7: STAFF MANAGEMENT

## Overview
Staff Management module for managing employees across all roles with scheduling, attendance, performance tracking, and payroll.

**Target Roles**: Admin, Manager, Receptionist, Coach, Maintenance Staff
**Primary Users**: Venue Owners, Managers, HR Staff
**Key Features**: RBAC, Shift Management, GPS Attendance, KPI Tracking, Commission Calculation

---

## 1. STAFF DIRECTORY

### Layout: Table View with Filters

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  QUẢN LÝ NHÂN SỰ                                    [+ Thêm nhân viên]  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Tìm kiếm: [________________]  Vai trò: [Tất cả ▼]  Trạng thái: [Đang làm việc ▼] │
│  Chi nhánh: [Tất cả ▼]  [Tìm kiếm]                                        │
│                                                                             │
├─────────────────────────────────────────────────────────────────────────────┤
│  Tổng: 45 nhân viên  |  Đang làm: 38  |  Nghỉ việc: 7                      │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ☑  Ảnh    Họ và tên          Mã NV    Vai trò        Điện thoại    Trạng thái │
│  ─────────────────────────────────────────────────────────────────────────  │
│  ☑  [👤]  Nguyễn Văn An      NV001   Quản lý         0912345678    🟢 Đang làm │
│  ☐  [👤]  Trần Thị Bình       NV002   Lễ tân          0987654321    🟢 Đang làm │
│  ☐  [👤]  Lê Văn Cường        NV003   Huấn luyện viên 0901234567    🟢 Đang làm │
│  ☐  [👤]  Phạm Thị Dung       NV004   Lễ tân          0976543210    🟢 Đang làm │
│  ☐  [👤]  Hoàng Văn Em        NV005   Bảo trì         0965432109    🟢 Đang làm │
│  ☐  [👤]  Đỗ Thị Phương       NV006   Kế toán         0954321098    🟢 Đang làm │
│  ☐  [👤]  Vũ Văn Giang        NV007   Huấn luyện viên 0943210987    🔴 Nghỉ việc │
│  ☐  [👤]  Bùi Thị Hoa         NV008   Lễ tân          0932109876    🟢 Đang làm │
│                                                                             │
│  [< Trước]  Trang 1/6  [Tiếp >]                                            │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘

Actions Bar (on row hover):
  [👁 Xem] [✏ Sửa] [🗑 Xóa] [📊 Hiệu suất]
```

**Key Elements**:
- Search by name, phone, employee code
- Filter by role, status, branch
- Quick stats: Total, Active, Inactive
- Bulk actions: Delete, Export, Send notification
- Avatar thumbnails with status indicators
- Responsive table with horizontal scroll

---

## 2. ADD/EDIT STAFF FORM

### Layout: Multi-Step Form

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  THÊM NHÂN VIÊN MỚI                                        [✕ Đóng]         │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ●────────○────────○  Thông tin cá nhân  >  Vai trò & quyền  >  Lương & hợp đồng │
│                                                                             │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  THÔNG TIN CÁ NHÂN                                                          │
│                                                                             │
│  Ảnh đại diện:  [📷 Tải ảnh lên]  (Tối đa 2MB, JPG/PNG)                   │
│                                                                             │
│  Họ và tên: *    [_____________________________]                            │
│  Mã nhân viên:   [NV___] (Tự động)                                          │
│  Email:          [_____________________________]                            │
│  Điện thoại: *   [+84 |_________]  [✓ Xác thực OTP]                        │
│  Ngày sinh:      [DD/MM/YYYY 📅]                                            │
│  Giới tính:      ( ) Nam  ( ) Nữ  ( ) Khác                                 │
│  CCCD/CMND: *    [_____________________________]                            │
│  Địa chỉ:        [_____________________________]                            │
│                  [_____________________________]                            │
│  Tỉnh/Thành:     [Chọn tỉnh/thành ▼]                                       │
│  Quận/Huyện:     [Chọn quận/huyện ▼]                                       │
│                                                                             │
│  THÔNG TIN LIÊN HỆ KHẨN CẤP                                                 │
│  Người liên hệ:  [_____________________________]                            │
│  Điện thoại:     [+84 |_________]                                           │
│  Quan hệ:        [Chọn quan hệ ▼]                                          │
│                                                                             │
│                                  [Hủy]  [Tiếp tục >]                       │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘

Step 2: VAI TRÒ & QUYỀN
┌─────────────────────────────────────────────────────────────────────────────┐
│  Vai trò: *      [Chọn vai trò ▼]                                          │
│                  ( ) Quản lý  ( ) Lễ tân  ( ) Huấn luyện viên             │
│                  ( ) Bảo trì  ( ) Kế toán                                  │
│                                                                             │
│  Chi nhánh: *    [☑ Cụm sân Hà Nội]  [☐ Cụm sân Hồ Chí Minh]              │
│                                                                             │
│  Quyền truy cập:                                                            │
│  ☑ Xem danh sách đặt sân                                                    │
│  ☑ Tạo/sửa đặt sân                                                          │
│  ☐ Hủy đặt sân                                                              │
│  ☑ Xem danh sách khách hàng                                                 │
│  ☐ Xem báo cáo doanh thu                                                    │
│  ☐ Quản lý nhân viên                                                        │
│  ☐ Cài đặt hệ thống                                                         │
│                                                                             │
│  [< Quay lại]                                [Hủy]  [Tiếp tục >]          │
└─────────────────────────────────────────────────────────────────────────────┘

Step 3: LƯƠNG & HỢP ĐỒNG
┌─────────────────────────────────────────────────────────────────────────────┐
│  Loại hợp đồng: *   ( ) Toàn thời gian  ( ) Bán thời gian  ( ) Thử việc   │
│  Ngày vào làm: *    [DD/MM/YYYY 📅]                                        │
│  Ngày kết thúc:     [DD/MM/YYYY 📅]  (Để trống nếu không xác định)        │
│                                                                             │
│  LƯƠNG CƠ BẢN                                                               │
│  Mức lương: *       [_____________] VNĐ/tháng                               │
│  Phụ cấp:           [_____________] VNĐ/tháng                               │
│  Thưởng KPI:        [☑] Có  [_____]% doanh thu/hiệu suất                  │
│                                                                             │
│  HOA HỒNG (nếu có)                                                          │
│  Loại hoa hồng:     ( ) % trên doanh thu  ( ) % trên booking  ( ) Cố định │
│  Tỷ lệ hoa hồng:    [____]%                                                │
│  Áp dụng cho:       [☑ Đặt sân] [☑ Bán hàng] [☐ Membership]                │
│                                                                             │
│  THÔNG TIN NGÂN HÀNG                                                        │
│  Tên ngân hàng:     [Chọn ngân hàng ▼]                                     │
│  Số tài khoản:      [_____________________________]                         │
│  Chủ tài khoản:     [_____________________________]                         │
│                                                                             │
│  [< Quay lại]                                [Hủy]  [💾 Lưu nhân viên]    │
└─────────────────────────────────────────────────────────────────────────────┘
```

**Validation Rules**:
- Required fields: Name, Phone, CCCD, Role, Branch, Salary
- Phone OTP verification for security
- Auto-generate employee code (NV001, NV002...)
- Image upload with preview
- Permission checkboxes based on role template

---

## 3. STAFF PROFILE & PERMISSIONS

### Layout: Tabbed Profile View

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  [← Quay lại DS]                                         [✏ Chỉnh sửa]     │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  [👤 Ảnh]     NGUYỄN VĂN AN                                                │
│   200x200      Mã NV: NV001  |  Quản lý  |  🟢 Đang làm việc              │
│                Chi nhánh: Cụm sân Hà Nội                                    │
│                Email: an.nguyen@911sd.vn  |  ☎ 0912-345-678                │
│                                                                             │
├─────────────────────────────────────────────────────────────────────────────┤
│  [Thông tin] [Ca làm] [Hiệu suất] [Lịch sử]                                │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  THÔNG TIN CÁ NHÂN                                                          │
│  ─────────────────                                                          │
│  Ngày sinh:          15/03/1990 (34 tuổi)                                  │
│  Giới tính:          Nam                                                    │
│  CCCD:               001234567890                                           │
│  Địa chỉ:            123 Nguyễn Trãi, Thanh Xuân, Hà Nội                   │
│                                                                             │
│  LIÊN HỆ KHẨN CẤP                                                           │
│  ─────────────────                                                          │
│  Người liên hệ:      Trần Thị Bình                                          │
│  Điện thoại:         0987-654-321                                           │
│  Quan hệ:            Vợ                                                     │
│                                                                             │
│  THÔNG TIN CÔNG VIỆC                                                        │
│  ─────────────────                                                          │
│  Vai trò:            Quản lý                                                │
│  Chi nhánh:          Cụm sân Hà Nội                                         │
│  Loại hợp đồng:      Toàn thời gian                                         │
│  Ngày vào làm:       01/01/2023                                             │
│  Thâm niên:          1 năm 10 tháng                                         │
│                                                                             │
│  LƯƠNG & HOA HỒNG                                                           │
│  ─────────────────                                                          │
│  Lương cơ bản:       15,000,000 VNĐ/tháng                                  │
│  Phụ cấp:            2,000,000 VNĐ/tháng                                   │
│  Hoa hồng:           5% trên doanh thu booking                              │
│  Ngân hàng:          Vietcombank - 1234567890                               │
│  Chủ TK:             Nguyễn Văn An                                          │
│                                                                             │
│  QUYỀN TRUY CẬP                                                             │
│  ─────────────────                                                          │
│  ✓ Xem danh sách đặt sán  ✓ Tạo/sửa đặt sân    ✓ Hủy đặt sân             │
│  ✓ Xem khách hàng         ✓ Xem báo cáo        ✓ Quản lý nhân viên        │
│  ✓ Cài đặt hệ thống       ✗ Xóa dữ liệu        ✗ Quản lý tài chính       │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

**Tabs**:
1. **Thông tin**: Personal details, contact, employment info
2. **Ca làm**: Shift schedule, time-off history
3. **Hiệu suất**: KPIs, attendance, performance metrics
4. **Lịch sử**: Activity log, changes, notes

---

## 4. ROLE & PERMISSION MATRIX

### Layout: Matrix Table

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  MA TRẬN VAI TRÒ & QUYỀN                                 [+ Tạo vai trò]   │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Quyền \ Vai trò         Admin  Quản lý  Lễ tân  HLV  Bảo trì  Kế toán    │
│  ─────────────────────────────────────────────────────────────────────────  │
│  QUẢN LÝ SÂN                                                                │
│    Xem danh sách sân      ✓       ✓       ✓      ✓      ✓       ✓         │
│    Thêm/sửa thông tin     ✓       ✓       ✗      ✗      ✓       ✗         │
│    Xóa sân                ✓       ✓       ✗      ✗      ✗       ✗         │
│                                                                             │
│  ĐặT SÂN & LỊCH                                                            │
│    Xem lịch đặt           ✓       ✓       ✓      ✓      ✓       ✓         │
│    Tạo booking            ✓       ✓       ✓      ✓      ✗       ✗         │
│    Sửa booking            ✓       ✓       ✓      ✗      ✗       ✗         │
│    Hủy booking            ✓       ✓       ⚠      ✗      ✗       ✗         │
│    Xem lịch sử            ✓       ✓       ✓      ✓      ✗       ✓         │
│                                                                             │
│  KHÁCH HÀNG                                                                 │
│    Xem danh sách          ✓       ✓       ✓      ✓      ✗       ✓         │
│    Thêm/sửa KH            ✓       ✓       ✓      ✗      ✗       ✗         │
│    Xóa KH                 ✓       ⚠       ✗      ✗      ✗       ✗         │
│    Xuất dữ liệu           ✓       ✓       ✗      ✗      ✗       ✓         │
│                                                                             │
│  THANH TOÁN                                                                 │
│    Xem giao dịch          ✓       ✓       ✓      ✗      ✗       ✓         │
│    Tạo thanh toán         ✓       ✓       ✓      ✗      ✗       ✓         │
│    Hoàn tiền              ✓       ✓       ⚠      ✗      ✗       ✓         │
│    Xem báo cáo DT         ✓       ✓       ✗      ✗      ✗       ✓         │
│                                                                             │
│  NHÂN SỰ                                                                    │
│    Xem danh sách NV       ✓       ✓       ✗      ✗      ✗       ✗         │
│    Thêm/sửa NV            ✓       ✓       ✗      ✗      ✗       ✗         │
│    Xóa NV                 ✓       ⚠       ✗      ✗      ✗       ✗         │
│    Xem bảng lương         ✓       ✓       ✗      ✗      ✗       ✓         │
│                                                                             │
│  HỆ THỐNG                                                                   │
│    Cài đặt chung          ✓       ⚠       ✗      ✗      ✗       ✗         │
│    Sao lưu dữ liệu        ✓       ✗       ✗      ✗      ✗       ✗         │
│    Xem audit log          ✓       ✓       ✗      ✗      ✗       ✗         │
│                                                                             │
│  Chú thích: ✓ Có quyền  |  ✗ Không có  |  ⚠ Yêu cầu phê duyệt             │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

**Role Descriptions**:
- **Admin**: Full system access
- **Quản lý**: Manage operations, view reports
- **Lễ tân**: Handle bookings, payments, customers
- **Huấn luyện viên**: View schedules, customer info
- **Bảo trì**: Manage court status, maintenance
- **Kế toán**: Financial reports, payroll

---

## 5. SHIFT SCHEDULE CALENDAR (DRAG-DROP)

### Layout: Weekly Calendar with Drag-Drop

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  LỊCH LÀM VIỆC                Chi nhánh: [Cụm sân Hà Nội ▼]                │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  [< Tuần trước]  Tuần 04/11 - 10/11/2025  [Tuần sau >]  [📅 Hôm nay]      │
│                                                                             │
│  Nhân viên: [Tất cả ▼]  Ca: [Tất cả ▼]  [+ Tạo ca mới]  [💾 Lưu]          │
│                                                                             │
├─────────────────────────────────────────────────────────────────────────────┤
│  Nhân viên        │ T2 04/11│ T3 05/11│ T4 06/11│ T5 07/11│ T6 08/11│ T7 │ CN │
│  ─────────────────┼─────────┼─────────┼─────────┼─────────┼─────────┼────┼────┤
│  Nguyễn V. An     │[  CA1  ]│[  CA1  ]│[  CA1  ]│[  CA1  ]│[  CA1  ]│    │    │
│  (Quản lý)        │ 8h-17h  │ 8h-17h  │ 8h-17h  │ 8h-17h  │ 8h-17h  │    │    │
│  ─────────────────┼─────────┼─────────┼─────────┼─────────┼─────────┼────┼────┤
│  Trần T. Bình     │[  CA2  ]│[  CA2  ]│[  OFF  ]│[  CA2  ]│[  CA2  ]│CA2 │    │
│  (Lễ tân)         │13h-22h  │13h-22h  │         │13h-22h  │13h-22h  │13h │    │
│  ─────────────────┼─────────┼─────────┼─────────┼─────────┼─────────┼────┼────┤
│  Lê V. Cường      │[  CA1  ]│[  CA1  ]│[  CA1  ]│         │[  CA1  ]│    │CA1 │
│  (HLV)            │ 8h-17h  │ 8h-17h  │ 8h-17h  │         │ 8h-17h  │    │8h  │
│  ─────────────────┼─────────┼─────────┼─────────┼─────────┼─────────┼────┼────┤
│  Phạm T. Dung     │[  CA3  ]│[  CA3  ]│[  CA3  ]│[  CA3  ]│[  CA3  ]│    │    │
│  (Lễ tân)         │ 6h-14h  │ 6h-14h  │ 6h-14h  │ 6h-14h  │ 6h-14h  │    │    │
│  ─────────────────┼─────────┼─────────┼─────────┼─────────┼─────────┼────┼────┤
│  Hoàng V. Em      │[  CA1  ]│         │[  CA1  ]│[  CA1  ]│[  CA1  ]│CA1 │    │
│  (Bảo trì)        │ 8h-17h  │         │ 8h-17h  │ 8h-17h  │ 8h-17h  │8h  │    │
│  ─────────────────┼─────────┼─────────┼─────────┼─────────┼─────────┼────┼────┤
│                                                                             │
│  Tổng giờ: 152h  |  Tổng ca: 28  |  Nghỉ phép: 3 ngày                      │
│                                                                             │
│  Shift Legend:                                                              │
│  [  CA1  ] 8h-17h Sáng    [  CA2  ] 13h-22h Chiều    [  CA3  ] 6h-14h Sớm │
│  [  OFF  ] Nghỉ phép      [      ] Chưa phân ca                            │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘

Drag-Drop Interaction:
  - Drag shift blocks to assign/reassign
  - Right-click for options: Copy, Paste, Delete, Swap
  - Color coding: CA1 (blue), CA2 (orange), CA3 (green), OFF (gray)
  - Hover to see shift details
  - Click to edit individual shift
```

**Features**:
- Drag-and-drop shift assignment
- Auto-conflict detection (overlapping shifts)
- Copy/paste shifts across days/weeks
- Bulk operations: Fill week, Fill month
- Export to PDF/Excel
- Send notifications to staff

---

## 6. CREATE SHIFT TEMPLATE

### Layout: Template Builder Form

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  TẠO MẪU CA LÀM VIỆC                                      [✕ Đóng]         │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Tên mẫu: *      [_____________________________]                            │
│                  Ví dụ: "Ca sáng lễ tân", "Ca chiều huấn luyện viên"      │
│                                                                             │
│  Mô tả:          [_____________________________]                            │
│                  [_____________________________]                            │
│                                                                             │
│  THỜI GIAN                                                                  │
│  ─────────────                                                              │
│  Giờ bắt đầu: *  [08] : [00]  [AM ▼]                                       │
│  Giờ kết thúc: * [17] : [00]  [PM ▼]                                       │
│  Tổng giờ:       9 giờ                                                      │
│                                                                             │
│  NGÀY LÀM VIỆC                                                              │
│  ─────────────                                                              │
│  [☑] Thứ 2   [☑] Thứ 3   [☑] Thứ 4   [☑] Thứ 5   [☑] Thứ 6               │
│  [☐] Thứ 7   [☐] Chủ nhật                                                  │
│                                                                             │
│  VAI TRÒ ÁP DỤNG                                                            │
│  ─────────────                                                              │
│  [☑] Quản lý              [☑] Lễ tán                                       │
│  [☐] Huấn luyện viên      [☐] Bảo trì                                      │
│  [☐] Kế toán                                                                │
│                                                                             │
│  MÀU SẮC HIỂN THỊ                                                           │
│  ─────────────                                                              │
│  [🔵 Xanh]  [🟠 Cam]  [🟢 Xanh lá]  [🔴 Đỏ]  [🟡 Vàng]  [⚫ Tùy chỉnh]   │
│                                                                             │
│  CÀI ĐẶT BỔ SUNG                                                            │
│  ─────────────                                                              │
│  [☐] Cho phép overtime                                                      │
│  [☑] Yêu cầu check-in GPS                                                   │
│  [☑] Thông báo trước 1 giờ                                                  │
│  [☐] Tự động áp dụng cho nhân viên mới                                      │
│                                                                             │
│  PREVIEW                                                                    │
│  ┌──────────────────────┐                                                  │
│  │[  CA SÁN  ]         │                                                  │
│  │    8h-17h           │  Mẫu này sẽ hiển thị như vậy trong lịch          │
│  └──────────────────────┘                                                  │
│                                                                             │
│                                  [Hủy]  [💾 Lưu mẫu]                       │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

**Pre-defined Templates**:
- CA1 Sáng (8h-17h)
- CA2 Chiều (13h-22h)
- CA3 Sớm (6h-14h)
- CA4 Tối (17h-23h)
- CA5 Full day (8h-20h)

---

## 7. SHIFT ASSIGNMENT INTERFACE

### Layout: Quick Assignment Modal

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  PHÂN CA NHANH                                            [✕ Đóng]         │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Ngày/Tuần:      ( ) Ngày đơn  (●) Tuần  ( ) Tháng                         │
│                  [04/11/2025] đến [10/11/2025] 📅                          │
│                                                                             │
│  Chọn nhân viên: [_____________________________] 🔍                         │
│                  [☑] Nguyễn Văn An (Quản lý)                                │
│                  [☑] Trần Thị Bình (Lễ tân)                                 │
│                  [☐] Lê Văn Cường (HLV)                                     │
│                  [☐] Phạm Thị Dung (Lễ tân)                                 │
│                  [☐] Hoàng Văn Em (Bảo trì)                                 │
│                                                                             │
│  Chọn mẫu ca:    [CA1 - Ca sáng 8h-17h ▼]                                  │
│                                                                             │
│  Áp dụng cho:    [☑ T2] [☑ T3] [☑ T4] [☑ T5] [☑ T6] [☐ T7] [☐ CN]         │
│                                                                             │
│  CÀI ĐẶT                                                                    │
│  ─────────────                                                              │
│  [☑] Kiểm tra xung đột lịch                                                 │
│  [☑] Gửi thông báo cho nhân viên                                            │
│  [☐] Ghi đè lịch cũ nếu trùng                                               │
│                                                                             │
│  PREVIEW: 2 nhân viên × 5 ngày = 10 ca làm việc                            │
│                                                                             │
│  ⚠ Phát hiện xung đột:                                                      │
│    - Nguyễn Văn An: Đã có ca ngày 06/11 (8h-12h)                           │
│                                                                             │
│                                  [Hủy]  [✓ Xác nhận phân ca]               │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

**Features**:
- Bulk assignment for multiple staff
- Date range selection
- Conflict detection
- Auto-notification
- Copy from previous week/month

---

## 8. TIME-OFF REQUEST MANAGEMENT

### Layout: Request List + Approval Form

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  QUẢN LÝ NGHỈ PHÉP                                                         │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  [Chờ duyệt (5)] [Đã duyệt (12)] [Từ chối (2)] [Tất cả (19)]              │
│                                                                             │
│  Lọc: Tháng [11/2025 ▼]  Loại [Tất cả ▼]  Nhân viên [Tất cả ▼]            │
│                                                                             │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  🔔 Nhân viên          Loại nghỉ        Từ ngày     Đến ngày  Ngày  Trạng thái │
│  ──────────────────────────────────────────────────────────────────────────  │
│  👤 Trần Thị Bình     Nghỉ phép         06/11/25   06/11/25   1     🟡 Chờ  │
│     (Lễ tân)          Lý do: Việc gia đình                         [Duyệt]  │
│  ──────────────────────────────────────────────────────────────────────────  │
│  👤 Lê Văn Cường      Nghỉ ốm           05/11/25   07/11/25   3     🟡 Chờ  │
│     (HLV)             Lý do: Cảm cúm, có giấy bác sĩ              [Duyệt]  │
│  ──────────────────────────────────────────────────────────────────────────  │
│  👤 Hoàng Văn Em      Nghỉ không lương  08/11/25   09/11/25   2     🟡 Chờ  │
│     (Bảo trì)         Lý do: Du lịch                               [Duyệt]  │
│  ──────────────────────────────────────────────────────────────────────────  │
│  👤 Phạm Thị Dung     Nghỉ phép         04/11/25   04/11/25   1     🟢 Duyệt│
│     (Lễ tân)          Người duyệt: Nguyễn Văn An (03/11 14:30)            │
│  ──────────────────────────────────────────────────────────────────────────  │
│  👤 Bùi Thị Hoa       Nghỉ thai sản     01/12/25   01/03/26   90    🔴 Từ chối│
│     (Lễ tân)          Lý do từ chối: Cần bổ sung giấy tờ                  │
│  ──────────────────────────────────────────────────────────────────────────  │
│                                                                             │
│  [< Trước]  Trang 1/4  [Tiếp >]                                            │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘

Approval Modal:
┌─────────────────────────────────────────────────────────────────────────────┐
│  DUYỆT NGHỈ PHÉP                                          [✕ Đóng]         │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Nhân viên:      Trần Thị Bình (NV002 - Lễ tân)                            │
│  Loại nghỉ:      Nghỉ phép (Có lương)                                      │
│  Thời gian:      06/11/2025 (1 ngày)                                        │
│  Lý do:          Việc gia đình cần giải quyết gấp                          │
│  Ngày phép còn:  12 ngày / 15 ngày/năm                                      │
│                                                                             │
│  ⚠ Ảnh hưởng lịch làm việc:                                                 │
│    - Ca chiều 06/11 (13h-22h) sẽ trống                                      │
│    - Đề xuất: Hoán đổi ca với Phạm Thị Dung                                │
│                                                                             │
│  Quyết định:     (●) Chấp nhận  ( ) Từ chối                                │
│  Ghi chú:        [_____________________________]                            │
│                                                                             │
│                                  [Hủy]  [✓ Xác nhận]                       │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

**Leave Types**:
- Nghỉ phép (Annual leave) - 15 days/year
- Nghỉ ốm (Sick leave) - With doctor's note
- Nghỉ không lương (Unpaid leave)
- Nghỉ thai sản (Maternity leave) - 6 months
- Nghỉ lễ (Public holidays)

---

## 9. ATTENDANCE TRACKING (GPS)

### Layout: Daily Attendance Dashboard

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  CHẤM CÔNG                                                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Ngày: [10/11/2025 📅]  Chi nhánh: [Cụm sân Hà Nội ▼]  [📥 Xuất Excel]    │
│                                                                             │
│  Tổng: 8 NV  |  Đã check-in: 6  |  Muộn: 1  |  Vắng: 1                     │
│                                                                             │
├─────────────────────────────────────────────────────────────────────────────┤
│  Nhân viên         Ca làm     Check-in  Check-out  Giờ làm  GPS    Trạng thái │
│  ────────────────────────────────────────────────────────────────────────  │
│  Nguyễn V. An      8h-17h     07:55     17:10      9h15'    ✓      🟢 Đúng giờ│
│  (Quản lý)                    📍 21.0227, 105.8194                          │
│  ────────────────────────────────────────────────────────────────────────  │
│  Trần T. Bình      13h-22h    13:15     -          -        ✓      🟡 Muộn  │
│  (Lễ tân)                     📍 21.0228, 105.8195         [Check-out]     │
│  ────────────────────────────────────────────────────────────────────────  │
│  Lê V. Cường       8h-17h     08:05     16:50      8h45'    ✓      🟢 Đúng giờ│
│  (HLV)                        📍 21.0226, 105.8193                          │
│  ────────────────────────────────────────────────────────────────────────  │
│  Phạm T. Dung      6h-14h     05:50     13:55      8h05'    ✓      🟢 Đúng giờ│
│  (Lễ tân)                     📍 21.0227, 105.8196                          │
│  ────────────────────────────────────────────────────────────────────────  │
│  Hoàng V. Em       8h-17h     -         -          -        -      🔴 Vắng  │
│  (Bảo trì)                                                  [Xin nghỉ]     │
│  ────────────────────────────────────────────────────────────────────────  │
│  Đỗ T. Phương      8h-17h     08:00     17:05      9h05'    ✓      🟢 Đúng giờ│
│  (Kế toán)                    📍 21.0225, 105.8192                          │
│  ────────────────────────────────────────────────────────────────────────  │
│  Bùi T. Hoa        13h-22h    12:55     21:50      8h55'    ✓      🟢 Đúng giờ│
│  (Lễ tân)                     📍 21.0229, 105.8197                          │
│  ────────────────────────────────────────────────────────────────────────  │
│                                                                             │
│  Statistics:                                                                │
│    Đúng giờ: 5  |  Muộn: 1 (15 phút)  |  Về sớm: 1 (10 phút)  |  Vắng: 1  │
│    Tổng giờ làm: 53 giờ 10 phút                                            │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘

GPS Verification:
  ✓ Green: Within 100m of venue
  ⚠ Yellow: 100-500m (warning)
  ✗ Red: >500m (invalid)
```

**Features**:
- Real-time GPS tracking
- Geofencing (100m radius)
- Late/early warnings
- Overtime calculation
- Export to payroll

---

## 10. CHECK-IN/CHECK-OUT INTERFACE

### Layout: Mobile-Optimized Check-in Screen

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          CHẤM CÔNG                                          │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│                         [👤 Ảnh NV]                                         │
│                          200x200                                            │
│                                                                             │
│                     NGUYỄN VĂN AN                                           │
│                    NV001 - Quản lý                                          │
│                                                                             │
│  ───────────────────────────────────────────────────────────────────────── │
│                                                                             │
│  📅  Thứ Hai, 10/11/2025                                                    │
│  🕐  07:55 AM                                                               │
│  📍  Cụm sân Hà Nội                                                         │
│      21.0227, 105.8194 (5m từ cụm sân)                                     │
│                                                                             │
│  Ca làm việc hôm nay:                                                       │
│  ⏰  CA1: 8:00 - 17:00 (9 giờ)                                              │
│                                                                             │
│  ───────────────────────────────────────────────────────────────────────── │
│                                                                             │
│  Trạng thái: Chưa check-in                                                  │
│                                                                             │
│              [        CHECK-IN        ]                                     │
│               (Chạm để chấm công vào)                                       │
│                                                                             │
│  ───────────────────────────────────────────────────────────────────────── │
│                                                                             │
│  Lịch sử chấm công hôm nay:                                                 │
│    - Check-in: Chưa có                                                      │
│    - Check-out: Chưa có                                                     │
│                                                                             │
│  Ghi chú: [_________________________________]                               │
│           (Ví dụ: Đi muộn do kẹt xe...)                                    │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘

After Check-In:
┌─────────────────────────────────────────────────────────────────────────────┐
│                     ✓ CHECK-IN THÀNH CÔNG                                   │
│                                                                             │
│                         [👤 Ảnh NV]                                         │
│                                                                             │
│                     NGUYỄN VĂN AN                                           │
│                    NV001 - Quản lý                                          │
│                                                                             │
│  ───────────────────────────────────────────────────────────────────────── │
│                                                                             │
│  Check-in:   07:55 AM  (Đúng giờ ✓)                                         │
│  Ca làm:     8:00 - 17:00                                                   │
│  Địa điểm:   📍 Cụm sân Hà Nội                                              │
│                                                                             │
│  Giờ làm việc còn lại: 9 giờ 05 phút                                        │
│  Dự kiến check-out: 17:00                                                   │
│                                                                             │
│              [       CHECK-OUT       ]                                      │
│               (Khi kết thúc ca làm)                                         │
│                                                                             │
│  ───────────────────────────────────────────────────────────────────────── │
│                                                                             │
│  [Xem lịch sử]  [Xin nghỉ phép]  [Báo cáo vấn đề]                          │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

**Mobile Features**:
- Face ID / Touch ID support
- GPS auto-detection
- Offline mode (sync later)
- Push notifications for reminders
- Photo capture for verification

---

## 11. PERFORMANCE DASHBOARD

### Layout: KPI Overview Dashboard

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  HIỆU SUẤT NHÂN VIÊN - NGUYỄN VĂN AN                                       │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Kỳ đánh giá: [Tháng 11/2025 ▼]  So sánh: [Tháng 10/2025 ▼]              │
│                                                                             │
├───────────────┬───────────────┬───────────────┬───────────────┬──────────┤
│               │               │               │               │          │
│  🎯 KPI CHUNG │  📊 HIỆU SUẤT │  💰 HOA HỒNG  │  ⏱ THỜI GIAN │  ⭐ ĐÁNH GIÁ│
│      85%      │      92%      │   2.5 triệu   │    180h       │   4.5/5  │
│   ▲ +5%       │   ▲ +8%       │   ▲ +500k     │   = 0h        │  ▲ +0.2  │
│               │               │               │               │          │
├───────────────┴───────────────┴───────────────┴───────────────┴──────────┤
│                                                                             │
│  CHỈ SỐ HIỆU SUẤT CHI TIẾT                                                  │
│  ─────────────────────────────                                              │
│                                                                             │
│  Doanh thu quản lý:      50,000,000 VNĐ  [████████░░] 80%  (Mục tiêu: 62.5M)│
│  Booking xử lý:          125 booking      [██████████] 100% (Mục tiêu: 100) │
│  Khách hàng mới:         15 khách hàng    [███████░░░] 75%  (Mục tiêu: 20)  │
│  Tỷ lệ hủy booking:      5%               [██████████] Tốt  (Tiêu chuẩn: <10%)│
│  Đánh giá khách hàng:    4.5/5 ⭐         [█████████░] 90%                  │
│                                                                             │
│  CHẤM CÔNG                                                                  │
│  ─────────────                                                              │
│  Ngày làm việc:          22 ngày                                            │
│  Ngày đi muộn:           1 ngày (4.5%)                                      │
│  Ngày về sớm:            0 ngày                                             │
│  Tổng giờ làm:           180 giờ                                            │
│  Giờ làm thêm:           8 giờ                                              │
│                                                                             │
│  KỸ NĂNG & NĂNG LỰC                                                         │
│  ─────────────────────                                                      │
│  Quản lý đội nhóm:       [████████░░] 80%                                   │
│  Kỹ năng giao tiếp:      [█████████░] 90%                                   │
│  Giải quyết vấn đề:      [████████░░] 85%                                   │
│  Sử dụng hệ thống:       [██████████] 95%                                   │
│                                                                             │
│  BIỂU ĐỒ HIỆU SUẤT THEO THÁNG                                               │
│  ─────────────────────────────────                                          │
│  100% ┤                           ●                                         │
│   90% ┤                       ●       ●                                     │
│   80% ┤           ●       ●               ●                                 │
│   70% ┤       ●                                                             │
│   60% ┤   ●                                                                 │
│       └───┴───┴───┴───┴───┴───┴───┴───┴───┴───┴                            │
│         T1  T2  T3  T4  T5  T6  T7  T8  T9 T10 T11                          │
│                                                                             │
│  NHẬN XÉT CỦA QUẢN LÝ                                                       │
│  ─────────────────────                                                      │
│  "An đã thể hiện kỹ năng quản lý tốt trong tháng này. Doanh thu tăng       │
│  trưởng ổn định, tỷ lệ hủy booking giảm. Cần cải thiện việc tuyển dụng     │
│  khách hàng mới để đạt KPI 100%."                                           │
│                                                                             │
│  Người đánh giá: Trần Văn B (Giám đốc)  |  Ngày: 01/12/2025                │
│                                                                             │
│                          [📥 Xuất PDF]  [✏ Chỉnh sửa đánh giá]            │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

**KPI Categories**:
- Revenue targets
- Booking volume
- Customer acquisition
- Customer satisfaction
- Attendance rate
- Skills & competencies

---

## 12. KPI TRACKING SCREEN

### Layout: KPI Setup & Tracking Table

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  THEO DÕI KPI                                            [+ Thêm KPI mới]   │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Kỳ: [Tháng 11/2025 ▼]  Vai trò: [Tất cả ▼]  Chi nhánh: [HN ▼]            │
│                                                                             │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  KPI              Nhân viên      Mục tiêu    Thực tế    Hoàn thành  Trạng thái │
│  ───────────────────────────────────────────────────────────────────────── │
│  Doanh thu        Nguyễn V. An   62.5M       50M        80%         🟡 Chưa đạt│
│                   Trần T. Bình   30M         28M        93%         🟡 Chưa đạt│
│                   Lê V. Cường    25M         27M        108%        🟢 Đạt    │
│  ───────────────────────────────────────────────────────────────────────── │
│  Booking xử lý    Nguyễn V. An   100         125        125%        🟢 Vượt   │
│                   Trần T. Bình   150         155        103%        🟢 Đạt    │
│                   Phạm T. Dung   150         142        95%         🟡 Chưa đạt│
│  ───────────────────────────────────────────────────────────────────────── │
│  Khách hàng mới   Nguyễn V. An   20          15         75%         🟡 Chưa đạt│
│                   Trần T. Bình   15          18         120%        🟢 Vượt   │
│  ───────────────────────────────────────────────────────────────────────── │
│  Đánh giá KH      Lê V. Cường    4.5/5       4.7/5      104%        🟢 Đạt    │
│                   Bùi T. Hoa     4.5/5       4.3/5      96%         🟡 Chưa đạt│
│  ───────────────────────────────────────────────────────────────────────── │
│  Chấm công        Tất cả         95%         96%        101%        🟢 Đạt    │
│  ───────────────────────────────────────────────────────────────────────── │
│                                                                             │
│  Tổng quan:  Đạt KPI: 8/15 (53%)  |  Vượt KPI: 3/15 (20%)  |  Chưa đạt: 4/15 │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘

Add KPI Modal:
┌─────────────────────────────────────────────────────────────────────────────┐
│  THÊM KPI MỚI                                             [✕ Đóng]         │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Tên KPI: *      [_____________________________]                            │
│                  Ví dụ: "Doanh thu", "Số booking", "Đánh giá khách hàng"  │
│                                                                             │
│  Loại KPI:       ( ) Số tiền  (●) Số lượng  ( ) Tỷ lệ %  ( ) Điểm số      │
│                                                                             │
│  Áp dụng cho:    [Chọn vai trò ▼]                                          │
│                  [☑ Quản lý] [☑ Lễ tân] [☐ HLV]                            │
│                                                                             │
│  Kỳ đánh giá:    ( ) Tháng  ( ) Quý  ( ) Năm                               │
│                                                                             │
│  Mục tiêu:       [_____________]  (Đơn vị: booking)                        │
│                                                                             │
│  Trọng số:       [____]%  (Trong tổng KPI)                                 │
│                                                                             │
│  Cách tính:      ( ) Tự động từ hệ thống                                    │
│                  ( ) Nhập thủ công hàng tháng                               │
│                                                                             │
│  Thưởng:         [☑] Có thưởng khi đạt/vượt KPI                            │
│                  Đạt 100%: [______]%  |  Vượt 120%: [______]%              │
│                                                                             │
│                                  [Hủy]  [💾 Lưu KPI]                       │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

**Common KPIs**:
- Revenue generated
- Bookings processed
- New customers acquired
- Customer satisfaction score
- Attendance rate
- Upsell/cross-sell ratio

---

## 13. COMMISSION CALCULATION

### Layout: Commission Report Table

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  BÁO CÁO HOA HỒNG                                        [📥 Xuất Excel]    │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Tháng: [11/2025 ▼]  Chi nhánh: [Cụm sân Hà Nội ▼]                        │
│                                                                             │
│  Tổng hoa hồng: 12,500,000 VNĐ  (Từ doanh thu: 250,000,000 VNĐ)           │
│                                                                             │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Nhân viên         Vai trò    DT cá nhân  Tỷ lệ  Hoa hồng    Thưởng    Tổng │
│  ─────────────────────────────────────────────────────────────────────────  │
│  Nguyễn V. An      Quản lý    50,000,000  5%     2,500,000   500,000  3,000,000│
│                    📊 125 booking, KPI 85%                   [Chi tiết]    │
│  ─────────────────────────────────────────────────────────────────────────  │
│  Trần T. Bình      Lễ tân     28,000,000  4%     1,120,000   0        1,120,000│
│                    📊 155 booking, KPI 93%                   [Chi tiết]    │
│  ─────────────────────────────────────────────────────────────────────────  │
│  Lê V. Cường       HLV        27,000,000  6%     1,620,000   300,000  1,920,000│
│                    📊 35 học viên, KPI 108%                  [Chi tiết]    │
│  ─────────────────────────────────────────────────────────────────────────  │
│  Phạm T. Dung      Lễ tân     30,000,000  4%     1,200,000   0        1,200,000│
│                    📊 142 booking, KPI 95%                   [Chi tiết]    │
│  ─────────────────────────────────────────────────────────────────────────  │
│  Bùi T. Hoa        Lễ tân     25,000,000  4%     1,000,000   200,000  1,200,000│
│                    📊 130 booking, 5 membership  [Chi tiết]                │
│  ─────────────────────────────────────────────────────────────────────────  │
│                                                                             │
│  Tổng cộng:                   160,000,000        7,440,000  1,000,000  8,440,000│
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘

Commission Detail Modal:
┌─────────────────────────────────────────────────────────────────────────────┐
│  CHI TIẾT HOA HỒNG - NGUYỄN VĂN AN                        [✕ Đóng]         │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Tháng 11/2025  |  Tổng hoa hồng: 3,000,000 VNĐ                            │
│                                                                             │
│  DOANH THU THEO LOẠI                                                        │
│  ─────────────────────                                                      │
│  Đặt sân:            45,000,000 VNĐ  ×  5%  =  2,250,000 VNĐ               │
│    - 120 booking lẻ: 40,000,000 VNĐ                                        │
│    - 5 booking nhóm:  5,000,000 VNĐ                                        │
│                                                                             │
│  Bán hàng:            3,000,000 VNĐ  ×  3%  =     90,000 VNĐ               │
│    - Vợt: 2,000,000 VNĐ                                                    │
│    - Giày: 1,000,000 VNĐ                                                   │
│                                                                             │
│  Membership:          2,000,000 VNĐ  ×  8%  =    160,000 VNĐ               │
│    - 2 gói tháng                                                            │
│                                                                             │
│  THƯỞNG KPI                                                                 │
│  ────────────                                                               │
│  Đạt KPI 85%:                              =    500,000 VNĐ                │
│    - Doanh thu: 80% (chưa đạt)                                              │
│    - Booking: 125% (vượt)                                                   │
│    - KH mới: 75% (chưa đạt)                                                 │
│                                                                             │
│  ═══════════════════════════════════════════════════════                   │
│  TỔNG HOA HỒNG:                            =  3,000,000 VNĐ                │
│                                                                             │
│  Lịch sử thanh toán:                                                        │
│    - Tháng 10/2025: 2,800,000 VNĐ (Đã chi trả 05/11/2025)                 │
│    - Tháng 09/2025: 3,200,000 VNĐ (Đã chi trả 05/10/2025)                 │
│                                                                             │
│                                  [In phiếu]  [Đóng]                        │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

**Commission Rules**:
- Booking: 4-5% of revenue
- Retail sales: 3% of sales
- Membership: 8% of subscription
- Coaching: 6% per student
- Bonus for exceeding KPI targets

---

## 14. PAYROLL SUMMARY

### Layout: Monthly Payroll Dashboard

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  BẢNG LƯƠNG THÁNG 11/2025                                [💾 Lưu] [📥 Xuất] │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Chi nhánh: [Cụm sân Hà Nội ▼]  Trạng thái: [Chưa chốt ▼]                 │
│                                                                             │
│  Tổng quỹ lương: 152,440,000 VNĐ                                           │
│    - Lương cơ bản: 120,000,000 VNĐ                                         │
│    - Phụ cấp:       15,000,000 VNĐ                                         │
│    - Hoa hồng:       8,440,000 VNĐ                                         │
│    - Thưởng:         9,000,000 VNĐ                                         │
│    - Khấu trừ:          -0 VNĐ                                             │
│                                                                             │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  NV      Tên           Lương CB  Phụ cấp  Hoa hồng  Thưởng  Trừ    Thực lĩnh│
│  ──────────────────────────────────────────────────────────────────────────│
│  NV001  Nguyễn V. An   15,000k   2,000k   3,000k    1,000k  0      21,000k │
│         (Quản lý)      22 ngày, 180h, Overtime: 8h          [Chi tiết]    │
│  ──────────────────────────────────────────────────────────────────────────│
│  NV002  Trần T. Bình   10,000k   1,500k   1,120k    0       0      12,620k │
│         (Lễ tân)       21 ngày, 168h, Nghỉ: 1 ngày          [Chi tiết]    │
│  ──────────────────────────────────────────────────────────────────────────│
│  NV003  Lê V. Cường    12,000k   1,500k   1,920k    800k    0      16,220k │
│         (HLV)          22 ngày, 176h                        [Chi tiết]    │
│  ──────────────────────────────────────────────────────────────────────────│
│  NV004  Phạm T. Dung   10,000k   1,500k   1,200k    0       0      12,700k │
│         (Lễ tân)       22 ngày, 176h                        [Chi tiết]    │
│  ──────────────────────────────────────────────────────────────────────────│
│  NV005  Hoàng V. Em     8,000k   1,000k   0         0       0       9,000k │
│         (Bảo trì)      21 ngày, 168h, Nghỉ: 1 ngày          [Chi tiết]    │
│  ──────────────────────────────────────────────────────────────────────────│
│  NV006  Đỗ T. Phương   12,000k   2,000k   0         500k    0      14,500k │
│         (Kế toán)      22 ngày, 176h                        [Chi tiết]    │
│  ──────────────────────────────────────────────────────────────────────────│
│  NV008  Bùi T. Hoa     10,000k   1,500k   1,200k    0       0      12,700k │
│         (Lễ tân)       22 ngày, 176h                        [Chi tiết]    │
│  ──────────────────────────────────────────────────────────────────────────│
│                                                                             │
│  Tổng:  77,000k   11,000k   8,440k    2,300k   0      98,740k             │
│                                                                             │
│  ⚠ Lưu ý: Bảng lương chưa chốt. Vui lòng kiểm tra kỹ trước khi chốt.       │
│                                                                             │
│                    [Hủy]  [Gửi duyệt]  [🔒 Chốt bảng lương]               │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘

Payroll Detail Modal:
┌─────────────────────────────────────────────────────────────────────────────┐
│  PHIẾU LƯƠNG - NGUYỄN VĂN AN (NV001)                      [✕ Đóng]         │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Kỳ lương: Tháng 11/2025  |  Chi nhánh: Cụm sân Hà Nội                     │
│                                                                             │
│  THU NHẬP                                                                   │
│  ─────────                                                                  │
│  Lương cơ bản:           15,000,000 VNĐ                                    │
│    (22 ngày × 681,818 VNĐ/ngày)                                            │
│  Phụ cấp:                 2,000,000 VNĐ                                    │
│    - Xăng xe:    1,000,000 VNĐ                                             │
│    - Ăn trưa:    1,000,000 VNĐ                                             │
│  Hoa hồng:                3,000,000 VNĐ                                    │
│    - Booking:    2,500,000 VNĐ                                             │
│    - Thưởng KPI:   500,000 VNĐ                                             │
│  Thưởng:                  1,000,000 VNĐ                                    │
│    - Thưởng tháng: 1,000,000 VNĐ                                           │
│  Overtime (8h):             600,000 VNĐ                                    │
│    (8h × 75,000 VNĐ/h)                                                      │
│                           ═══════════                                       │
│  TỔNG THU NHẬP:          21,600,000 VNĐ                                    │
│                                                                             │
│  KHẤU TRỪ                                                                   │
│  ──────────                                                                 │
│  BHXH (8%):               1,200,000 VNĐ                                    │
│  BHYT (1.5%):               225,000 VNĐ                                    │
│  BHTN (1%):                 150,000 VNĐ                                    │
│  Thuế TNCN:                  25,000 VNĐ                                    │
│  Tạm ứng:                         0 VNĐ                                    │
│                           ═══════════                                       │
│  TỔNG KHẤU TRỪ:           1,600,000 VNĐ                                    │
│                                                                             │
│  ═══════════════════════════════════════                                   │
│  THỰC LĨNH:              20,000,000 VNĐ                                    │
│  ═══════════════════════════════════════                                   │
│                                                                             │
│  THÔNG TIN THANH TOÁN                                                       │
│  ─────────────────────                                                      │
│  Ngân hàng: Vietcombank                                                     │
│  Số TK:     1234567890                                                      │
│  Chủ TK:    Nguyễn Văn An                                                   │
│  Ngày chi:  05/12/2025 (Dự kiến)                                            │
│                                                                             │
│                      [📧 Gửi email]  [🖨 In phiếu]  [Đóng]                 │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

**Payroll Components**:
- Base salary (per contract)
- Allowances (transport, meal, phone)
- Commission (calculated monthly)
- Bonus (KPI, performance)
- Overtime pay (1.5x rate)
- Deductions (insurance, tax, advances)

---

## 15. STAFF ANALYTICS

### Layout: Analytics Dashboard

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  PHÂN TÍCH NHÂN SỰ                                                          │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  [Tổng quan] [Hiệu suất] [Chấm công] [Lương thưởng] [Đào tạo]             │
│                                                                             │
│  Kỳ: [Tháng 11/2025 ▼]  Chi nhánh: [Tất cả ▼]  [📥 Xuất báo cáo]         │
│                                                                             │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐      │
│  │  TỔNG NV    │  │  MỚI THÁNG  │  │  NGHỈ VIỆC  │  │  TỶ LỆ NGHỈ │      │
│  │     45      │  │      3      │  │      2      │  │    4.4%     │      │
│  │  ▲ +2       │  │  = 0        │  │  ▼ -1       │  │  ▼ -1.2%    │      │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘      │
│                                                                             │
│  CƠ CẤU NHÂN SỰ THEO VAI TRÒ                                                │
│  ────────────────────────────────                                           │
│  Quản lý:         ██████ 5 (11%)                                            │
│  Lễ tân:          ████████████████ 15 (33%)                                │
│  Huấn luyện viên: ████████████ 12 (27%)                                    │
│  Bảo trì:         ████████ 8 (18%)                                         │
│  Kế toán:         ██████ 5 (11%)                                            │
│                                                                             │
│  HIỆU SUẤT TRUNG BÌNH THEO VAI TRÒ                                          │
│  ──────────────────────────────────                                         │
│  100%  ┤                   ● Quản lý (92%)                                 │
│   90%  ┤           ● Lễ tán (88%)  ● HLV (90%)                            │
│   80%  ┤   ● Bảo trì (78%)                                                 │
│   70%  ┤                   ● Kế toán (85%)                                 │
│        └────────┴────────┴────────┴────────┴────────                       │
│          T7      T8      T9      T10     T11                               │
│                                                                             │
│  TỶ LỆ CHẤM CÔNG                                                            │
│  ────────────────                                                           │
│  Đúng giờ:       [████████████████░░] 80% (35 NV)                          │
│  Đi muộn:        [███░░░░░░░░░░░░░░░] 15% (7 NV)                           │
│  Về sớm:         [██░░░░░░░░░░░░░░░░] 8% (4 NV)                            │
│  Vắng mặt:       [█░░░░░░░░░░░░░░░░░] 5% (2 NV)                            │
│                                                                             │
│  CHI PHÍ NHÂN SỰ                                                            │
│  ────────────────                                                           │
│  Tổng chi:       152,440,000 VNĐ                                           │
│    - Lương CB:   120,000,000 VNĐ (79%)                                     │
│    - Phụ cấp:     15,000,000 VNĐ (10%)                                     │
│    - Hoa hồng:     8,440,000 VNĐ (5%)                                      │
│    - Thưởng:       9,000,000 VNĐ (6%)                                      │
│                                                                             │
│  Chi phí/NV TB:  3,387,556 VNĐ  (▼ -2% so tháng trước)                     │
│  % trên DT:      61%  (Tiêu chuẩn: <65%)                                   │
│                                                                             │
│  TOP NHÂN VIÊN XUẤT SẮC                                                     │
│  ───────────────────────                                                    │
│  🥇 Lê Văn Cường (HLV)         - KPI: 108%, DT: 27M, Đánh giá: 4.7/5       │
│  🥈 Trần Thị Bình (Lễ tân)     - KPI: 103%, DT: 28M, Đánh giá: 4.6/5       │
│  🥉 Nguyễn Văn An (Quản lý)    - KPI: 100%, DT: 50M, Đánh giá: 4.5/5       │
│                                                                             │
│  VẤN ĐỀ CẦN CHÚ Ý                                                           │
│  ──────────────                                                             │
│  ⚠ 3 nhân viên chưa đạt KPI tháng này                                       │
│  ⚠ 7 nhân viên đi muộn >3 lần/tháng                                         │
│  ⚠ 2 vị trí đang tuyển dụng (Lễ tân, Bảo trì)                              │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

**Analytics Metrics**:
- Headcount & turnover
- Performance by role
- Attendance trends
- Cost per employee
- Top performers
- Training completion
- Satisfaction scores

---

## DESIGN SPECIFICATIONS

### Color Scheme
- Primary: #1976d2 (Blue - professional, trust)
- Success: #4caf50 (Green - completed, on-time)
- Warning: #ff9800 (Orange - late, pending)
- Error: #f44336 (Red - absent, rejected)
- Info: #2196f3 (Light Blue - informational)
- Background: #fafafa
- Text: #333333

### Typography
- Headings: Roboto Bold, 20-28px
- Body: Roboto Regular, 14-16px
- Labels: Roboto Medium, 12-14px

### Components
- Table rows: 48px height, hover highlight
- Form inputs: 40px height, rounded corners
- Buttons: 36px height, primary/secondary styles
- Cards: Elevation 2, 8px border-radius
- Modals: Max-width 600px, centered

### Responsive Breakpoints
- Desktop: >1200px (full features)
- Tablet: 768-1199px (condensed tables)
- Mobile: <768px (stacked layout, cards)

### Vietnamese Language
- All labels, buttons, messages in Vietnamese
- Date format: DD/MM/YYYY
- Currency: VNĐ with thousand separators (1,000,000đ)
- Phone: +84 format

---

## TECHNICAL NOTES

### Data Models

**Staff Table**:
```sql
CREATE TABLE staffs (
  id UUID PRIMARY KEY,
  employee_code VARCHAR(10) UNIQUE,
  full_name VARCHAR(100),
  email VARCHAR(100),
  phone VARCHAR(15),
  avatar_url VARCHAR(255),
  date_of_birth DATE,
  gender VARCHAR(10),
  id_number VARCHAR(20),
  address TEXT,
  role_id UUID REFERENCES roles(id),
  branch_ids UUID[],
  employment_type VARCHAR(20), -- full-time, part-time, probation
  start_date DATE,
  end_date DATE,
  base_salary DECIMAL(15,2),
  allowance DECIMAL(15,2),
  commission_rate DECIMAL(5,2),
  bank_name VARCHAR(100),
  bank_account VARCHAR(50),
  bank_account_name VARCHAR(100),
  emergency_contact_name VARCHAR(100),
  emergency_contact_phone VARCHAR(15),
  emergency_contact_relationship VARCHAR(50),
  status VARCHAR(20), -- active, inactive, terminated
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

**Shifts Table**:
```sql
CREATE TABLE shifts (
  id UUID PRIMARY KEY,
  template_name VARCHAR(100),
  start_time TIME,
  end_time TIME,
  total_hours DECIMAL(4,2),
  applicable_days VARCHAR[], -- [monday, tuesday, ...]
  applicable_roles UUID[],
  color VARCHAR(7),
  require_gps BOOLEAN DEFAULT TRUE,
  allow_overtime BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);
```

**Shift Assignments Table**:
```sql
CREATE TABLE shift_assignments (
  id UUID PRIMARY KEY,
  staff_id UUID REFERENCES staffs(id),
  shift_id UUID REFERENCES shifts(id),
  date DATE,
  start_time TIME,
  end_time TIME,
  status VARCHAR(20), -- scheduled, completed, absent
  created_at TIMESTAMP DEFAULT NOW()
);
```

**Attendance Table**:
```sql
CREATE TABLE attendances (
  id UUID PRIMARY KEY,
  staff_id UUID REFERENCES staffs(id),
  shift_assignment_id UUID REFERENCES shift_assignments(id),
  date DATE,
  check_in_time TIMESTAMP,
  check_out_time TIMESTAMP,
  check_in_gps VARCHAR(50), -- lat,lng
  check_out_gps VARCHAR(50),
  total_hours DECIMAL(4,2),
  overtime_hours DECIMAL(4,2),
  status VARCHAR(20), -- on-time, late, early, absent
  note TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

**Time Off Requests Table**:
```sql
CREATE TABLE time_off_requests (
  id UUID PRIMARY KEY,
  staff_id UUID REFERENCES staffs(id),
  leave_type VARCHAR(50), -- annual, sick, unpaid, maternity
  start_date DATE,
  end_date DATE,
  total_days INTEGER,
  reason TEXT,
  status VARCHAR(20), -- pending, approved, rejected
  approved_by UUID REFERENCES staffs(id),
  approved_at TIMESTAMP,
  rejection_reason TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

**KPIs Table**:
```sql
CREATE TABLE kpis (
  id UUID PRIMARY KEY,
  name VARCHAR(100),
  description TEXT,
  type VARCHAR(20), -- money, quantity, percentage, score
  applicable_roles UUID[],
  period VARCHAR(20), -- month, quarter, year
  target_value DECIMAL(15,2),
  weight DECIMAL(5,2),
  auto_calculate BOOLEAN DEFAULT TRUE,
  bonus_rate_100 DECIMAL(5,2), -- bonus % when reach 100%
  bonus_rate_120 DECIMAL(5,2), -- bonus % when exceed 120%
  created_at TIMESTAMP DEFAULT NOW()
);
```

**Performance Records Table**:
```sql
CREATE TABLE performance_records (
  id UUID PRIMARY KEY,
  staff_id UUID REFERENCES staffs(id),
  kpi_id UUID REFERENCES kpis(id),
  period VARCHAR(20), -- 2025-11
  target_value DECIMAL(15,2),
  actual_value DECIMAL(15,2),
  completion_rate DECIMAL(5,2),
  status VARCHAR(20), -- achieved, not_achieved, exceeded
  reviewer_id UUID REFERENCES staffs(id),
  review_note TEXT,
  reviewed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);
```

**Commissions Table**:
```sql
CREATE TABLE commissions (
  id UUID PRIMARY KEY,
  staff_id UUID REFERENCES staffs(id),
  period VARCHAR(20), -- 2025-11
  booking_revenue DECIMAL(15,2),
  booking_commission DECIMAL(15,2),
  retail_revenue DECIMAL(15,2),
  retail_commission DECIMAL(15,2),
  membership_revenue DECIMAL(15,2),
  membership_commission DECIMAL(15,2),
  kpi_bonus DECIMAL(15,2),
  total_commission DECIMAL(15,2),
  status VARCHAR(20), -- pending, approved, paid
  paid_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);
```

**Payroll Table**:
```sql
CREATE TABLE payrolls (
  id UUID PRIMARY KEY,
  staff_id UUID REFERENCES staffs(id),
  period VARCHAR(20), -- 2025-11
  base_salary DECIMAL(15,2),
  allowance DECIMAL(15,2),
  commission DECIMAL(15,2),
  bonus DECIMAL(15,2),
  overtime_pay DECIMAL(15,2),
  gross_salary DECIMAL(15,2),
  social_insurance DECIMAL(15,2),
  health_insurance DECIMAL(15,2),
  unemployment_insurance DECIMAL(15,2),
  personal_income_tax DECIMAL(15,2),
  advance_deduction DECIMAL(15,2),
  total_deduction DECIMAL(15,2),
  net_salary DECIMAL(15,2),
  bank_name VARCHAR(100),
  bank_account VARCHAR(50),
  payment_date DATE,
  status VARCHAR(20), -- draft, approved, paid
  approved_by UUID REFERENCES staffs(id),
  approved_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### API Endpoints

**Staff Management**:
- `GET /api/v1/staffs` - List staff with filters
- `GET /api/v1/staffs/:id` - Get staff detail
- `POST /api/v1/staffs` - Create new staff
- `PUT /api/v1/staffs/:id` - Update staff
- `DELETE /api/v1/staffs/:id` - Soft delete staff
- `GET /api/v1/staffs/:id/performance` - Get performance metrics

**Shift Management**:
- `GET /api/v1/shifts/templates` - List shift templates
- `POST /api/v1/shifts/templates` - Create shift template
- `GET /api/v1/shifts/calendar` - Get weekly/monthly calendar
- `POST /api/v1/shifts/assign` - Assign shifts (bulk)
- `PUT /api/v1/shifts/assignments/:id` - Update assignment

**Attendance**:
- `POST /api/v1/attendances/check-in` - Check-in with GPS
- `POST /api/v1/attendances/check-out` - Check-out with GPS
- `GET /api/v1/attendances/daily` - Daily attendance report
- `GET /api/v1/attendances/staff/:id` - Staff attendance history

**Time-off**:
- `GET /api/v1/time-off/requests` - List requests with filters
- `POST /api/v1/time-off/requests` - Submit time-off request
- `PUT /api/v1/time-off/requests/:id/approve` - Approve request
- `PUT /api/v1/time-off/requests/:id/reject` - Reject request

**Performance & KPI**:
- `GET /api/v1/kpis` - List KPI definitions
- `POST /api/v1/kpis` - Create KPI
- `GET /api/v1/performance/:staff_id` - Get performance data
- `PUT /api/v1/performance/:id` - Update performance record

**Commission & Payroll**:
- `GET /api/v1/commissions/calculate/:period` - Calculate commissions
- `GET /api/v1/commissions/staff/:id` - Staff commission history
- `GET /api/v1/payrolls/:period` - Payroll for period
- `POST /api/v1/payrolls/approve` - Approve payroll
- `POST /api/v1/payrolls/pay` - Mark as paid

### Real-time Features (SignalR)
- `attendance.checked-in` - Notify when staff checks in
- `shift.assigned` - Notify when shift assigned
- `time-off.requested` - Notify manager of new request
- `time-off.approved` - Notify staff of approval

---

## END OF MODULE 7 UI MOCKUPS

# HƯỚNG DẪN CHUYỂN MOCKUPS SANG FIGMA
# From ASCII to Professional UI Design
## Hệ thống Quản lý Cụm Sân Thể thao

---

**Version:** 1.0
**Created:** 10/11/2025
**For:** Design Team
**From:** ASCII Mockups → Figma Design → Production

---

## 📋 MỤC LỤC

1. [Chuẩn bị trước khi bắt đầu](#1-chuẩn-bị)
2. [Setup Figma Project](#2-setup-figma-project)
3. [Tạo Design System](#3-tạo-design-system)
4. [Chuyển đổi từng Module](#4-chuyển-đổi-modules)
5. [Component Library](#5-component-library)
6. [Responsive Design](#6-responsive-design)
7. [Prototyping & Interactions](#7-prototyping)
8. [Handoff to Developers](#8-handoff)
9. [Best Practices](#9-best-practices)
10. [Tools & Plugins](#10-tools--plugins)

---

## 1. CHUẨN BỊ

### A. Đọc hiểu Design Standards

**Bắt buộc đọc trước:**
```
1. UI_UX_DESIGN_STANDARDS.md (15KB)
   - Color system: #1E40AF, #10B981, #EF4444...
   - Typography: Display 32px, Headline 24px, Body 14px...
   - Spacing: 8px grid system
   - Components: Material Design 3

2. DESIGN_STANDARDS_SUMMARY.md (7KB)
   - Quick reference
   - Design tokens
   - Implementation notes
```

### B. Cài đặt Figma

**Figma Desktop App:**
- Download: https://www.figma.com/downloads/
- Đăng ký tài khoản (Professional hoặc Education)
- Cài đặt fonts: Inter, Noto Sans Vietnamese, Roboto Mono

**Figma Plugins cần thiết:**
```
1. Material Design 3 Kit - Component library
2. Vietnamese Typography - Font support
3. Iconify - 100,000+ icons
4. Unsplash - Stock photos
5. Chart - Data visualization
6. QR Code Generator
7. Auto Layout - Smart spacing
8. Content Reel - Vietnamese sample data
```

### C. Tạo Structure Project

```
📁 911SD Court Management System/
├── 📄 Cover Page (Mô tả dự án)
├── 📚 Design System/
│   ├── 🎨 Colors
│   ├── 🔤 Typography
│   ├── 📏 Spacing & Grid
│   ├── 🧩 Components
│   └── 📱 Icons
├── 🖥️ Admin Dashboard/
│   ├── Module 1: Court Management
│   ├── Module 2: Booking System
│   ├── ... (tất cả 10 modules)
│   └── Shared Components
├── 🌐 Public Website/
│   ├── Homepage
│   ├── Search & Results
│   ├── Venue Detail
│   └── Booking Flow
├── 📱 Mobile App/
│   ├── iOS Screens
│   └── Android Screens
└── 🎨 Prototypes/
    ├── Admin Flow
    ├── Public Flow
    └── Mobile Flow
```

---

## 2. SETUP FIGMA PROJECT

### BƯỚC 1: Tạo File mới

```
1. Mở Figma
2. New Design File
3. Tên: "911SD Court Management - Design System"
4. Team: Chọn team của bạn hoặc tạo mới
```

### BƯỚC 2: Setup Pages

**Tạo các Pages:**
```
📄 Page 1: Design System & Components
📄 Page 2: Admin Dashboard (Desktop 1920x1080)
📄 Page 3: Admin Dashboard (Tablet 768x1024)
📄 Page 4: Public Website (Desktop 1440x900)
📄 Page 5: Public Website (Mobile 375x812)
📄 Page 6: Mobile App (375x812)
📄 Page 7: Prototypes & Flows
📄 Page 8: Archive & References
```

### BƯỚC 3: Setup Grid & Layout

**Desktop Grid (1920x1080):**
```
Layout Grid:
- Columns: 12 columns
- Gutter: 24px
- Margin: 80px
- Type: Center (max width 1440px)

Baseline Grid:
- Size: 8px (8px grid system)
```

**Mobile Grid (375x812):**
```
Layout Grid:
- Columns: 4 columns
- Gutter: 16px
- Margin: 16px

Baseline Grid:
- Size: 8px
```

---

## 3. TẠO DESIGN SYSTEM

### A. Colors (Màu sắc)

**Tạo Color Styles trong Figma:**

**Cách làm:**
1. Chọn Rectangle tool (R)
2. Fill với màu từ design standards
3. Click Fill color → 3 dots → Create style
4. Đặt tên theo convention

**Color Styles cần tạo:**

```
📂 Primary/
   ├─ Primary/Blue-100 (#DBEAFE)
   ├─ Primary/Blue-500 (#1E40AF) ← Main
   ├─ Primary/Blue-700 (#1E3A8A)
   └─ Primary/Blue-900 (#1E293B)

📂 Success/
   ├─ Success/Green-100 (#D1FAE5)
   ├─ Success/Green-500 (#10B981) ← Main
   └─ Success/Green-700 (#059669)

📂 Error/
   ├─ Error/Red-100 (#FEE2E2)
   ├─ Error/Red-500 (#EF4444) ← Main
   └─ Error/Red-700 (#DC2626)

📂 Warning/
   ├─ Warning/Amber-100 (#FEF3C7)
   ├─ Warning/Amber-500 (#F59E0B) ← Main
   └─ Warning/Amber-700 (#D97706)

📂 Neutral/
   ├─ Gray/50 (#F9FAFB)
   ├─ Gray/100 (#F3F4F6)
   ├─ Gray/300 (#D1D5DB)
   ├─ Gray/500 (#6B7280)
   ├─ Gray/700 (#374151)
   ├─ Gray/900 (#111827)
   └─ White (#FFFFFF)

📂 Special/
   ├─ VIP/Gold (#D4AF37)
   ├─ Status/Available (#10B981)
   ├─ Status/Booked (#6B7280)
   ├─ Status/Selected (#3B82F6)
   └─ Status/Maintenance (#EF4444)
```

**Tips:**
- Sử dụng naming convention rõ ràng: `Primary/Blue-500`
- Group theo chức năng: Primary, Success, Error, etc.
- Thêm description cho mỗi color

### B. Typography (Chữ)

**Tạo Text Styles:**

**Font families cần cài:**
- Inter (Primary) - Download từ Google Fonts
- Noto Sans Vietnamese (Vietnamese) - Google Fonts
- Roboto Mono (Monospace) - Google Fonts

**Text Styles cần tạo:**

```
📂 Heading/
   ├─ Heading/Display (Inter Bold 32px / 40px)
   ├─ Heading/H1 (Inter Semibold 24px / 32px)
   ├─ Heading/H2 (Inter Semibold 20px / 28px)
   └─ Heading/H3 (Inter Semibold 18px / 24px)

📂 Body/
   ├─ Body/Large (Inter Regular 16px / 24px)
   ├─ Body/Medium (Inter Regular 14px / 22px) ← Default
   └─ Body/Small (Inter Regular 12px / 18px)

📂 Label/
   ├─ Label/Large (Inter Medium 14px / 20px)
   ├─ Label/Medium (Inter Medium 12px / 16px)
   └─ Label/Small (Inter Medium 10px / 14px)

📂 Special/
   ├─ Vietnamese/Display (Noto Sans VN Bold 32px / 40px)
   ├─ Vietnamese/Body (Noto Sans VN Regular 14px / 22px)
   └─ Monospace/Code (Roboto Mono Regular 14px / 20px)
```

**Cách tạo:**
1. Text tool (T)
2. Nhập text mẫu: "Đặt sân ngay"
3. Set font, size, line height
4. Click text → 3 dots → Create style
5. Naming: `Body/Medium`

### C. Spacing & Layout

**Tạo Auto Layout presets:**

```
📏 Spacing/
   ├─ xs: 4px
   ├─ sm: 8px
   ├─ md: 16px
   ├─ lg: 24px
   ├─ xl: 32px
   └─ 2xl: 48px

🗂️ Padding/
   ├─ Card/padding: 16px
   ├─ Button/padding: 12px 24px
   ├─ Input/padding: 12px 16px
   └─ Modal/padding: 24px
```

**Cách sử dụng:**
- Select frame → Auto Layout (Shift + A)
- Set spacing values theo presets
- Lưu thành components

### D. Effects & Shadows

**Elevation (Material Design 3):**

```
Shadows/
├─ Elevation-1: Y:1px Blur:3px #00000014
├─ Elevation-2: Y:2px Blur:6px #0000001F
├─ Elevation-3: Y:4px Blur:8px #00000029
├─ Elevation-4: Y:6px Blur:12px #00000033
└─ Elevation-8: Y:8px Blur:16px #0000003D
```

**Cách tạo:**
1. Chọn shape
2. Effects → Drop shadow
3. Set values
4. Save as style: `Shadow/Elevation-2`

---

## 4. CHUYỂN ĐỔI MODULES

### WORKFLOW CHUNG

**Cho mỗi screen trong mockup:**

**BƯỚC 1: Tạo Frame**
```
1. Frame tool (F)
2. Chọn preset:
   - Desktop: 1920 × 1080
   - Tablet: 768 × 1024
   - Mobile: 375 × 812
3. Đặt tên: "Module 1 - Court List - Desktop"
4. Apply grid (Layout Grid)
```

**BƯỚC 2: Đọc ASCII Mockup**
```
Mở file: UI_MOCKUPS_MODULE1_COURT_MANAGEMENT.md
Đọc screen: "## 1. COURT LIST SCREEN"

Phân tích cấu trúc:
╔══════════════════════════╗
║  [Header]               ║
║  ┌─────────────────────┐║
║  │  Cards/Content      │║
║  └─────────────────────┘║
╚══════════════════════════╝

→ Header (navbar)
→ Content area (cards, tables, etc.)
→ Footer
```

**BƯỚC 3: Vẽ Layout**
```
1. Tạo Header:
   - Rectangle → 1920 × 64px
   - Fill: White (#FFFFFF)
   - Shadow: Elevation-1
   - Auto Layout (Shift + A)

2. Tạo Sidebar (nếu có):
   - Rectangle → 240 × 1016px
   - Fill: Gray/50 (#F9FAFB)

3. Tạo Main Content:
   - Auto Layout Frame
   - Padding: 24px
   - Gap: 24px
```

**BƯỚC 4: Thêm Components**

Theo ASCII mockup:
```
┌──────────────┐  ┌──────────────┐
│ 📦 Tổng sân  │  │ ✅ Sẵn sàng  │
│      8       │  │      6       │
└──────────────┘  └──────────────┘
```

Trong Figma:
```
1. Tạo Card component:
   - Frame → 200 × 120px
   - Fill: White
   - Padding: 16px
   - Border radius: 8px
   - Shadow: Elevation-2

2. Thêm Icon:
   - Iconify plugin → Search "package"
   - Size: 24×24px
   - Color: Primary/Blue-500

3. Thêm Text:
   - "Tổng sân" → Label/Medium
   - "8" → Heading/Display

4. Auto Layout:
   - Vertical
   - Gap: 8px
   - Align: Center
```

**BƯỚC 5: Tạo Data Table**

ASCII table:
```
┌──┬────────┬──────────┬───────────┐
│☐│ Tên    │ Loại sân │ Trạng thái│
├──┼────────┼──────────┼───────────┤
│☐│ Sân 1  │🏸 Pickle │✅ Trống   │
```

Figma table:
```
1. Tạo Table Header:
   - Frame → Auto Layout Horizontal
   - Cells: Checkbox + "Tên" + "Loại" + "Trạng thái"
   - Fill: Gray/100
   - Height: 48px

2. Tạo Table Row:
   - Frame → Auto Layout Horizontal
   - Cells: Data fields
   - Height: 56px
   - Divider: 1px Gray/300

3. Make Component:
   - Select row → Create Component
   - Variants: Default, Hover, Selected

4. Duplicate 10 rows với data khác nhau
```

**BƯỚC 6: Vietnamese Text**

```
Thay ASCII text:
"Tổng sân" → Copy vào Figma
"Sân 1" → Copy vào Figma
"120,000đ" → Format đúng: "120.000đ"

Font: Noto Sans Vietnamese
- Đảm bảo dấu tiếng Việt hiển thị đúng
- Test: "Đặt sân", "Hội viên", "Thống kê"
```

---

## 5. COMPONENT LIBRARY

### A. Core Components cần tạo

**Buttons:**
```
Component: Button
Variants:
├─ Size: Small (32px), Medium (40px), Large (48px)
├─ Type: Filled, Outlined, Text
├─ State: Default, Hover, Active, Disabled
└─ Icon: None, Leading, Trailing

Example tên: Button/Filled/Medium/Default
```

**Cách tạo trong Figma:**
```
1. Tạo button base:
   - Rectangle → 120 × 40px
   - Border radius: 8px
   - Fill: Primary/Blue-500
   - Text: "Đặt sân" (Label/Medium, White)

2. Auto Layout:
   - Padding: 12px 24px
   - Gap: 8px
   - Hug contents

3. Create Component (Ctrl/Cmd + Alt + K)
4. Add variants:
   - Property: Size (Small, Medium, Large)
   - Property: Type (Filled, Outlined, Text)
   - Property: State (Default, Hover, Active)

5. Design hover state:
   - Fill: Primary/Blue-700
   - Cursor: Pointer
```

**Input Fields:**
```
Component: Input
Variants:
├─ Size: Medium (40px), Large (48px)
├─ State: Default, Focused, Error, Disabled
└─ Type: Text, Number, Date, Dropdown

Features:
- Label (floating)
- Placeholder text
- Helper text
- Error message
- Icon (leading/trailing)
```

**Cards:**
```
Component: Card
Variants:
├─ Type: Stat Card, Info Card, Data Card
├─ Size: Small, Medium, Large
└─ State: Default, Hover, Selected

Features:
- Padding: 16-24px
- Shadow: Elevation-2
- Border radius: 12px
- Auto layout
```

**Tables:**
```
Component: Table
├─ Header Row
├─ Body Row (với variants: Default, Hover, Selected)
└─ Pagination

Features:
- Sortable headers
- Checkbox selection
- Action buttons
- Responsive columns
```

**Modals/Dialogs:**
```
Component: Modal
├─ Header (with close button)
├─ Content area
└─ Footer (action buttons)

Sizes:
- Small: 400px
- Medium: 600px
- Large: 800px
- Full: 90% viewport
```

---

## 6. RESPONSIVE DESIGN

### Breakpoints

```
📱 Mobile:  375px - 767px
📱 Tablet:  768px - 1023px
🖥️ Desktop: 1024px - 1439px
🖥️ Wide:    1440px+
```

### Auto Layout cho Responsive

**Container:**
```
Frame properties:
- Min width: 320px
- Max width: 1440px
- Padding: Responsive
  - Mobile: 16px
  - Tablet: 24px
  - Desktop: 32px

Auto Layout:
- Direction: Vertical
- Gap: 24px
- Align: Stretch
```

**Responsive Grid:**
```
Desktop: 3 columns (cards)
Tablet:  2 columns
Mobile:  1 column (stack)

Trong Figma:
- Wrap children
- Min width per child: 300px
- Gap: 24px
```

---

## 7. PROTOTYPING

### A. Tạo Interactive Flows

**Booking Flow Example:**

```
1. Homepage → Search Results:
   Frame: Homepage
   → Click "Tìm sân" button
   → Navigate to: Search Results
   → Animation: Smart Animate
   → Duration: 300ms

2. Search → Venue Detail:
   → Click court card
   → Navigate to: Venue Detail
   → Animation: Slide in from right

3. Booking Steps 1-4:
   → Click "Tiếp tục"
   → Navigate to: Next step
   → Animation: Slide left
   → Progress indicator updates
```

**Interactions cần làm:**
```
☑ Button hover states
☑ Input focus states
☑ Dropdown expand/collapse
☑ Modal open/close
☑ Tab switching
☑ Calendar date selection
☑ Form validation errors
☑ Loading states
☑ Success confirmations
```

### B. Smart Animate

**Cho real-time updates:**
```
Court Status Grid:
Frame 1: Sân 3 = Available (Green)
Frame 2: Sân 3 = Booked (Gray)
→ Smart Animate: Color change
→ Duration: 500ms
→ Easing: Ease out
```

---

## 8. HANDOFF TO DEVELOPERS

### A. Chuẩn bị file Figma

**Organize layers:**
```
✅ Đặt tên rõ ràng: "Button/Primary/Large"
✅ Group logic: Cards → Card Header, Card Body
✅ Components: Reuse, don't duplicate
✅ Colors: Use styles, not hard-coded
✅ Text: Use text styles
✅ Spacing: Use Auto Layout
```

**Dev Mode trong Figma:**
```
1. Bật Dev Mode (Shift + D)
2. Developers có thể:
   - Inspect components
   - Copy CSS/React code
   - Export assets
   - View spacing/colors
```

### B. Export Assets

**Icons (SVG):**
```
1. Select icon
2. Export settings:
   - Format: SVG
   - Size: 1x, 2x, 3x
3. Naming: icon-name-24.svg
```

**Images (PNG/WebP):**
```
Court photos, banners:
- Format: WebP (smaller size)
- Sizes: 1x, 2x (retina)
- Optimize: Compress images
```

**Design Tokens (JSON):**
```
Plugin: Design Tokens
Export:
{
  "colors": {
    "primary-blue": "#1E40AF",
    "success-green": "#10B981"
  },
  "spacing": {
    "xs": "4px",
    "sm": "8px"
  }
}
```

### C. Documentation

**Tạo Specs trong Figma:**
```
📄 Cover page với:
- Project overview
- Design principles
- How to use file

📄 Component library với:
- Usage guidelines
- Do's and Don'ts
- Code examples

📄 Flows với:
- User journey maps
- Interaction notes
- Edge cases
```

---

## 9. BEST PRACTICES

### A. Naming Convention

```
✅ GOOD:
- Admin/Dashboard/Court-List-Desktop
- Component/Button/Primary/Large/Hover
- Icon/Navigation/Home-24px

❌ BAD:
- Screen 1
- Frame 123
- Rectangle 45
```

### B. Component Structure

```
Component/
├─ .base (Hidden master)
├─ Default variant
├─ Hover variant
├─ Active variant
└─ Disabled variant

Use Instance swap cho icons/images
```

### C. Vietnamese Localization

```
✅ Test tất cả diacritics:
- á à ả ã ạ ă ắ ằ ẳ ẵ ặ â ấ ầ ẩ ẫ ậ
- đ
- é è ẻ ẽ ẹ ê ế ề ể ễ ệ

✅ Font: Noto Sans Vietnamese
✅ Line height: +20% cho Vietnamese (taller)
✅ Test strings:
- "Đặt sân Pickleball"
- "Giảm 30% giờ vàng"
- "Thành viên Platinum"
```

### D. Performance

```
✅ Reuse components (don't duplicate)
✅ Limit effects (max 2-3 shadows per component)
✅ Optimize images (<500KB)
✅ Clean up unused:
   - Styles
   - Components
   - Pages
```

---

## 10. TOOLS & PLUGINS

### Plugins Figma Recommended

**1. Material Design 3 Kit**
```
Install: Figma Community → Material Design 3
Use:
- Pre-built components
- Color system
- Typography
- Icons

Customize:
- Change primary color to #1E40AF
- Add Vietnamese font
```

**2. Vietnamese Tools**
```
Plugin: Vietnamese Lorem Ipsum
- Generate sample Vietnamese text
- Realistic names: Nguyễn Văn A, Trần Thị B
- Addresses: Hà Nội, TP.HCM
```

**3. Data Visualization**
```
Plugin: Chart
Create charts từ mockups:
- Bar charts (utilization)
- Line charts (revenue)
- Pie charts (breakdown)

Import data:
- CSV từ mockup data
- Manual input
```

**4. QR Code Generator**
```
Plugin: QR Code Generator
For booking confirmations:
- Input: "BC123456"
- Size: 200×200px
- Error correction: High
```

**5. Iconify**
```
100,000+ icons:
- Material Design icons
- Heroicons
- Lucide icons

Vietnamese context:
- 🏸 Pickleball racket
- 🎾 Tennis
- 💰 VND currency
```

---

## STEP-BY-STEP EXAMPLE

### VÍ DỤ: Chuyển "Court List Screen" sang Figma

**ASCII Mockup:**
```
╔══════════════════════════════════════╗
║  [☰] SPORTCOURT    [🔔 3] [👤 Admin] ║
╠══════════════════════════════════════╣
║  🎾 QUẢN LÝ SÂN                      ║
║  [+ Thêm sân mới]                    ║
║                                      ║
║  ┌────────────────────────────────┐  ║
║  │ 📊 TỔNG QUAN                   │  ║
║  │ ┌──────┐  ┌──────┐             │  ║
║  │ │ 🎾 8 │  │ ✅ 6 │             │  ║
║  │ └──────┘  └──────┘             │  ║
║  └────────────────────────────────┘  ║
╚══════════════════════════════════════╝
```

**Figma Implementation:**

**1. Tạo Frame:**
```
- Frame tool (F)
- Size: 1920 × 1080px
- Name: "Court List - Desktop"
- Fill: Gray/50 (#F9FAFB)
```

**2. Header (Navbar):**
```
Frame "Header":
- Size: 1920 × 64px
- Auto Layout: Horizontal
- Padding: 0 24px
- Gap: 16px
- Align: Space between

Left side:
- Hamburger icon (24×24px)
- Logo text "SPORTCOURT" (Heading/H3)

Right side:
- Bell icon + Badge "3"
- Avatar component
- "Admin" text
```

**3. Page Title:**
```
Frame "Page Title":
- Auto Layout: Horizontal
- Padding: 24px
- Gap: 16px

Content:
- Icon 🎾 (32×32px)
- Text "QUẢN LÝ SÂN" (Heading/H1)
- Button "+ Thêm sân mới" (Primary/Large)
```

**4. Stats Cards:**
```
Component "Stat Card":
- Frame: 200 × 120px
- Auto Layout: Vertical
- Padding: 16px
- Gap: 8px
- Fill: White
- Radius: 12px
- Shadow: Elevation-2

Content:
- Icon "🎾" (Material icon "sports_tennis", 32×32px, Primary/Blue)
- Number "8" (Heading/Display, Gray/900)
- Label "Tổng sân" (Body/Medium, Gray/500)

Duplicate for other stats:
- Instance 2: ✅ icon, "6", "Sẵn sàng"
- Instance 3: 🔧 icon, "2", "Bảo trì"
```

**5. Arrange với Auto Layout:**
```
Stats Container:
- Frame → Auto Layout Horizontal
- Gap: 24px
- Padding: 24px
- Insert 3 stat card instances
```

**6. Table (xem section Table ở trên)**

**7. Add interactions:**
```
"+ Thêm sân mới" button:
→ On click
→ Open modal "Add Court Form"
→ Animation: Fade in

Each table row:
→ On hover
→ Show action buttons
→ Change background: Gray/50
```

---

## CHECKLIST IMPLEMENTATION

### ✅ Per Screen Checklist

**Khi chuyển đổi mỗi screen:**

```
☐ Tạo Frame đúng size (Desktop/Tablet/Mobile)
☐ Apply Grid system (12 columns)
☐ Tạo Header/Navigation
☐ Tạo Page Title
☐ Tạo Content sections
☐ Use Color Styles (không hard-code)
☐ Use Text Styles
☐ Use Components (reuse)
☐ Apply Auto Layout
☐ Add shadows/effects
☐ Vietnamese text đúng
☐ Icons từ Iconify
☐ Spacing theo 8px grid
☐ Responsive (mobile/tablet variants)
☐ Add interactions (hover, click)
☐ Name layers rõ ràng
☐ Group logic
☐ Export assets nếu cần
```

### ✅ Per Module Checklist

```
☐ Đọc toàn bộ file UI_MOCKUPS_MODULE*.md
☐ List tất cả screens cần làm
☐ Tạo flow diagram (screen → screen)
☐ Design tất cả screens
☐ Tạo components riêng cho module
☐ Link screens với prototype
☐ Test flows
☐ Review với team
☐ Iterate based on feedback
☐ Export design specs
☐ Handoff to developers
```

---

## TIMELINE DỰ KIẾN

### Phase 1: Setup (1 tuần)
```
✅ Week 1:
- Setup Figma project structure
- Create Design System (colors, typography, spacing)
- Build core component library (20 components)
- Setup plugins
```

### Phase 2: Admin Dashboard (4 tuần)
```
✅ Week 2: Modules 1, 2 (Court, Booking)
✅ Week 3: Modules 3, 4 (Payment, Membership)
✅ Week 4: Modules 5, 6 (CRM, Tournament)
✅ Week 5: Modules 7, 8, 9, 10 (Staff, Inventory, Analytics, Marketing)
```

### Phase 3: Public Website (2 tuần)
```
✅ Week 6: Homepage, Search, Venue Detail
✅ Week 7: Booking Flow, My Bookings
```

### Phase 4: Mobile App (2 tuần)
```
✅ Week 8: Core screens (Home, Search, Booking)
✅ Week 9: Profile, Wallet, Settings
```

### Phase 5: Polish & Handoff (1 tuần)
```
✅ Week 10:
- Review all screens
- Add interactions
- Create prototypes
- Documentation
- Developer handoff
```

**Total: 10 tuần (2.5 tháng)**

---

## RESOURCES

### Figma Learning

**Official:**
- Figma Basics: https://help.figma.com/hc/en-us/categories/360002051613
- Auto Layout: https://www.youtube.com/watch?v=TyaGpGDFczw
- Components: https://www.youtube.com/watch?v=k8y9SRPB78Q

**Vietnamese:**
- Figma tiếng Việt: https://www.youtube.com/c/FigmaVietnam
- UI/UX Vietnam: https://www.facebook.com/groups/uiuxvietnam

### Design Inspiration

**For Sports/Booking:**
- Airbnb (booking flow)
- Booking.com (search & filters)
- ClassPass (membership)
- Mindbody (sports booking)

**For Dashboards:**
- Stripe Dashboard
- Notion (tables, cards)
- Linear (clean UI)
- Vercel (analytics)

### Vietnamese Design

**Fonts:**
- Noto Sans Vietnamese (Google Fonts)
- Be Vietnam Pro (Google Fonts)
- SVN-Poppins (Vietnamese optimized)

**Testing:**
- Test trên Windows (phổ biến ở VN)
- Test độ phân giải: 1366×768 (laptop VN phổ biến)
- Test với data thật: tên, địa chỉ VN

---

## FAQ

**Q: Mất bao lâu để chuyển 1 screen?**
A: Tùy độ phức tạp:
- Simple screen: 2-3 giờ
- Medium screen: 4-6 giờ
- Complex screen (tables, charts): 1-2 ngày

**Q: Có cần chuyển tất cả 177 screens không?**
A: Không. Ưu tiên:
1. Core screens (Booking, Payment) - Phase 1
2. Admin screens - Phase 2
3. Nice-to-have screens - Phase 3

**Q: Plugin nào quan trọng nhất?**
A: Top 3:
1. Material Design 3 Kit
2. Iconify
3. Auto Layout (built-in)

**Q: Làm sao test responsive?**
A:
- Figma: Resize frame, check Auto Layout
- Figma Mirror app: Test on real devices
- Share prototype link: Test on phones/tablets

---

## NEXT STEPS

### Bắt đầu ngay:

**Ngày 1:**
```
1. Cài Figma Desktop
2. Đọc UI_UX_DESIGN_STANDARDS.md
3. Tạo project structure
4. Setup colors (30 phút)
5. Setup typography (30 phút)
```

**Ngày 2:**
```
1. Tạo core components:
   - Button (5 variants)
   - Input (4 states)
   - Card (3 types)
2. Test với 1 screen đơn giản (Court List)
```

**Tuần 1:**
```
1. Hoàn thành Design System
2. Build component library (20 components)
3. Convert 2-3 screens mẫu
4. Review với team
5. Iterate
```

---

## SUPPORT

**Cần giúp đỡ:**
- Figma Community: https://forum.figma.com
- Vietnamese Design Groups: Facebook
- Team internal: Slack/Discord
- AI Assistant: Claude/ChatGPT for specific questions

**Template files:**
- Material Design 3 Figma Kit (Community)
- Vietnamese UI Kit (tự tạo từ guide này)
- Sports Booking Template (tham khảo Mindbody, ClassPass)

---

**Document Version:** 1.0
**Created:** 10/11/2025
**Updated:** As needed
**Owner:** Design Team
**Status:** ✅ Ready to use

**Good luck! Chúc bạn thiết kế thành công! 🎨🚀**

# FIGMA DESIGN CHECKLIST
# Checklist Hoàn chỉnh cho Design Team
## Hệ thống Quản lý Cụm Sân Thể thao

---

**Version:** 1.0
**Created:** 10/11/2025
**Purpose:** Ensure quality & completeness

---

## 📋 SETUP CHECKLIST

### ✅ Phase 1: Project Setup (Day 1-2)

- [ ] Cài đặt Figma Desktop App
- [ ] Tạo/Join Figma team workspace
- [ ] Cài đặt fonts:
  - [ ] Inter (Google Fonts)
  - [ ] Noto Sans Vietnamese (Google Fonts)
  - [ ] Roboto Mono (Google Fonts)
- [ ] Install plugins:
  - [ ] Material Design 3 Kit
  - [ ] Iconify
  - [ ] Content Reel
  - [ ] Chart
  - [ ] QR Code Generator
  - [ ] Design Tokens
- [ ] Tạo project structure (8 pages)
- [ ] Setup grid systems (Desktop/Tablet/Mobile)

---

## 🎨 DESIGN SYSTEM CHECKLIST

### ✅ Phase 2: Colors (2-3 giờ)

- [ ] Primary colors (5 shades)
  - [ ] Primary/Blue-100 to Blue-900
- [ ] Success colors (3 shades)
- [ ] Error colors (3 shades)
- [ ] Warning colors (3 shades)
- [ ] Neutral grays (6 shades)
- [ ] Special colors:
  - [ ] VIP/Gold
  - [ ] Court status colors (5)
- [ ] Test contrast ratios (WCAG AA: 4.5:1)
- [ ] Create color documentation page

### ✅ Phase 3: Typography (2-3 giờ)

- [ ] Heading styles (4 levels)
  - [ ] Display, H1, H2, H3
- [ ] Body styles (3 sizes)
  - [ ] Large, Medium, Small
- [ ] Label styles (3 sizes)
- [ ] Vietnamese text styles (3)
- [ ] Monospace for codes/numbers
- [ ] Test Vietnamese diacritics
- [ ] Create typography scale chart

### ✅ Phase 4: Spacing & Grid (1 giờ)

- [ ] 8px baseline grid
- [ ] Spacing scale (xs to 2xl)
- [ ] Auto Layout presets
- [ ] Padding presets
- [ ] Create spacing documentation

### ✅ Phase 5: Effects (1 giờ)

- [ ] Shadow styles (Elevation 1-8)
- [ ] Blur effects
- [ ] Border radius presets (4, 8, 12, 16px)
- [ ] Test on components

---

## 🧩 COMPONENT LIBRARY CHECKLIST

### ✅ Core Components (Week 1)

**Buttons (1 ngày):**
- [ ] Primary button (Filled)
  - [ ] Sizes: Small, Medium, Large
  - [ ] States: Default, Hover, Active, Disabled
  - [ ] With/without icon
- [ ] Secondary button (Outlined)
- [ ] Tertiary button (Text)
- [ ] Icon button
- [ ] Vietnamese labels tested

**Form Inputs (1 ngày):**
- [ ] Text input
  - [ ] States: Default, Focused, Error, Disabled
  - [ ] With label (floating)
  - [ ] With helper text
  - [ ] With icons
- [ ] Dropdown/Select
- [ ] Date picker
- [ ] Time picker
- [ ] Textarea
- [ ] Checkbox
- [ ] Radio button
- [ ] Toggle switch
- [ ] Vietnamese placeholder text

**Cards (0.5 ngày):**
- [ ] Stat card (KPI cards)
- [ ] Info card
- [ ] Data card
- [ ] Court card (for listings)
- [ ] Booking card
- [ ] With shadows & hover states

**Tables (1 ngày):**
- [ ] Table header
- [ ] Table row
  - [ ] States: Default, Hover, Selected
- [ ] Pagination
- [ ] Sortable headers
- [ ] Action buttons
- [ ] Empty state
- [ ] Loading skeleton

**Modals/Dialogs (0.5 ngày):**
- [ ] Modal header
- [ ] Modal content
- [ ] Modal footer
- [ ] Sizes: Small, Medium, Large, Fullscreen
- [ ] Overlay/backdrop

**Navigation (0.5 ngày):**
- [ ] Sidebar menu
  - [ ] Menu items
  - [ ] Active state
  - [ ] Icons
- [ ] Top navbar
- [ ] Breadcrumbs
- [ ] Tabs
- [ ] Bottom navigation (mobile)

**Data Visualization (1 ngày):**
- [ ] Bar chart component
- [ ] Line chart
- [ ] Pie chart
- [ ] Progress bars
- [ ] Gauges/meters
- [ ] Heatmap cells

---

## 📱 SCREEN CONVERSION CHECKLIST

### ✅ Per Screen Checklist

**Khi convert mỗi screen từ mockup:**

**Planning:**
- [ ] Đọc ASCII mockup trong file MODULE*.md
- [ ] Phân tích layout structure
- [ ] Identify components cần dùng
- [ ] Note interactions cần làm

**Design:**
- [ ] Tạo frame đúng size
- [ ] Apply grid system
- [ ] Tạo header/navbar
- [ ] Tạo page title & actions
- [ ] Design main content area
- [ ] Add data với Vietnamese content
- [ ] Use color styles (no hard-code)
- [ ] Use text styles
- [ ] Apply spacing (8px grid)
- [ ] Add shadows/effects
- [ ] Icons từ Iconify
- [ ] Test với real Vietnamese data

**Responsive:**
- [ ] Create tablet variant (768px)
- [ ] Create mobile variant (375px)
- [ ] Test auto layout resize
- [ ] Check text wrapping
- [ ] Check image scaling

**States:**
- [ ] Design hover states
- [ ] Design active states
- [ ] Design disabled states
- [ ] Design loading states
- [ ] Design empty states
- [ ] Design error states

**QA:**
- [ ] Check contrast (WCAG AA)
- [ ] Check Vietnamese fonts
- [ ] Check spacing consistency
- [ ] Check alignment
- [ ] Spell check Vietnamese text
- [ ] Review với team

**Documentation:**
- [ ] Add screen description
- [ ] Add interaction notes
- [ ] Add edge cases notes
- [ ] Name layers properly
- [ ] Group components logically

---

## 🎯 MODULE-BY-MODULE CHECKLIST

### Module 1: Court Management (10 screens, ~3 ngày)

- [ ] Screen 1: Court List
- [ ] Screen 2: Add Court Form (3-step wizard)
- [ ] Screen 3: Court Detail View
- [ ] Screen 4: Court Status Dashboard
- [ ] Screen 5: Pricing Rules
- [ ] Screen 6: Operating Hours
- [ ] Screen 7: Features & Amenities
- [ ] Screen 8: Maintenance Schedule
- [ ] Screen 9: Maintenance History
- [ ] Screen 10: Performance Analytics

**Components đặc biệt:**
- [ ] Court card component
- [ ] Status indicator (Available/Occupied/Maintenance)
- [ ] Utilization bar chart
- [ ] Calendar component

### Module 2: Booking System (25 screens, ~5 ngày)

**Admin (12 screens):**
- [ ] Calendar Day View
- [ ] Calendar Week View
- [ ] Calendar Month View
- [ ] Booking List
- [ ] Booking Detail Modal
- [ ] Quick Booking Form
- [ ] Edit Booking Modal
- [ ] Recurring Setup
- [ ] Group Booking
- [ ] Check-in/Check-out
- [ ] Conflicts Resolution
- [ ] Waitlist
- [ ] Analytics

**Public (8 screens):**
- [ ] Homepage
- [ ] Search Results (map + list)
- [ ] Venue Detail
- [ ] Availability Calendar
- [ ] Booking Steps 1-4 (4 screens)
- [ ] My Bookings

**Mobile (5 screens):**
- [ ] Mobile Home
- [ ] Mobile Court Detail
- [ ] Mobile Booking Flow
- [ ] Mobile My Bookings
- [ ] Mobile QR Check-in

**Components đặc biệt:**
- [ ] Calendar grid component
- [ ] Booking card (với status)
- [ ] Time slot selector
- [ ] Map integration mockup
- [ ] QR code generator

### Module 3-10: Tương tự
_[Checklist chi tiết cho từng module...]_

---

## 🔧 TECHNICAL CHECKLIST

### ✅ Component Quality

**Mỗi component phải có:**
- [ ] Auto Layout (cho responsive)
- [ ] Proper naming: `Component/Type/Variant/State`
- [ ] Constraints (Left & Top / Scale)
- [ ] Min/Max width & height (nếu cần)
- [ ] Variants organized properly
- [ ] Instance swap enabled (cho icons)
- [ ] Component description
- [ ] Example usage

### ✅ File Organization

**Structure:**
- [ ] Pages logically organized
- [ ] Frames named clearly
- [ ] Layers grouped
- [ ] Components trong `/Components` page
- [ ] Archived old versions
- [ ] No unused styles
- [ ] No detached instances (unless intentional)

### ✅ Performance

**File size optimization:**
- [ ] Images optimized (<500KB each)
- [ ] Remove hidden layers
- [ ] Flatten unnecessary groups
- [ ] Limit effects (max 2-3 per element)
- [ ] Use components (not duplicates)
- [ ] Total file size <50MB

---

## 📊 PROGRESS TRACKING

### Template Tracking Sheet

```
| Screen | Module | Status | Designer | Start | End | Review | Issues |
|--------|--------|--------|----------|-------|-----|--------|--------|
| Court List | 1 | ✅ Done | Designer A | 11/11 | 12/11 | ✅ | - |
| Add Court | 1 | 🟡 In Progress | Designer A | 12/11 | - | - | 2 |
| ... | ... | ... | ... | ... | ... | ... | ... |
```

**Status codes:**
- ⚪ Not started
- 🟡 In progress
- 🔵 In review
- ✅ Completed
- 🔴 Blocked

---

## ✅ FINAL QA CHECKLIST

### Before Handoff

**Design Quality:**
- [ ] All screens match mockup structure
- [ ] Vietnamese text displays correctly
- [ ] No lorem ipsum (all real Vietnamese content)
- [ ] VND currency formatted: 1.000.000đ
- [ ] Dates formatted: DD/MM/YYYY
- [ ] Phone formatted: +84 901 234 567

**Consistency:**
- [ ] Colors consistent across screens
- [ ] Typography consistent
- [ ] Spacing consistent (8px grid)
- [ ] Component usage consistent
- [ ] Button styles consistent
- [ ] Form field styles consistent

**Accessibility:**
- [ ] Color contrast ≥4.5:1 (WCAG AA)
- [ ] Touch targets ≥48×48px (mobile)
- [ ] Focus states visible
- [ ] Alt text for images
- [ ] Logical tab order

**Responsive:**
- [ ] Desktop layouts (1920, 1440, 1024)
- [ ] Tablet layouts (768)
- [ ] Mobile layouts (375)
- [ ] Auto layout resize correctly
- [ ] No horizontal scroll (mobile)

**Interactions:**
- [ ] All buttons interactive
- [ ] Hover states defined
- [ ] Click animations
- [ ] Modal open/close
- [ ] Form validation feedback
- [ ] Loading states
- [ ] Success confirmations

**Documentation:**
- [ ] Component usage guide
- [ ] Design system document
- [ ] Flow diagrams
- [ ] Interaction notes
- [ ] Developer handoff notes

---

## 🚀 HANDOFF READY CHECKLIST

- [ ] All screens designed (177 screens target)
- [ ] All components documented
- [ ] Prototypes created for main flows
- [ ] Design specs exported
- [ ] Assets exported (icons, images)
- [ ] Design tokens exported (JSON)
- [ ] Developer walkthrough scheduled
- [ ] Figma Dev Mode enabled
- [ ] Share links created
- [ ] Feedback collected & addressed
- [ ] Final review approved
- [ ] Design system published

---

**Status:** Use this checklist to track progress
**Update:** Check off items as completed
**Target:** 100% before development starts

🎨 **Happy designing!**

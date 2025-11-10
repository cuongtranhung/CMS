# UI/UX Design Standards & Best Practices
## Sports Court Management System (911SD)

---

## Executive Summary

This document synthesizes world-class UI/UX standards from Material Design 3, Apple HIG, Nielsen's usability heuristics, WCAG 2.1 AA accessibility, and dashboard design best practices. All recommendations are tailored for a Vietnamese sports court booking platform serving Hanoi and Ho Chi Minh City.

---

## 1. Core Design Principles

### Foundation (applies to all platforms)

| Principle | Implementation |
|-----------|-----------------|
| **Clarity & Simplicity** | Remove unnecessary elements; prioritize essential information; use progressive disclosure |
| **Consistency** | Unified design tokens, component library, interaction patterns across all platforms |
| **Feedback & Visibility** | Real-time validation, loading states, confirmation dialogs, status indicators |
| **User Control** | Undo/redo, cancellation options, clear escape paths from any workflow |
| **Accessibility First** | WCAG 2.1 AA compliance: 4.5:1 text contrast, keyboard navigation, screen reader support |

### Nielsen's 10 Usability Heuristics (Priority Order for Booking Systems)

1. **System Status Visibility** - Real-time court availability, booking confirmation, payment status
2. **User Control & Freedom** - Cancel bookings, modify reservations, clear error recovery
3. **Error Prevention & Recovery** - Inline validation, clear error messages with solutions
4. **Consistency & Standards** - Follow Vietnamese UI conventions (RTL support, local date formats)
5. **Aesthetic & Minimalist Design** - 5-second dashboard rule: find key metrics instantly

---

## 2. Design System Specifications

### Color Palette

**Primary (Sports Theme)**
- Primary: `#1E40AF` (Strong Blue) - CTA buttons, active states
- Primary Light: `#3B82F6` (Lighter Blue) - Hover states, secondary actions
- Primary Dark: `#1E3A8A` (Deep Blue) - Focus states, dark mode primary

**Semantic Colors**
- Success: `#10B981` (Green) - Booking confirmed, payment completed
- Warning: `#F59E0B` (Amber) - Court maintenance, low availability
- Error: `#EF4444` (Red) - Validation errors, cancellations
- Info: `#0EA5E9` (Cyan) - Notifications, status updates

**Neutral & Background**
- Background: `#FFFFFF` (Light) / `#0F172A` (Dark mode)
- Surface: `#F8FAFC` (Light) / `#1E293B` (Dark mode)
- Border: `#E2E8F0` (Light) / `#334155` (Dark mode)
- Text: `#1E293B` (100%) / `#F1F5F9` (Light mode text on dark)

**Vietnamese Context**
- Accent: `#FF6B6B` (for special events, promotions)
- Gold: `#D4AF37` (VIP membership tier)

### Typography System

**Font Family**: `Inter` (System UI), `Segoe UI`, SF Pro Display (iOS)

| Level | Size | Weight | Line Height | Usage |
|-------|------|--------|-------------|-------|
| Display | 32px | 700 | 40px | Dashboard titles, hero sections |
| Headline | 24px | 700 | 32px | Section headers |
| Title | 18px | 600 | 26px | Card titles, modal headers |
| Subtitle | 16px | 500 | 24px | Form labels, secondary info |
| Body | 14px | 400 | 22px | Body text, descriptions |
| Caption | 12px | 400 | 18px | Helper text, timestamps |
| Code | 12px | 500 (monospace) | 18px | API docs, error details |

### Spacing System (8px base unit)

- **xs**: 4px (minimal spacing)
- **sm**: 8px (default padding, form gaps)
- **md**: 16px (component spacing, card padding)
- **lg**: 24px (section spacing, container padding)
- **xl**: 32px (major sections)
- **2xl**: 48px (page-level spacing)

### Elevation & Shadows (Material Design 3)

- **Level 0**: No shadow (flat surfaces)
- **Level 1**: `0 1px 2px rgba(0,0,0,0.05)` (subtle cards)
- **Level 2**: `0 4px 6px rgba(0,0,0,0.1)` (raised components)
- **Level 3**: `0 10px 15px rgba(0,0,0,0.15)` (modals, overlays)
- **Level 4**: `0 20px 25px rgba(0,0,0,0.2)` (modals, critical dialogs)

---

## 3. Component & Pattern Standards

### Form Design (Booking/Payment Flows)

**Input Fields**
- Border: `1px solid #E2E8F0`
- Focus: `2px solid #1E40AF` (no outline, use border)
- Padding: `12px 16px` (44px+ touch target for mobile)
- Radius: `6px` (Material Design 3 standard)
- Helper text: `12px`, `#64748B` (gray-500)

**Validation Approach**
- **Real-time validation** on blur (not onChange to avoid noise)
- **Error display**: Red border + icon + helper text below field
- **Success indicator**: Green checkmark on valid required fields
- **ARIA**: Use `aria-invalid="true"` + `aria-describedby` linking to error message

**Progressive Disclosure**
- Collapse non-critical fields initially
- Multi-step booking: Show progress bar (3-4 steps max)
- Advanced options: "Show more" toggles instead of cluttering form

### Dashboard Design (Admin Panel)

**Information Hierarchy**
1. **KPI Cards** (top, 4-6 metrics): Today's revenue, court occupancy %, active bookings, member count
2. **Real-time Chart** (center, 60% width): Court occupancy by hour (line chart) + staffing status
3. **Action Panels** (right sidebar, 30% width): Pending payments, maintenance alerts, top-booking courts
4. **Data Table** (bottom, full width): Latest bookings with status, payment method, customer details

**Visualization Guidelines**
- **Revenue/Occupancy**: Line chart with comparison to yesterday/last week
- **Court Usage**: Heatmap (time slots × courts) or stacked bar chart
- **Payment Status**: Pie chart (cash/e-wallet/bank split) with hover details
- **Customer Segment**: Donut chart (members vs walk-ins vs group bookings)

**Color in Data Viz**
- Use 3-4 colors max per chart (avoid rainbow effect)
- Green = Healthy (high occupancy, completed payments)
- Yellow = Caution (low occupancy, pending payments)
- Red = Action needed (maintenance, failed transactions)

**Interaction Patterns**
- Drill-down: Click a bar → see detailed breakdown by time/court
- Date range picker: Last 7 days / 30 days / custom
- Export functionality: CSV/PDF for reporting
- Real-time updates: Court status updates within 10 seconds via WebSocket/SignalR

### Booking/Reservation Interface

**Desktop Flow**
1. **Date picker** (calendar view, show next 30 days availability)
2. **Time slot grid** (visual court layout, click to select, show price dynamically)
3. **Confirmation modal** (summary: date, time, court, price, customer)
4. **Payment selection** (MoMo, VNPay, ZaloPay, cash)

**Mobile Flow** (thumb-zone optimized)
1. **Date picker** (native date input or carousel, avoid complex calendar)
2. **Horizontal time slots** (swipeable, 30-min increments)
3. **Court selection** (dropdown, sorted by type + availability)
4. **1-page checkout** (order summary sticky at bottom, 3-4 payment options)

**Real-time Updates**
- Show "2 people viewing this slot" indicator (social proof)
- Disable slot if booked while user is selecting (with notification)
- Show countdown timer if hold expires (e.g., "Hold expires in 10 min")

### Payment Flow (Mobile-First Priority)

**Optimization Principles**
- **Guest checkout first** (no mandatory account creation)
- **Payment method sticky** (visible while scrolling)
- **AutoFill enabled** (save payment method for repeat customers)
- **Trust badges** (secure lock icon, PCI-DSS compliant)

**Recommended Flow**
1. Order summary (sticky top: price breakdown, date, court)
2. Payment method selection (MoMo, VNPay, ZaloPay tabs)
3. Enter payment details (card/wallet fields, 44px+ touch targets)
4. Confirmation (show processing state 2-3 seconds)
5. Success state (booking reference number, auto-sent to SMS/email)

**Form Field Grouping**
- Group: Cardholder name + Email on one row (desktop), stacked (mobile)
- Group: Expiry + CVV side-by-side
- Error messaging: Show inline below field, not in toast notification (WCAG screen reader compliant)

---

## 4. Platform-Specific Guidelines

### Admin Dashboard (Web) — React + Tailwind

**Layout**: Responsive grid (12 columns), sidebar navigation (collapsible), top header with user menu

**Key Screens**
- **Home**: KPI cards + occupancy chart + top bookings (5-second rule)
- **Bookings**: Table (filterable by date, court, status) + timeline view
- **Payments**: Dashboard (pending vs completed) + detailed transaction log
- **Reports**: Revenue chart (with filters: date range, court, customer segment)
- **Settings**: Dark/light mode, notification preferences, user permissions

**Performance**: <200ms API responses, lazy-load charts beyond fold

### Public Booking Website (React + Mobile-responsive)

**Target**: First-time visitors booking single court online

**Key Pages**
- **Home**: Featured courts, "Book Now" CTA, customer testimonials
- **Search**: Calendar + filter (court type, price, features) + availability grid
- **Booking**: 3-step flow (court selection → checkout → confirmation)
- **Mobile**: Thumb-zone buttons at bottom, minimal scrolling, swipeable date carousel

**Performance**: <2.5s LCP, optimize images (WebP + lazy-load), use skeleton loaders

### Mobile App (Flutter) — iOS/Android Parity

**Design System**: Material Design 3 (Android) + Human Interface Guidelines (iOS)

**Key Screens**
- **Home Tab**: Quick booking (date picker → court carousel → checkout)
- **Search Tab**: Court search with map view + filters
- **Bookings Tab**: Active reservations (swipe to cancel), past bookings, receipts
- **Profile**: Account settings, payment methods, membership status, loyalty points

**Touch Optimization**
- Button minimum: 48dp (Material Design), 44×44pt (iOS)
- Spacing: 16dp minimum between interactive elements
- Swipe gestures: Back arrow on top-left (standard), swipe between tabs

**Offline Support**: Cache court data + booking history, sync when online

### Kiosk Display (PWA/Touch Interface)

**Use Case**: On-site check-in + current court status display

**Design**
- **Large text**: 24px+ for readability from distance
- **High contrast**: #000000 text on #FFFFFF background (minimal distractions)
- **Touch targets**: 64px+ buttons, 32px padding between elements
- **Fullscreen**: Hide browser UI, auto-refresh court status every 10 seconds
- **Inactivity timeout**: Return to home screen after 2 minutes idle

**Screens**
1. **Status board**: Current occupancy, active bookings (real-time updates)
2. **Check-in**: Tap customer phone number → validate booking → print receipt
3. **Promotional banner**: Rotating offers (auto-scroll every 8 seconds)

---

## 5. Accessibility Requirements (WCAG 2.1 AA)

### Essential Standards

| Criterion | Implementation | Why |
|-----------|-----------------|-----|
| **Contrast (1.4.3)** | Text 4.5:1, UI 3:1 | Screen readers, low-vision users |
| **Keyboard Navigation (2.1.1)** | All features usable via Tab/Enter/Space | Motor disabilities, power users |
| **Focus Visible (2.4.7)** | Clear focus indicator (2px border or outline) | Visual navigation for keyboard users |
| **Color Not Alone (1.4.1)** | Icons + text for status, not just color | Colorblind users |
| **Error Messages (3.3.1)** | Describe the error + suggest fix in plain language | All users benefit from clarity |
| **Skip Links** | "Skip to main content" link visible on focus | Screen reader users |
| **ARIA Labels** | `aria-label`, `aria-describedby` for icons/modals | Screen readers announce purpose |

### Vietnamese Localization for Accessibility

- **Language**: All UI text in Vietnamese (tiếng Việt)
- **Date Format**: DD/MM/YYYY (not MM/DD)
- **Time Format**: 24-hour (14:30, not 2:30 PM)
- **Currency**: Format as "1,000,000đ" (with thousand separators)
- **RTL Testing**: Not needed (Vietnamese uses LTR), but ensure mobile responsive on all screen sizes

---

## 6. Real-Time Data Update Patterns

### UI Patterns for Live Court Status

**Option A: WebSocket (Recommended for low-latency)**
- Update court status icon within 1 second of change
- Animate transitions (fade-in for availability change, pulse for booking alert)
- Show "Last updated 2 seconds ago" timestamp in small gray text

**Option B: Polling (Fallback)**
- Refresh every 10 seconds (acceptable for booking interface)
- Debounce rapid updates to avoid visual flickering

**Notification UX**
- **Toast** (bottom-right): Payment confirmation, booking reminder (auto-dismiss 5 seconds)
- **Inline alert** (above fold): Court no longer available (requires action)
- **Badge** (on navigation): Pending payments count, staff messages count

**Push Notifications** (Mobile)
- Booking reminder: 30 mins before booking
- Payment failed: Immediate
- Promotional offer: Only if opted-in (Vietnamese users prefer permission-based)

---

## 7. Vietnamese Market Considerations

### Payment Methods
- **Primary**: MoMo (most popular), VNPay, ZaloPay
- **Secondary**: Bank transfer, cash payment on-site
- Display QR code prominent for mobile payments

### Language & Tone
- **Formal but friendly**: Use "Xin" (please), proper titles ("Anh/Chị")
- **Error messages**: Avoid technical jargon (e.g., "Vui lòng kiểm tra lại thông tin" instead of "Invalid input")

### Peak Business Hours
- Design for peak traffic Fri-Sun evenings (after work) + weekday mornings
- Use skeleton loaders for 2-3 second initial load, then show data

### Time Zone
- All staff location timestamps in UTC+0 (stored in DB)
- Display to users in **Asia/Ho_Chi_Minh** (UTC+7)

---

## 8. Implementation Checklist

### Before Launch (All Platforms)

- [ ] Contrast ratios tested (WebAIM Color Contrast Checker)
- [ ] Keyboard navigation verified (Tab through entire app)
- [ ] Screen reader tested (NVDA/JAWS on Windows, VoiceOver on Mac/iOS)
- [ ] Form validation tested (inline errors appear correctly)
- [ ] Mobile responsive tested (375px to 1440px widths)
- [ ] Payment flow tested (all 3 e-wallet methods)
- [ ] Real-time updates tested (WebSocket connectivity, 10-second updates)
- [ ] Vietnamese text rendering verified (no character encoding issues)
- [ ] Performance metrics met (LCP <2.5s, CLS <0.1)

### Design Deliverables

- [ ] Component library with 30+ reusable components (buttons, inputs, cards, modals)
- [ ] Color palette file (CSS variables, Figma shared library)
- [ ] Typography scale applied across all text
- [ ] Dark mode support (toggle in settings, persist preference)
- [ ] Responsive breakpoints: 375px, 768px, 1024px, 1440px

---

## 9. References

- **Material Design 3**: https://m3.material.io/
- **WCAG 2.1 Quick Reference**: https://www.w3.org/WAI/WCAG21/quickref/
- **Nielsen Norman 10 Usability Heuristics**: https://www.nngroup.com/articles/ten-usability-heuristics/
- **Booking UX Best Practices**: Baymard Institute, Nielsen Norman Group
- **Dashboard Design**: Sigma Computing, Sisense, UXPin

---

**Last Updated**: November 2025
**Maintained by**: Design System Team
**Status**: Approved for 911SD Project

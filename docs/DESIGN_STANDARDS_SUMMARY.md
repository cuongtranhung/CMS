# UI/UX Design Standards Summary
## 911SD Sports Court Management System

**Quick Reference** for designers and developers implementing the booking platform for Vietnamese sports venues.

---

## Core Principles (Apply Everywhere)

- **Clarity**: 5-second dashboard rule—find key metrics instantly
- **Consistency**: One design system across web, mobile, kiosk
- **Accessibility**: WCAG 2.1 AA (4.5:1 contrast, keyboard navigation, screen readers)
- **Vietnamese-First**: Date format DD/MM/YYYY, currency with separators (1,000,000đ), MoMo/VNPay payments

---

## Design Tokens

### Color Palette
```
Primary:        #1E40AF (Blue) → Actions, CTAs
Success:        #10B981 (Green) → Confirmed bookings
Warning:        #F59E0B (Amber) → Maintenance alerts
Error:          #EF4444 (Red) → Validation errors
Background:     #FFFFFF (Light) / #0F172A (Dark)
Text:           #1E293B (Dark text) / #F1F5F9 (Light text on dark)
```

### Typography
- **Display**: 32px bold (dashboard titles)
- **Headline**: 24px bold (section headers)
- **Title**: 18px semi-bold (card titles)
- **Body**: 14px regular (main content)
- **Caption**: 12px regular (helper text, timestamps)
- **Font**: Inter, Segoe UI, SF Pro (system defaults)

### Spacing (8px grid)
- xs: 4px | sm: 8px | md: 16px | lg: 24px | xl: 32px | 2xl: 48px

### Components
- Border radius: 6px (Material Design 3)
- Touch targets (mobile): 44×44px minimum
- Focus indicator: 2px solid border (no outline)
- Shadows: 4 elevation levels (level 0 = flat, level 4 = modal)

---

## Platform Guidelines

### Admin Dashboard (React + Tailwind)
- **Layout**: 12-column grid, collapsible sidebar, top header
- **Home screen**: KPI cards + occupancy chart + pending bookings
- **Real-time**: WebSocket updates (1s for court status, 10s polling fallback)
- **Dark mode**: Supported, user preference saved

### Public Booking Website (Mobile-responsive)
- **Flow**: Calendar → Court grid → Checkout (3 steps max)
- **Mobile**: Thumb-zone buttons at bottom, swipeable date carousel
- **LCP target**: <2.5 seconds, skeleton loaders for initial state
- **Payment**: MoMo, VNPay, ZaloPay prominent; guest checkout first

### Mobile App (Flutter)
- **Design**: Material Design 3 (Android) + HIG (iOS)
- **Tabs**: Home (quick book) → Search → Bookings → Profile
- **Touch**: 48dp minimum buttons, 16dp spacing
- **Offline**: Cache court data, sync when online

### Kiosk Display (PWA/Touch)
- **Use**: On-site check-in + status board (no login required)
- **Text**: 24px+ for distance reading, high contrast (black/white)
- **Buttons**: 64px+, 32px padding
- **Auto-refresh**: Court status every 10 seconds, home screen after 2min inactivity

---

## Form & Validation (Booking/Payment)

**Input Design**
- Padding: 12px 16px, border: 1px #E2E8F0, radius: 6px
- Focus: 2px solid #1E40AF (blue border, no outline)
- Error: Red border + error icon + helper text below
- Success: Green checkmark on valid required fields

**Validation Strategy**
- Real-time on blur (not onChange—too noisy)
- Error messages: Plain Vietnamese, suggest fix (e.g., "Vui lòng nhập email hợp lệ")
- ARIA labels: `aria-invalid="true"` + `aria-describedby` for screen readers
- Progressive disclosure: Hide advanced fields, show "More options" toggle

**Multi-Step Forms**
- Progress bar showing current step (3-4 steps max)
- Clear back/next buttons, save draft capability
- Show order summary sticky (mobile: at bottom, desktop: right sidebar)

---

## Dashboard & Data Viz

**KPI Card Layout**
1. Metric name (14px gray)
2. Large number (32px bold, primary color)
3. Trend indicator (↑ green or ↓ red with % change)
4. Comparison (vs. yesterday / last week)

**Chart Types**
- **Occupancy over time**: Line chart (hourly, real-time)
- **Court usage breakdown**: Stacked bar or heatmap
- **Payment status**: Pie chart (cash/MoMo/VNPay split)
- **Revenue trend**: Line with comparison overlay

**Interactivity**
- Drill-down: Click bar → detailed breakdown
- Date range picker: 7d / 30d / custom
- Export: CSV/PDF for reports
- Real-time badge: "Updated 2 seconds ago"

---

## Real-Time Updates & Notifications

**Court Status Updates**
- WebSocket preferred (1-second latency)
- Fallback: 10-second polling
- UI: Animate transitions (fade-in for availability changes)
- Notification: Show "2 people viewing this slot" (social proof)

**Notifications**
- **Toast** (bottom-right): Payment confirmed, booking reminder → auto-dismiss 5s
- **Inline alert** (above fold): Court no longer available → requires action
- **Badge**: Pending payment count, unread messages count
- **Push** (mobile): Reminder 30min before, payment failed (immediate), offers (opt-in)

---

## Accessibility Checklist (WCAG 2.1 AA)

- [ ] Text contrast: 4.5:1 (normal), 3:1 (UI components)
- [ ] Keyboard navigation: Tab, Enter, Space work everywhere
- [ ] Focus visible: 2px border on focused elements
- [ ] Color + icon: Don't use color alone (always pair with text/icon)
- [ ] Error messages: Plain language, suggest fix
- [ ] Skip links: "Skip to main content" on focus
- [ ] Screen readers: ARIA labels on icons, modals, form fields
- [ ] Responsive: Test 375px, 768px, 1024px, 1440px widths
- [ ] Vietnamese: UTF-8 encoding, no character rendering issues

---

## Vietnamese Localization

| Element | Format | Example |
|---------|--------|---------|
| **Date** | DD/MM/YYYY | 15/11/2025 |
| **Time** | 24-hour, HH:MM | 14:30 (not 2:30 PM) |
| **Currency** | VND with separators | 1,000,000đ |
| **Phone** | +84 prefix | +84 987 654 321 |
| **Payment** | Primary: MoMo, VNPay, ZaloPay | Show as tabs, not dropdowns |
| **Language** | Formal, polite (Anh/Chị) | "Vui lòng..." not "Hãy..." |

---

## Performance Targets

| Metric | Target | Tool |
|--------|--------|------|
| **LCP** (Largest Contentful Paint) | <2.5s | Google PageSpeed |
| **FID** (First Input Delay) | <100ms | Chrome DevTools |
| **CLS** (Cumulative Layout Shift) | <0.1 | Lighthouse |
| **API P95** | <500ms | Server monitoring |
| **Court status update** | <10s polling | WebSocket preferred |

---

## Implementation Roadmap

1. **Phase 1 (Core)**: Design tokens + component library (buttons, inputs, cards, modals)
2. **Phase 2 (Booking)**: Booking form + payment flow (MoMo, VNPay, ZaloPay)
3. **Phase 3 (Dashboard)**: Admin dashboard + KPI cards + real-time charts
4. **Phase 4 (Polish)**: Dark mode, mobile optimization, accessibility audit
5. **Phase 5 (Launch)**: Full WCAG 2.1 AA compliance, performance optimization

---

## Quick Links

- **Full Design Standards**: `/docs/UI_UX_DESIGN_STANDARDS.md`
- **Material Design 3**: https://m3.material.io/
- **WCAG 2.1 AA**: https://www.w3.org/WAI/WCAG21/quickref/
- **Figma Component Library**: (Link TBA)
- **Design Review Checklist**: (Link TBA)

---

*Created: November 2025 | 911SD Project | Vietnamese Sports Court Management System*

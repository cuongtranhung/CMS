# UI Implementation Plan - CMS

Kế hoạch implement 177 UI screens từ mockups đã tạo trong thư mục `/docs`.

## 📊 Tổng Quan

### Thống Kê
- **Tổng số screens**: 177
- **Tổng số modules**: 10
- **Admin Dashboard**: 102 screens
- **Public Website**: 48 screens
- **Mobile App**: 27 screens

### Mockup Files
```
docs/
├── UI_MOCKUPS_MODULE1_COURT_MANAGEMENT.md (10 screens)
├── UI_MOCKUPS_MODULE2_PART1_ADMIN.md (12 screens)
├── UI_MOCKUPS_MODULE2_PART2_PUBLIC.md (13 screens)
├── UI_MOCKUPS_MODULE3_PAYMENT_BILLING.md (12 screens)
├── UI_MOCKUPS_MODULE4_MEMBERSHIP.md (23 screens)
├── UI_MOCKUPS_MODULE5_CRM.md (18 screens)
├── UI_MOCKUPS_MODULE6_TOURNAMENT.md (20 screens)
├── UI_MOCKUPS_MODULE7_STAFF.md (15 screens)
├── UI_MOCKUPS_MODULE8_INVENTORY.md (19 screens)
├── UI_MOCKUPS_MODULE9_ANALYTICS.md (18 screens)
└── UI_MOCKUPS_MODULE10_MARKETING.md (17 screens)
```

## 🎯 Implementation Strategy

### Phase 1: Foundation (Week 1-2)
**Priority**: Critical infrastructure

#### 1.1 Base Layout & Navigation
- [ ] Main Layout Component (Header, Sidebar, Content)
- [ ] Navigation Menu (10 modules)
- [ ] Breadcrumb Component
- [ ] Responsive Design (Desktop, Tablet, Mobile)
- [ ] Theme Configuration (MUI)
- [ ] Authentication Layout (Login/Register)

#### 1.2 Common Components
- [ ] Data Table Component (with pagination, sorting, filtering)
- [ ] Form Components (Input, Select, DatePicker, etc.)
- [ ] Modal/Dialog Component
- [ ] Card Component
- [ ] Stats Card Component
- [ ] Chart Components (Line, Bar, Pie, Area)
- [ ] Loading States
- [ ] Empty States
- [ ] Error Boundaries

#### 1.3 Routing Structure
```typescript
/dashboard                 → Dashboard
/courts                    → Court Management
/bookings                  → Booking System
/payments                  → Payment & Billing
/memberships              → Membership Management
/customers                → CRM
/tournaments              → Tournaments
/staff                    → Staff Management
/inventory                → Inventory
/analytics                → Analytics & Reporting
/marketing                → Marketing
```

---

### Phase 2: Core Modules (Week 3-6)

#### Module 1: Court Management (10 screens) - Week 3
**Priority**: HIGH - Core business functionality

**Screens**:
1. [ ] Court List Screen (grid/list view, filters)
2. [ ] Add/Edit Court Form (3-step wizard)
3. [ ] Court Detail View (info, photos, history)
4. [ ] Court Status Dashboard (real-time 8×16 grid)
5. [ ] Pricing Rules Configuration (peak/off-peak)
6. [ ] Operating Hours Settings (weekly schedule)
7. [ ] Court Features & Amenities
8. [ ] Maintenance Schedule (calendar)
9. [ ] Maintenance History Log
10. [ ] Court Performance Analytics

**Estimated Time**: 5-7 days
**Components**: 15-20 components

---

#### Module 2: Booking System - Admin (12 screens) - Week 4
**Priority**: CRITICAL - Revenue driver

**Screens**:
1. [ ] Booking Calendar - Day View (time grid)
2. [ ] Booking Calendar - Week View (heatmap)
3. [ ] Booking Calendar - Month View (overview)
4. [ ] Booking List View (filters, search, export)
5. [ ] Booking Detail Modal (tabs, timeline)
6. [ ] Quick Booking Form - Walk-in (3-step)
7. [ ] Edit Booking Modal (modify/cancel)
8. [ ] Recurring Booking Setup (patterns)
9. [ ] Group Booking Interface (multi-court)
10. [ ] Check-in/Check-out Screen (QR scanner)
11. [ ] Booking Conflicts Resolution
12. [ ] Waitlist Management

**Estimated Time**: 6-8 days
**Components**: 20-25 components
**Key Features**: Real-time updates (SignalR), QR code, drag-drop calendar

---

#### Module 2: Booking System - Public (13 screens) - Week 5
**Priority**: CRITICAL - Customer-facing

**Screens**:
1. [ ] Homepage - Hero Search
2. [ ] Search Results - Map + List
3. [ ] Venue Detail Page (photos, reviews)
4. [ ] Realtime Availability Calendar
5. [ ] Booking Step 1: Select Court & Time
6. [ ] Booking Step 2: Customer Information
7. [ ] Booking Step 3: Payment (MoMo/VNPay/ZaloPay)
8. [ ] Booking Step 4: Confirmation + QR
9. [ ] My Bookings Dashboard
10. [ ] Mobile Home Search
11. [ ] Mobile Court Detail
12. [ ] Mobile Booking Flow
13. [ ] Mobile QR Check-in

**Estimated Time**: 6-8 days
**Components**: 20-30 components
**Key Features**: Google Maps, Payment integration, QR code, Mobile responsive

---

#### Module 3: Payment & Billing (12 screens) - Week 6
**Priority**: HIGH - Financial operations

**Screens**:
1. [ ] Transaction List (filters, search)
2. [ ] Payment Dashboard (KPIs, charts)
3. [ ] Process Payment Interface (gateway selection)
4. [ ] Payment Detail Modal
5. [ ] Refund Processing
6. [ ] Invoice List
7. [ ] Invoice Detail & Print Preview
8. [ ] Debt Management Dashboard
9. [ ] Payment Reminders
10. [ ] Pricing Rules Configuration
11. [ ] Dynamic Pricing Settings
12. [ ] Payment Analytics

**Estimated Time**: 5-7 days
**Components**: 15-20 components
**Key Features**: Payment gateway integration, Invoice printing, Charts

---

### Phase 3: Extended Modules (Week 7-10)

#### Module 4: Membership Management (23 screens) - Week 7-8
**Priority**: MEDIUM-HIGH

**Admin Screens (15)**:
1. [ ] Membership Plans List
2. [ ] Create Plan Wizard (3 steps)
3. [ ] Edit Plan Form
4. [ ] Members Directory
5. [ ] Member Detail Profile
6. [ ] Usage Tracking Dashboard
7. [ ] Auto-renewal Settings
8. [ ] Freeze Request Management
9. [ ] Upgrade/Downgrade Flow
10. [ ] Guest Passes Management
11. [ ] Membership Analytics
12. [ ] Renewal Campaigns
13. [ ] Expired Members Recovery

**Customer Screens (8)**:
14. [ ] Browse Plans Public
15. [ ] Plan Detail View
16. [ ] Purchase Flow (3 steps)
17. [ ] My Membership Dashboard
18. [ ] Freeze Request Form
19. [ ] Upgrade Request Form

**Estimated Time**: 10-12 days

---

#### Module 5: CRM (18 screens) - Week 9
**Priority**: MEDIUM

**Screens**:
1. [ ] Customer Directory (RFM segments)
2. [ ] Add/Edit Customer Form
3. [ ] Customer Profile 360°
4. [ ] Customer Timeline
5. [ ] Segments Dashboard
6. [ ] Create Segment Form
7. [ ] Segment Rules Builder
8. [ ] Loyalty Points Dashboard
9. [ ] Loyalty Tier Configuration
10. [ ] Points Transaction History
11. [ ] Manual Points Adjustment
12. [ ] Communication Center
13. [ ] Support Tickets List
14. [ ] Ticket Detail View
15. [ ] Customer Analytics
16. [ ] RFM Matrix Visualization
17. [ ] Churn Prediction
18. [ ] Customer Lifetime Value Report

**Estimated Time**: 8-10 days

---

### Phase 4: Advanced Features (Week 11-14)

#### Module 6: Tournament & Events (20 screens) - Week 11
**Priority**: MEDIUM-LOW

**Screens**:
1. [ ] Tournament List
2. [ ] Create Tournament Wizard (3 steps)
3. [ ] Tournament Dashboard
4. [ ] Bracket - Single Elimination
5. [ ] Bracket - Double Elimination
6. [ ] Bracket - Round Robin
7. [ ] Participant Registration
8. [ ] Participant List
9. [ ] Match Scheduling
10. [ ] Live Scoring Interface
11. [ ] Match Detail
12. [ ] Tournament Standings
13. [ ] Results Leaderboard
14. [ ] Prize Distribution
15. [ ] Certificates Generation
16. [ ] Photo Gallery
17. [ ] Tournament Analytics
18. [ ] Public Tournament Page

**Estimated Time**: 9-11 days

---

#### Module 7: Staff Management (15 screens) - Week 12
**Priority**: MEDIUM

**Screens**:
1. [ ] Staff Directory
2. [ ] Add/Edit Staff Form
3. [ ] Staff Profile & Permissions
4. [ ] Role Configuration
5. [ ] Shift Schedule Calendar
6. [ ] Create Shift Template
7. [ ] Shift Assignment
8. [ ] Time-off Management
9. [ ] Attendance Tracking
10. [ ] Check-in/Check-out Interface
11. [ ] Performance Dashboard
12. [ ] KPI Scorecard
13. [ ] Commission Calculation
14. [ ] Payroll Summary
15. [ ] Staff Analytics

**Estimated Time**: 7-9 days

---

#### Module 8: Inventory & Equipment (19 screens) - Week 13
**Priority**: MEDIUM-LOW

**Screens**:
1. [ ] Equipment Catalog
2. [ ] Add Equipment Form (3 steps)
3. [ ] Edit Equipment Form
4. [ ] Equipment Detail View
5. [ ] Rental Management Interface
6. [ ] New Rental Form
7. [ ] Return Equipment Flow
8. [ ] Active Rentals List
9. [ ] Retail POS Interface
10. [ ] Sales Transaction
11. [ ] Stock Management Dashboard
12. [ ] Stock List
13. [ ] Stock Alerts
14. [ ] Purchase Order Form
15. [ ] Receive Stock
16. [ ] Inventory Count Interface
17. [ ] Barcode/QR Scanner
18. [ ] Equipment Maintenance Log
19. [ ] Inventory Analytics

**Estimated Time**: 8-10 days

---

### Phase 5: Analytics & Marketing (Week 15-16)

#### Module 9: Analytics & Reporting (18 screens) - Week 15
**Priority**: MEDIUM

**Screens**:
1. [ ] Executive Dashboard (6 KPIs)
2. [ ] Revenue Reports
3. [ ] Revenue Charts
4. [ ] Court Utilization Dashboard
5. [ ] Utilization Heatmap
6. [ ] Customer Analytics
7. [ ] Cohort Analysis
8. [ ] Churn Prediction
9. [ ] P&L Statement
10. [ ] Cash Flow Statement
11. [ ] AR/AP Aging Reports
12. [ ] Operational Reports
13. [ ] Booking Metrics
14. [ ] Staff Performance Reports
15. [ ] Predictive Analytics
16. [ ] Custom Report Builder
17. [ ] Scheduled Reports
18. [ ] Export Interface

**Estimated Time**: 8-10 days

---

#### Module 10: Marketing & Promotion (17 screens) - Week 16
**Priority**: MEDIUM-LOW

**Screens**:
1. [ ] Marketing Dashboard (ROAS 18.5x)
2. [ ] Campaign List
3. [ ] Create Campaign Wizard (5 steps)
4. [ ] Email Builder (WYSIWYG)
5. [ ] SMS Builder
6. [ ] Push Notification Builder
7. [ ] Voucher Management
8. [ ] Create Voucher Form
9. [ ] Referral Program Dashboard
10. [ ] Loyalty Program Settings
11. [ ] Marketing Automation Workflows
12. [ ] A/B Testing Interface
13. [ ] Marketing Analytics

**Estimated Time**: 7-9 days

---

## 🛠️ Technical Implementation

### Frontend Architecture

```
frontend/src/
├── components/
│   ├── layout/
│   │   ├── MainLayout.tsx
│   │   ├── Header.tsx
│   │   ├── Sidebar.tsx
│   │   └── Footer.tsx
│   ├── common/
│   │   ├── DataTable/
│   │   ├── FormFields/
│   │   ├── Modal/
│   │   ├── Card/
│   │   └── Charts/
│   └── forms/
│       ├── VenueForm/
│       ├── CourtForm/
│       └── BookingForm/
│
├── pages/
│   ├── Dashboard/
│   ├── Courts/
│   │   ├── CourtList.tsx
│   │   ├── CourtForm.tsx
│   │   ├── CourtDetail.tsx
│   │   └── CourtStatus.tsx
│   ├── Bookings/
│   │   ├── BookingCalendar.tsx
│   │   ├── BookingList.tsx
│   │   ├── QuickBooking.tsx
│   │   └── CheckIn.tsx
│   ├── Payments/
│   ├── Memberships/
│   ├── Customers/
│   ├── Tournaments/
│   ├── Staff/
│   ├── Inventory/
│   ├── Analytics/
│   └── Marketing/
│
└── features/
    ├── courts/
    ├── bookings/
    ├── payments/
    └── ...
```

### Component Library
- **Material-UI (MUI)**: Primary UI framework
- **React Hook Form**: Form management
- **Yup**: Validation
- **Recharts**: Charts and analytics
- **SignalR Client**: Real-time updates
- **React Router**: Navigation
- **Axios**: API calls

### State Management
- **React Context**: Global state (Auth, Theme, Notifications)
- **React Hooks**: Local state (useState, useEffect)
- **Custom Hooks**: Reusable logic (useAuth, useBooking, useSignalR)

---

## 📅 Timeline Estimates

### Option 1: Manual Development
**Total Time**: 16 weeks (4 months)

| Phase | Duration | Modules |
|-------|----------|---------|
| Foundation | 2 weeks | Layout, Common Components |
| Core Modules | 4 weeks | Court, Booking, Payment |
| Extended Modules | 4 weeks | Membership, CRM |
| Advanced Features | 4 weeks | Tournament, Staff, Inventory |
| Analytics & Marketing | 2 weeks | Analytics, Marketing |

**Team**: 2-3 frontend developers

---

### Option 2: AI-Assisted Development (RECOMMENDED)
**Total Time**: 6-8 weeks

**Tools**:
- **v0.dev**: Component generation from mockups
- **GitHub Copilot**: Code completion
- **Magic UI Tool**: UI component builder (MCP)

**Process**:
1. Paste mockup description → v0.dev
2. Generate component code
3. Copy to codebase
4. Integrate with API
5. Test and refine

**Time Savings**: 60-70% faster

**See**: `docs/AUTO_UI_GENERATION_GUIDE.md`

---

## 🎯 Priority Order (Recommended)

### Sprint 1 (Week 1-2): Foundation + Authentication
1. ✅ Setup base layout
2. ✅ Navigation structure
3. ✅ Authentication screens (Login/Register)
4. ✅ Dashboard home
5. ✅ Common components library

### Sprint 2 (Week 3-4): Court & Booking (Core Revenue)
**Module 2 (Booking)** - FIRST because it's revenue-critical
6. ✅ Booking Calendar (Day/Week/Month views)
7. ✅ Quick Booking Form
8. ✅ Booking List & Detail
9. ✅ Public Booking Website
10. ✅ Check-in/Check-out

**Module 1 (Court)**
11. ✅ Court List & Detail
12. ✅ Court Status Dashboard
13. ✅ Add/Edit Court

### Sprint 3 (Week 5-6): Payment
**Module 3 (Payment)**
14. ✅ Payment Processing
15. ✅ Transaction List
16. ✅ Invoice Management
17. ✅ Payment Analytics

### Sprint 4 (Week 7-8): Membership & CRM
**Module 4 (Membership)**
18. ✅ Membership Plans
19. ✅ Members Management
20. ✅ Usage Tracking

**Module 5 (CRM)**
21. ✅ Customer Directory
22. ✅ Customer Profile 360°
23. ✅ Loyalty System

### Sprint 5-6 (Week 9-12): Advanced Features
**Module 6-8** (Tournament, Staff, Inventory)
24. ✅ Tournament Management
25. ✅ Staff & Scheduling
26. ✅ Inventory & Equipment

### Sprint 7-8 (Week 13-16): Analytics & Marketing
**Module 9-10** (Analytics, Marketing)
27. ✅ Reports & Analytics
28. ✅ Marketing Campaigns

---

## 🔧 Implementation Checklist Per Screen

For each screen, complete these steps:

### 1. Component Structure
- [ ] Create page component file
- [ ] Define TypeScript interfaces
- [ ] Setup state management
- [ ] Create layout structure

### 2. UI Implementation
- [ ] Implement UI mockup design
- [ ] Add responsive breakpoints
- [ ] Apply Material-UI theming
- [ ] Add loading states
- [ ] Add error states
- [ ] Add empty states

### 3. API Integration
- [ ] Connect to backend API
- [ ] Implement CRUD operations
- [ ] Add error handling
- [ ] Add success notifications
- [ ] Implement data validation

### 4. Real-time Features
- [ ] Setup SignalR connection
- [ ] Listen for updates
- [ ] Update UI in real-time

### 5. Testing & Polish
- [ ] Test all user flows
- [ ] Test responsive design
- [ ] Test error scenarios
- [ ] Add Vietnamese translations
- [ ] Optimize performance

---

## 📦 Dependencies Needed

### Additional Packages
```json
{
  "dependencies": {
    "@mui/x-date-pickers": "^6.18.4",
    "@mui/x-data-grid": "^6.18.4",
    "react-big-calendar": "^1.8.5",
    "react-qr-code": "^2.0.12",
    "qrcode.react": "^3.1.0",
    "@googlemaps/react-wrapper": "^1.1.35",
    "recharts": "^2.10.3",
    "react-dropzone": "^14.2.3",
    "react-beautiful-dnd": "^13.1.1",
    "react-quill": "^2.0.0"
  }
}
```

---

## 🎨 Design Standards Reference

**Read before implementing:**
- `docs/UI_UX_DESIGN_STANDARDS.md` - Design system
- `docs/DESIGN_STANDARDS_SUMMARY.md` - Quick reference

**Key Standards**:
- **Colors**: Primary #1976d2, Secondary #dc004e
- **Typography**: Roboto font family
- **Spacing**: 8px grid system
- **Breakpoints**: Mobile 320px, Tablet 768px, Desktop 1024px
- **Language**: Vietnamese (VN)
- **Currency**: VND (1,000,000đ format)
- **Date Format**: DD/MM/YYYY

---

## 🚀 Quick Start Guide

### Step 1: Read Mockups
```bash
# Xem tổng quan
cat /mnt/c/Users/Admin/source/repos/CMS/docs/UI_MOCKUPS_INDEX.md

# Xem mockup cụ thể
cat /mnt/c/Users/Admin/source/repos/CMS/docs/UI_MOCKUPS_MODULE1_COURT_MANAGEMENT.md
```

### Step 2: Choose Implementation Method

**Option A: AI Generation**
```bash
# Read guide
cat /mnt/c/Users/Admin/source/repos/CMS/docs/AUTO_UI_GENERATION_GUIDE.md

# Use v0.dev or Magic UI Tool (MCP)
# Paste mockup descriptions
# Generate components
# Copy to codebase
```

**Option B: Manual Development**
```bash
# Read guide
cat /mnt/c/Users/Admin/source/repos/CMS/docs/FIGMA_CONVERSION_GUIDE.md

# Create components manually
# Follow design standards
# Implement from mockups
```

### Step 3: Start Implementation
```bash
cd frontend
npm install
npm run dev
```

---

## 📋 Current Status

### Completed
- ✅ Backend API (29 endpoints)
- ✅ Database schema (35+ tables)
- ✅ UI Mockups (177 screens)
- ✅ Design Standards
- ✅ Project structure

### In Progress
- 🔄 Frontend UI implementation

### Not Started
- ⏳ Mobile app (Flutter)
- ⏳ PWA Kiosk display

---

## 📞 Next Actions

### Immediate (This Week)
1. **Start with Foundation**:
   - Setup main layout
   - Create navigation
   - Build common components

2. **Then Core Module**:
   - Module 2 (Booking) - FIRST
   - Module 1 (Court) - SECOND
   - Module 3 (Payment) - THIRD

### Team Assignments (If applicable)
- **Dev 1**: Layout + Module 1 (Court)
- **Dev 2**: Module 2 (Booking Admin)
- **Dev 3**: Module 2 (Booking Public)

---

## 📚 Resources

### Documentation
- `/docs/UI_MOCKUPS_INDEX.md` - This index
- `/docs/UI_MOCKUPS_MODULE*.md` - Detailed mockups
- `/docs/AUTO_UI_GENERATION_GUIDE.md` - AI generation guide
- `/backend/API_DOCUMENTATION.md` - API reference

### Tools
- **Swagger UI**: http://localhost:5002/swagger
- **Figma**: Design tool (optional)
- **v0.dev**: AI component generator
- **MCP Magic Tool**: `/ui` command in Claude Code

---

**Total Screens**: 177
**Estimated Manual Time**: 16 weeks
**Estimated AI-Assisted Time**: 6-8 weeks
**Status**: ✅ Ready to implement

🎉 **Let's build the UI!**

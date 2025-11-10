# Frontend Setup Guide

Hướng dẫn setup và chạy frontend React TypeScript cho CMS.

## ✅ Đã Hoàn Thành

### Base Layout & Navigation Structure
- ✅ **MainLayout** - Layout chính với Header + Sidebar
- ✅ **Header** - AppBar với user menu, notifications
- ✅ **Sidebar** - Navigation menu với 10 modules
- ✅ **AuthContext** - Authentication state management
- ✅ **ProtectedRoute** - Route protection
- ✅ **Routing** - React Router với 11 routes
- ✅ **Common Components** - PageHeader, StatCard, LoadingSpinner, EmptyState
- ✅ **Dashboard** - Trang tổng quan với stats
- ✅ **Login** - Trang đăng nhập
- ✅ **NotFound** - Trang 404

## 📁 Cấu Trúc Files Đã Tạo

```
frontend/src/
├── components/
│   ├── layout/
│   │   ├── MainLayout.tsx        ✅ Main layout wrapper
│   │   ├── Header.tsx             ✅ Top navigation bar
│   │   └── Sidebar.tsx            ✅ Side navigation (10 modules)
│   ├── common/
│   │   ├── PageHeader.tsx         ✅ Page title + breadcrumbs
│   │   ├── StatCard.tsx           ✅ Statistics card
│   │   ├── LoadingSpinner.tsx     ✅ Loading state
│   │   ├── EmptyState.tsx         ✅ Empty state
│   │   └── index.ts               ✅ Barrel export
│   └── ProtectedRoute.tsx         ✅ Auth guard
│
├── pages/
│   ├── Login.tsx                  ✅ Login page
│   ├── Dashboard.tsx              ✅ Dashboard page
│   └── NotFound.tsx               ✅ 404 page
│
├── contexts/
│   └── AuthContext.tsx            ✅ Auth state management
│
├── types/
│   ├── auth.ts                    ✅ Auth types
│   └── index.ts                   ✅ Entity types
│
├── services/
│   ├── api.ts                     ✅ Axios config
│   └── signalr.ts                 ✅ SignalR service
│
├── utils/
│   └── formatters.ts              ✅ Vietnamese formatters
│
├── App.tsx                        ✅ Root component with routing
├── main.tsx                       ✅ Entry point
├── theme.ts                       ✅ MUI theme
└── index.css                      ✅ Global styles
```

## 🎯 Navigation Structure (10 Modules)

1. 📊 **Tổng quan** (`/dashboard`) - Dashboard
2. 🏸 **Quản lý Sân** (`/courts`) - Court Management
3. 📅 **Đặt sân** (`/bookings`) - Booking System
4. 💳 **Thanh toán** (`/payments`) - Payment & Billing
5. 🎫 **Thành viên** (`/memberships`) - Membership Management
6. 👥 **Khách hàng** (`/customers`) - CRM
7. 🏆 **Giải đấu** (`/tournaments`) - Tournament & Events
8. 👔 **Nhân viên** (`/staff`) - Staff Management
9. 📦 **Kho hàng** (`/inventory`) - Inventory & Equipment
10. 📈 **Báo cáo** (`/analytics`) - Analytics & Reporting
11. 📢 **Marketing** (`/marketing`) - Marketing & Promotion

## 🚀 Cách Chạy Frontend

### 1. Install Dependencies

```bash
cd /mnt/c/Users/Admin/source/repos/CMS/frontend
npm install
```

### 2. Create .env File

```bash
cp .env.example .env
```

Nội dung `.env`:
```env
VITE_API_BASE_URL=http://localhost:5002
VITE_SIGNALR_HUB_URL=http://localhost:5002/hubs
VITE_ENVIRONMENT=development
```

### 3. Start Development Server

```bash
npm run dev
```

Frontend sẽ chạy tại: **http://localhost:3002**

### 4. Login

**Test credentials** (mock login):
```
Email: admin@cms.vn
Password: (bất kỳ)
```

## 🎨 Tính Năng Đã Implement

### Authentication
- ✅ Login form với validation
- ✅ Mock authentication (chưa kết nối API)
- ✅ Protected routes
- ✅ Auto redirect if not authenticated
- ✅ User menu với logout

### Layout
- ✅ Responsive sidebar (desktop + mobile)
- ✅ Fixed header với notifications
- ✅ Mobile hamburger menu
- ✅ Material-UI theming
- ✅ Breadcrumb navigation

### Dashboard
- ✅ 4 stat cards (Revenue, Bookings, Customers, Occupancy)
- ✅ Trend indicators (+12.5%, +8, etc.)
- ✅ Quick action panels
- ✅ Recent activity section

### Components
- ✅ Reusable StatCard
- ✅ PageHeader with breadcrumbs
- ✅ Loading spinner
- ✅ Empty state
- ✅ 404 page

## 🧪 Testing

### Test Navigation

1. **Login** → Go to http://localhost:3002/login
2. **Enter credentials** → admin@cms.vn
3. **Dashboard** → Auto redirect to /dashboard
4. **Click sidebar items** → Navigate to modules
5. **Test mobile** → Toggle hamburger menu
6. **Logout** → User menu → Đăng xuất

### Expected Behavior

- ✅ Unauthenticated → Redirect to /login
- ✅ Login → Redirect to /dashboard
- ✅ Protected routes → Require auth
- ✅ Sidebar → Highlight active route
- ✅ Mobile → Sidebar collapses
- ✅ 404 → Show error page for invalid routes

## 📦 Dependencies

### Core
- React 18.2+
- React Router DOM 6.20+
- Material-UI 5.14+
- TypeScript 5.2+

### State & Data
- Axios 1.6+
- SignalR Client 8.0+

### Utils
- date-fns 3.0+ (date formatting)
- react-hook-form 7.49+ (forms)
- yup 1.3+ (validation)

## 🎨 Design System

### Colors
- **Primary**: #1976d2 (Blue)
- **Secondary**: #dc004e (Pink)
- **Success**: #2e7d32 (Green)
- **Warning**: #ed6c02 (Orange)
- **Error**: #d32f2f (Red)
- **Info**: #0288d1 (Light Blue)

### Typography
- **Font Family**: Roboto, -apple-system, BlinkMacSystemFont
- **Headings**: Bold weight (600-700)
- **Body**: Regular weight (400)

### Spacing
- **Grid**: 8px base unit
- **Card Padding**: 24px
- **Container Max Width**: xl (1536px)

### Breakpoints
- **xs**: 0px (Mobile)
- **sm**: 600px (Tablet)
- **md**: 900px (Small Desktop)
- **lg**: 1200px (Desktop)
- **xl**: 1536px (Large Desktop)

## 🔧 Next Steps

### Phase 1: Hoàn thiện Foundation (Completed ✅)
- [x] Base layout
- [x] Navigation
- [x] Authentication
- [x] Common components
- [x] Dashboard

### Phase 2: Implement Core Modules (Next)
1. **Module 2: Booking System** (Week 1-2)
   - [ ] Booking Calendar (Day/Week/Month views)
   - [ ] Quick Booking Form
   - [ ] Booking List & Detail
   - [ ] Check-in/Check-out

2. **Module 1: Court Management** (Week 3)
   - [ ] Court List
   - [ ] Add/Edit Court Form
   - [ ] Court Status Dashboard
   - [ ] Pricing Configuration

3. **Module 3: Payment & Billing** (Week 4)
   - [ ] Transaction List
   - [ ] Payment Processing
   - [ ] Invoice Management
   - [ ] Payment Analytics

### Phase 3: Extended Modules (Week 5-8)
- Module 4: Membership
- Module 5: CRM
- Module 6: Tournament
- Module 7: Staff
- Module 8: Inventory
- Module 9: Analytics
- Module 10: Marketing

## 📚 Documentation References

- **UI Mockups**: `/docs/UI_MOCKUPS_MODULE*.md`
- **Implementation Plan**: `/UI_IMPLEMENTATION_PLAN.md`
- **API Documentation**: `/backend/API_DOCUMENTATION.md`
- **Design Standards**: `/docs/UI_UX_DESIGN_STANDARDS.md`

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Kill process on port 3002
lsof -ti:3002 | xargs kill -9

# Or change port in vite.config.ts
```

### Module Not Found
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Type Errors
```bash
# Check TypeScript
npm run build
```

## 🎉 Success Criteria

- [x] Frontend starts on port 3002
- [x] Can login and access dashboard
- [x] Navigation works (10 modules)
- [x] Layout is responsive (mobile, tablet, desktop)
- [x] All common components working
- [x] Mock authentication functional

**Status**: ✅ Foundation COMPLETE
**Next**: Start implementing Module 2 (Booking System)

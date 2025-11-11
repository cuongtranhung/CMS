# Routes Configuration for Module 9 & 10

## Module 9: Analytics & Reporting (16 screens)

### Import Statements
```typescript
import {
  ExecutiveDashboard,
  RevenueReports,
  RevenueCharts,
  UtilizationDashboard,
  UtilizationHeatmap,
  CohortAnalysis,
  ProfitLoss,
  CashFlow,
  AgingReports,
  OperationalReports,
  BookingMetrics,
  StaffPerformance,
  PredictiveAnalytics,
  CustomReportBuilder,
  ScheduledReports,
  ExportInterface,
} from './pages/Analytics';
```

### Route Definitions
```typescript
// Analytics & Reporting Routes
<Route path="/analytics/dashboard" element={<ExecutiveDashboard />} />
<Route path="/analytics/revenue/reports" element={<RevenueReports />} />
<Route path="/analytics/revenue/charts" element={<RevenueCharts />} />
<Route path="/analytics/courts/utilization" element={<UtilizationDashboard />} />
<Route path="/analytics/courts/heatmap" element={<UtilizationHeatmap />} />
<Route path="/analytics/customers/cohort" element={<CohortAnalysis />} />
<Route path="/analytics/financial/profit-loss" element={<ProfitLoss />} />
<Route path="/analytics/financial/cash-flow" element={<CashFlow />} />
<Route path="/analytics/financial/aging" element={<AgingReports />} />
<Route path="/analytics/operations/reports" element={<OperationalReports />} />
<Route path="/analytics/operations/booking-metrics" element={<BookingMetrics />} />
<Route path="/analytics/staff/performance" element={<StaffPerformance />} />
<Route path="/analytics/predictive" element={<PredictiveAnalytics />} />
<Route path="/analytics/custom-reports" element={<CustomReportBuilder />} />
<Route path="/analytics/scheduled-reports" element={<ScheduledReports />} />
<Route path="/analytics/export" element={<ExportInterface />} />
```

## Module 10: Marketing & Promotion (13 screens)

### Import Statements
```typescript
import {
  MarketingDashboard,
  CampaignList,
  CreateCampaign,
  EmailBuilder,
  SMSBuilder,
  PushBuilder,
  VoucherManagement,
  CreateVoucher,
  ReferralProgram,
  LoyaltySettings,
  MarketingAutomation,
  ABTesting,
  MarketingAnalytics,
} from './pages/Marketing';
```

### Route Definitions
```typescript
// Marketing & Promotion Routes
<Route path="/marketing/dashboard" element={<MarketingDashboard />} />
<Route path="/marketing/campaigns" element={<CampaignList />} />
<Route path="/marketing/campaigns/create" element={<CreateCampaign />} />
<Route path="/marketing/content/email" element={<EmailBuilder />} />
<Route path="/marketing/content/sms" element={<SMSBuilder />} />
<Route path="/marketing/content/push" element={<PushBuilder />} />
<Route path="/marketing/vouchers" element={<VoucherManagement />} />
<Route path="/marketing/vouchers/create" element={<CreateVoucher />} />
<Route path="/marketing/referral" element={<ReferralProgram />} />
<Route path="/marketing/loyalty" element={<LoyaltySettings />} />
<Route path="/marketing/automation" element={<MarketingAutomation />} />
<Route path="/marketing/ab-testing" element={<ABTesting />} />
<Route path="/marketing/analytics" element={<MarketingAnalytics />} />
```

## Complete App.tsx Integration

```typescript
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// ... existing imports ...

// Module 9: Analytics
import {
  ExecutiveDashboard,
  RevenueReports,
  RevenueCharts,
  UtilizationDashboard,
  UtilizationHeatmap,
  CohortAnalysis,
  ProfitLoss,
  CashFlow,
  AgingReports,
  OperationalReports,
  BookingMetrics,
  StaffPerformance,
  PredictiveAnalytics,
  CustomReportBuilder,
  ScheduledReports,
  ExportInterface,
} from './pages/Analytics';

// Module 10: Marketing
import {
  MarketingDashboard,
  CampaignList,
  CreateCampaign,
  EmailBuilder,
  SMSBuilder,
  PushBuilder,
  VoucherManagement,
  CreateVoucher,
  ReferralProgram,
  LoyaltySettings,
  MarketingAutomation,
  ABTesting,
  MarketingAnalytics,
} from './pages/Marketing';

function App() {
  return (
    <Router>
      <Routes>
        {/* ... existing routes ... */}

        {/* MODULE 9: ANALYTICS & REPORTING */}
        <Route path="/analytics/dashboard" element={<ExecutiveDashboard />} />
        <Route path="/analytics/revenue/reports" element={<RevenueReports />} />
        <Route path="/analytics/revenue/charts" element={<RevenueCharts />} />
        <Route path="/analytics/courts/utilization" element={<UtilizationDashboard />} />
        <Route path="/analytics/courts/heatmap" element={<UtilizationHeatmap />} />
        <Route path="/analytics/customers/cohort" element={<CohortAnalysis />} />
        <Route path="/analytics/financial/profit-loss" element={<ProfitLoss />} />
        <Route path="/analytics/financial/cash-flow" element={<CashFlow />} />
        <Route path="/analytics/financial/aging" element={<AgingReports />} />
        <Route path="/analytics/operations/reports" element={<OperationalReports />} />
        <Route path="/analytics/operations/booking-metrics" element={<BookingMetrics />} />
        <Route path="/analytics/staff/performance" element={<StaffPerformance />} />
        <Route path="/analytics/predictive" element={<PredictiveAnalytics />} />
        <Route path="/analytics/custom-reports" element={<CustomReportBuilder />} />
        <Route path="/analytics/scheduled-reports" element={<ScheduledReports />} />
        <Route path="/analytics/export" element={<ExportInterface />} />

        {/* MODULE 10: MARKETING & PROMOTION */}
        <Route path="/marketing/dashboard" element={<MarketingDashboard />} />
        <Route path="/marketing/campaigns" element={<CampaignList />} />
        <Route path="/marketing/campaigns/create" element={<CreateCampaign />} />
        <Route path="/marketing/content/email" element={<EmailBuilder />} />
        <Route path="/marketing/content/sms" element={<SMSBuilder />} />
        <Route path="/marketing/content/push" element={<PushBuilder />} />
        <Route path="/marketing/vouchers" element={<VoucherManagement />} />
        <Route path="/marketing/vouchers/create" element={<CreateVoucher />} />
        <Route path="/marketing/referral" element={<ReferralProgram />} />
        <Route path="/marketing/loyalty" element={<LoyaltySettings />} />
        <Route path="/marketing/automation" element={<MarketingAutomation />} />
        <Route path="/marketing/ab-testing" element={<ABTesting />} />
        <Route path="/marketing/analytics" element={<MarketingAnalytics />} />

        {/* Default redirect */}
        <Route path="*" element={<Navigate to="/analytics/dashboard" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
```

## Navigation Menu Configuration

### Analytics Menu Items
```typescript
{
  title: 'Analytics & Reporting',
  icon: <Assessment />,
  children: [
    { title: 'Dashboard Tổng Quan', path: '/analytics/dashboard' },
    {
      title: 'Doanh Thu',
      children: [
        { title: 'Báo Cáo Chi Tiết', path: '/analytics/revenue/reports' },
        { title: 'Biểu Đồ', path: '/analytics/revenue/charts' },
      ],
    },
    {
      title: 'Sử Dụng Sân',
      children: [
        { title: 'Dashboard', path: '/analytics/courts/utilization' },
        { title: 'Bản Đồ Nhiệt', path: '/analytics/courts/heatmap' },
      ],
    },
    { title: 'Phân Tích Cohort', path: '/analytics/customers/cohort' },
    {
      title: 'Tài Chính',
      children: [
        { title: 'Lãi/Lỗ', path: '/analytics/financial/profit-loss' },
        { title: 'Lưu Chuyển Tiền', path: '/analytics/financial/cash-flow' },
        { title: 'Công Nợ', path: '/analytics/financial/aging' },
      ],
    },
    {
      title: 'Vận Hành',
      children: [
        { title: 'Báo Cáo', path: '/analytics/operations/reports' },
        { title: 'Chỉ Số Đặt Sân', path: '/analytics/operations/booking-metrics' },
      ],
    },
    { title: 'Hiệu Suất Nhân Viên', path: '/analytics/staff/performance' },
    { title: 'Phân Tích Dự Đoán', path: '/analytics/predictive' },
    { title: 'Tạo Báo Cáo Tùy Chỉnh', path: '/analytics/custom-reports' },
    { title: 'Lập Lịch Báo Cáo', path: '/analytics/scheduled-reports' },
    { title: 'Xuất Báo Cáo', path: '/analytics/export' },
  ],
}
```

### Marketing Menu Items
```typescript
{
  title: 'Marketing & Promotion',
  icon: <Campaign />,
  children: [
    { title: 'Dashboard Marketing', path: '/marketing/dashboard' },
    {
      title: 'Chiến Dịch',
      children: [
        { title: 'Danh Sách', path: '/marketing/campaigns' },
        { title: 'Tạo Mới', path: '/marketing/campaigns/create' },
      ],
    },
    {
      title: 'Soạn Nội Dung',
      children: [
        { title: 'Email', path: '/marketing/content/email' },
        { title: 'SMS', path: '/marketing/content/sms' },
        { title: 'Push Notification', path: '/marketing/content/push' },
      ],
    },
    {
      title: 'Voucher',
      children: [
        { title: 'Danh Sách', path: '/marketing/vouchers' },
        { title: 'Tạo Mới', path: '/marketing/vouchers/create' },
      ],
    },
    { title: 'Chương Trình Giới Thiệu', path: '/marketing/referral' },
    { title: 'Cấu Hình Loyalty', path: '/marketing/loyalty' },
    { title: 'Marketing Automation', path: '/marketing/automation' },
    { title: 'A/B Testing', path: '/marketing/ab-testing' },
    { title: 'Phân Tích Marketing', path: '/marketing/analytics' },
  ],
}
```

## File Summary

### Services (2 files)
- `services/analyticsService.ts` - Analytics API integration
- `services/marketingService.ts` - Marketing API integration

### Analytics Pages (16 screens)
1. ExecutiveDashboard - 6 KPIs, trends, alerts
2. RevenueReports - Detailed revenue breakdown
3. RevenueCharts - Line, bar, pie, area charts
4. UtilizationDashboard - Real-time court status
5. UtilizationHeatmap - Court × Time × Day heatmap
6. CohortAnalysis - 12-month retention matrix
7. ProfitLoss - P&L statement
8. CashFlow - Cash flow statement
9. AgingReports - AR/AP aging buckets
10. OperationalReports - Bookings, no-show, cancellation
11. BookingMetrics - Conversion, average value
12. StaffPerformance - KPI, revenue per staff
13. PredictiveAnalytics - Demand forecasting
14. CustomReportBuilder - Drag-drop fields
15. ScheduledReports - Auto-email daily/weekly
16. ExportInterface - Excel, PDF, CSV export

### Marketing Pages (13 screens)
1. MarketingDashboard - ROAS, channel performance
2. CampaignList - Campaign management
3. CreateCampaign - 5-step wizard
4. EmailBuilder - WYSIWYG editor
5. SMSBuilder - 160 chars, link shortener
6. PushBuilder - Title, body, deep link
7. VoucherManagement - Voucher list
8. CreateVoucher - Discount type, conditions
9. ReferralProgram - Referrers, leaderboard
10. LoyaltySettings - Tiers, points
11. MarketingAutomation - Triggers, workflows
12. ABTesting - Variants, traffic split
13. MarketingAnalytics - ROI, funnel, journey

## Total: 29 Screens + 2 Services = 31 Files

All files are fully functional with:
- Material-UI components
- Chart integration (Recharts)
- Vietnamese labels
- Service layer integration
- Export functionality
- Wizard forms
- Analytics dashboards

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { ThemeProvider, CssBaseline, Box, Typography } from '@mui/material'
import { theme } from './theme'
import { AuthProvider } from './contexts/AuthContext'
import { ProtectedRoute } from './components/ProtectedRoute'
import { MainLayout } from './components/layout/MainLayout'
import Login from './pages/Login'
import { Dashboard } from './pages/Dashboard'
import { NotFound } from './pages/NotFound'
import {
  CourtList,
  CourtDetail,
  CourtStatus,
  PricingRules,
  OperatingHours,
  CourtFeatures,
  MaintenanceSchedule,
  MaintenanceHistory,
  CourtAnalytics,
} from './pages/Courts'
import {
  BookingList,
  BookingCalendarDay,
  BookingCalendarWeek,
  BookingCalendarMonth,
  CheckInOut,
  ConflictsResolution,
  WaitlistManagement,
} from './pages/Bookings'
import {
  Homepage,
  SearchResults,
  VenueDetail,
  AvailabilityCalendar,
  BookingFlow,
  BookingConfirmation,
  MyBookings,
  BrowsePlans,
  PlanDetail,
  PurchaseMembership,
  MyMembership,
} from './pages/Public'
import {
  TransactionList,
  PaymentDashboard,
  ProcessPayment,
  InvoiceList,
  InvoiceDetail,
  DebtManagement,
  PaymentAnalytics,
  RefundProcessing,
  PaymentReminders,
} from './pages/Payments'
import {
  PlanList,
  MemberDirectory,
  MemberProfile,
  FreezeRequests,
  UpgradeDowngrade,
  MembershipAnalytics,
} from './pages/Memberships'
import {
  CustomerDirectory,
  CustomerProfile,
  SegmentsDashboard,
  SegmentBuilder,
  LoyaltyDashboard,
  LoyaltyConfig,
  CommunicationCenter,
  SupportTickets,
  CustomerAnalytics,
  RFMMatrix,
  ChurnPrediction,
  CLVReport,
} from './pages/CRM'

// Placeholder pages (will be implemented in future)
const PlaceholderPage = ({ title }: { title: string }) => {
  return (
    <MainLayout>
      <Box sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom>{title}</Typography>
        <Typography variant="body1" color="text.secondary">
          Trang này đang được phát triển...
        </Typography>
      </Box>
    </MainLayout>
  )
}

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <Router>
          <Routes>
            {/* Public Website Routes */}
            <Route path="/home" element={<Homepage />} />
            <Route path="/search" element={<SearchResults />} />
            <Route path="/venues/:id" element={<VenueDetail />} />
            <Route path="/venues/:id/availability" element={<AvailabilityCalendar />} />
            <Route path="/book" element={<BookingFlow />} />
            <Route path="/booking/confirmation/:id" element={<BookingConfirmation />} />
            <Route path="/my-bookings" element={<MyBookings />} />

            {/* Auth routes */}
            <Route path="/login" element={<Login />} />

            {/* Protected routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/courts"
              element={
                <ProtectedRoute>
                  <CourtList />
                </ProtectedRoute>
              }
            />
            <Route
              path="/courts/:id"
              element={
                <ProtectedRoute>
                  <CourtDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="/courts/status"
              element={
                <ProtectedRoute>
                  <CourtStatus />
                </ProtectedRoute>
              }
            />
            <Route
              path="/courts/pricing"
              element={
                <ProtectedRoute>
                  <PricingRules />
                </ProtectedRoute>
              }
            />
            <Route
              path="/courts/hours"
              element={
                <ProtectedRoute>
                  <OperatingHours />
                </ProtectedRoute>
              }
            />
            <Route
              path="/courts/features"
              element={
                <ProtectedRoute>
                  <CourtFeatures />
                </ProtectedRoute>
              }
            />
            <Route
              path="/courts/maintenance"
              element={
                <ProtectedRoute>
                  <MaintenanceSchedule />
                </ProtectedRoute>
              }
            />
            <Route
              path="/courts/maintenance/history"
              element={
                <ProtectedRoute>
                  <MaintenanceHistory />
                </ProtectedRoute>
              }
            />
            <Route
              path="/courts/analytics"
              element={
                <ProtectedRoute>
                  <CourtAnalytics />
                </ProtectedRoute>
              }
            />
            <Route
              path="/bookings"
              element={
                <ProtectedRoute>
                  <BookingList />
                </ProtectedRoute>
              }
            />
            <Route
              path="/bookings/calendar"
              element={
                <ProtectedRoute>
                  <BookingCalendarDay />
                </ProtectedRoute>
              }
            />
            <Route
              path="/bookings/calendar/week"
              element={
                <ProtectedRoute>
                  <BookingCalendarWeek />
                </ProtectedRoute>
              }
            />
            <Route
              path="/bookings/calendar/month"
              element={
                <ProtectedRoute>
                  <BookingCalendarMonth />
                </ProtectedRoute>
              }
            />
            <Route
              path="/bookings/checkin"
              element={
                <ProtectedRoute>
                  <CheckInOut />
                </ProtectedRoute>
              }
            />
            <Route
              path="/bookings/conflicts"
              element={
                <ProtectedRoute>
                  <ConflictsResolution />
                </ProtectedRoute>
              }
            />
            <Route
              path="/bookings/waitlist"
              element={
                <ProtectedRoute>
                  <WaitlistManagement />
                </ProtectedRoute>
              }
            />
            <Route
              path="/payments"
              element={
                <ProtectedRoute>
                  <TransactionList />
                </ProtectedRoute>
              }
            />
            <Route
              path="/payments/dashboard"
              element={
                <ProtectedRoute>
                  <PaymentDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/payments/process"
              element={
                <ProtectedRoute>
                  <ProcessPayment />
                </ProtectedRoute>
              }
            />
            <Route
              path="/payments/invoices"
              element={
                <ProtectedRoute>
                  <InvoiceList />
                </ProtectedRoute>
              }
            />
            <Route
              path="/payments/invoices/:id"
              element={
                <ProtectedRoute>
                  <InvoiceDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="/payments/debt"
              element={
                <ProtectedRoute>
                  <DebtManagement />
                </ProtectedRoute>
              }
            />
            <Route
              path="/payments/analytics"
              element={
                <ProtectedRoute>
                  <PaymentAnalytics />
                </ProtectedRoute>
              }
            />
            <Route
              path="/payments/refund"
              element={
                <ProtectedRoute>
                  <RefundProcessing />
                </ProtectedRoute>
              }
            />
            <Route
              path="/payments/reminders"
              element={
                <ProtectedRoute>
                  <PaymentReminders />
                </ProtectedRoute>
              }
            />
            {/* Public Membership Routes */}
            <Route path="/membership/plans" element={<BrowsePlans />} />
            <Route path="/membership/plans/:id" element={<PlanDetail />} />
            <Route path="/membership/purchase" element={<PurchaseMembership />} />
            <Route path="/my-membership" element={<MyMembership />} />

            {/* Admin Membership Routes */}
            <Route
              path="/memberships"
              element={
                <ProtectedRoute>
                  <PlanList />
                </ProtectedRoute>
              }
            />
            <Route
              path="/memberships/members"
              element={
                <ProtectedRoute>
                  <MemberDirectory />
                </ProtectedRoute>
              }
            />
            <Route
              path="/memberships/members/:id"
              element={
                <ProtectedRoute>
                  <MemberProfile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/memberships/freeze"
              element={
                <ProtectedRoute>
                  <FreezeRequests />
                </ProtectedRoute>
              }
            />
            <Route
              path="/memberships/upgrade"
              element={
                <ProtectedRoute>
                  <UpgradeDowngrade />
                </ProtectedRoute>
              }
            />
            <Route
              path="/memberships/analytics"
              element={
                <ProtectedRoute>
                  <MembershipAnalytics />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customers"
              element={
                <ProtectedRoute>
                  <CustomerDirectory />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customers/:id"
              element={
                <ProtectedRoute>
                  <CustomerProfile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customers/segments"
              element={
                <ProtectedRoute>
                  <SegmentsDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customers/segments/builder"
              element={
                <ProtectedRoute>
                  <SegmentBuilder />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customers/loyalty"
              element={
                <ProtectedRoute>
                  <LoyaltyDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customers/loyalty/config"
              element={
                <ProtectedRoute>
                  <LoyaltyConfig />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customers/communication"
              element={
                <ProtectedRoute>
                  <CommunicationCenter />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customers/support"
              element={
                <ProtectedRoute>
                  <SupportTickets />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customers/analytics"
              element={
                <ProtectedRoute>
                  <CustomerAnalytics />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customers/rfm"
              element={
                <ProtectedRoute>
                  <RFMMatrix />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customers/churn"
              element={
                <ProtectedRoute>
                  <ChurnPrediction />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customers/clv"
              element={
                <ProtectedRoute>
                  <CLVReport />
                </ProtectedRoute>
              }
            />
            <Route
              path="/tournaments"
              element={
                <ProtectedRoute>
                  <PlaceholderPage title="Giải đấu" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/staff"
              element={
                <ProtectedRoute>
                  <PlaceholderPage title="Nhân viên" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/inventory"
              element={
                <ProtectedRoute>
                  <PlaceholderPage title="Kho hàng" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/analytics"
              element={
                <ProtectedRoute>
                  <PlaceholderPage title="Báo cáo" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/marketing"
              element={
                <ProtectedRoute>
                  <PlaceholderPage title="Marketing" />
                </ProtectedRoute>
              }
            />

            {/* Redirects */}
            <Route path="/" element={<Navigate to="/home" replace />} />

            {/* 404 page */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App

import { useState, useEffect } from 'react'
import {
  Box,
  Paper,
  Grid,
  Typography,
  Button,
  ButtonGroup,
  ToggleButtonGroup,
  ToggleButton,
  FormControl,
  Select,
  MenuItem,
  Card,
  CardContent,
  Chip,
  Switch,
  FormControlLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tabs,
  Tab,
  Divider,
  IconButton,
  Tooltip,
} from '@mui/material'
import {
  Add as AddIcon,
  List as ListIcon,
  Refresh as RefreshIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  CalendarToday as CalendarTodayIcon,
  ViewDay as ViewDayIcon,
  ViewWeek as ViewWeekIcon,
  CalendarMonth as CalendarMonthIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  Sms as SmsIcon,
  Print as PrintIcon,
  Edit as EditIcon,
  Close as CloseIcon,
} from '@mui/icons-material'
import { MainLayout } from '../../components/layout/MainLayout'
import { PageHeader } from '../../components/common/PageHeader'
import { StatCard } from '../../components/common/StatCard'
import { Booking, BookingStatus } from '../../types'

// Time slots from 06:00 to 22:00 (16 hours)
const TIME_SLOTS = Array.from({ length: 16 }, (_, i) => i + 6)

// Mock court data
const COURTS = Array.from({ length: 8 }, (_, i) => ({
  id: `court-${i + 1}`,
  name: `Sân ${i + 1}`,
  courtNumber: `${i + 1}`,
  type: i % 2 === 0 ? 'Pickleball' : 'Tennis',
  isIndoor: i !== 2 && i !== 5,
}))

interface BookingCard {
  id: string
  courtId: string
  timeSlot: number
  customerName: string
  phone: string
  isPaid: boolean
  amount: number
  isRecurring?: boolean
  isMember?: boolean
  isPeakTime?: boolean
}

// Mock booking data
const MOCK_BOOKINGS: BookingCard[] = [
  { id: 'BK-1234', courtId: 'court-1', timeSlot: 6, customerName: 'Nguyễn A', phone: '0901234567', isPaid: true, amount: 180000 },
  { id: 'BK-1235', courtId: 'court-2', timeSlot: 6, customerName: 'Trần B', phone: '0912345678', isPaid: true, amount: 180000 },
  { id: 'BK-1236', courtId: 'court-4', timeSlot: 6, customerName: 'Lê C', phone: '0923456789', isPaid: false, amount: 180000 },
  { id: 'BK-1237', courtId: 'court-5', timeSlot: 6, customerName: 'Phạm D', phone: '0934567890', isPaid: true, amount: 180000 },
  { id: 'BK-1238', courtId: 'court-6', timeSlot: 6, customerName: 'Hoàng E', phone: '0945678901', isPaid: true, amount: 200000 },
  { id: 'BK-1239', courtId: 'court-1', timeSlot: 8, customerName: 'Member Hoàng E', phone: '0945678901', isPaid: true, amount: 0, isMember: true },
  { id: 'BK-1240', courtId: 'court-3', timeSlot: 8, customerName: 'Ngô F', phone: '0956789012', isPaid: true, amount: 150000 },
  { id: 'BK-1241', courtId: 'court-5', timeSlot: 8, customerName: 'Võ H', phone: '0978901234', isPaid: true, amount: 150000 },
  { id: 'BK-1242', courtId: 'court-2', timeSlot: 10, customerName: 'CLB Pickle', phone: '0912345678', isPaid: true, amount: 300000, isRecurring: true },
  { id: 'BK-1243', courtId: 'court-4', timeSlot: 10, customerName: 'Cao I', phone: '0989012345', isPaid: true, amount: 150000 },
  { id: 'BK-1244', courtId: 'court-6', timeSlot: 10, customerName: 'Định kỳ Tennis', phone: '0990123456', isPaid: true, amount: 500000, isRecurring: true },
  { id: 'BK-1245', courtId: 'court-1', timeSlot: 17, customerName: 'Đinh K', phone: '0901234567', isPaid: true, amount: 200000, isPeakTime: true },
  { id: 'BK-1246', courtId: 'court-2', timeSlot: 17, customerName: 'Đỗ L', phone: '0901234567', isPaid: true, amount: 200000, isPeakTime: true },
  { id: 'BK-1247', courtId: 'court-3', timeSlot: 17, customerName: 'Lý M', phone: '0912345678', isPaid: true, amount: 200000, isPeakTime: true },
  { id: 'BK-1248', courtId: 'court-4', timeSlot: 17, customerName: 'Ma N', phone: '0923456789', isPaid: false, amount: 200000, isPeakTime: true },
  { id: 'BK-1249', courtId: 'court-5', timeSlot: 17, customerName: 'Phan O', phone: '0934567890', isPaid: true, amount: 180000, isPeakTime: true },
  { id: 'BK-1250', courtId: 'court-6', timeSlot: 17, customerName: 'Quách P', phone: '0945678901', isPaid: true, amount: 200000, isPeakTime: true },
  { id: 'BK-1251', courtId: 'court-1', timeSlot: 19, customerName: 'Trương Q', phone: '0956789012', isPaid: true, amount: 200000 },
  { id: 'BK-1252', courtId: 'court-3', timeSlot: 19, customerName: 'Dương R', phone: '0967890123', isPaid: true, amount: 200000 },
  { id: 'BK-1253', courtId: 'court-4', timeSlot: 19, customerName: 'Bạch S', phone: '0978901234', isPaid: true, amount: 200000 },
  { id: 'BK-1254', courtId: 'court-5', timeSlot: 19, customerName: 'Hà T', phone: '0989012345', isPaid: true, amount: 200000 },
  { id: 'BK-1255', courtId: 'court-6', timeSlot: 19, customerName: 'Kim U', phone: '0990123456', isPaid: true, amount: 200000 },
  { id: 'BK-1256', courtId: 'court-1', timeSlot: 21, customerName: 'Vương V', phone: '0901234567', isPaid: true, amount: 180000 },
  { id: 'BK-1257', courtId: 'court-2', timeSlot: 21, customerName: 'Lâm W', phone: '0912345678', isPaid: true, amount: 180000 },
  { id: 'BK-1258', courtId: 'court-3', timeSlot: 21, customerName: 'Minh X', phone: '0923456789', isPaid: true, amount: 180000 },
  { id: 'BK-1259', courtId: 'court-5', timeSlot: 21, customerName: 'Nhung Y', phone: '0934567890', isPaid: true, amount: 180000 },
]

interface TabPanelProps {
  children?: React.ReactNode
  index: number
  value: number
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index }) => {
  return (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  )
}

export const BookingCalendarDay: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date('2025-11-09'))
  const [viewMode, setViewMode] = useState<'day' | 'week' | 'month'>('day')
  const [selectedCourt, setSelectedCourt] = useState<string>('all')
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [bookings] = useState<BookingCard[]>(MOCK_BOOKINGS)
  const [selectedBooking, setSelectedBooking] = useState<BookingCard | null>(null)
  const [detailModalOpen, setDetailModalOpen] = useState(false)
  const [detailTab, setDetailTab] = useState(0)

  // Auto-refresh every 30 seconds
  useEffect(() => {
    if (!autoRefresh) return
    const interval = setInterval(() => {
      console.log('Auto-refreshing bookings...')
    }, 30000)
    return () => clearInterval(interval)
  }, [autoRefresh])

  const handlePreviousDay = () => {
    const newDate = new Date(currentDate)
    newDate.setDate(newDate.getDate() - 1)
    setCurrentDate(newDate)
  }

  const handleNextDay = () => {
    const newDate = new Date(currentDate)
    newDate.setDate(newDate.getDate() + 1)
    setCurrentDate(newDate)
  }

  const handleToday = () => {
    setCurrentDate(new Date('2025-11-09'))
  }

  const handleBookingClick = (booking: BookingCard) => {
    setSelectedBooking(booking)
    setDetailModalOpen(true)
    setDetailTab(0)
  }

  const handleCloseDetailModal = () => {
    setDetailModalOpen(false)
    setSelectedBooking(null)
  }

  const getBookingForSlot = (courtId: string, timeSlot: number): BookingCard | null => {
    return bookings.find((b) => b.courtId === courtId && b.timeSlot === timeSlot) || null
  }

  const isPeakTime = (timeSlot: number): boolean => {
    return timeSlot >= 17 && timeSlot <= 20
  }

  const formatDate = (date: Date): string => {
    const days = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7']
    const dayName = days[date.getDay()]
    const day = date.getDate().toString().padStart(2, '0')
    const month = (date.getMonth() + 1).toString().padStart(2, '0')
    const year = date.getFullYear()
    return `${dayName}, ${day}/${month}/${year}`
  }

  const formatCurrency = (amount: number): string => {
    return amount === 0 ? 'Free' : `${(amount / 1000).toFixed(0)}k`
  }

  const filteredCourts = selectedCourt === 'all' ? COURTS : COURTS.filter((c) => c.id === selectedCourt)

  const paidBookings = bookings.filter((b) => b.isPaid)
  const pendingBookings = bookings.filter((b) => !b.isPaid)
  const totalSlots = COURTS.length * TIME_SLOTS.length
  const occupiedSlots = bookings.length
  const emptySlots = totalSlots - occupiedSlots
  const occupancyRate = ((occupiedSlots / totalSlots) * 100).toFixed(0)
  const totalRevenue = bookings.reduce((sum, b) => sum + b.amount, 0)

  return (
    <MainLayout>
      <PageHeader
        title="Lịch đặt sân"
        subtitle="Quản lý và theo dõi đặt sân theo ngày"
        breadcrumbs={[
          { label: 'Trang chủ', path: '/' },
          { label: 'Đặt sân', path: '/bookings' },
          { label: 'Lịch' },
        ]}
        action={
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <Button variant="contained" startIcon={<AddIcon />} size="large">
              Đặt sân mới
            </Button>
            <Button variant="outlined" startIcon={<ListIcon />} size="large">
              Danh sách
            </Button>
            <FormControlLabel
              control={<Switch checked={autoRefresh} onChange={(e) => setAutoRefresh(e.target.checked)} />}
              label="Auto 30s"
            />
          </Box>
        }
      />

      {/* View Controls */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <CalendarTodayIcon color="primary" />
              <Typography variant="h6" fontWeight={600}>
                {formatDate(currentDate)}
              </Typography>
              <ButtonGroup variant="outlined" size="small">
                <Button onClick={handlePreviousDay} startIcon={<ChevronLeftIcon />}>
                  Hôm qua
                </Button>
                <Button onClick={handleToday}>Hôm nay</Button>
                <Button onClick={handleNextDay} endIcon={<ChevronRightIcon />}>
                  Ngày mai
                </Button>
              </ButtonGroup>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end', alignItems: 'center' }}>
              <Typography variant="body2">Xem:</Typography>
              <ToggleButtonGroup
                value={viewMode}
                exclusive
                onChange={(_, value) => value && setViewMode(value)}
                size="small"
              >
                <ToggleButton value="day">
                  <ViewDayIcon sx={{ mr: 1 }} fontSize="small" />
                  Ngày
                </ToggleButton>
                <ToggleButton value="week">
                  <ViewWeekIcon sx={{ mr: 1 }} fontSize="small" />
                  Tuần
                </ToggleButton>
                <ToggleButton value="month">
                  <CalendarMonthIcon sx={{ mr: 1 }} fontSize="small" />
                  Tháng
                </ToggleButton>
              </ToggleButtonGroup>

              <FormControl size="small" sx={{ minWidth: 150 }}>
                <Select value={selectedCourt} onChange={(e) => setSelectedCourt(e.target.value)}>
                  <MenuItem value="all">Tất cả {COURTS.length} sân</MenuItem>
                  {COURTS.map((court) => (
                    <MenuItem key={court.id} value={court.id}>
                      {court.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Calendar Grid */}
      <Paper sx={{ mb: 3, overflow: 'auto' }}>
        <Box sx={{ minWidth: 1200 }}>
          {/* Header Row */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: `80px repeat(${filteredCourts.length}, 1fr)`,
              borderBottom: '2px solid',
              borderColor: 'divider',
              backgroundColor: 'grey.50',
            }}
          >
            <Box sx={{ p: 2, fontWeight: 600, textAlign: 'center', borderRight: '1px solid', borderColor: 'divider' }}>
              Giờ
            </Box>
            {filteredCourts.map((court) => (
              <Box
                key={court.id}
                sx={{
                  p: 2,
                  fontWeight: 600,
                  textAlign: 'center',
                  borderRight: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <Typography variant="body2" fontWeight={600}>
                  {court.name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {court.isIndoor ? 'Indoor' : 'Outdoor'}
                </Typography>
              </Box>
            ))}
          </Box>

          {/* Time Slot Rows */}
          {TIME_SLOTS.map((timeSlot) => (
            <Box
              key={timeSlot}
              sx={{
                display: 'grid',
                gridTemplateColumns: `80px repeat(${filteredCourts.length}, 1fr)`,
                borderBottom: '1px solid',
                borderColor: 'divider',
                minHeight: 100,
                backgroundColor: isPeakTime(timeSlot) ? 'warning.50' : 'white',
              }}
            >
              <Box
                sx={{
                  p: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRight: '1px solid',
                  borderColor: 'divider',
                  fontWeight: 600,
                }}
              >
                <Typography variant="body2">
                  {timeSlot.toString().padStart(2, '0')}-{(timeSlot + 1).toString().padStart(2, '0')}
                </Typography>
              </Box>

              {filteredCourts.map((court) => {
                const booking = getBookingForSlot(court.id, timeSlot)
                return (
                  <Box
                    key={court.id}
                    sx={{
                      p: 1,
                      borderRight: '1px solid',
                      borderColor: 'divider',
                      backgroundColor: booking ? (booking.isPaid ? 'success.50' : 'warning.100') : 'grey.100',
                      cursor: booking ? 'pointer' : 'default',
                      '&:hover': booking
                        ? {
                            backgroundColor: booking.isPaid ? 'success.100' : 'warning.200',
                          }
                        : {},
                    }}
                    onClick={() => booking && handleBookingClick(booking)}
                  >
                    {booking ? (
                      <Card
                        elevation={2}
                        sx={{
                          height: '100%',
                          backgroundColor: booking.isPaid ? 'white' : 'warning.50',
                          border: '1px solid',
                          borderColor: booking.isPaid ? 'success.main' : 'warning.main',
                        }}
                      >
                        <CardContent sx={{ p: 1, '&:last-child': { pb: 1 } }}>
                          <Typography variant="body2" fontWeight={600} noWrap sx={{ mb: 0.5 }}>
                            {booking.isMember && 'Member '}
                            {booking.isRecurring && '🔄 '}
                            {booking.isPeakTime && '🔥 '}
                            {booking.customerName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" noWrap>
                            {booking.phone}
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
                            {booking.isPaid ? (
                              <CheckCircleIcon sx={{ fontSize: 14, color: 'success.main' }} />
                            ) : (
                              <WarningIcon sx={{ fontSize: 14, color: 'warning.main' }} />
                            )}
                            <Typography variant="caption" fontWeight={600}>
                              {booking.isPaid ? '✅' : '⚠️ Chưa TT'} {formatCurrency(booking.amount)}
                            </Typography>
                          </Box>
                        </CardContent>
                      </Card>
                    ) : null}
                  </Box>
                )
              })}
            </Box>
          ))}
        </Box>
      </Paper>

      {/* Legend */}
      <Box sx={{ mb: 3, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
        <Typography variant="body2" fontWeight={600}>
          Legend:
        </Typography>
        <Chip label="░░░ Trống" size="small" sx={{ backgroundColor: 'grey.100' }} />
        <Chip label="✅ Đã TT" size="small" sx={{ backgroundColor: 'success.50', color: 'success.main' }} />
        <Chip label="⚠️ Chờ TT" size="small" sx={{ backgroundColor: 'warning.100', color: 'warning.main' }} />
        <Chip label="🔥 Peak time" size="small" sx={{ backgroundColor: 'warning.50' }} />
        <Chip label="🔄 Định kỳ" size="small" />
      </Box>

      {/* Bottom Stats & Actions */}
      <Grid container spacing={3}>
        {/* Stats Panel */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              📊 THỐNG KÊ NGÀY
            </Typography>
            <Divider sx={{ my: 2 }} />
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2">Tổng:</Typography>
                <Typography variant="body2" fontWeight={600}>
                  {bookings.length} lượt
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2">Đã TT:</Typography>
                <Typography variant="body2" fontWeight={600} color="success.main">
                  {paidBookings.length} ({((paidBookings.length / bookings.length) * 100).toFixed(0)}%)
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2">Chờ TT:</Typography>
                <Typography variant="body2" fontWeight={600} color="warning.main">
                  {pendingBookings.length} ({((pendingBookings.length / bookings.length) * 100).toFixed(0)}%)
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2">Trống:</Typography>
                <Typography variant="body2" fontWeight={600}>
                  {emptySlots} slots
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2">Công suất:</Typography>
                <Typography variant="body2" fontWeight={600} color="primary.main">
                  {occupancyRate}%
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2">DT:</Typography>
                <Typography variant="body2" fontWeight={600} color="success.main">
                  {totalRevenue.toLocaleString('vi-VN')}đ
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>

        {/* Upcoming Bookings */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              ⚡ GẦN NHẤT
            </Typography>
            <Divider sx={{ my: 2 }} />
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              <Box>
                <Typography variant="body2">15:00 S2 - Nguyễn X</Typography>
              </Box>
              <Box>
                <Typography variant="body2">16:00 S1 - Trần Y</Typography>
              </Box>
              <Box>
                <Typography variant="body2">17:00 S3 - Lê Z</Typography>
              </Box>
              <Button variant="text" size="small" sx={{ mt: 1 }}>
                Xem tất cả →
              </Button>
            </Box>
          </Paper>
        </Grid>

        {/* Quick Actions */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              ⚙️ THAO TÁC NHANH
            </Typography>
            <Divider sx={{ my: 2 }} />
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              <Button variant="outlined" fullWidth startIcon={<ListIcon />}>
                Chờ thanh toán ({pendingBookings.length})
              </Button>
              <Button variant="outlined" fullWidth startIcon={<SmsIcon />}>
                Gửi nhắc nhở
              </Button>
              <Button variant="outlined" fullWidth startIcon={<ListIcon />}>
                Báo cáo ngày
              </Button>
              <Button variant="outlined" fullWidth startIcon={<RefreshIcon />}>
                Đồng bộ lịch
              </Button>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Booking Detail Modal */}
      <Dialog open={detailModalOpen} onClose={handleCloseDetailModal} maxWidth="md" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6" fontWeight={600}>
              📋 CHI TIẾT BOOKING #{selectedBooking?.id}
            </Typography>
            <IconButton onClick={handleCloseDetailModal} size="small">
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent dividers>
          <Tabs value={detailTab} onChange={(_, value) => setDetailTab(value)}>
            <Tab label="📋 Thông tin" />
            <Tab label="💰 Thanh toán" />
            <Tab label="📜 Lịch sử" />
            <Tab label="📝 Ghi chú" />
          </Tabs>

          <TabPanel value={detailTab} index={0}>
            {selectedBooking && (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Mã booking
                  </Typography>
                  <Typography variant="body1" fontWeight={600}>
                    {selectedBooking.id}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Trạng thái
                  </Typography>
                  <Chip
                    label={selectedBooking.isPaid ? '✅ Đã thanh toán' : '⚠️ Chờ thanh toán'}
                    color={selectedBooking.isPaid ? 'success' : 'warning'}
                    size="small"
                  />
                </Box>
                <Divider />
                <Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Khách hàng
                  </Typography>
                  <Typography variant="body1" fontWeight={600}>
                    {selectedBooking.customerName}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {selectedBooking.phone}
                  </Typography>
                </Box>
                <Divider />
                <Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Sân
                  </Typography>
                  <Typography variant="body1" fontWeight={600}>
                    {COURTS.find((c) => c.id === selectedBooking.courtId)?.name}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Giờ chơi
                  </Typography>
                  <Typography variant="body1" fontWeight={600}>
                    {selectedBooking.timeSlot.toString().padStart(2, '0')}:00 -{' '}
                    {(selectedBooking.timeSlot + 1).toString().padStart(2, '0')}:00
                  </Typography>
                </Box>
                <Divider />
                <Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Tổng tiền
                  </Typography>
                  <Typography variant="h5" fontWeight={600} color="success.main">
                    {selectedBooking.amount.toLocaleString('vi-VN')}đ
                  </Typography>
                </Box>
              </Box>
            )}
          </TabPanel>

          <TabPanel value={detailTab} index={1}>
            <Typography variant="body2">Thông tin thanh toán sẽ được hiển thị ở đây</Typography>
          </TabPanel>

          <TabPanel value={detailTab} index={2}>
            <Typography variant="body2">Lịch sử booking sẽ được hiển thị ở đây</Typography>
          </TabPanel>

          <TabPanel value={detailTab} index={3}>
            <Typography variant="body2">Ghi chú booking sẽ được hiển thị ở đây</Typography>
          </TabPanel>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDetailModal}>Đóng</Button>
          <Button startIcon={<EditIcon />} variant="outlined">
            Chỉnh sửa
          </Button>
          <Button startIcon={<PhoneIcon />} variant="outlined">
            Gọi KH
          </Button>
          <Button startIcon={<EmailIcon />} variant="outlined">
            Email
          </Button>
          <Button startIcon={<SmsIcon />} variant="outlined">
            SMS
          </Button>
          <Button startIcon={<PrintIcon />} variant="contained">
            In phiếu
          </Button>
        </DialogActions>
      </Dialog>
    </MainLayout>
  )
}

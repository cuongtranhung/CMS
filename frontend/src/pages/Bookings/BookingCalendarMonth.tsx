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
  Switch,
  FormControlLabel,
  Divider,
  Chip,
} from '@mui/material'
import {
  Add as AddIcon,
  List as ListIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  CalendarToday as CalendarTodayIcon,
  ViewDay as ViewDayIcon,
  ViewWeek as ViewWeekIcon,
  CalendarMonth as CalendarMonthIcon,
} from '@mui/icons-material'
import { MainLayout } from '../../components/layout/MainLayout'
import { PageHeader } from '../../components/common/PageHeader'
import { useNavigate } from 'react-router-dom'
import { bookingService, BookingDto } from '../../services/bookingService'

// Mock court data
const COURTS = Array.from({ length: 8 }, (_, i) => ({
  id: `court-${i + 1}`,
  name: `Sân ${i + 1}`,
  courtNumber: `${i + 1}`,
  type: i % 2 === 0 ? 'Pickleball' : 'Tennis',
  isIndoor: i !== 2 && i !== 5,
}))

interface DayStats {
  date: Date
  bookings: BookingDto[]
  bookingCount: number
  revenue: number
  occupancyRate: number
  isCurrentMonth: boolean
  isToday: boolean
}

export const BookingCalendarMonth: React.FC = () => {
  const navigate = useNavigate()
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date('2025-11-01'))
  const [viewMode, setViewMode] = useState<'day' | 'week' | 'month'>('month')
  const [selectedCourt, setSelectedCourt] = useState<string>('all')
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [bookings, setBookings] = useState<BookingDto[]>([])
  const [loading, setLoading] = useState(false)

  // Load bookings for the month
  useEffect(() => {
    loadMonthBookings()
  }, [currentMonth, selectedCourt])

  // Auto-refresh every 30 seconds
  useEffect(() => {
    if (!autoRefresh) return
    const interval = setInterval(() => {
      loadMonthBookings()
    }, 30000)
    return () => clearInterval(interval)
  }, [autoRefresh, currentMonth, selectedCourt])

  const loadMonthBookings = async () => {
    setLoading(true)
    try {
      const monthStart = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1)
      monthStart.setHours(0, 0, 0, 0)
      const monthEnd = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0)
      monthEnd.setHours(23, 59, 59, 999)

      const data = await bookingService.getAll({
        startDate: monthStart.toISOString(),
        endDate: monthEnd.toISOString(),
        courtId: selectedCourt === 'all' ? undefined : selectedCourt,
      })
      setBookings(data)
    } catch (error) {
      console.error('Failed to load bookings:', error)
      setBookings([])
    } finally {
      setLoading(false)
    }
  }

  const handlePreviousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))
  }

  const handleNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))
  }

  const handleThisMonth = () => {
    setCurrentMonth(new Date('2025-11-01'))
  }

  const handleDayClick = (date: Date) => {
    // Navigate to day view for the selected date
    navigate(`/bookings/calendar/day?date=${date.toISOString().split('T')[0]}`)
  }

  const formatMonthYear = (): string => {
    const month = currentMonth.getMonth() + 1
    const year = currentMonth.getFullYear()
    return `Tháng ${month}/${year}`
  }

  const getMonthDays = (): DayStats[] => {
    const year = currentMonth.getFullYear()
    const month = currentMonth.getMonth()

    // Get first day of month and its day of week
    const firstDay = new Date(year, month, 1)
    const firstDayOfWeek = firstDay.getDay()

    // Get last day of month
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()

    // Calculate days to show from previous month
    const prevMonthDays = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1

    // Calculate total days needed for grid (always 5 or 6 rows)
    const totalDays = 35 // 5 weeks x 7 days
    const nextMonthDays = totalDays - prevMonthDays - daysInMonth

    const days: DayStats[] = []
    const today = new Date('2025-11-09')
    today.setHours(0, 0, 0, 0)

    const totalSlots = (selectedCourt === 'all' ? COURTS.length : 1) * 16 // 16 time slots per day

    // Previous month days
    const prevMonth = new Date(year, month, 0)
    const prevMonthLastDay = prevMonth.getDate()
    for (let i = prevMonthDays - 1; i >= 0; i--) {
      const date = new Date(year, month - 1, prevMonthLastDay - i)
      const dayBookings = getBookingsForDay(date)
      days.push({
        date,
        bookings: dayBookings,
        bookingCount: dayBookings.length,
        revenue: dayBookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0),
        occupancyRate: totalSlots > 0 ? (dayBookings.length / totalSlots) * 100 : 0,
        isCurrentMonth: false,
        isToday: false,
      })
    }

    // Current month days
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day)
      const dayBookings = getBookingsForDay(date)
      days.push({
        date,
        bookings: dayBookings,
        bookingCount: dayBookings.length,
        revenue: dayBookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0),
        occupancyRate: totalSlots > 0 ? (dayBookings.length / totalSlots) * 100 : 0,
        isCurrentMonth: true,
        isToday: date.getTime() === today.getTime(),
      })
    }

    // Next month days
    for (let day = 1; day <= nextMonthDays; day++) {
      const date = new Date(year, month + 1, day)
      const dayBookings = getBookingsForDay(date)
      days.push({
        date,
        bookings: dayBookings,
        bookingCount: dayBookings.length,
        revenue: dayBookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0),
        occupancyRate: totalSlots > 0 ? (dayBookings.length / totalSlots) * 100 : 0,
        isCurrentMonth: false,
        isToday: false,
      })
    }

    return days
  }

  const getBookingsForDay = (date: Date): BookingDto[] => {
    return bookings.filter((b) => {
      const bookingDate = new Date(b.startTime)
      return (
        bookingDate.getDate() === date.getDate() &&
        bookingDate.getMonth() === date.getMonth() &&
        bookingDate.getFullYear() === date.getFullYear()
      )
    })
  }

  const getOccupancyColor = (occupancy: number, isCurrentMonth: boolean): string => {
    if (!isCurrentMonth) return 'grey.100'
    if (occupancy < 50) return '#e8f5e9' // Low - light green
    if (occupancy < 70) return '#fff9c4' // Medium - light yellow
    if (occupancy < 85) return '#ffe0b2' // High - light orange
    return '#ffcdd2' // Very high - light red
  }

  const monthDays = getMonthDays()

  // Calculate month statistics
  const currentMonthDays = monthDays.filter((d) => d.isCurrentMonth)
  const totalBookings = currentMonthDays.reduce((sum, day) => sum + day.bookingCount, 0)
  const totalRevenue = currentMonthDays.reduce((sum, day) => sum + day.revenue, 0)
  const avgOccupancy =
    currentMonthDays.length > 0
      ? currentMonthDays.reduce((sum, day) => sum + day.occupancyRate, 0) / currentMonthDays.length
      : 0
  const avgRevenuePerDay = currentMonthDays.length > 0 ? totalRevenue / currentMonthDays.length : 0

  return (
    <MainLayout>
      <PageHeader
        title="Lịch đặt sân - Theo tháng"
        subtitle="Quản lý và theo dõi đặt sân theo tháng"
        breadcrumbs={[
          { label: 'Trang chủ', path: '/' },
          { label: 'Đặt sân', path: '/bookings' },
          { label: 'Lịch tháng' },
        ]}
        action={
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <Button variant="contained" startIcon={<AddIcon />} size="large">
              Đặt sân mới
            </Button>
            <Button variant="outlined" startIcon={<ListIcon />} size="large" onClick={() => navigate('/bookings')}>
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
                {formatMonthYear()}
              </Typography>
              <ButtonGroup variant="outlined" size="small">
                <Button onClick={handlePreviousMonth} startIcon={<ChevronLeftIcon />}>
                  Tháng trước
                </Button>
                <Button onClick={handleThisMonth}>Tháng này</Button>
                <Button onClick={handleNextMonth} endIcon={<ChevronRightIcon />}>
                  Tháng sau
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
                onChange={(_, value) => {
                  if (value === 'day') navigate('/bookings/calendar/day')
                  if (value === 'week') navigate('/bookings/calendar/week')
                }}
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

      {/* Month Calendar Grid */}
      <Paper sx={{ mb: 3, p: 2 }}>
        {/* Day Headers */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: 1,
            mb: 1,
          }}
        >
          {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((day) => (
            <Box
              key={day}
              sx={{
                p: 1,
                textAlign: 'center',
                fontWeight: 600,
                backgroundColor: 'grey.100',
                borderRadius: 1,
              }}
            >
              <Typography variant="body2">{day}</Typography>
            </Box>
          ))}
        </Box>

        {/* Calendar Days */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: 1,
          }}
        >
          {monthDays.map((day, index) => (
            <Card
              key={index}
              sx={{
                minHeight: 120,
                cursor: day.isCurrentMonth ? 'pointer' : 'default',
                backgroundColor: getOccupancyColor(day.occupancyRate, day.isCurrentMonth),
                border: day.isToday ? '2px solid' : '1px solid',
                borderColor: day.isToday ? 'primary.main' : 'divider',
                opacity: day.isCurrentMonth ? 1 : 0.5,
                transition: 'all 0.2s',
                '&:hover': day.isCurrentMonth
                  ? {
                      transform: 'scale(1.05)',
                      boxShadow: 3,
                    }
                  : {},
              }}
              onClick={() => day.isCurrentMonth && handleDayClick(day.date)}
            >
              <CardContent sx={{ p: 1, '&:last-child': { pb: 1 } }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography
                    variant="h6"
                    fontWeight={day.isToday ? 700 : 600}
                    color={day.isToday ? 'primary.main' : 'text.primary'}
                  >
                    {day.date.getDate()}
                  </Typography>
                  {day.isToday && (
                    <Chip label="Hôm nay" size="small" color="primary" sx={{ height: 20, fontSize: '0.7rem' }} />
                  )}
                </Box>

                {day.isCurrentMonth && day.bookingCount > 0 && (
                  <Box>
                    <Typography variant="caption" color="text.secondary" display="block">
                      📅 {day.bookingCount} booking{day.bookingCount > 1 ? 's' : ''}
                    </Typography>
                    <Typography variant="caption" color="success.main" display="block" fontWeight={600}>
                      {(day.revenue / 1000).toFixed(0)}k
                    </Typography>
                    <Typography variant="caption" color="primary.main" display="block" fontWeight={600}>
                      {day.occupancyRate.toFixed(0)}%
                    </Typography>
                  </Box>
                )}

                {day.isCurrentMonth && day.bookingCount === 0 && (
                  <Typography variant="caption" color="text.secondary">
                    Chưa có booking
                  </Typography>
                )}
              </CardContent>
            </Card>
          ))}
        </Box>
      </Paper>

      {/* Legend */}
      <Box sx={{ mb: 3, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
        <Typography variant="body2" fontWeight={600}>
          Legend:
        </Typography>
        <Chip label="< 50%" size="small" sx={{ backgroundColor: '#e8f5e9', color: 'success.dark' }} />
        <Chip label="50-70%" size="small" sx={{ backgroundColor: '#fff9c4', color: 'warning.dark' }} />
        <Chip label="70-85%" size="small" sx={{ backgroundColor: '#ffe0b2', color: 'orange' }} />
        <Chip label="> 85%" size="small" sx={{ backgroundColor: '#ffcdd2', color: 'error.dark' }} />
        <Typography variant="caption" color="text.secondary" sx={{ ml: 2 }}>
          💡 Click vào ngày để xem chi tiết
        </Typography>
      </Box>

      {/* Month Stats */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Tổng bookings
              </Typography>
              <Typography variant="h4" fontWeight={600}>
                {totalBookings}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                lượt đặt sân trong tháng
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Công suất TB
              </Typography>
              <Typography variant="h4" fontWeight={600} color="primary.main">
                {avgOccupancy.toFixed(0)}%
              </Typography>
              <Typography variant="caption" color="text.secondary">
                mục tiêu: 85%
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Doanh thu tháng
              </Typography>
              <Typography variant="h4" fontWeight={600} color="success.main">
                {(totalRevenue / 1000000).toFixed(1)}M
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {totalRevenue.toLocaleString('vi-VN')}đ
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                TB mỗi ngày
              </Typography>
              <Typography variant="h4" fontWeight={600}>
                {(avgRevenuePerDay / 1000).toFixed(0)}k
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {avgRevenuePerDay.toLocaleString('vi-VN')}đ/ngày
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Bottom Info */}
      <Paper sx={{ p: 2, mt: 3 }}>
        <Typography variant="body2" color="text.secondary" textAlign="center">
          📊 Dữ liệu được cập nhật tự động mỗi 30 giây | Click vào ngày để xem lịch chi tiết | Màu sắc thể hiện
          tỷ lệ lấp đầy sân
        </Typography>
      </Paper>
    </MainLayout>
  )
}

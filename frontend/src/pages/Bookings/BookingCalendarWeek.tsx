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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  IconButton,
  Chip,
  List,
  ListItem,
  ListItemText,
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
  Close as CloseIcon,
} from '@mui/icons-material'
import { MainLayout } from '../../components/layout/MainLayout'
import { PageHeader } from '../../components/common/PageHeader'
import { useNavigate } from 'react-router-dom'
import { bookingService, BookingDto } from '../../services/bookingService'
import { BookingStatus } from '../../types'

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

interface WeekDayStats {
  date: Date
  dayName: string
  dateStr: string
  bookings: BookingDto[]
  totalSlots: number
  occupiedSlots: number
  occupancyRate: number
  revenue: number
}

interface TimeSlotBookings {
  timeSlot: number
  bookingCount: number
  occupancyRate: number
}

export const BookingCalendarWeek: React.FC = () => {
  const navigate = useNavigate()
  const [currentWeekStart, setCurrentWeekStart] = useState<Date>(() => {
    const date = new Date('2025-11-09')
    const day = date.getDay()
    const diff = date.getDate() - day + (day === 0 ? -6 : 1) // Adjust to Monday
    return new Date(date.setDate(diff))
  })
  const [viewMode, setViewMode] = useState<'day' | 'week' | 'month'>('week')
  const [selectedCourt, setSelectedCourt] = useState<string>('all')
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [bookings, setBookings] = useState<BookingDto[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedSlot, setSelectedSlot] = useState<{ day: Date; timeSlot: number } | null>(null)
  const [detailModalOpen, setDetailModalOpen] = useState(false)

  // Calculate week days
  const weekDays: Date[] = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(currentWeekStart)
    date.setDate(currentWeekStart.getDate() + i)
    return date
  })

  // Load bookings for the week
  useEffect(() => {
    loadWeekBookings()
  }, [currentWeekStart, selectedCourt])

  // Auto-refresh every 30 seconds
  useEffect(() => {
    if (!autoRefresh) return
    const interval = setInterval(() => {
      loadWeekBookings()
    }, 30000)
    return () => clearInterval(interval)
  }, [autoRefresh, currentWeekStart, selectedCourt])

  const loadWeekBookings = async () => {
    setLoading(true)
    try {
      const weekStart = new Date(currentWeekStart)
      weekStart.setHours(0, 0, 0, 0)
      const weekEnd = new Date(currentWeekStart)
      weekEnd.setDate(weekEnd.getDate() + 6)
      weekEnd.setHours(23, 59, 59, 999)

      const data = await bookingService.getAll({
        startDate: weekStart.toISOString(),
        endDate: weekEnd.toISOString(),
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

  const handlePreviousWeek = () => {
    const newDate = new Date(currentWeekStart)
    newDate.setDate(newDate.getDate() - 7)
    setCurrentWeekStart(newDate)
  }

  const handleNextWeek = () => {
    const newDate = new Date(currentWeekStart)
    newDate.setDate(newDate.getDate() + 7)
    setCurrentWeekStart(newDate)
  }

  const handleThisWeek = () => {
    const date = new Date('2025-11-09')
    const day = date.getDay()
    const diff = date.getDate() - day + (day === 0 ? -6 : 1)
    setCurrentWeekStart(new Date(date.setDate(diff)))
  }

  const handleSlotClick = (day: Date, timeSlot: number) => {
    setSelectedSlot({ day, timeSlot })
    setDetailModalOpen(true)
  }

  const handleCloseDetailModal = () => {
    setDetailModalOpen(false)
    setSelectedSlot(null)
  }

  const getBookingsForDayAndSlot = (day: Date, timeSlot: number): BookingDto[] => {
    return bookings.filter((b) => {
      const bookingDate = new Date(b.startTime)
      const bookingHour = bookingDate.getHours()
      return (
        bookingDate.getDate() === day.getDate() &&
        bookingDate.getMonth() === day.getMonth() &&
        bookingDate.getFullYear() === day.getFullYear() &&
        bookingHour === timeSlot
      )
    })
  }

  const getOccupancyForSlot = (day: Date, timeSlot: number): number => {
    const slotBookings = getBookingsForDayAndSlot(day, timeSlot)
    const totalCourts = selectedCourt === 'all' ? COURTS.length : 1
    return (slotBookings.length / totalCourts) * 100
  }

  const getOccupancyColor = (occupancy: number): string => {
    if (occupancy < 30) return '#e8f5e9' // Low - light green
    if (occupancy < 70) return '#fff9c4' // Medium - light yellow
    return '#ffcdd2' // High - light red
  }

  const getOccupancyLevel = (occupancy: number): string => {
    if (occupancy < 30) return 'Thấp'
    if (occupancy < 70) return 'TB'
    return 'Cao'
  }

  const formatDayName = (date: Date): string => {
    const days = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']
    return days[date.getDay()]
  }

  const formatDate = (date: Date): string => {
    const day = date.getDate().toString().padStart(2, '0')
    const month = (date.getMonth() + 1).toString().padStart(2, '0')
    return `${day}/${month}`
  }

  const formatWeekRange = (): string => {
    const weekEnd = new Date(currentWeekStart)
    weekEnd.setDate(weekEnd.getDate() + 6)
    return `${formatDate(currentWeekStart)} - ${formatDate(weekEnd)}`
  }

  const getWeekNumber = (): number => {
    const firstDayOfYear = new Date(currentWeekStart.getFullYear(), 0, 1)
    const pastDaysOfYear = (currentWeekStart.getTime() - firstDayOfYear.getTime()) / 86400000
    return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7)
  }

  // Calculate week statistics
  const weekStats: WeekDayStats[] = weekDays.map((day) => {
    const dayBookings = bookings.filter((b) => {
      const bookingDate = new Date(b.startTime)
      return (
        bookingDate.getDate() === day.getDate() &&
        bookingDate.getMonth() === day.getMonth() &&
        bookingDate.getFullYear() === day.getFullYear()
      )
    })

    const totalSlots = (selectedCourt === 'all' ? COURTS.length : 1) * TIME_SLOTS.length
    const occupiedSlots = dayBookings.length
    const occupancyRate = totalSlots > 0 ? (occupiedSlots / totalSlots) * 100 : 0
    const revenue = dayBookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0)

    return {
      date: day,
      dayName: formatDayName(day),
      dateStr: formatDate(day),
      bookings: dayBookings,
      totalSlots,
      occupiedSlots,
      occupancyRate,
      revenue,
    }
  })

  const totalBookings = weekStats.reduce((sum, day) => sum + day.bookings.length, 0)
  const avgOccupancy = weekStats.reduce((sum, day) => sum + day.occupancyRate, 0) / weekStats.length
  const totalRevenue = weekStats.reduce((sum, day) => sum + day.revenue, 0)

  const slotBookings = selectedSlot
    ? getBookingsForDayAndSlot(selectedSlot.day, selectedSlot.timeSlot)
    : []

  return (
    <MainLayout>
      <PageHeader
        title="Lịch đặt sân - Theo tuần"
        subtitle="Quản lý và theo dõi đặt sân theo tuần"
        breadcrumbs={[
          { label: 'Trang chủ', path: '/' },
          { label: 'Đặt sân', path: '/bookings' },
          { label: 'Lịch tuần' },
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
                Tuần {getWeekNumber()} ({formatWeekRange()})
              </Typography>
              <ButtonGroup variant="outlined" size="small">
                <Button onClick={handlePreviousWeek} startIcon={<ChevronLeftIcon />}>
                  Tuần trước
                </Button>
                <Button onClick={handleThisWeek}>Tuần này</Button>
                <Button onClick={handleNextWeek} endIcon={<ChevronRightIcon />}>
                  Tuần sau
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
                  if (value === 'month') navigate('/bookings/calendar/month')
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

      {/* Week Heatmap Grid */}
      <Paper sx={{ mb: 3, overflow: 'auto' }}>
        <Box sx={{ minWidth: 1000 }}>
          {/* Header Row */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: `80px repeat(7, 1fr)`,
              borderBottom: '2px solid',
              borderColor: 'divider',
              backgroundColor: 'grey.50',
            }}
          >
            <Box
              sx={{
                p: 2,
                fontWeight: 600,
                textAlign: 'center',
                borderRight: '1px solid',
                borderColor: 'divider',
              }}
            >
              Giờ
            </Box>
            {weekStats.map((day) => (
              <Box
                key={day.date.toISOString()}
                sx={{
                  p: 2,
                  textAlign: 'center',
                  borderRight: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <Typography variant="body2" fontWeight={600}>
                  {day.dayName} {day.dateStr}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {day.occupiedSlots}/{day.totalSlots} slots
                </Typography>
                <Typography variant="caption" color="primary.main" display="block">
                  {day.occupancyRate.toFixed(0)}%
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
                gridTemplateColumns: `80px repeat(7, 1fr)`,
                borderBottom: '1px solid',
                borderColor: 'divider',
                minHeight: 60,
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

              {weekDays.map((day) => {
                const occupancy = getOccupancyForSlot(day, timeSlot)
                const slotBookingsCount = getBookingsForDayAndSlot(day, timeSlot).length
                return (
                  <Box
                    key={day.toISOString()}
                    sx={{
                      p: 1,
                      borderRight: '1px solid',
                      borderColor: 'divider',
                      backgroundColor: getOccupancyColor(occupancy),
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexDirection: 'column',
                      transition: 'all 0.2s',
                      '&:hover': {
                        backgroundColor: occupancy > 0 ? 'primary.50' : 'grey.200',
                        transform: 'scale(1.05)',
                      },
                    }}
                    onClick={() => handleSlotClick(day, timeSlot)}
                  >
                    {slotBookingsCount > 0 && (
                      <>
                        <Typography variant="h6" fontWeight={600}>
                          {slotBookingsCount}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {occupancy.toFixed(0)}%
                        </Typography>
                        <Chip
                          label={getOccupancyLevel(occupancy)}
                          size="small"
                          sx={{
                            mt: 0.5,
                            height: 18,
                            fontSize: '0.65rem',
                          }}
                        />
                      </>
                    )}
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
        <Chip
          label="Thấp (0-30%)"
          size="small"
          sx={{ backgroundColor: '#e8f5e9', color: 'success.dark' }}
        />
        <Chip
          label="Trung bình (30-70%)"
          size="small"
          sx={{ backgroundColor: '#fff9c4', color: 'warning.dark' }}
        />
        <Chip label="Cao (70-100%)" size="small" sx={{ backgroundColor: '#ffcdd2', color: 'error.dark' }} />
      </Box>

      {/* Week Stats */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              📊 THỐNG KÊ TUẦN
            </Typography>
            <Divider sx={{ my: 2 }} />
            <Grid container spacing={2}>
              {weekStats.map((day) => (
                <Grid item xs={12} sm={6} md={3} key={day.date.toISOString()}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                        {day.dayName} {day.dateStr}
                      </Typography>
                      <Typography variant="h6" color="primary.main" gutterBottom>
                        {day.occupancyRate.toFixed(0)}%
                      </Typography>
                      <Typography variant="caption" color="text.secondary" display="block">
                        {day.occupiedSlots}/{day.totalSlots} slots
                      </Typography>
                      <Typography variant="caption" color="success.main" display="block">
                        {(day.revenue / 1000000).toFixed(1)}M đ
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              📈 TỔNG HỢP
            </Typography>
            <Divider sx={{ my: 2 }} />
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2">Tổng bookings:</Typography>
                <Typography variant="body2" fontWeight={600}>
                  {totalBookings} lượt
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2">TB công suất:</Typography>
                <Typography variant="body2" fontWeight={600} color="primary.main">
                  {avgOccupancy.toFixed(0)}%
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2">Doanh thu:</Typography>
                <Typography variant="body2" fontWeight={600} color="success.main">
                  {totalRevenue.toLocaleString('vi-VN')}đ
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2">TB/ngày:</Typography>
                <Typography variant="body2" fontWeight={600}>
                  {(totalRevenue / 7).toLocaleString('vi-VN')}đ
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Slot Detail Modal */}
      <Dialog open={detailModalOpen} onClose={handleCloseDetailModal} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6" fontWeight={600}>
              📋 Chi tiết slot{' '}
              {selectedSlot && `${selectedSlot.timeSlot.toString().padStart(2, '0')}:00`}
            </Typography>
            <IconButton onClick={handleCloseDetailModal} size="small">
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent dividers>
          {selectedSlot && (
            <Box>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                {formatDayName(selectedSlot.day)}, {formatDate(selectedSlot.day)} -{' '}
                {selectedSlot.timeSlot.toString().padStart(2, '0')}:00 -{' '}
                {(selectedSlot.timeSlot + 1).toString().padStart(2, '0')}:00
              </Typography>

              <Divider sx={{ my: 2 }} />

              {slotBookings.length > 0 ? (
                <List>
                  {slotBookings.map((booking) => (
                    <ListItem key={booking.id} divider>
                      <ListItemText
                        primary={`${booking.courtName || 'N/A'} - ${booking.userName || 'N/A'}`}
                        secondary={
                          <>
                            <Typography variant="caption" display="block">
                              Mã: {booking.id}
                            </Typography>
                            <Typography variant="caption" display="block" color="success.main">
                              {booking.totalAmount.toLocaleString('vi-VN')}đ
                            </Typography>
                            <Chip
                              label={booking.status === BookingStatus.Confirmed ? 'Đã xác nhận' : 'Chờ xác nhận'}
                              size="small"
                              color={booking.status === BookingStatus.Confirmed ? 'success' : 'warning'}
                              sx={{ mt: 0.5 }}
                            />
                          </>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              ) : (
                <Box sx={{ textAlign: 'center', py: 3 }}>
                  <Typography variant="body2" color="text.secondary">
                    Không có booking nào trong slot này
                  </Typography>
                </Box>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDetailModal}>Đóng</Button>
          <Button variant="contained" startIcon={<AddIcon />}>
            Đặt sân
          </Button>
        </DialogActions>
      </Dialog>
    </MainLayout>
  )
}

import { useState, useEffect } from 'react'
import {
  Box,
  Button,
  TextField,
  Paper,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Tooltip,
  InputAdornment,
  Typography,
  Card,
  CardContent,
  Divider,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material'
import {
  QrCodeScanner,
  Search,
  Login,
  Logout,
  BlockOutlined,
  Refresh,
  Timer,
  CheckCircle,
  EventAvailable,
  Warning,
} from '@mui/icons-material'
import { MainLayout } from '@/components/layout/MainLayout'
import { PageHeader, StatCard, LoadingSpinner, EmptyState } from '@/components/common'
import { bookingService, BookingDto } from '@/services/bookingService'
import { BookingStatus } from '@/types'

// Helper functions
const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(amount)
}

const formatTime = (dateString: string): string => {
  const date = new Date(dateString)
  return new Intl.DateTimeFormat('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

const formatDateTime = (dateString: string): string => {
  const date = new Date(dateString)
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

// Get time until booking starts
const getTimeUntilStart = (startTime: string): string => {
  const start = new Date(startTime)
  const now = new Date()
  const diff = start.getTime() - now.getTime()

  if (diff < 0) {
    return 'Đã bắt đầu'
  }

  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60

  if (hours > 0) {
    return `${hours}h ${remainingMinutes}m`
  }
  return `${minutes}m`
}

// Check if booking is late (15+ minutes)
const isLate = (startTime: string): boolean => {
  const start = new Date(startTime)
  const now = new Date()
  const diff = now.getTime() - start.getTime()
  return diff > 15 * 60 * 1000 // 15 minutes
}

// Get booking operation status
type CheckInStatus = 'waiting' | 'checked-in' | 'checked-out' | 'no-show' | 'late'

const getCheckInStatus = (booking: BookingDto): CheckInStatus => {
  if (booking.status === BookingStatus.NoShow) return 'no-show'
  if (booking.status === BookingStatus.Completed) return 'checked-out'
  if (booking.status === BookingStatus.Confirmed) {
    const start = new Date(booking.startTime)
    const now = new Date()
    if (now >= start) {
      if (isLate(booking.startTime)) return 'late'
      return 'checked-in'
    }
    return 'waiting'
  }
  return 'waiting'
}

const getStatusColor = (status: CheckInStatus): 'default' | 'primary' | 'success' | 'error' | 'warning' => {
  switch (status) {
    case 'waiting': return 'default'
    case 'checked-in': return 'primary'
    case 'checked-out': return 'success'
    case 'no-show': return 'error'
    case 'late': return 'warning'
  }
}

const getStatusLabel = (status: CheckInStatus): string => {
  switch (status) {
    case 'waiting': return 'Chờ check-in'
    case 'checked-in': return 'Đã check-in'
    case 'checked-out': return 'Đã check-out'
    case 'no-show': return 'Không đến'
    case 'late': return 'Trễ giờ'
  }
}

export const CheckInOut = () => {
  const [bookings, setBookings] = useState<BookingDto[]>([])
  const [filteredBookings, setFilteredBookings] = useState<BookingDto[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [showScanner, setShowScanner] = useState(false)
  const [selectedBooking, setSelectedBooking] = useState<BookingDto | null>(null)
  const [actionDialog, setActionDialog] = useState<'check-in' | 'check-out' | 'no-show' | null>(null)

  // Stats
  const [stats, setStats] = useState({
    total: 0,
    checkedIn: 0,
    checkedOut: 0,
    noShow: 0,
    checkInRate: 0,
    onTimeRate: 0,
    noShowRate: 0,
  })

  // Load today's bookings
  const loadBookings = async () => {
    try {
      setLoading(true)
      const today = new Date()
      const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate()).toISOString()
      const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59).toISOString()

      const data = await bookingService.getAll({
        startDate: startOfDay,
        endDate: endOfDay,
        status: BookingStatus.Confirmed,
      })

      // Also get completed and no-show for today
      const completed = await bookingService.getAll({
        startDate: startOfDay,
        endDate: endOfDay,
        status: BookingStatus.Completed,
      })

      const noShow = await bookingService.getAll({
        startDate: startOfDay,
        endDate: endOfDay,
        status: BookingStatus.NoShow,
      })

      const allBookings = [...data, ...completed, ...noShow]
      setBookings(allBookings)
      setFilteredBookings(allBookings)

      // Calculate stats
      calculateStats(allBookings)
    } catch (error) {
      console.error('Error loading bookings:', error)
    } finally {
      setLoading(false)
    }
  }

  const calculateStats = (bookingList: BookingDto[]) => {
    const total = bookingList.length
    const checkedIn = bookingList.filter(b => getCheckInStatus(b) === 'checked-in').length
    const checkedOut = bookingList.filter(b => b.status === BookingStatus.Completed).length
    const noShow = bookingList.filter(b => b.status === BookingStatus.NoShow).length
    const late = bookingList.filter(b => getCheckInStatus(b) === 'late').length

    const checkInRate = total > 0 ? ((checkedIn + checkedOut) / total) * 100 : 0
    const onTimeRate = (checkedIn + checkedOut) > 0 ? ((checkedIn + checkedOut - late) / (checkedIn + checkedOut)) * 100 : 0
    const noShowRate = total > 0 ? (noShow / total) * 100 : 0

    setStats({
      total,
      checkedIn,
      checkedOut,
      noShow,
      checkInRate: Math.round(checkInRate),
      onTimeRate: Math.round(onTimeRate),
      noShowRate: Math.round(noShowRate),
    })
  }

  useEffect(() => {
    loadBookings()

    // Refresh every minute
    const interval = setInterval(loadBookings, 60000)
    return () => clearInterval(interval)
  }, [])

  // Search filter
  useEffect(() => {
    if (searchTerm) {
      const filtered = bookings.filter(
        b =>
          b.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
          b.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          b.courtName?.toLowerCase().includes(searchTerm.toLowerCase())
      )
      setFilteredBookings(filtered)
    } else {
      setFilteredBookings(bookings)
    }
  }, [searchTerm, bookings])

  // Handle actions
  const handleCheckIn = async (booking: BookingDto) => {
    setSelectedBooking(booking)
    setActionDialog('check-in')
  }

  const handleCheckOut = async (booking: BookingDto) => {
    setSelectedBooking(booking)
    setActionDialog('check-out')
  }

  const handleNoShow = async (booking: BookingDto) => {
    setSelectedBooking(booking)
    setActionDialog('no-show')
  }

  const confirmAction = async () => {
    if (!selectedBooking) return

    try {
      if (actionDialog === 'check-in') {
        await bookingService.confirm(selectedBooking.id)
      } else if (actionDialog === 'check-out') {
        await bookingService.complete(selectedBooking.id)
      } else if (actionDialog === 'no-show') {
        await bookingService.cancel(selectedBooking.id, 'Khách không đến')
      }

      await loadBookings()
      setActionDialog(null)
      setSelectedBooking(null)
    } catch (error) {
      console.error('Error performing action:', error)
    }
  }

  const canCheckIn = (booking: BookingDto): boolean => {
    const status = getCheckInStatus(booking)
    return status === 'waiting' && new Date(booking.startTime) <= new Date()
  }

  const canCheckOut = (booking: BookingDto): boolean => {
    const status = getCheckInStatus(booking)
    return status === 'checked-in' || status === 'late'
  }

  const canMarkNoShow = (booking: BookingDto): boolean => {
    return isLate(booking.startTime) && booking.status === BookingStatus.Confirmed
  }

  return (
    <MainLayout>
      <PageHeader
        title="Check-in / Check-out"
        subtitle="Quản lý check-in và check-out khách hàng"
        breadcrumbs={[
          { label: 'Trang chủ', path: '/' },
          { label: 'Đặt sân', path: '/bookings' },
          { label: 'Check-in / Check-out' },
        ]}
        action={
          <Button
            variant="contained"
            startIcon={<Refresh />}
            onClick={loadBookings}
          >
            Làm mới
          </Button>
        }
      />

      {/* Stats */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Tổng đặt sân hôm nay"
            value={stats.total}
            icon={<EventAvailable />}
            color="primary"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Tỷ lệ check-in"
            value={`${stats.checkInRate}%`}
            icon={<CheckCircle />}
            color="success"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Tỷ lệ đúng giờ"
            value={`${stats.onTimeRate}%`}
            icon={<Timer />}
            color="info"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Tỷ lệ không đến"
            value={`${stats.noShowRate}%`}
            icon={<Warning />}
            color="error"
          />
        </Grid>
      </Grid>

      {/* QR Scanner & Search */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card variant="outlined">
              <CardContent>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <QrCodeScanner /> Quét mã QR
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Khách hàng có thể quét mã QR từ email xác nhận để check-in nhanh
                </Typography>
                <Button
                  variant="outlined"
                  fullWidth
                  startIcon={<QrCodeScanner />}
                  onClick={() => setShowScanner(true)}
                  size="large"
                >
                  Mở máy quét QR
                </Button>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card variant="outlined">
              <CardContent>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Search /> Tìm kiếm thủ công
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Tìm đặt sân bằng mã đặt sân, số điện thoại hoặc tên khách hàng
                </Typography>
                <TextField
                  fullWidth
                  placeholder="Nhập mã đặt sân, SĐT hoặc tên khách hàng..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search />
                      </InputAdornment>
                    ),
                  }}
                />
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Paper>

      {/* Bookings Table */}
      <Paper>
        <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
          <Typography variant="h6">
            Danh sách đặt sân hôm nay ({filteredBookings.length})
          </Typography>
        </Box>

        {loading ? (
          <Box sx={{ p: 4 }}>
            <LoadingSpinner />
          </Box>
        ) : filteredBookings.length === 0 ? (
          <EmptyState
            message={searchTerm ? 'Không tìm thấy đặt sân' : 'Chưa có đặt sân nào hôm nay'}
            action={
              searchTerm ? (
                <Button onClick={() => setSearchTerm('')}>Xóa tìm kiếm</Button>
              ) : undefined
            }
          />
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Mã đặt sân</TableCell>
                  <TableCell>Khách hàng</TableCell>
                  <TableCell>Sân</TableCell>
                  <TableCell>Giờ chơi</TableCell>
                  <TableCell>Thời gian còn lại</TableCell>
                  <TableCell>Trạng thái</TableCell>
                  <TableCell align="center">Thao tác</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredBookings.map((booking) => {
                  const status = getCheckInStatus(booking)
                  const timeUntil = getTimeUntilStart(booking.startTime)

                  return (
                    <TableRow key={booking.id} hover>
                      <TableCell>
                        <Typography variant="body2" fontWeight={500}>
                          #{booking.id.slice(0, 8)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{booking.userName}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{booking.courtName}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {formatTime(booking.startTime)} - {formatTime(booking.endTime)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color={timeUntil === 'Đã bắt đầu' ? 'primary' : 'text.secondary'}>
                          {timeUntil}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={getStatusLabel(status)}
                          color={getStatusColor(status)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                          {canCheckIn(booking) && (
                            <Tooltip title="Check-in">
                              <IconButton
                                size="small"
                                color="primary"
                                onClick={() => handleCheckIn(booking)}
                              >
                                <Login />
                              </IconButton>
                            </Tooltip>
                          )}
                          {canCheckOut(booking) && (
                            <Tooltip title="Check-out">
                              <IconButton
                                size="small"
                                color="success"
                                onClick={() => handleCheckOut(booking)}
                              >
                                <Logout />
                              </IconButton>
                            </Tooltip>
                          )}
                          {canMarkNoShow(booking) && (
                            <Tooltip title="Đánh dấu không đến">
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => handleNoShow(booking)}
                              >
                                <BlockOutlined />
                              </IconButton>
                            </Tooltip>
                          )}
                        </Box>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      {/* Scanner Dialog (Placeholder) */}
      <Dialog open={showScanner} onClose={() => setShowScanner(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Quét mã QR</DialogTitle>
        <DialogContent>
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <QrCodeScanner sx={{ fontSize: 120, color: 'text.secondary', mb: 2 }} />
            <Typography variant="body1" color="text.secondary">
              Chức năng quét QR sẽ được tích hợp trong phiên bản tiếp theo
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Sử dụng tìm kiếm thủ công để check-in
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowScanner(false)}>Đóng</Button>
        </DialogActions>
      </Dialog>

      {/* Action Confirmation Dialog */}
      <Dialog open={actionDialog !== null} onClose={() => setActionDialog(null)} maxWidth="xs" fullWidth>
        <DialogTitle>
          {actionDialog === 'check-in' && 'Xác nhận check-in'}
          {actionDialog === 'check-out' && 'Xác nhận check-out'}
          {actionDialog === 'no-show' && 'Xác nhận không đến'}
        </DialogTitle>
        <DialogContent>
          {selectedBooking && (
            <Box>
              <Typography variant="body2" gutterBottom>
                <strong>Khách hàng:</strong> {selectedBooking.userName}
              </Typography>
              <Typography variant="body2" gutterBottom>
                <strong>Sân:</strong> {selectedBooking.courtName}
              </Typography>
              <Typography variant="body2" gutterBottom>
                <strong>Giờ chơi:</strong> {formatTime(selectedBooking.startTime)} - {formatTime(selectedBooking.endTime)}
              </Typography>
              {actionDialog === 'no-show' && (
                <Alert severity="warning" sx={{ mt: 2 }}>
                  Khách hàng có thể bị phạt theo chính sách của sân
                </Alert>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setActionDialog(null)}>Hủy</Button>
          <Button
            variant="contained"
            color={actionDialog === 'no-show' ? 'error' : 'primary'}
            onClick={confirmAction}
          >
            Xác nhận
          </Button>
        </DialogActions>
      </Dialog>
    </MainLayout>
  )
}

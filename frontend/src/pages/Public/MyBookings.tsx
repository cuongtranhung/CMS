import React, { useState, useEffect, useMemo } from 'react'
import {
  Box,
  Container,
  Typography,
  Tabs,
  Tab,
  Card,
  CardContent,
  CardMedia,
  Chip,
  Button,
  Grid,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Alert,
  Paper,
  Stack,
  Divider,
  Avatar,
} from '@mui/material'
import {
  CalendarToday,
  AccessTime,
  LocationOn,
  QrCode2,
  Cancel,
  Edit,
  Directions,
  Refresh,
  RateReview,
  Download,
  Share,
  Close,
  Search,
  FilterList,
} from '@mui/icons-material'
import { useAuth } from '@/contexts/AuthContext'
import { bookingService, BookingDto } from '@/services/bookingService'
import { BookingStatus } from '@/types'
import { EmptyState } from '@/components/common/EmptyState'
import { formatCurrency, formatDate, formatDateTime } from '@/utils/formatters'
import QRCode from 'qrcode'

interface TabPanelProps {
  children?: React.ReactNode
  index: number
  value: number
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`bookings-tabpanel-${index}`}
      aria-labelledby={`bookings-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  )
}

const CANCELLATION_REASONS = [
  'Thay đổi kế hoạch',
  'Thời tiết không thuận lợi',
  'Có việc đột xuất',
  'Tìm được sân khác tốt hơn',
  'Không thể tham gia đủ người',
  'Lý do khác',
]

export const MyBookings: React.FC = () => {
  const { user } = useAuth()
  const [tabValue, setTabValue] = useState(0)
  const [bookings, setBookings] = useState<BookingDto[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [startDateFilter, setStartDateFilter] = useState('')
  const [endDateFilter, setEndDateFilter] = useState('')
  const [page, setPage] = useState(1)
  const pageSize = 9

  // Cancel dialog state
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false)
  const [selectedBooking, setSelectedBooking] = useState<BookingDto | null>(null)
  const [cancelReason, setCancelReason] = useState('')
  const [customReason, setCustomReason] = useState('')
  const [cancelLoading, setCancelLoading] = useState(false)
  const [cancelError, setCancelError] = useState('')

  // QR dialog state
  const [qrDialogOpen, setQrDialogOpen] = useState(false)
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState('')

  useEffect(() => {
    if (user?.id) {
      loadBookings()
    }
  }, [user?.id])

  const loadBookings = async () => {
    if (!user?.id) return

    try {
      setLoading(true)
      const data = await bookingService.getAll({
        userId: user.id,
        pageNumber: page,
        pageSize: 100, // Load all for client-side filtering
      })
      setBookings(data)
    } catch (error) {
      console.error('Failed to load bookings:', error)
    } finally {
      setLoading(false)
    }
  }

  // Filter bookings by tab
  const filteredBookings = useMemo(() => {
    let filtered = bookings

    // Filter by tab
    if (tabValue === 0) {
      // Sắp tới (Upcoming)
      filtered = filtered.filter(
        (b) =>
          b.status === BookingStatus.Confirmed &&
          new Date(b.startTime) > new Date()
      )
    } else if (tabValue === 1) {
      // Đã hoàn thành (Completed)
      filtered = filtered.filter((b) => b.status === BookingStatus.Completed)
    } else if (tabValue === 2) {
      // Đã hủy (Cancelled)
      filtered = filtered.filter((b) => b.status === BookingStatus.Cancelled)
    }
    // Tab 3 is "Tất cả" (All) - no filter

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (b) =>
          b.venueName?.toLowerCase().includes(query) ||
          b.courtName?.toLowerCase().includes(query)
      )
    }

    // Date range filter
    if (startDateFilter) {
      filtered = filtered.filter(
        (b) => new Date(b.startTime) >= new Date(startDateFilter)
      )
    }
    if (endDateFilter) {
      filtered = filtered.filter(
        (b) => new Date(b.startTime) <= new Date(endDateFilter)
      )
    }

    // Sort by start time (upcoming first)
    return filtered.sort(
      (a, b) =>
        new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
    )
  }, [bookings, tabValue, searchQuery, startDateFilter, endDateFilter])

  // Paginated bookings
  const paginatedBookings = useMemo(() => {
    const start = 0
    const end = page * pageSize
    return filteredBookings.slice(start, end)
  }, [filteredBookings, page])

  const hasMore = paginatedBookings.length < filteredBookings.length

  // Calculate stats
  const stats = useMemo(() => {
    const now = new Date()
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1)

    const upcomingCount = bookings.filter(
      (b) =>
        b.status === BookingStatus.Confirmed && new Date(b.startTime) > now
    ).length

    const totalSpent = bookings
      .filter(
        (b) =>
          b.status === BookingStatus.Completed &&
          new Date(b.createdAt) >= thisMonth
      )
      .reduce((sum, b) => sum + b.totalAmount, 0)

    return {
      total: bookings.length,
      upcoming: upcomingCount,
      totalSpent,
    }
  }, [bookings])

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue)
    setPage(1) // Reset pagination
  }

  const handleCancelClick = (booking: BookingDto) => {
    setSelectedBooking(booking)
    setCancelReason('')
    setCustomReason('')
    setCancelError('')
    setCancelDialogOpen(true)
  }

  const handleCancelConfirm = async () => {
    if (!selectedBooking) return

    const finalReason =
      cancelReason === 'Lý do khác' ? customReason : cancelReason

    if (!finalReason.trim()) {
      setCancelError('Vui lòng chọn hoặc nhập lý do hủy')
      return
    }

    // Check cancellation policy
    if (!bookingService.canCancel(selectedBooking, 2)) {
      setCancelError('Không thể hủy đặt sân trong vòng 2 giờ trước giờ chơi')
      return
    }

    try {
      setCancelLoading(true)
      setCancelError('')
      await bookingService.cancel(selectedBooking.id, finalReason)
      await loadBookings()
      setCancelDialogOpen(false)
    } catch (error: any) {
      setCancelError(
        error.response?.data?.message || 'Có lỗi xảy ra khi hủy đặt sân'
      )
    } finally {
      setCancelLoading(false)
    }
  }

  const handleViewQR = async (booking: BookingDto) => {
    try {
      // Generate QR code with booking ID
      const qrData = JSON.stringify({
        bookingId: booking.id,
        courtName: booking.courtName,
        startTime: booking.startTime,
        userName: booking.userName,
      })
      const dataUrl = await QRCode.toDataURL(qrData, {
        width: 400,
        margin: 2,
      })
      setQrCodeDataUrl(dataUrl)
      setSelectedBooking(booking)
      setQrDialogOpen(true)
    } catch (error) {
      console.error('Failed to generate QR code:', error)
    }
  }

  const handleDownloadQR = () => {
    const link = document.createElement('a')
    link.href = qrCodeDataUrl
    link.download = `booking-qr-${selectedBooking?.id}.png`
    link.click()
  }

  const handleShareQR = async () => {
    if (navigator.share) {
      try {
        const blob = await (await fetch(qrCodeDataUrl)).blob()
        const file = new File([blob], 'booking-qr.png', { type: 'image/png' })
        await navigator.share({
          title: 'Mã QR đặt sân',
          text: `Mã QR check-in cho đặt sân ${selectedBooking?.courtName}`,
          files: [file],
        })
      } catch (error) {
        console.error('Share failed:', error)
      }
    }
  }

  const getStatusChip = (status: BookingStatus) => {
    const statusConfig = {
      [BookingStatus.Pending]: { label: 'Chờ xác nhận', color: 'warning' as const },
      [BookingStatus.Confirmed]: { label: 'Đã xác nhận', color: 'success' as const },
      [BookingStatus.Completed]: { label: 'Đã hoàn thành', color: 'default' as const },
      [BookingStatus.Cancelled]: { label: 'Đã hủy', color: 'error' as const },
      [BookingStatus.NoShow]: { label: 'Không đến', color: 'error' as const },
    }
    const config = statusConfig[status]
    return <Chip label={config.label} color={config.color} size="small" />
  }

  const getPaymentStatusChip = (booking: BookingDto) => {
    if (booking.remainingAmount === 0) {
      return <Chip label="Đã thanh toán" color="success" size="small" />
    } else if (booking.paidAmount > 0) {
      return <Chip label="Thanh toán một phần" color="warning" size="small" />
    } else {
      return <Chip label="Chưa thanh toán" color="error" size="small" />
    }
  }

  const calculateDuration = (startTime: string, endTime: string): string => {
    const hours = bookingService.calculateDuration(startTime, endTime)
    if (hours >= 1) {
      return `${hours} giờ`
    }
    return `${Math.round(hours * 60)} phút`
  }

  const renderBookingCard = (booking: BookingDto) => {
    const isUpcoming =
      booking.status === BookingStatus.Confirmed &&
      new Date(booking.startTime) > new Date()
    const isCompleted = booking.status === BookingStatus.Completed
    const isCancelled = booking.status === BookingStatus.Cancelled
    const canCancel = bookingService.canCancel(booking, 2)

    return (
      <Grid item xs={12} sm={6} md={4} key={booking.id}>
        <Card
          sx={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            transition: 'transform 0.2s, box-shadow 0.2s',
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: 4,
            },
          }}
        >
          {/* Court Image */}
          <CardMedia
            component="div"
            sx={{
              height: 160,
              bgcolor: 'grey.300',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
            }}
          >
            <Avatar
              sx={{
                width: 80,
                height: 80,
                bgcolor: 'primary.main',
                fontSize: '2rem',
              }}
            >
              {booking.courtName?.charAt(0) || 'S'}
            </Avatar>
            <Box sx={{ position: 'absolute', top: 8, right: 8 }}>
              {getStatusChip(booking.status)}
            </Box>
          </CardMedia>

          <CardContent sx={{ flexGrow: 1, p: 2 }}>
            {/* Venue & Court Name */}
            <Typography variant="h6" gutterBottom noWrap>
              {booking.venueName || 'Sân thể thao'}
            </Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              {booking.courtName}
            </Typography>

            <Divider sx={{ my: 1.5 }} />

            {/* Date & Time */}
            <Stack spacing={1}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CalendarToday sx={{ fontSize: 18, color: 'text.secondary' }} />
                <Typography variant="body2" fontWeight={600}>
                  {formatDate(booking.startTime)}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <AccessTime sx={{ fontSize: 18, color: 'text.secondary' }} />
                <Typography variant="body2">
                  {new Date(booking.startTime).toLocaleTimeString('vi-VN', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}{' '}
                  -{' '}
                  {new Date(booking.endTime).toLocaleTimeString('vi-VN', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </Typography>
              </Box>

              {/* Duration & Price */}
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  mt: 1,
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  {calculateDuration(booking.startTime, booking.endTime)}
                </Typography>
                <Typography variant="h6" color="primary.main">
                  {formatCurrency(booking.totalAmount)}
                </Typography>
              </Box>

              {/* Payment Status */}
              <Box>{getPaymentStatusChip(booking)}</Box>
            </Stack>
          </CardContent>

          <Divider />

          {/* Action Buttons */}
          <Box sx={{ p: 1.5, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            {isUpcoming && (
              <>
                <Button
                  size="small"
                  startIcon={<QrCode2 />}
                  onClick={() => handleViewQR(booking)}
                  variant="outlined"
                >
                  QR
                </Button>
                <Button
                  size="small"
                  startIcon={<Directions />}
                  onClick={() => {
                    // Open Google Maps
                    window.open(
                      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        booking.venueName || ''
                      )}`,
                      '_blank'
                    )
                  }}
                  variant="outlined"
                >
                  Chỉ đường
                </Button>
                {canCancel && (
                  <Button
                    size="small"
                    startIcon={<Cancel />}
                    onClick={() => handleCancelClick(booking)}
                    color="error"
                    variant="outlined"
                  >
                    Hủy
                  </Button>
                )}
              </>
            )}

            {isCompleted && (
              <>
                <Button
                  size="small"
                  startIcon={<RateReview />}
                  variant="outlined"
                >
                  Đánh giá
                </Button>
                <Button
                  size="small"
                  startIcon={<Refresh />}
                  onClick={() => {
                    // Navigate to booking page with pre-filled data
                    console.log('Book again:', booking)
                  }}
                  variant="outlined"
                >
                  Đặt lại
                </Button>
              </>
            )}

            {isCancelled && (
              <Button
                size="small"
                startIcon={<Refresh />}
                onClick={() => {
                  console.log('Book again:', booking)
                }}
                variant="outlined"
                fullWidth
              >
                Đặt lại sân
              </Button>
            )}
          </Box>
        </Card>
      </Grid>
    )
  }

  const renderEmptyState = () => {
    const emptyStates = {
      0: {
        title: 'Chưa có lịch đặt sân sắp tới',
        description: 'Bạn chưa có lịch đặt sân nào. Hãy đặt sân ngay để bắt đầu!',
      },
      1: {
        title: 'Chưa có lịch đã hoàn thành',
        description: 'Các lịch đặt sân đã hoàn thành sẽ hiển thị ở đây.',
      },
      2: {
        title: 'Chưa có lịch đã hủy',
        description: 'Các lịch đặt sân đã hủy sẽ hiển thị ở đây.',
      },
      3: {
        title: 'Chưa có lịch đặt sân',
        description: 'Bạn chưa có lịch đặt sân nào trong hệ thống.',
      },
    }

    const state = emptyStates[tabValue as keyof typeof emptyStates]

    return (
      <EmptyState
        title={state.title}
        description={state.description}
        action={{
          label: 'Đặt sân ngay',
          onClick: () => {
            // Navigate to booking page
            window.location.href = '/venues'
          },
        }}
      />
    )
  }

  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '400px',
        }}
      >
        <Typography>Đang tải...</Typography>
      </Box>
    )
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'grey.50', py: 4 }}>
      <Container maxWidth="lg">
        {/* Page Header */}
        <Typography variant="h4" fontWeight={700} gutterBottom>
          Lịch đặt sân của tôi
        </Typography>

        {/* Stats Summary */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={4}>
            <Paper sx={{ p: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Tổng số lịch đặt
              </Typography>
              <Typography variant="h4" fontWeight={700}>
                {stats.total}
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Paper sx={{ p: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Lịch sắp tới
              </Typography>
              <Typography variant="h4" fontWeight={700} color="primary">
                {stats.upcoming}
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Paper sx={{ p: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Chi tiêu tháng này
              </Typography>
              <Typography variant="h4" fontWeight={700} color="success.main">
                {formatCurrency(stats.totalSpent)}
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        {/* Search & Filters */}
        <Paper sx={{ p: 2, mb: 3 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                size="small"
                placeholder="Tìm theo tên sân..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />,
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                size="small"
                type="date"
                label="Từ ngày"
                value={startDateFilter}
                onChange={(e) => setStartDateFilter(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                size="small"
                type="date"
                label="Đến ngày"
                value={endDateFilter}
                onChange={(e) => setEndDateFilter(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
          </Grid>
        </Paper>

        {/* Tabs */}
        <Paper sx={{ mb: 3 }}>
          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            variant="fullWidth"
            sx={{
              borderBottom: 1,
              borderColor: 'divider',
            }}
          >
            <Tab label="Sắp tới" />
            <Tab label="Đã hoàn thành" />
            <Tab label="Đã hủy" />
            <Tab label="Tất cả" />
          </Tabs>

          <TabPanel value={tabValue} index={0}>
            {paginatedBookings.length === 0 ? (
              renderEmptyState()
            ) : (
              <Grid container spacing={2}>
                {paginatedBookings.map(renderBookingCard)}
              </Grid>
            )}
          </TabPanel>

          <TabPanel value={tabValue} index={1}>
            {paginatedBookings.length === 0 ? (
              renderEmptyState()
            ) : (
              <Grid container spacing={2}>
                {paginatedBookings.map(renderBookingCard)}
              </Grid>
            )}
          </TabPanel>

          <TabPanel value={tabValue} index={2}>
            {paginatedBookings.length === 0 ? (
              renderEmptyState()
            ) : (
              <Grid container spacing={2}>
                {paginatedBookings.map(renderBookingCard)}
              </Grid>
            )}
          </TabPanel>

          <TabPanel value={tabValue} index={3}>
            {paginatedBookings.length === 0 ? (
              renderEmptyState()
            ) : (
              <Grid container spacing={2}>
                {paginatedBookings.map(renderBookingCard)}
              </Grid>
            )}
          </TabPanel>
        </Paper>

        {/* Load More Button */}
        {hasMore && (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
            <Button
              variant="outlined"
              size="large"
              onClick={() => setPage(page + 1)}
            >
              Xem thêm
            </Button>
          </Box>
        )}
      </Container>

      {/* Cancel Dialog */}
      <Dialog
        open={cancelDialogOpen}
        onClose={() => setCancelDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Hủy đặt sân
          <IconButton
            onClick={() => setCancelDialogOpen(false)}
            sx={{ position: 'absolute', right: 8, top: 8 }}
          >
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          {cancelError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {cancelError}
            </Alert>
          )}

          <Alert severity="warning" sx={{ mb: 2 }}>
            Lưu ý: Chỉ có thể hủy đặt sân trước 2 giờ so với giờ chơi. Sau khi
            hủy, tiền sẽ được hoàn lại trong vòng 3-5 ngày làm việc.
          </Alert>

          <Typography variant="body2" gutterBottom sx={{ mb: 1 }}>
            Vui lòng chọn lý do hủy:
          </Typography>

          <TextField
            fullWidth
            select
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            sx={{ mb: 2 }}
          >
            {CANCELLATION_REASONS.map((reason) => (
              <MenuItem key={reason} value={reason}>
                {reason}
              </MenuItem>
            ))}
          </TextField>

          {cancelReason === 'Lý do khác' && (
            <TextField
              fullWidth
              multiline
              rows={3}
              placeholder="Nhập lý do hủy..."
              value={customReason}
              onChange={(e) => setCustomReason(e.target.value)}
            />
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCancelDialogOpen(false)}>Đóng</Button>
          <Button
            onClick={handleCancelConfirm}
            color="error"
            variant="contained"
            disabled={cancelLoading}
          >
            {cancelLoading ? 'Đang xử lý...' : 'Xác nhận hủy'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* QR Code Dialog */}
      <Dialog
        open={qrDialogOpen}
        onClose={() => setQrDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Mã QR Check-in
          <IconButton
            onClick={() => setQrDialogOpen(false)}
            sx={{ position: 'absolute', right: 8, top: 8 }}
          >
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ textAlign: 'center', py: 2 }}>
            {qrCodeDataUrl && (
              <img
                src={qrCodeDataUrl}
                alt="QR Code"
                style={{ maxWidth: '100%', height: 'auto' }}
              />
            )}

            <Typography variant="body1" sx={{ mt: 2, mb: 1 }}>
              <strong>{selectedBooking?.courtName}</strong>
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {selectedBooking &&
                formatDateTime(selectedBooking.startTime)}
            </Typography>

            <Typography variant="caption" display="block" sx={{ mt: 2 }}>
              Vui lòng xuất trình mã QR này khi check-in tại quầy lễ tân
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button startIcon={<Download />} onClick={handleDownloadQR}>
            Tải xuống
          </Button>
          {navigator.share && (
            <Button startIcon={<Share />} onClick={handleShareQR}>
              Chia sẻ
            </Button>
          )}
          <Button onClick={() => setQrDialogOpen(false)}>Đóng</Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default MyBookings

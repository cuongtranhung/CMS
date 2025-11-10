import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Box,
  Container,
  Paper,
  Typography,
  Button,
  Grid,
  Divider,
  Alert,
  CircularProgress,
  Chip,
  IconButton,
} from '@mui/material'
import {
  CheckCircle,
  Download,
  Share,
  CalendarToday,
  LocationOn,
  Print,
  ArrowBack,
} from '@mui/icons-material'
import { bookingService, BookingDto } from '@/services/bookingService'
import { CourtType } from '@/types'

export default function BookingConfirmation() {
  const { bookingId } = useParams<{ bookingId: string }>()
  const navigate = useNavigate()
  const [booking, setBooking] = useState<BookingDto | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (bookingId) {
      loadBooking()
    }
  }, [bookingId])

  const loadBooking = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await bookingService.getById(bookingId!)
      setBooking(data)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể tải thông tin đặt sân')
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount)
  }

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString)
    return {
      date: date.toLocaleDateString('vi-VN', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
      time: date.toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    }
  }

  const getDuration = () => {
    if (!booking) return 0
    const start = new Date(booking.startTime)
    const end = new Date(booking.endTime)
    return (end.getTime() - start.getTime()) / (1000 * 60 * 60)
  }

  const handleDownloadQR = () => {
    // Mock download functionality
    alert('Tải mã QR thành công!')
  }

  const handleShare = () => {
    if (navigator.share) {
      navigator
        .share({
          title: 'Thông tin đặt sân',
          text: `Mã đặt sân: ${booking?.id.substring(0, 8).toUpperCase()}`,
          url: window.location.href,
        })
        .catch(console.error)
    } else {
      // Fallback: Copy to clipboard
      navigator.clipboard.writeText(window.location.href)
      alert('Đã sao chép link vào clipboard!')
    }
  }

  const handleAddToCalendar = () => {
    if (!booking) return

    const start = new Date(booking.startTime)
    const end = new Date(booking.endTime)

    // Create ICS file format
    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
BEGIN:VEVENT
DTSTART:${start.toISOString().replace(/[-:]/g, '').split('.')[0]}Z
DTEND:${end.toISOString().replace(/[-:]/g, '').split('.')[0]}Z
SUMMARY:Đặt sân ${booking.courtName}
DESCRIPTION:Mã đặt sân: ${booking.id.substring(0, 8).toUpperCase()}
LOCATION:${booking.venueName || 'Sân thể thao'}
END:VEVENT
END:VCALENDAR`

    const blob = new Blob([icsContent], { type: 'text/calendar' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `booking-${booking.id.substring(0, 8)}.ics`
    link.click()
    URL.revokeObjectURL(url)
  }

  const handlePrint = () => {
    window.print()
  }

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ py: 8, textAlign: 'center' }}>
        <CircularProgress size={60} />
        <Typography variant="h6" sx={{ mt: 2 }}>
          Đang tải thông tin đặt sân...
        </Typography>
      </Container>
    )
  }

  if (error || !booking) {
    return (
      <Container maxWidth="md" sx={{ py: 8 }}>
        <Alert severity="error" sx={{ mb: 3 }}>
          {error || 'Không tìm thấy thông tin đặt sân'}
        </Alert>
        <Button variant="contained" onClick={() => navigate('/')}>
          Về trang chủ
        </Button>
      </Container>
    )
  }

  const startDateTime = formatDateTime(booking.startTime)
  const duration = getDuration()

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      {/* Print styles */}
      <style>
        {`
          @media print {
            body * {
              visibility: hidden;
            }
            #printable-area, #printable-area * {
              visibility: visible;
            }
            #printable-area {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
            }
            .no-print {
              display: none !important;
            }
          }
        `}
      </style>

      <Box className="no-print" sx={{ mb: 3 }}>
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/')}>
          Về trang chủ
        </Button>
      </Box>

      <Paper id="printable-area" sx={{ p: 4 }}>
        {/* Success Header */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <CheckCircle
            className="no-print"
            sx={{ fontSize: 80, color: 'success.main', mb: 2 }}
          />

          <Typography variant="h4" gutterBottom color="success.main">
            Đặt Sân Thành Công!
          </Typography>

          <Typography variant="body1" color="text.secondary">
            Cảm ơn bạn đã đặt sân. Vui lòng xuất trình mã QR này khi đến sân.
          </Typography>
        </Box>

        {/* Booking Reference */}
        <Paper
          elevation={3}
          sx={{
            p: 3,
            mb: 3,
            textAlign: 'center',
            bgcolor: 'primary.light',
            color: 'primary.contrastText',
          }}
        >
          <Typography variant="h6" gutterBottom>
            MÃ ĐẶT SÂN
          </Typography>
          <Typography variant="h3" fontWeight="bold">
            {booking.id.substring(0, 8).toUpperCase()}
          </Typography>
        </Paper>

        {/* QR Code */}
        <Box
          sx={{
            width: 250,
            height: 250,
            bgcolor: 'background.default',
            mx: 'auto',
            my: 4,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '3px solid',
            borderColor: 'primary.main',
            borderRadius: 2,
            position: 'relative',
          }}
        >
          <Typography variant="h5" color="text.secondary" fontWeight="bold">
            QR CODE
          </Typography>
          <Typography
            variant="caption"
            sx={{
              position: 'absolute',
              bottom: 8,
              fontSize: '0.7rem',
              color: 'text.secondary',
            }}
          >
            Quét mã để check-in
          </Typography>
        </Box>

        <Divider sx={{ my: 3 }} />

        {/* Booking Details */}
        <Typography variant="h6" gutterBottom>
          Thông Tin Đặt Sân
        </Typography>

        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12}>
            <Typography variant="body2" color="text.secondary">
              Sân
            </Typography>
            <Typography variant="h6" fontWeight="bold">
              {booking.courtName || 'Không có thông tin'}
            </Typography>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              Ngày
            </Typography>
            <Typography variant="body1" fontWeight="medium">
              {startDateTime.date}
            </Typography>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              Giờ bắt đầu
            </Typography>
            <Typography variant="body1" fontWeight="medium">
              {startDateTime.time}
            </Typography>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              Thời lượng
            </Typography>
            <Typography variant="body1" fontWeight="medium">
              {duration} giờ
            </Typography>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              Số người chơi
            </Typography>
            <Typography variant="body1" fontWeight="medium">
              {booking.numberOfPlayers} người
            </Typography>
          </Grid>

          <Grid item xs={12}>
            <Typography variant="body2" color="text.secondary">
              Địa điểm
            </Typography>
            <Typography variant="body1" fontWeight="medium">
              {booking.venueName || 'Sân thể thao'}
            </Typography>
          </Grid>

          {booking.notes && (
            <Grid item xs={12}>
              <Typography variant="body2" color="text.secondary">
                Ghi chú
              </Typography>
              <Typography variant="body1">{booking.notes}</Typography>
            </Grid>
          )}
        </Grid>

        <Divider sx={{ my: 3 }} />

        {/* Payment Information */}
        <Typography variant="h6" gutterBottom>
          Thông Tin Thanh Toán
        </Typography>

        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              Tổng tiền
            </Typography>
            <Typography variant="h5" color="primary" fontWeight="bold">
              {formatCurrency(booking.totalAmount)}
            </Typography>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              Trạng thái
            </Typography>
            <Chip
              label={booking.status === 1 ? 'Đang chờ' : 'Đã xác nhận'}
              color={booking.status === 1 ? 'warning' : 'success'}
              sx={{ mt: 0.5 }}
            />
          </Grid>

          {booking.paidAmount > 0 && (
            <>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  Đã thanh toán
                </Typography>
                <Typography variant="body1" color="success.main">
                  {formatCurrency(booking.paidAmount)}
                </Typography>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  Còn lại
                </Typography>
                <Typography variant="body1" color="error.main">
                  {formatCurrency(booking.remainingAmount)}
                </Typography>
              </Grid>
            </>
          )}
        </Grid>

        <Divider sx={{ my: 3 }} />

        {/* Action Buttons */}
        <Grid container spacing={2} className="no-print">
          <Grid item xs={12} sm={6} md={3}>
            <Button
              fullWidth
              variant="contained"
              startIcon={<Download />}
              onClick={handleDownloadQR}
            >
              Tải QR
            </Button>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<Share />}
              onClick={handleShare}
            >
              Chia sẻ
            </Button>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<CalendarToday />}
              onClick={handleAddToCalendar}
            >
              Thêm lịch
            </Button>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<Print />}
              onClick={handlePrint}
            >
              In
            </Button>
          </Grid>
        </Grid>

        {/* Important Notes */}
        <Alert severity="info" icon={<LocationOn />} sx={{ mt: 3 }}>
          <Typography variant="body2" fontWeight="bold" gutterBottom>
            Lưu ý quan trọng:
          </Typography>
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>
              <Typography variant="body2">
                Vui lòng đến sân trước giờ đặt 10 phút
              </Typography>
            </li>
            <li>
              <Typography variant="body2">
                Xuất trình mã QR này tại quầy lễ tân để check-in
              </Typography>
            </li>
            <li>
              <Typography variant="body2">
                Mang theo giày thể thao và trang phục phù hợp
              </Typography>
            </li>
            <li>
              <Typography variant="body2">
                Liên hệ hotline nếu cần thay đổi hoặc hủy đặt sân
              </Typography>
            </li>
          </ul>
        </Alert>

        {/* Contact Information */}
        <Paper sx={{ p: 2, mt: 3, bgcolor: 'background.default' }}>
          <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
            Thông tin liên hệ
          </Typography>
          <Typography variant="body2">
            Hotline: 1900 1234
          </Typography>
          <Typography variant="body2">
            Email: support@pickleball.vn
          </Typography>
          <Typography variant="body2">
            Website: www.pickleball.vn
          </Typography>
        </Paper>

        {/* Additional Action Buttons */}
        <Grid container spacing={2} className="no-print" sx={{ mt: 3 }}>
          <Grid item xs={12} sm={6}>
            <Button
              fullWidth
              variant="contained"
              onClick={() => navigate('/my-bookings')}
            >
              Xem Tất Cả Đặt Sân
            </Button>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Button
              fullWidth
              variant="outlined"
              onClick={() => navigate('/booking')}
            >
              Đặt Sân Khác
            </Button>
          </Grid>
        </Grid>

        {/* Footer */}
        <Box sx={{ textAlign: 'center', mt: 4, pt: 3, borderTop: '1px solid', borderColor: 'divider' }}>
          <Typography variant="caption" color="text.secondary">
            Cảm ơn bạn đã sử dụng dịch vụ của chúng tôi!
          </Typography>
          <Typography variant="caption" display="block" color="text.secondary">
            Mã đặt sân: {booking.id}
          </Typography>
          <Typography variant="caption" display="block" color="text.secondary">
            Ngày tạo: {new Date(booking.createdAt).toLocaleString('vi-VN')}
          </Typography>
        </Box>
      </Paper>

      {/* SMS/Email Confirmation Indicator */}
      <Alert severity="success" className="no-print" sx={{ mt: 3 }}>
        <Typography variant="body2">
          ✓ Xác nhận đã được gửi qua SMS và Email
        </Typography>
        <Typography variant="body2">
          ✓ Kiểm tra hộp thư đến hoặc spam nếu chưa nhận được
        </Typography>
      </Alert>
    </Container>
  )
}

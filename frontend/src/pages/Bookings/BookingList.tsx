import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Box,
  Button,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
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
  Checkbox,
  TablePagination,
  SelectChangeEvent,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  InputAdornment,
} from '@mui/material'
import {
  Add,
  Visibility,
  Edit,
  Cancel,
  Refresh,
  FileDownload,
  Search,
  EventAvailable,
  CheckCircle,
  Payment,
  Schedule,
  CalendarMonth,
  AttachMoney,
  AccessTime,
  CancelPresentation,
} from '@mui/icons-material'
import { MainLayout } from '@/components/layout/MainLayout'
import { PageHeader, StatCard, LoadingSpinner, EmptyState } from '@/components/common'
import { bookingService, BookingDto, BookingQueryDto } from '@/services/bookingService'
import { courtService, CourtDto } from '@/services/courtService'
import { BookingStatus } from '@/types'

// Helper function to format currency
const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(amount)
}

// Helper function to format date time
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

// Helper function to format date
const formatDate = (dateString: string): string => {
  const date = new Date(dateString)
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date)
}

export const BookingList = () => {
  const navigate = useNavigate()
  const [bookings, setBookings] = useState<BookingDto[]>([])
  const [courts, setCourts] = useState<CourtDto[]>([])
  const [loading, setLoading] = useState(true)

  // Filters
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [filterPayment, setFilterPayment] = useState<string>('all')
  const [filterCourt, setFilterCourt] = useState<string>('all')
  const [startDate, setStartDate] = useState<string>('')
  const [endDate, setEndDate] = useState<string>('')

  // Pagination
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(20)

  // Selection
  const [selected, setSelected] = useState<string[]>([])

  // Cancel dialog
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false)
  const [bookingToCancel, setBookingToCancel] = useState<string | null>(null)
  const [cancelReason, setCancelReason] = useState('')

  useEffect(() => {
    loadData()
  }, [filterStatus, filterCourt, startDate, endDate])

  const loadData = async () => {
    try {
      setLoading(true)

      // Build query
      const query: BookingQueryDto = {
        pageNumber: page + 1,
        pageSize: rowsPerPage,
      }

      if (filterStatus !== 'all') {
        query.status = parseInt(filterStatus) as BookingStatus
      }

      if (filterCourt !== 'all') {
        query.courtId = filterCourt
      }

      if (startDate) {
        query.startDate = startDate
      }

      if (endDate) {
        query.endDate = endDate
      }

      const [bookingsData, courtsData] = await Promise.all([
        bookingService.getAll(query),
        courtService.getAll(),
      ])

      setBookings(bookingsData || [])
      setCourts(courtsData || [])
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleRefresh = () => {
    loadData()
  }

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage)
  }

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10))
    setPage(0)
  }

  const handleSelectAllClick = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      const newSelected = filteredBookings.map((booking) => booking.id)
      setSelected(newSelected)
      return
    }
    setSelected([])
  }

  const handleClick = (id: string) => {
    const selectedIndex = selected.indexOf(id)
    let newSelected: string[] = []

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selected, id)
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selected.slice(1))
    } else if (selectedIndex === selected.length - 1) {
      newSelected = newSelected.concat(selected.slice(0, -1))
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selected.slice(0, selectedIndex),
        selected.slice(selectedIndex + 1),
      )
    }

    setSelected(newSelected)
  }

  const isSelected = (id: string) => selected.indexOf(id) !== -1

  const handleCancelBooking = async () => {
    if (!bookingToCancel || !cancelReason.trim()) return

    try {
      await bookingService.cancel(bookingToCancel, cancelReason)
      setCancelDialogOpen(false)
      setBookingToCancel(null)
      setCancelReason('')
      loadData()
    } catch (error) {
      console.error('Error cancelling booking:', error)
    }
  }

  const openCancelDialog = (bookingId: string) => {
    setBookingToCancel(bookingId)
    setCancelDialogOpen(true)
  }

  const getStatusColor = (status: BookingStatus) => {
    switch (status) {
      case BookingStatus.Confirmed:
        return 'success'
      case BookingStatus.Pending:
        return 'warning'
      case BookingStatus.Completed:
        return 'info'
      case BookingStatus.Cancelled:
        return 'error'
      case BookingStatus.NoShow:
        return 'default'
      default:
        return 'default'
    }
  }

  const getStatusLabel = (status: BookingStatus) => {
    switch (status) {
      case BookingStatus.Pending:
        return 'Chờ xác nhận'
      case BookingStatus.Confirmed:
        return 'Đã xác nhận'
      case BookingStatus.Completed:
        return 'Hoàn thành'
      case BookingStatus.Cancelled:
        return 'Đã hủy'
      case BookingStatus.NoShow:
        return 'Không đến'
      default:
        return 'Unknown'
    }
  }

  const getPaymentStatusColor = (booking: BookingDto) => {
    return booking.paidAmount >= booking.totalAmount ? 'success' : 'warning'
  }

  const getPaymentStatusLabel = (booking: BookingDto) => {
    return booking.paidAmount >= booking.totalAmount ? 'Đã thanh toán' : 'Chờ thanh toán'
  }

  // Filter bookings based on search
  const filteredBookings = bookings.filter((booking) => {
    const matchesSearch =
      booking.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.courtName?.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesPayment =
      filterPayment === 'all' ||
      (filterPayment === 'paid' && booking.paidAmount >= booking.totalAmount) ||
      (filterPayment === 'unpaid' && booking.paidAmount < booking.totalAmount)

    return matchesSearch && matchesPayment
  })

  // Calculate stats for today
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  const todayBookings = bookings.filter((booking) => {
    const bookingDate = new Date(booking.startTime)
    return bookingDate >= today && bookingDate < tomorrow
  })

  const totalBookingsToday = todayBookings.length
  const confirmedBookingsToday = todayBookings.filter(
    (b) => b.status === BookingStatus.Confirmed
  ).length
  const revenueToday = todayBookings.reduce((sum, b) => sum + b.paidAmount, 0)
  const pendingPayments = todayBookings.filter(
    (b) => b.paidAmount < b.totalAmount
  ).length

  const handleExport = () => {
    // TODO: Implement Excel export
    console.log('Export to Excel')
  }

  if (loading) {
    return (
      <MainLayout>
        <LoadingSpinner message="Đang tải danh sách booking..." />
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      <PageHeader
        title="Danh sách Booking"
        subtitle={`${filteredBookings.length} booking được tìm thấy`}
        breadcrumbs={[
          { label: 'Trang chủ', path: '/dashboard' },
          { label: 'Quản lý booking' },
          { label: 'Danh sách' },
        ]}
        action={
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              variant="outlined"
              startIcon={<CalendarMonth />}
              onClick={() => navigate('/bookings/calendar')}
            >
              Lịch
            </Button>
            <Button
              variant="outlined"
              startIcon={<Refresh />}
              onClick={handleRefresh}
            >
              Làm mới
            </Button>
            <Button
              variant="outlined"
              startIcon={<FileDownload />}
              onClick={handleExport}
            >
              Xuất Excel
            </Button>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => navigate('/bookings/new')}
            >
              Đặt sân mới
            </Button>
          </Box>
        }
      />

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Tổng booking hôm nay"
            value={totalBookingsToday}
            icon={<EventAvailable />}
            color="#1976d2"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Đã xác nhận"
            value={confirmedBookingsToday}
            icon={<CheckCircle />}
            color="#2e7d32"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Doanh thu hôm nay"
            value={formatCurrency(revenueToday)}
            icon={<AttachMoney />}
            color="#9c27b0"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Chờ thanh toán"
            value={pendingPayments}
            icon={<Payment />}
            color="#ed6c02"
          />
        </Grid>
      </Grid>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={3}>
            <TextField
              fullWidth
              size="small"
              placeholder="Tìm SĐT, tên, mã booking..."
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
          </Grid>
          <Grid item xs={12} sm={6} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel>Trạng thái</InputLabel>
              <Select
                value={filterStatus}
                label="Trạng thái"
                onChange={(e: SelectChangeEvent) => setFilterStatus(e.target.value)}
              >
                <MenuItem value="all">Tất cả</MenuItem>
                <MenuItem value="1">Chờ xác nhận</MenuItem>
                <MenuItem value="2">Đã xác nhận</MenuItem>
                <MenuItem value="3">Hoàn thành</MenuItem>
                <MenuItem value="4">Đã hủy</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel>Thanh toán</InputLabel>
              <Select
                value={filterPayment}
                label="Thanh toán"
                onChange={(e: SelectChangeEvent) => setFilterPayment(e.target.value)}
              >
                <MenuItem value="all">Tất cả</MenuItem>
                <MenuItem value="paid">Đã thanh toán</MenuItem>
                <MenuItem value="unpaid">Chưa thanh toán</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel>Sân</InputLabel>
              <Select
                value={filterCourt}
                label="Sân"
                onChange={(e: SelectChangeEvent) => setFilterCourt(e.target.value)}
              >
                <MenuItem value="all">Tất cả sân</MenuItem>
                {courts.map((court) => (
                  <MenuItem key={court.id} value={court.id}>
                    {court.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6} md={1.5}>
            <TextField
              fullWidth
              size="small"
              type="date"
              label="Từ ngày"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={1.5}>
            <TextField
              fullWidth
              size="small"
              type="date"
              label="Đến ngày"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
        </Grid>
      </Paper>

      {/* Selected Actions */}
      {selected.length > 0 && (
        <Paper sx={{ p: 2, mb: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ flex: 1 }}>
            Đã chọn: <strong>{selected.length}</strong> booking
          </Box>
          <Button variant="outlined" size="small">
            Gửi email nhắc nhở
          </Button>
          <Button variant="outlined" size="small">
            Gửi SMS
          </Button>
          <Button variant="outlined" color="error" size="small">
            Hủy hàng loạt
          </Button>
        </Paper>
      )}

      {/* Bookings Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox">
                <Checkbox
                  indeterminate={selected.length > 0 && selected.length < filteredBookings.length}
                  checked={filteredBookings.length > 0 && selected.length === filteredBookings.length}
                  onChange={handleSelectAllClick}
                />
              </TableCell>
              <TableCell>Mã Booking</TableCell>
              <TableCell>Khách hàng</TableCell>
              <TableCell>Sân & Venue</TableCell>
              <TableCell>Ngày & Giờ</TableCell>
              <TableCell>Thời lượng</TableCell>
              <TableCell>Số tiền</TableCell>
              <TableCell>Thanh toán</TableCell>
              <TableCell>Trạng thái</TableCell>
              <TableCell align="right">Thao tác</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredBookings.length === 0 ? (
              <TableRow>
                <TableCell colSpan={10}>
                  <EmptyState
                    title="Không tìm thấy booking"
                    description="Không có booking nào phù hợp với bộ lọc của bạn"
                    action={{
                      label: 'Xóa bộ lọc',
                      onClick: () => {
                        setSearchTerm('')
                        setFilterStatus('all')
                        setFilterPayment('all')
                        setFilterCourt('all')
                        setStartDate('')
                        setEndDate('')
                      },
                    }}
                  />
                </TableCell>
              </TableRow>
            ) : (
              filteredBookings
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((booking) => {
                  const isItemSelected = isSelected(booking.id)
                  const duration = bookingService.calculateDuration(
                    booking.startTime,
                    booking.endTime
                  )

                  return (
                    <TableRow
                      key={booking.id}
                      hover
                      onClick={() => handleClick(booking.id)}
                      role="checkbox"
                      selected={isItemSelected}
                      sx={{ cursor: 'pointer' }}
                    >
                      <TableCell padding="checkbox">
                        <Checkbox checked={isItemSelected} />
                      </TableCell>
                      <TableCell>
                        <Box fontWeight={600} fontSize={13}>
                          #{booking.id.substring(0, 8).toUpperCase()}
                        </Box>
                        <Box fontSize={11} color="text.secondary">
                          {formatDate(booking.createdAt)}
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box fontWeight={600}>{booking.userName || 'N/A'}</Box>
                        <Box fontSize={12} color="text.secondary">
                          {/* Phone number would come from user data */}
                          SĐT: N/A
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box fontWeight={600}>{booking.courtName || 'N/A'}</Box>
                        <Box fontSize={12} color="text.secondary">
                          {booking.venueName || 'N/A'}
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <Schedule fontSize="small" color="action" />
                          <Box fontSize={12}>{formatDateTime(booking.startTime)}</Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <AccessTime fontSize="small" color="action" />
                          <Box>{duration.toFixed(1)} giờ</Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box fontWeight={600}>{formatCurrency(booking.totalAmount)}</Box>
                        {booking.paidAmount < booking.totalAmount && (
                          <Box fontSize={11} color="warning.main">
                            Còn: {formatCurrency(booking.remainingAmount)}
                          </Box>
                        )}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={getPaymentStatusLabel(booking)}
                          color={getPaymentStatusColor(booking)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={getStatusLabel(booking.status)}
                          color={getStatusColor(booking.status)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Tooltip title="Xem">
                          <IconButton
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation()
                              navigate(`/bookings/${booking.id}`)
                            }}
                          >
                            <Visibility fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Sửa">
                          <IconButton
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation()
                              navigate(`/bookings/${booking.id}/edit`)
                            }}
                            disabled={booking.status === BookingStatus.Cancelled}
                          >
                            <Edit fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Hủy">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={(e) => {
                              e.stopPropagation()
                              openCancelDialog(booking.id)
                            }}
                            disabled={
                              booking.status === BookingStatus.Cancelled ||
                              booking.status === BookingStatus.Completed
                            }
                          >
                            <CancelPresentation fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  )
                })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pagination */}
      <TablePagination
        rowsPerPageOptions={[10, 20, 50, 100]}
        component="div"
        count={filteredBookings.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        labelRowsPerPage="Số dòng mỗi trang:"
        labelDisplayedRows={({ from, to, count }) => `${from}-${to} của ${count}`}
      />

      {/* Cancel Booking Dialog */}
      <Dialog open={cancelDialogOpen} onClose={() => setCancelDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Hủy Booking</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Lý do hủy *"
            fullWidth
            multiline
            rows={4}
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            placeholder="Nhập lý do hủy booking..."
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCancelDialogOpen(false)}>Đóng</Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleCancelBooking}
            disabled={!cancelReason.trim()}
          >
            Xác nhận hủy
          </Button>
        </DialogActions>
      </Dialog>
    </MainLayout>
  )
}

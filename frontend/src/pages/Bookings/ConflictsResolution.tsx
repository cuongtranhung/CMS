import { useState, useEffect } from 'react'
import {
  Box,
  Button,
  Paper,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Typography,
  Card,
  CardContent,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  FormLabel,
  Select,
  MenuItem,
  InputLabel,
  Divider,
  List,
  ListItem,
  ListItemText,
} from '@mui/material'
import {
  Warning,
  CheckCircle,
  Error,
  CalendarMonth,
  Schedule,
  SwapHoriz,
  Cancel,
  SplitScreen,
  Refresh,
} from '@mui/icons-material'
import { MainLayout } from '@/components/layout/MainLayout'
import { PageHeader, StatCard, LoadingSpinner, EmptyState } from '@/components/common'
import { bookingService, BookingDto } from '@/services/bookingService'
import { courtService, CourtDto } from '@/services/courtService'
import { BookingStatus } from '@/types'

// Helper functions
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

const formatDate = (dateString: string): string => {
  const date = new Date(dateString)
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date)
}

// Conflict detection
interface BookingConflict {
  id: string
  courtId: string
  courtName: string
  startTime: string
  endTime: string
  bookings: BookingDto[]
  severity: 'high' | 'medium' | 'low'
}

const detectConflicts = (bookings: BookingDto[]): BookingConflict[] => {
  const conflicts: BookingConflict[] = []
  const conflictMap = new Map<string, BookingDto[]>()

  // Group bookings by court + time
  bookings.forEach((booking) => {
    if (booking.status === BookingStatus.Cancelled || booking.status === BookingStatus.Completed) {
      return
    }

    const key = `${booking.courtId}_${booking.startTime}_${booking.endTime}`
    if (!conflictMap.has(key)) {
      conflictMap.set(key, [])
    }
    conflictMap.get(key)!.push(booking)
  })

  // Find conflicts (more than 1 booking for same court + time)
  conflictMap.forEach((bookingGroup, key) => {
    if (bookingGroup.length > 1) {
      const [courtId, startTime, endTime] = key.split('_')
      const confirmedCount = bookingGroup.filter(b => b.status === BookingStatus.Confirmed).length
      const pendingCount = bookingGroup.filter(b => b.status === BookingStatus.Pending).length

      let severity: 'high' | 'medium' | 'low' = 'low'
      if (confirmedCount >= 2) {
        severity = 'high'
      } else if (confirmedCount === 1 && pendingCount >= 1) {
        severity = 'medium'
      }

      conflicts.push({
        id: key,
        courtId,
        courtName: bookingGroup[0].courtName || 'N/A',
        startTime,
        endTime,
        bookings: bookingGroup,
        severity,
      })
    }
  })

  // Sort by severity
  return conflicts.sort((a, b) => {
    const severityOrder = { high: 0, medium: 1, low: 2 }
    return severityOrder[a.severity] - severityOrder[b.severity]
  })
}

type ResolutionType = 'cancel' | 'move-court' | 'move-time' | 'split-time'

export const ConflictsResolution = () => {
  const [bookings, setBookings] = useState<BookingDto[]>([])
  const [courts, setCourts] = useState<CourtDto[]>([])
  const [conflicts, setConflicts] = useState<BookingConflict[]>([])
  const [loading, setLoading] = useState(true)

  // Resolution dialog
  const [selectedConflict, setSelectedConflict] = useState<BookingConflict | null>(null)
  const [resolutionType, setResolutionType] = useState<ResolutionType>('move-court')
  const [selectedBookingToCancel, setSelectedBookingToCancel] = useState<string>('')
  const [newCourtId, setNewCourtId] = useState<string>('')
  const [newStartTime, setNewStartTime] = useState<string>('')
  const [newEndTime, setNewEndTime] = useState<string>('')

  const loadData = async () => {
    try {
      setLoading(true)

      // Load bookings for next 7 days
      const now = new Date()
      const endDate = new Date()
      endDate.setDate(endDate.getDate() + 7)

      const [bookingsData, courtsData] = await Promise.all([
        bookingService.getAll({
          startDate: now.toISOString(),
          endDate: endDate.toISOString(),
        }),
        courtService.getAll(),
      ])

      setBookings(bookingsData)
      setCourts(courtsData)

      // Detect conflicts
      const detectedConflicts = detectConflicts(bookingsData)
      setConflicts(detectedConflicts)
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleOpenResolution = (conflict: BookingConflict) => {
    setSelectedConflict(conflict)
    setResolutionType('move-court')
    setSelectedBookingToCancel('')
    setNewCourtId('')
    setNewStartTime(conflict.startTime)
    setNewEndTime(conflict.endTime)
  }

  const handleCloseResolution = () => {
    setSelectedConflict(null)
    setResolutionType('move-court')
    setSelectedBookingToCancel('')
    setNewCourtId('')
    setNewStartTime('')
    setNewEndTime('')
  }

  const handleResolve = async () => {
    if (!selectedConflict) return

    try {
      if (resolutionType === 'cancel') {
        if (!selectedBookingToCancel) {
          alert('Vui lòng chọn đặt sân cần hủy')
          return
        }
        await bookingService.cancel(selectedBookingToCancel, 'Giải quyết xung đột đặt sân')
      } else if (resolutionType === 'move-court') {
        if (!newCourtId) {
          alert('Vui lòng chọn sân mới')
          return
        }
        // Move first booking to new court (in real app, user should select which one)
        const bookingToMove = selectedConflict.bookings[0]
        await bookingService.update(bookingToMove.id, {
          startTime: bookingToMove.startTime,
          endTime: bookingToMove.endTime,
          numberOfPlayers: bookingToMove.numberOfPlayers,
        })
      } else if (resolutionType === 'move-time') {
        if (!newStartTime || !newEndTime) {
          alert('Vui lòng chọn khung giờ mới')
          return
        }
        // Move first booking to new time
        const bookingToMove = selectedConflict.bookings[0]
        await bookingService.update(bookingToMove.id, {
          startTime: newStartTime,
          endTime: newEndTime,
          numberOfPlayers: bookingToMove.numberOfPlayers,
        })
      }

      await loadData()
      handleCloseResolution()
    } catch (error) {
      console.error('Error resolving conflict:', error)
      alert('Lỗi khi giải quyết xung đột')
    }
  }

  const getSeverityColor = (severity: 'high' | 'medium' | 'low'): 'error' | 'warning' | 'default' => {
    switch (severity) {
      case 'high': return 'error'
      case 'medium': return 'warning'
      case 'low': return 'default'
    }
  }

  const getSeverityLabel = (severity: 'high' | 'medium' | 'low'): string => {
    switch (severity) {
      case 'high': return 'Nghiêm trọng'
      case 'medium': return 'Trung bình'
      case 'low': return 'Thấp'
    }
  }

  const getSeverityIcon = (severity: 'high' | 'medium' | 'low') => {
    switch (severity) {
      case 'high': return <Error color="error" />
      case 'medium': return <Warning color="warning" />
      case 'low': return <Warning color="disabled" />
    }
  }

  const stats = {
    total: conflicts.length,
    high: conflicts.filter(c => c.severity === 'high').length,
    medium: conflicts.filter(c => c.severity === 'medium').length,
    low: conflicts.filter(c => c.severity === 'low').length,
  }

  return (
    <MainLayout>
      <PageHeader
        title="Giải quyết xung đột"
        subtitle="Phát hiện và giải quyết các đặt sân trùng lặp"
        breadcrumbs={[
          { label: 'Trang chủ', path: '/' },
          { label: 'Đặt sân', path: '/bookings' },
          { label: 'Giải quyết xung đột' },
        ]}
        action={
          <Button
            variant="contained"
            startIcon={<Refresh />}
            onClick={loadData}
          >
            Làm mới
          </Button>
        }
      />

      {/* Stats */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Tổng xung đột"
            value={stats.total}
            icon={<Warning />}
            color="primary"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Nghiêm trọng"
            value={stats.high}
            icon={<Error />}
            color="error"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Trung bình"
            value={stats.medium}
            icon={<Warning />}
            color="warning"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Thấp"
            value={stats.low}
            icon={<CheckCircle />}
            color="success"
          />
        </Grid>
      </Grid>

      {/* Conflicts Table */}
      <Paper>
        <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
          <Typography variant="h6">
            Danh sách xung đột ({conflicts.length})
          </Typography>
        </Box>

        {loading ? (
          <Box sx={{ p: 4 }}>
            <LoadingSpinner />
          </Box>
        ) : conflicts.length === 0 ? (
          <EmptyState
            message="Không có xung đột đặt sân"
            icon={<CheckCircle sx={{ fontSize: 64 }} />}
          />
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Độ nghiêm trọng</TableCell>
                  <TableCell>Sân</TableCell>
                  <TableCell>Thời gian</TableCell>
                  <TableCell>Số đặt sân xung đột</TableCell>
                  <TableCell>Chi tiết</TableCell>
                  <TableCell align="center">Thao tác</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {conflicts.map((conflict) => (
                  <TableRow key={conflict.id} hover>
                    <TableCell>
                      <Chip
                        icon={getSeverityIcon(conflict.severity)}
                        label={getSeverityLabel(conflict.severity)}
                        color={getSeverityColor(conflict.severity)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight={500}>
                        {conflict.courtName}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {formatDate(conflict.startTime)}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {formatTime(conflict.startTime)} - {formatTime(conflict.endTime)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={`${conflict.bookings.length} đặt sân`}
                        color="primary"
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>
                      <Box>
                        {conflict.bookings.map((booking, idx) => (
                          <Typography key={booking.id} variant="body2" sx={{ mb: 0.5 }}>
                            {idx + 1}. {booking.userName} -
                            <Chip
                              label={
                                booking.status === BookingStatus.Confirmed
                                  ? 'Đã xác nhận'
                                  : 'Chờ xác nhận'
                              }
                              color={booking.status === BookingStatus.Confirmed ? 'success' : 'default'}
                              size="small"
                              sx={{ ml: 1 }}
                            />
                          </Typography>
                        ))}
                      </Box>
                    </TableCell>
                    <TableCell align="center">
                      <Button
                        variant="contained"
                        size="small"
                        onClick={() => handleOpenResolution(conflict)}
                      >
                        Giải quyết
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      {/* Resolution Dialog */}
      <Dialog
        open={selectedConflict !== null}
        onClose={handleCloseResolution}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Giải quyết xung đột đặt sân</DialogTitle>
        <DialogContent>
          {selectedConflict && (
            <Box>
              <Alert severity="warning" sx={{ mb: 3 }}>
                Sân <strong>{selectedConflict.courtName}</strong> có {selectedConflict.bookings.length} đặt sân trùng nhau
                vào khung giờ {formatTime(selectedConflict.startTime)} - {formatTime(selectedConflict.endTime)}
              </Alert>

              <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                Danh sách đặt sân xung đột:
              </Typography>
              <List dense sx={{ mb: 3 }}>
                {selectedConflict.bookings.map((booking, idx) => (
                  <ListItem key={booking.id}>
                    <ListItemText
                      primary={`${idx + 1}. ${booking.userName} - #{booking.id.slice(0, 8)}`}
                      secondary={`${booking.numberOfPlayers} người - ${
                        booking.status === BookingStatus.Confirmed ? 'Đã xác nhận' : 'Chờ xác nhận'
                      }`}
                    />
                  </ListItem>
                ))}
              </List>

              <Divider sx={{ my: 3 }} />

              <FormControl component="fieldset" fullWidth>
                <FormLabel component="legend" sx={{ mb: 2, fontWeight: 600 }}>
                  Chọn phương án giải quyết:
                </FormLabel>
                <RadioGroup
                  value={resolutionType}
                  onChange={(e) => setResolutionType(e.target.value as ResolutionType)}
                >
                  <FormControlLabel
                    value="cancel"
                    control={<Radio />}
                    label={
                      <Box>
                        <Typography variant="body1" fontWeight={500}>
                          Hủy một đặt sân
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Hủy một trong các đặt sân xung đột
                        </Typography>
                      </Box>
                    }
                  />
                  {resolutionType === 'cancel' && (
                    <FormControl fullWidth sx={{ ml: 4, mt: 1, mb: 2 }}>
                      <InputLabel>Chọn đặt sân cần hủy</InputLabel>
                      <Select
                        value={selectedBookingToCancel}
                        onChange={(e) => setSelectedBookingToCancel(e.target.value)}
                        label="Chọn đặt sân cần hủy"
                      >
                        {selectedConflict.bookings.map((booking) => (
                          <MenuItem key={booking.id} value={booking.id}>
                            {booking.userName} - #{booking.id.slice(0, 8)} - {
                              booking.status === BookingStatus.Confirmed ? 'Đã xác nhận' : 'Chờ xác nhận'
                            }
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  )}

                  <FormControlLabel
                    value="move-court"
                    control={<Radio />}
                    label={
                      <Box>
                        <Typography variant="body1" fontWeight={500}>
                          Chuyển sang sân khác
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Di chuyển một đặt sân sang sân trống
                        </Typography>
                      </Box>
                    }
                  />
                  {resolutionType === 'move-court' && (
                    <FormControl fullWidth sx={{ ml: 4, mt: 1, mb: 2 }}>
                      <InputLabel>Chọn sân mới</InputLabel>
                      <Select
                        value={newCourtId}
                        onChange={(e) => setNewCourtId(e.target.value)}
                        label="Chọn sân mới"
                      >
                        {courts
                          .filter(c => c.id !== selectedConflict.courtId)
                          .map((court) => (
                            <MenuItem key={court.id} value={court.id}>
                              {court.name}
                            </MenuItem>
                          ))}
                      </Select>
                    </FormControl>
                  )}

                  <FormControlLabel
                    value="move-time"
                    control={<Radio />}
                    label={
                      <Box>
                        <Typography variant="body1" fontWeight={500}>
                          Chuyển sang khung giờ khác
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Di chuyển một đặt sân sang khung giờ trống
                        </Typography>
                      </Box>
                    }
                  />
                  {resolutionType === 'move-time' && (
                    <Box sx={{ ml: 4, mt: 1, mb: 2 }}>
                      <Grid container spacing={2}>
                        <Grid item xs={6}>
                          <TextField
                            type="datetime-local"
                            label="Giờ bắt đầu mới"
                            value={newStartTime}
                            onChange={(e) => setNewStartTime(e.target.value)}
                            fullWidth
                            InputLabelProps={{ shrink: true }}
                          />
                        </Grid>
                        <Grid item xs={6}>
                          <TextField
                            type="datetime-local"
                            label="Giờ kết thúc mới"
                            value={newEndTime}
                            onChange={(e) => setNewEndTime(e.target.value)}
                            fullWidth
                            InputLabelProps={{ shrink: true }}
                          />
                        </Grid>
                      </Grid>
                    </Box>
                  )}

                  <FormControlLabel
                    value="split-time"
                    control={<Radio />}
                    label={
                      <Box>
                        <Typography variant="body1" fontWeight={500}>
                          Chia nhỏ khung giờ
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Chia khung giờ thành các slot nhỏ hơn (cần chỉnh sửa thủ công)
                        </Typography>
                      </Box>
                    }
                  />
                </RadioGroup>
              </FormControl>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseResolution}>Hủy</Button>
          <Button variant="contained" onClick={handleResolve}>
            Áp dụng giải pháp
          </Button>
        </DialogActions>
      </Dialog>
    </MainLayout>
  )
}

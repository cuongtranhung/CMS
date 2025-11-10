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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  IconButton,
  Tooltip,
  Alert,
} from '@mui/material'
import {
  Add,
  NotificationsActive,
  CheckCircle,
  Delete,
  AccessTime,
  EventAvailable,
  TrendingUp,
  Refresh,
  PersonAdd,
} from '@mui/icons-material'
import { MainLayout } from '@/components/layout/MainLayout'
import { PageHeader, StatCard, LoadingSpinner, EmptyState } from '@/components/common'
import { courtService, CourtDto } from '@/services/courtService'
import { CourtType } from '@/types'

// Helper functions
const formatDate = (dateString: string): string => {
  const date = new Date(dateString)
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date)
}

// Waitlist types
enum WaitlistStatus {
  Active = 'active',
  Notified = 'notified',
  Converted = 'converted',
  Expired = 'expired',
}

enum WaitlistPriority {
  High = 'high',
  Medium = 'medium',
  Low = 'low',
}

interface WaitlistEntry {
  id: string
  customerName: string
  customerPhone: string
  courtType: CourtType
  requestedDateStart: string
  requestedDateEnd: string
  requestedTimeStart: string
  requestedTimeEnd: string
  priority: WaitlistPriority
  status: WaitlistStatus
  createdAt: string
  notes?: string
}

// Mock data for demo
const generateMockWaitlist = (): WaitlistEntry[] => {
  const entries: WaitlistEntry[] = []
  const names = ['Nguyễn Văn A', 'Trần Thị B', 'Lê Văn C', 'Phạm Thị D', 'Hoàng Văn E']
  const statuses = [WaitlistStatus.Active, WaitlistStatus.Notified, WaitlistStatus.Active, WaitlistStatus.Active]
  const priorities = [WaitlistPriority.High, WaitlistPriority.Medium, WaitlistPriority.Low, WaitlistPriority.Medium]

  for (let i = 0; i < 5; i++) {
    const createdDate = new Date()
    createdDate.setDate(createdDate.getDate() - Math.floor(Math.random() * 10))

    const requestedStart = new Date()
    requestedStart.setDate(requestedStart.getDate() + Math.floor(Math.random() * 7) + 1)

    const requestedEnd = new Date(requestedStart)
    requestedEnd.setDate(requestedEnd.getDate() + 7)

    entries.push({
      id: `WL${String(i + 1).padStart(4, '0')}`,
      customerName: names[i % names.length],
      customerPhone: `0${Math.floor(Math.random() * 900000000) + 100000000}`,
      courtType: Math.random() > 0.5 ? CourtType.Pickleball : CourtType.Tennis,
      requestedDateStart: requestedStart.toISOString(),
      requestedDateEnd: requestedEnd.toISOString(),
      requestedTimeStart: '18:00',
      requestedTimeEnd: '20:00',
      priority: priorities[i % priorities.length],
      status: statuses[i % statuses.length],
      createdAt: createdDate.toISOString(),
      notes: i % 2 === 0 ? 'Khách hàng VIP' : undefined,
    })
  }

  return entries
}

const getDaysWaiting = (createdAt: string): number => {
  const created = new Date(createdAt)
  const now = new Date()
  const diff = now.getTime() - created.getTime()
  return Math.floor(diff / (1000 * 60 * 60 * 24))
}

const getStatusColor = (status: WaitlistStatus): 'default' | 'primary' | 'success' | 'error' => {
  switch (status) {
    case WaitlistStatus.Active: return 'primary'
    case WaitlistStatus.Notified: return 'default'
    case WaitlistStatus.Converted: return 'success'
    case WaitlistStatus.Expired: return 'error'
  }
}

const getStatusLabel = (status: WaitlistStatus): string => {
  switch (status) {
    case WaitlistStatus.Active: return 'Đang chờ'
    case WaitlistStatus.Notified: return 'Đã thông báo'
    case WaitlistStatus.Converted: return 'Đã chuyển đổi'
    case WaitlistStatus.Expired: return 'Đã hết hạn'
  }
}

const getPriorityColor = (priority: WaitlistPriority): 'error' | 'warning' | 'default' => {
  switch (priority) {
    case WaitlistPriority.High: return 'error'
    case WaitlistPriority.Medium: return 'warning'
    case WaitlistPriority.Low: return 'default'
  }
}

const getPriorityLabel = (priority: WaitlistPriority): string => {
  switch (priority) {
    case WaitlistPriority.High: return 'Cao'
    case WaitlistPriority.Medium: return 'Trung bình'
    case WaitlistPriority.Low: return 'Thấp'
  }
}

const getCourtTypeLabel = (type: CourtType): string => {
  switch (type) {
    case CourtType.Pickleball: return 'Pickleball'
    case CourtType.Tennis: return 'Tennis'
  }
}

export const WaitlistManagement = () => {
  const [waitlist, setWaitlist] = useState<WaitlistEntry[]>([])
  const [filteredWaitlist, setFilteredWaitlist] = useState<WaitlistEntry[]>([])
  const [courts, setCourts] = useState<CourtDto[]>([])
  const [loading, setLoading] = useState(true)

  // Filters
  const [filterCourtType, setFilterCourtType] = useState<string>('all')
  const [filterPriority, setFilterPriority] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('active')

  // Add dialog
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [newEntry, setNewEntry] = useState<Partial<WaitlistEntry>>({
    customerName: '',
    customerPhone: '',
    courtType: CourtType.Pickleball,
    requestedDateStart: '',
    requestedDateEnd: '',
    requestedTimeStart: '18:00',
    requestedTimeEnd: '20:00',
    priority: WaitlistPriority.Medium,
    status: WaitlistStatus.Active,
    notes: '',
  })

  // Convert dialog
  const [selectedEntry, setSelectedEntry] = useState<WaitlistEntry | null>(null)
  const [showConvertDialog, setShowConvertDialog] = useState(false)

  const loadData = async () => {
    try {
      setLoading(true)

      const courtsData = await courtService.getAll()
      setCourts(courtsData)

      // Load mock waitlist data
      const mockData = generateMockWaitlist()
      setWaitlist(mockData)
      setFilteredWaitlist(mockData)
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  // Apply filters
  useEffect(() => {
    let filtered = [...waitlist]

    if (filterCourtType !== 'all') {
      filtered = filtered.filter(e => e.courtType.toString() === filterCourtType)
    }

    if (filterPriority !== 'all') {
      filtered = filtered.filter(e => e.priority === filterPriority)
    }

    if (filterStatus !== 'all') {
      filtered = filtered.filter(e => e.status === filterStatus)
    }

    // Sort by priority (high first) and then by created date
    filtered.sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 }
      if (a.priority !== b.priority) {
        return priorityOrder[a.priority] - priorityOrder[b.priority]
      }
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    })

    setFilteredWaitlist(filtered)
  }, [filterCourtType, filterPriority, filterStatus, waitlist])

  const handleAddEntry = () => {
    const entry: WaitlistEntry = {
      id: `WL${String(waitlist.length + 1).padStart(4, '0')}`,
      customerName: newEntry.customerName!,
      customerPhone: newEntry.customerPhone!,
      courtType: newEntry.courtType!,
      requestedDateStart: newEntry.requestedDateStart!,
      requestedDateEnd: newEntry.requestedDateEnd!,
      requestedTimeStart: newEntry.requestedTimeStart!,
      requestedTimeEnd: newEntry.requestedTimeEnd!,
      priority: newEntry.priority!,
      status: WaitlistStatus.Active,
      createdAt: new Date().toISOString(),
      notes: newEntry.notes,
    }

    setWaitlist([...waitlist, entry])
    setShowAddDialog(false)
    setNewEntry({
      customerName: '',
      customerPhone: '',
      courtType: CourtType.Pickleball,
      requestedDateStart: '',
      requestedDateEnd: '',
      requestedTimeStart: '18:00',
      requestedTimeEnd: '20:00',
      priority: WaitlistPriority.Medium,
      status: WaitlistStatus.Active,
      notes: '',
    })
  }

  const handleNotify = (entry: WaitlistEntry) => {
    const updated = waitlist.map(e =>
      e.id === entry.id ? { ...e, status: WaitlistStatus.Notified } : e
    )
    setWaitlist(updated)
  }

  const handleConvert = (entry: WaitlistEntry) => {
    setSelectedEntry(entry)
    setShowConvertDialog(true)
  }

  const confirmConvert = () => {
    if (!selectedEntry) return

    const updated = waitlist.map(e =>
      e.id === selectedEntry.id ? { ...e, status: WaitlistStatus.Converted } : e
    )
    setWaitlist(updated)
    setShowConvertDialog(false)
    setSelectedEntry(null)
  }

  const handleDelete = (entry: WaitlistEntry) => {
    if (confirm(`Xóa ${entry.customerName} khỏi danh sách chờ?`)) {
      setWaitlist(waitlist.filter(e => e.id !== entry.id))
    }
  }

  // Calculate stats
  const stats = {
    active: waitlist.filter(e => e.status === WaitlistStatus.Active).length,
    conversionRate: waitlist.length > 0
      ? Math.round((waitlist.filter(e => e.status === WaitlistStatus.Converted).length / waitlist.length) * 100)
      : 0,
    avgWaitTime: waitlist.length > 0
      ? Math.round(waitlist.reduce((sum, e) => sum + getDaysWaiting(e.createdAt), 0) / waitlist.length)
      : 0,
  }

  return (
    <MainLayout>
      <PageHeader
        title="Quản lý danh sách chờ"
        subtitle="Quản lý khách hàng chờ đợi khi sân đầy"
        breadcrumbs={[
          { label: 'Trang chủ', path: '/' },
          { label: 'Đặt sân', path: '/bookings' },
          { label: 'Danh sách chờ' },
        ]}
        action={
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="outlined"
              startIcon={<Refresh />}
              onClick={loadData}
            >
              Làm mới
            </Button>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => setShowAddDialog(true)}
            >
              Thêm vào danh sách chờ
            </Button>
          </Box>
        }
      />

      {/* Stats */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Đang chờ"
            value={stats.active}
            icon={<AccessTime />}
            color="primary"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Tỷ lệ chuyển đổi"
            value={`${stats.conversionRate}%`}
            icon={<TrendingUp />}
            color="success"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Thời gian chờ TB"
            value={`${stats.avgWaitTime} ngày`}
            icon={<EventAvailable />}
            color="info"
          />
        </Grid>
      </Grid>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth size="small">
              <InputLabel>Loại sân</InputLabel>
              <Select
                value={filterCourtType}
                onChange={(e) => setFilterCourtType(e.target.value)}
                label="Loại sân"
              >
                <MenuItem value="all">Tất cả</MenuItem>
                <MenuItem value={CourtType.Pickleball.toString()}>Pickleball</MenuItem>
                <MenuItem value={CourtType.Tennis.toString()}>Tennis</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth size="small">
              <InputLabel>Ưu tiên</InputLabel>
              <Select
                value={filterPriority}
                onChange={(e) => setFilterPriority(e.target.value)}
                label="Ưu tiên"
              >
                <MenuItem value="all">Tất cả</MenuItem>
                <MenuItem value={WaitlistPriority.High}>Cao</MenuItem>
                <MenuItem value={WaitlistPriority.Medium}>Trung bình</MenuItem>
                <MenuItem value={WaitlistPriority.Low}>Thấp</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth size="small">
              <InputLabel>Trạng thái</InputLabel>
              <Select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                label="Trạng thái"
              >
                <MenuItem value="all">Tất cả</MenuItem>
                <MenuItem value={WaitlistStatus.Active}>Đang chờ</MenuItem>
                <MenuItem value={WaitlistStatus.Notified}>Đã thông báo</MenuItem>
                <MenuItem value={WaitlistStatus.Converted}>Đã chuyển đổi</MenuItem>
                <MenuItem value={WaitlistStatus.Expired}>Đã hết hạn</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Paper>

      {/* Waitlist Table */}
      <Paper>
        <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
          <Typography variant="h6">
            Danh sách chờ ({filteredWaitlist.length})
          </Typography>
        </Box>

        {loading ? (
          <Box sx={{ p: 4 }}>
            <LoadingSpinner />
          </Box>
        ) : filteredWaitlist.length === 0 ? (
          <EmptyState
            message="Chưa có khách hàng trong danh sách chờ"
            action={
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => setShowAddDialog(true)}
              >
                Thêm khách hàng
              </Button>
            }
          />
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Mã</TableCell>
                  <TableCell>Khách hàng</TableCell>
                  <TableCell>Loại sân</TableCell>
                  <TableCell>Khoảng thời gian mong muốn</TableCell>
                  <TableCell>Khung giờ</TableCell>
                  <TableCell>Ưu tiên</TableCell>
                  <TableCell>Số ngày chờ</TableCell>
                  <TableCell>Trạng thái</TableCell>
                  <TableCell align="center">Thao tác</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredWaitlist.map((entry) => (
                  <TableRow key={entry.id} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight={500}>
                        {entry.id}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{entry.customerName}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {entry.customerPhone}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={getCourtTypeLabel(entry.courtType)}
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {formatDate(entry.requestedDateStart)} - {formatDate(entry.requestedDateEnd)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {entry.requestedTimeStart} - {entry.requestedTimeEnd}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={getPriorityLabel(entry.priority)}
                        color={getPriorityColor(entry.priority)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {getDaysWaiting(entry.createdAt)} ngày
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={getStatusLabel(entry.status)}
                        color={getStatusColor(entry.status)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                        {entry.status === WaitlistStatus.Active && (
                          <>
                            <Tooltip title="Thông báo có sân">
                              <IconButton
                                size="small"
                                color="primary"
                                onClick={() => handleNotify(entry)}
                              >
                                <NotificationsActive />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Chuyển thành đặt sân">
                              <IconButton
                                size="small"
                                color="success"
                                onClick={() => handleConvert(entry)}
                              >
                                <CheckCircle />
                              </IconButton>
                            </Tooltip>
                          </>
                        )}
                        <Tooltip title="Xóa">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleDelete(entry)}
                          >
                            <Delete />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      {/* Add Entry Dialog */}
      <Dialog open={showAddDialog} onClose={() => setShowAddDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Thêm khách hàng vào danh sách chờ</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Tên khách hàng"
                value={newEntry.customerName}
                onChange={(e) => setNewEntry({ ...newEntry, customerName: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Số điện thoại"
                value={newEntry.customerPhone}
                onChange={(e) => setNewEntry({ ...newEntry, customerPhone: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Loại sân</InputLabel>
                <Select
                  value={newEntry.courtType}
                  onChange={(e) => setNewEntry({ ...newEntry, courtType: e.target.value as CourtType })}
                  label="Loại sân"
                >
                  <MenuItem value={CourtType.Pickleball}>Pickleball</MenuItem>
                  <MenuItem value={CourtType.Tennis}>Tennis</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Ưu tiên</InputLabel>
                <Select
                  value={newEntry.priority}
                  onChange={(e) => setNewEntry({ ...newEntry, priority: e.target.value as WaitlistPriority })}
                  label="Ưu tiên"
                >
                  <MenuItem value={WaitlistPriority.High}>Cao</MenuItem>
                  <MenuItem value={WaitlistPriority.Medium}>Trung bình</MenuItem>
                  <MenuItem value={WaitlistPriority.Low}>Thấp</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="date"
                label="Từ ngày"
                value={newEntry.requestedDateStart}
                onChange={(e) => setNewEntry({ ...newEntry, requestedDateStart: e.target.value })}
                InputLabelProps={{ shrink: true }}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="date"
                label="Đến ngày"
                value={newEntry.requestedDateEnd}
                onChange={(e) => setNewEntry({ ...newEntry, requestedDateEnd: e.target.value })}
                InputLabelProps={{ shrink: true }}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="time"
                label="Từ giờ"
                value={newEntry.requestedTimeStart}
                onChange={(e) => setNewEntry({ ...newEntry, requestedTimeStart: e.target.value })}
                InputLabelProps={{ shrink: true }}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="time"
                label="Đến giờ"
                value={newEntry.requestedTimeEnd}
                onChange={(e) => setNewEntry({ ...newEntry, requestedTimeEnd: e.target.value })}
                InputLabelProps={{ shrink: true }}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Ghi chú"
                value={newEntry.notes}
                onChange={(e) => setNewEntry({ ...newEntry, notes: e.target.value })}
                multiline
                rows={2}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowAddDialog(false)}>Hủy</Button>
          <Button
            variant="contained"
            onClick={handleAddEntry}
            disabled={
              !newEntry.customerName ||
              !newEntry.customerPhone ||
              !newEntry.requestedDateStart ||
              !newEntry.requestedDateEnd
            }
          >
            Thêm vào danh sách chờ
          </Button>
        </DialogActions>
      </Dialog>

      {/* Convert to Booking Dialog */}
      <Dialog open={showConvertDialog} onClose={() => setShowConvertDialog(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Chuyển thành đặt sân</DialogTitle>
        <DialogContent>
          {selectedEntry && (
            <Box>
              <Alert severity="info" sx={{ mb: 2 }}>
                Khách hàng sẽ được chuyển từ danh sách chờ sang đặt sân thực tế
              </Alert>
              <Typography variant="body2" gutterBottom>
                <strong>Khách hàng:</strong> {selectedEntry.customerName}
              </Typography>
              <Typography variant="body2" gutterBottom>
                <strong>Số điện thoại:</strong> {selectedEntry.customerPhone}
              </Typography>
              <Typography variant="body2" gutterBottom>
                <strong>Loại sân:</strong> {getCourtTypeLabel(selectedEntry.courtType)}
              </Typography>
              <Typography variant="body2">
                Vui lòng tạo đặt sân mới từ màn hình đặt sân chính
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowConvertDialog(false)}>Hủy</Button>
          <Button variant="contained" onClick={confirmConvert}>
            Xác nhận
          </Button>
        </DialogActions>
      </Dialog>
    </MainLayout>
  )
}

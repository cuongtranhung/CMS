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
  LinearProgress,
  SelectChangeEvent,
} from '@mui/material'
import {
  Add,
  Visibility,
  Edit,
  Delete,
  Refresh,
  FileDownload,
  SportsBasketball,
  SportsTennis,
} from '@mui/icons-material'
import { MainLayout } from '@/components/layout/MainLayout'
import { PageHeader, StatCard, LoadingSpinner, EmptyState } from '@/components/common'
import { courtService, CourtDto } from '@/services/courtService'
import { venueService, VenueDto } from '@/services/venueService'
import { CourtStatus, CourtType } from '@/types'
import { CourtForm } from './CourtForm'

export const CourtList = () => {
  const navigate = useNavigate()
  const [courts, setCourts] = useState<CourtDto[]>([])
  const [venues, setVenues] = useState<VenueDto[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [filterVenue, setFilterVenue] = useState<string>('all')
  const [formOpen, setFormOpen] = useState(false)
  const [selectedCourtId, setSelectedCourtId] = useState<string | undefined>()

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [courtsData, venuesData] = await Promise.all([
        courtService.getAll(),
        venueService.getActive(),
      ])
      setCourts(courtsData || [])
      setVenues(venuesData || [])
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getCourtTypeLabel = (type: CourtType) => {
    return type === CourtType.Pickleball ? 'Pickleball' : 'Tennis'
  }

  const getCourtTypeIcon = (type: CourtType) => {
    return type === CourtType.Pickleball ? <SportsBasketball /> : <SportsTennis />
  }

  const getStatusColor = (status: CourtStatus) => {
    switch (status) {
      case CourtStatus.Available:
        return 'success'
      case CourtStatus.Occupied:
        return 'error'
      case CourtStatus.Maintenance:
        return 'warning'
      case CourtStatus.Reserved:
        return 'info'
      default:
        return 'default'
    }
  }

  const getStatusLabel = (status: CourtStatus) => {
    switch (status) {
      case CourtStatus.Available:
        return 'Trống'
      case CourtStatus.Occupied:
        return 'Đang dùng'
      case CourtStatus.Maintenance:
        return 'Bảo trì'
      case CourtStatus.Reserved:
        return 'Đã đặt'
      default:
        return 'Unknown'
    }
  }

  const getSurfaceLabel = (surface: number) => {
    switch (surface) {
      case 1:
        return 'Indoor'
      case 2:
        return 'Outdoor'
      case 3:
        return 'Covered'
      default:
        return 'Unknown'
    }
  }

  // Filter courts
  const filteredCourts = courts.filter((court) => {
    const matchesSearch = court.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      court.courtNumber.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = filterType === 'all' || court.type.toString() === filterType
    const matchesStatus = filterStatus === 'all' || court.status.toString() === filterStatus
    const matchesVenue = filterVenue === 'all' || court.venueId === filterVenue

    return matchesSearch && matchesType && matchesStatus && matchesVenue
  })

  // Calculate stats
  const totalCourts = courts.length
  const availableCourts = courts.filter((c) => c.status === CourtStatus.Available).length
  const maintenanceCourts = courts.filter((c) => c.status === CourtStatus.Maintenance).length
  const avgUtilization = 78 // Mock data - calculate from bookings in real implementation

  if (loading) {
    return (
      <MainLayout>
        <LoadingSpinner message="Đang tải danh sách sân..." />
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      <PageHeader
        title="Quản lý Sân"
        subtitle={`${totalCourts} sân đang hoạt động`}
        breadcrumbs={[
          { label: 'Trang chủ', path: '/dashboard' },
          { label: 'Quản lý sân' },
        ]}
        action={
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              variant="outlined"
              startIcon={<Refresh />}
              onClick={loadData}
            >
              Đồng bộ
            </Button>
            <Button
              variant="outlined"
              startIcon={<FileDownload />}
            >
              Xuất Excel
            </Button>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => {
                setSelectedCourtId(undefined)
                setFormOpen(true)
              }}
            >
              Thêm sân mới
            </Button>
          </Box>
        }
      />

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Tổng sân"
            value={totalCourts}
            icon={<SportsBasketball />}
            color="#1976d2"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Sẵn sàng"
            value={availableCourts}
            icon={<SportsBasketball />}
            color="#2e7d32"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Đang bảo trì"
            value={maintenanceCourts}
            icon={<SportsBasketball />}
            color="#ed6c02"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Công suất TB"
            value={`${avgUtilization}%`}
            icon={<SportsBasketball />}
            color="#9c27b0"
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
              placeholder="Tìm kiếm sân..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={4} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Loại sân</InputLabel>
              <Select
                value={filterType}
                label="Loại sân"
                onChange={(e: SelectChangeEvent) => setFilterType(e.target.value)}
              >
                <MenuItem value="all">Tất cả loại</MenuItem>
                <MenuItem value="1">Pickleball</MenuItem>
                <MenuItem value="2">Tennis</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={4} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Trạng thái</InputLabel>
              <Select
                value={filterStatus}
                label="Trạng thái"
                onChange={(e: SelectChangeEvent) => setFilterStatus(e.target.value)}
              >
                <MenuItem value="all">Tất cả trạng thái</MenuItem>
                <MenuItem value="1">Trống</MenuItem>
                <MenuItem value="2">Đang dùng</MenuItem>
                <MenuItem value="3">Bảo trì</MenuItem>
                <MenuItem value="4">Đã đặt</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={4} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Cụm sân</InputLabel>
              <Select
                value={filterVenue}
                label="Cụm sân"
                onChange={(e: SelectChangeEvent) => setFilterVenue(e.target.value)}
              >
                <MenuItem value="all">Tất cả venue</MenuItem>
                {venues.map((venue) => (
                  <MenuItem key={venue.id} value={venue.id}>
                    {venue.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Paper>

      {/* Courts Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Tên sân</TableCell>
              <TableCell>Loại sân</TableCell>
              <TableCell>Mặt sân</TableCell>
              <TableCell>Trạng thái</TableCell>
              <TableCell>Giá/giờ</TableCell>
              <TableCell>Công suất</TableCell>
              <TableCell align="right">Thao tác</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredCourts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7}>
                  <EmptyState
                    title="Không tìm thấy sân"
                    description="Không có sân nào phù hợp với bộ lọc của bạn"
                    action={{
                      label: 'Xóa bộ lọc',
                      onClick: () => {
                        setSearchTerm('')
                        setFilterType('all')
                        setFilterStatus('all')
                        setFilterVenue('all')
                      },
                    }}
                  />
                </TableCell>
              </TableRow>
            ) : (
              filteredCourts.map((court) => (
                <TableRow key={court.id} hover>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {getCourtTypeIcon(court.type)}
                      <Box>
                        <Box fontWeight={600}>{court.name}</Box>
                        <Box fontSize={12} color="text.secondary">
                          {court.venueName}
                        </Box>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>{getCourtTypeLabel(court.type)}</TableCell>
                  <TableCell>{getSurfaceLabel(court.surface)}</TableCell>
                  <TableCell>
                    <Chip
                      label={getStatusLabel(court.status)}
                      color={getStatusColor(court.status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    {court.type === CourtType.Pickleball ? '120-180k' : '150-250k'}
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <LinearProgress
                        variant="determinate"
                        value={Math.random() * 40 + 60} // Mock data
                        sx={{ width: 100, height: 8, borderRadius: 1 }}
                      />
                      <Box fontSize={12}>
                        {Math.floor(Math.random() * 40 + 60)}%
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="Xem">
                      <IconButton
                        size="small"
                        onClick={() => navigate(`/courts/${court.id}`)}
                      >
                        <Visibility fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Sửa">
                      <IconButton
                        size="small"
                        onClick={() => {
                          setSelectedCourtId(court.id)
                          setFormOpen(true)
                        }}
                      >
                        <Edit fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Xóa">
                      <IconButton size="small" color="error">
                        <Delete fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
        <Box fontSize={14} color="text.secondary">
          Hiển thị {filteredCourts.length} / {totalCourts} sân
        </Box>
        <Box>
          {/* Pagination will be added when needed */}
        </Box>
      </Box>

      {/* Court Form Dialog */}
      <CourtForm
        open={formOpen}
        onClose={() => {
          setFormOpen(false)
          setSelectedCourtId(undefined)
          loadData() // Reload data after form closes
        }}
        courtId={selectedCourtId}
      />
    </MainLayout>
  )
}

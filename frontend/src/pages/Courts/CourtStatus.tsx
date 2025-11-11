import { useState, useEffect } from 'react'
import {
  Paper,
  Typography,
  Box,
  Grid,
  Chip,
  IconButton,
  Tooltip,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material'
import {
  Timeline,
  TimelineItem,
  TimelineSeparator,
  TimelineConnector,
  TimelineContent,
  TimelineDot,
} from '@mui/lab'
import {
  ViewModule,
  ViewList,
  Refresh,
  Fullscreen,
} from '@mui/icons-material'
import { MainLayout } from '@/components/layout/MainLayout'
import { PageHeader, LoadingSpinner } from '@/components/common'
import { courtService, CourtDto } from '@/services/courtService'
import { CourtStatus as CourtStatusEnum } from '@/types'

export const CourtStatus = () => {
  const [courts, setCourts] = useState<CourtDto[]>([])
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState<'grid' | 'timeline'>('grid')
  const [selectedDate, setSelectedDate] = useState(new Date())

  useEffect(() => {
    loadCourts()
    // Setup auto-refresh every 30 seconds
    const interval = setInterval(loadCourts, 30000)
    return () => clearInterval(interval)
  }, [])

  const loadCourts = async () => {
    try {
      const data = await courtService.getAll()
      setCourts(data || [])
      setLoading(false)
    } catch (error) {
      console.error('Error loading courts:', error)
      setLoading(false)
    }
  }

  const timeSlots = Array.from({ length: 16 }, (_, i) => {
    const hour = i + 6 // Start from 6:00
    return `${hour.toString().padStart(2, '0')}:00`
  })

  const getStatusColor = (status: CourtStatusEnum) => {
    switch (status) {
      case CourtStatusEnum.Available:
        return '#4caf50'
      case CourtStatusEnum.Occupied:
        return '#f44336'
      case CourtStatusEnum.Maintenance:
        return '#ff9800'
      case CourtStatusEnum.Reserved:
        return '#2196f3'
      default:
        return '#9e9e9e'
    }
  }

  const getStatusLabel = (status: CourtStatusEnum) => {
    switch (status) {
      case CourtStatusEnum.Available:
        return 'Trống'
      case CourtStatusEnum.Occupied:
        return 'Đang dùng'
      case CourtStatusEnum.Maintenance:
        return 'Bảo trì'
      case CourtStatusEnum.Reserved:
        return 'Đã đặt'
      default:
        return 'Unknown'
    }
  }

  if (loading) {
    return (
      <MainLayout>
        <LoadingSpinner message="Đang tải trạng thái sân..." />
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      <PageHeader
        title="Trạng thái Sân Real-time"
        subtitle={`Cập nhật lần cuối: ${new Date().toLocaleTimeString('vi-VN')}`}
        breadcrumbs={[
          { label: 'Trang chủ', path: '/dashboard' },
          { label: 'Quản lý sân', path: '/courts' },
          { label: 'Trạng thái' },
        ]}
        action={
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            <ToggleButtonGroup
              value={viewMode}
              exclusive
              onChange={(_, newView) => newView && setViewMode(newView)}
              size="small"
            >
              <ToggleButton value="grid">
                <ViewModule />
              </ToggleButton>
              <ToggleButton value="timeline">
                <ViewList />
              </ToggleButton>
            </ToggleButtonGroup>
            <IconButton onClick={loadCourts}>
              <Refresh />
            </IconButton>
            <IconButton>
              <Fullscreen />
            </IconButton>
          </Box>
        }
      />

      {/* Legend */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box sx={{ width: 20, height: 20, bgcolor: '#4caf50', borderRadius: 1 }} />
            <Typography variant="body2">Trống</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box sx={{ width: 20, height: 20, bgcolor: '#f44336', borderRadius: 1 }} />
            <Typography variant="body2">Đang dùng</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box sx={{ width: 20, height: 20, bgcolor: '#2196f3', borderRadius: 1 }} />
            <Typography variant="body2">Đã đặt</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box sx={{ width: 20, height: 20, bgcolor: '#ff9800', borderRadius: 1 }} />
            <Typography variant="body2">Bảo trì</Typography>
          </Box>
        </Box>
      </Paper>

      {/* Court Status Grid View */}
      {viewMode === 'grid' && (
        <Paper>
          <Box sx={{ overflowX: 'auto' }}>
            <Box sx={{ minWidth: 1200 }}>
              {/* Header Row with Time Slots */}
              <Grid container sx={{ borderBottom: 1, borderColor: 'divider' }}>
                <Grid item xs={1.5} sx={{ p: 2, bgcolor: 'grey.100', fontWeight: 600 }}>
                  Sân / Giờ
                </Grid>
                {timeSlots.map((time) => (
                  <Grid
                    key={time}
                    item
                    xs={0.65625}
                    sx={{
                      p: 1,
                      bgcolor: 'grey.100',
                      fontSize: 11,
                      textAlign: 'center',
                      borderLeft: 1,
                      borderColor: 'divider',
                    }}
                  >
                    {time}
                  </Grid>
                ))}
              </Grid>

              {/* Court Rows */}
              {courts.map((court) => (
                <Grid
                  key={court.id}
                  container
                  sx={{
                    borderBottom: 1,
                    borderColor: 'divider',
                    '&:hover': { bgcolor: 'action.hover' },
                  }}
                >
                  <Grid
                    item
                    xs={1.5}
                    sx={{
                      p: 2,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                    }}
                  >
                    <Box>
                      <Typography variant="body2" fontWeight={600}>
                        {court.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {court.courtNumber}
                      </Typography>
                    </Box>
                  </Grid>

                  {/* Time Slot Cells - Mock data for demo */}
                  {timeSlots.map((time, index) => {
                    // Mock status for demo - randomize
                    const statuses = [
                      CourtStatusEnum.Available,
                      CourtStatusEnum.Occupied,
                      CourtStatusEnum.Reserved,
                    ]
                    const mockStatus = court.status === CourtStatusEnum.Maintenance
                      ? CourtStatusEnum.Maintenance
                      : statuses[Math.floor(Math.random() * statuses.length)]

                    return (
                      <Grid
                        key={`${court.id}-${time}`}
                        item
                        xs={0.65625}
                        sx={{
                          borderLeft: 1,
                          borderColor: 'divider',
                          height: 60,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          bgcolor: getStatusColor(mockStatus),
                          opacity: 0.8,
                          cursor: 'pointer',
                          '&:hover': {
                            opacity: 1,
                            transform: 'scale(1.05)',
                            zIndex: 1,
                          },
                          transition: 'all 0.2s',
                        }}
                      >
                        {/* Can add booking info here */}
                      </Grid>
                    )
                  })}
                </Grid>
              ))}
            </Box>
          </Box>
        </Paper>
      )}

      {/* Timeline View - Alternative */}
      {viewMode === 'timeline' && (
        <Grid container spacing={2}>
          {courts.map((court) => (
            <Grid item xs={12} md={6} key={court.id}>
              <Paper sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6">{court.name}</Typography>
                  <Chip
                    label={getStatusLabel(court.status)}
                    size="small"
                    sx={{ bgcolor: getStatusColor(court.status), color: 'white' }}
                  />
                </Box>
                <Typography variant="body2" color="text.secondary">
                  Timeline view sẽ hiển thị lịch sử sử dụng trong ngày...
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      )}
    </MainLayout>
  )
}

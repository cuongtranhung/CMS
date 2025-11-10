import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Box,
  Paper,
  Tabs,
  Tab,
  Grid,
  Typography,
  Chip,
  Button,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Avatar,
} from '@mui/material'
import {
  Edit,
  Delete,
  CheckCircle,
  Cancel,
  WbSunny,
  MeetingRoom,
  People,
  Schedule,
  AttachMoney,
  TrendingUp,
} from '@mui/icons-material'
import { MainLayout } from '@/components/layout/MainLayout'
import { PageHeader, LoadingSpinner, StatCard } from '@/components/common'
import { courtService, CourtDto } from '@/services/courtService'
import { CourtStatus, CourtType } from '@/types'

interface TabPanelProps {
  children?: React.ReactNode
  index: number
  value: number
}

const TabPanel = (props: TabPanelProps) => {
  const { children, value, index, ...other } = props

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`court-tabpanel-${index}`}
      aria-labelledby={`court-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  )
}

export const CourtDetail = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [court, setCourt] = useState<CourtDto | null>(null)
  const [loading, setLoading] = useState(true)
  const [tabValue, setTabValue] = useState(0)

  useEffect(() => {
    if (id) {
      loadCourtDetail(id)
    }
  }, [id])

  const loadCourtDetail = async (courtId: string) => {
    try {
      setLoading(true)
      const data = await courtService.getById(courtId)
      setCourt(data)
    } catch (error) {
      console.error('Error loading court detail:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue)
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

  if (loading) {
    return (
      <MainLayout>
        <LoadingSpinner message="Đang tải thông tin sân..." />
      </MainLayout>
    )
  }

  if (!court) {
    return (
      <MainLayout>
        <Typography>Không tìm thấy thông tin sân</Typography>
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      <PageHeader
        title={court.name}
        subtitle={court.venueName}
        breadcrumbs={[
          { label: 'Trang chủ', path: '/dashboard' },
          { label: 'Quản lý sân', path: '/courts' },
          { label: court.name },
        ]}
        action={
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button variant="outlined" startIcon={<Edit />}>
              Chỉnh sửa
            </Button>
            <Button variant="outlined" color="error" startIcon={<Delete />}>
              Xóa
            </Button>
          </Box>
        }
      />

      {/* Court Info Summary */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  Số hiệu sân
                </Typography>
                <Typography variant="h6" fontWeight={600}>
                  {court.courtNumber}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  Loại sân
                </Typography>
                <Typography variant="h6" fontWeight={600}>
                  {court.type === CourtType.Pickleball ? '🏸 Pickleball' : '🎾 Tennis'}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  Mặt sân
                </Typography>
                <Typography variant="h6" fontWeight={600}>
                  {court.surface === 1 ? 'Indoor' : court.surface === 2 ? 'Outdoor' : 'Covered'}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  Trạng thái
                </Typography>
                <Box sx={{ mt: 0.5 }}>
                  <Chip
                    label={getStatusLabel(court.status)}
                    color={getStatusColor(court.status)}
                  />
                </Box>
              </Grid>
              <Grid item xs={12}>
                <Divider sx={{ my: 1 }} />
              </Grid>
              <Grid item xs={12}>
                <List dense>
                  <ListItem>
                    <ListItemIcon>
                      {court.hasLighting ? <CheckCircle color="success" /> : <Cancel color="disabled" />}
                    </ListItemIcon>
                    <ListItemText primary="Đèn chiếu sáng" />
                  </ListItem>
                  <ListItem>
                    <ListItemIcon>
                      {court.isIndoor ? <CheckCircle color="success" /> : <Cancel color="disabled" />}
                    </ListItemIcon>
                    <ListItemText primary="Sân trong nhà" />
                  </ListItem>
                  <ListItem>
                    <ListItemIcon>
                      <People />
                    </ListItemIcon>
                    <ListItemText primary={`Tối đa ${court.maxPlayers} người`} />
                  </ListItem>
                </List>
              </Grid>
            </Grid>
          </Grid>

          <Grid item xs={12} md={4}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <StatCard
                  title="Công suất hôm nay"
                  value="78%"
                  icon={<TrendingUp />}
                  trend="+5% so với hôm qua"
                  color="#2e7d32"
                />
              </Grid>
              <Grid item xs={12}>
                <StatCard
                  title="Doanh thu hôm nay"
                  value="1.8M đ"
                  icon={<AttachMoney />}
                  trend="+12% so với hôm qua"
                  color="#1976d2"
                />
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      </Paper>

      {/* Tabs */}
      <Paper>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange}>
            <Tab label="Thông tin chi tiết" />
            <Tab label="Lịch sử đặt sân" />
            <Tab label="Bảo trì" />
            <Tab label="Thống kê" />
          </Tabs>
        </Box>

        <TabPanel value={tabValue} index={0}>
          <Box sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Thông tin chi tiết
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Typography variant="body2" color="text.secondary">
                  Đặc điểm & Tiện nghi
                </Typography>
                <Typography variant="body1">
                  {court.features || 'Chưa có thông tin'}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  Ngày tạo
                </Typography>
                <Typography variant="body1">
                  {new Date(court.createdAt).toLocaleDateString('vi-VN')}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  Cập nhật lần cuối
                </Typography>
                <Typography variant="body1">
                  {new Date(court.updatedAt).toLocaleDateString('vi-VN')}
                </Typography>
              </Grid>
            </Grid>
          </Box>
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <Box sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Lịch sử đặt sân
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Danh sách booking của sân này sẽ hiển thị ở đây...
            </Typography>
          </Box>
        </TabPanel>

        <TabPanel value={tabValue} index={2}>
          <Box sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Lịch sử bảo trì
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Lịch sử bảo trì và maintenance log sẽ hiển thị ở đây...
            </Typography>
          </Box>
        </TabPanel>

        <TabPanel value={tabValue} index={3}>
          <Box sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Thống kê hiệu suất
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Biểu đồ và analytics sẽ hiển thị ở đây...
            </Typography>
          </Box>
        </TabPanel>
      </Paper>
    </MainLayout>
  )
}

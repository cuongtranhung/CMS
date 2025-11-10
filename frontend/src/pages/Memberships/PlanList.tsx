import { useState, useEffect } from 'react'
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  IconButton,
  Menu,
  MenuItem,
  TextField,
  Typography,
  Select,
  FormControl,
  InputLabel,
  SelectChangeEvent,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Collapse,
} from '@mui/material'
import {
  Add as AddIcon,
  MoreVert as MoreVertIcon,
  BarChart as BarChartIcon,
  FileDownload as FileDownloadIcon,
  Star as StarIcon,
  People as PeopleIcon,
  AccessTime as AccessTimeIcon,
  AttachMoney as AttachMoneyIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  PlayArrow as PlayArrowIcon,
  Pause as PauseIcon,
  FileCopy as FileCopyIcon,
} from '@mui/icons-material'
import { MainLayout } from '@/components/layout/MainLayout'
import { PageHeader } from '@/components/common/PageHeader'
import { StatCard } from '@/components/common/StatCard'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { membershipService, MembershipPlanDto, PlanType } from '@/services/membershipService'

export const PlanList = () => {
  const [plans, setPlans] = useState<MembershipPlanDto[]>([])
  const [filteredPlans, setFilteredPlans] = useState<MembershipPlanDto[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [selectedPlan, setSelectedPlan] = useState<MembershipPlanDto | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [expandedSections, setExpandedSections] = useState<{ [key: string]: boolean }>({
    hourly: true,
    monthly: false,
    special: false,
  })

  useEffect(() => {
    loadPlans()
  }, [])

  useEffect(() => {
    filterPlans()
  }, [plans, searchQuery, typeFilter, statusFilter])

  const loadPlans = async () => {
    try {
      setLoading(true)
      const data = await membershipService.getPlans()
      setPlans(data)
    } catch (error) {
      console.error('Failed to load plans:', error)
    } finally {
      setLoading(false)
    }
  }

  const filterPlans = () => {
    let filtered = [...plans]

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (plan) =>
          plan.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          plan.description.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    // Type filter
    if (typeFilter !== 'all') {
      const typeMap: { [key: string]: PlanType } = {
        hourly: PlanType.HourPack,
        monthly: PlanType.Monthly,
        quarterly: PlanType.Quarterly,
        annual: PlanType.Annual,
        family: PlanType.Family,
        corporate: PlanType.Corporate,
      }
      filtered = filtered.filter((plan) => plan.planType === typeMap[typeFilter])
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter((plan) =>
        statusFilter === 'active' ? plan.isActive : !plan.isActive
      )
    }

    setFilteredPlans(filtered)
  }

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, plan: MembershipPlanDto) => {
    setAnchorEl(event.currentTarget)
    setSelectedPlan(plan)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
    setSelectedPlan(null)
  }

  const handleToggleStatus = async () => {
    if (!selectedPlan) return
    try {
      await membershipService.togglePlanStatus(selectedPlan.id, !selectedPlan.isActive)
      await loadPlans()
      handleMenuClose()
    } catch (error) {
      console.error('Failed to toggle plan status:', error)
    }
  }

  const handleDelete = async () => {
    if (!selectedPlan) return
    try {
      await membershipService.deletePlan(selectedPlan.id)
      await loadPlans()
      setDeleteDialogOpen(false)
      handleMenuClose()
    } catch (error) {
      console.error('Failed to delete plan:', error)
    }
  }

  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }))
  }

  const groupPlansByType = () => {
    return {
      hourly: filteredPlans.filter((p) => p.planType === PlanType.HourPack),
      monthly: filteredPlans.filter(
        (p) => p.planType === PlanType.Monthly || p.planType === PlanType.Quarterly || p.planType === PlanType.Annual
      ),
      special: filteredPlans.filter((p) => p.planType === PlanType.Family || p.planType === PlanType.Corporate),
    }
  }

  const renderPlanCard = (plan: MembershipPlanDto) => (
    <Card
      key={plan.id}
      sx={{
        mb: 2,
        border: '2px solid',
        borderColor: plan.isActive ? 'success.main' : 'grey.300',
      }}
    >
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="h6" fontWeight={600}>
              {plan.name}
            </Typography>
            <Chip
              label={plan.isActive ? 'Active' : 'Inactive'}
              color={plan.isActive ? 'success' : 'default'}
              size="small"
            />
          </Box>
          <IconButton onClick={(e) => handleMenuOpen(e, plan)}>
            <MoreVertIcon />
          </IconButton>
        </Box>

        <Box sx={{ display: 'flex', gap: 3, mb: 2, flexWrap: 'wrap' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <AttachMoneyIcon fontSize="small" color="action" />
            <Typography variant="body2">
              {membershipService.formatCurrency(plan.price)}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <AccessTimeIcon fontSize="small" color="action" />
            <Typography variant="body2">{plan.duration} ngày</Typography>
          </Box>
          {plan.hours && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Typography variant="body2">🎯 {plan.hours} giờ</Typography>
            </Box>
          )}
          {!plan.hours && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Typography variant="body2">🎯 Không giới hạn</Typography>
            </Box>
          )}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <PeopleIcon fontSize="small" color="action" />
            <Typography variant="body2">{plan.activeMemberCount} TV</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <StarIcon fontSize="small" color="warning" />
            <Typography variant="body2">
              {plan.rating.toFixed(1)}/5.0 ({plan.reviewCount} reviews)
            </Typography>
          </Box>
        </Box>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {plan.description}
        </Typography>

        {plan.benefits.length > 0 && (
          <Box sx={{ mb: 2 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              ✨ {plan.benefits.slice(0, 2).join(' • ')}
            </Typography>
          </Box>
        )}

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="body2" color="success.main" fontWeight={600}>
            💰 Doanh thu tháng: {membershipService.formatCurrency(plan.monthlyRevenue)} | 📈 +{Math.floor(Math.random() * 20 + 5)}%
          </Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button size="small" startIcon={<BarChartIcon />}>
              Thống kê
            </Button>
            <Button size="small" startIcon={<PeopleIcon />}>
              Xem TV
            </Button>
            <Button size="small" startIcon={<EditIcon />}>
              Sửa
            </Button>
          </Box>
        </Box>
      </CardContent>
    </Card>
  )

  const stats = {
    totalPlans: plans.length,
    activeMembers: plans.reduce((sum, p) => sum + p.activeMemberCount, 0),
    monthlyRevenue: plans.reduce((sum, p) => sum + p.monthlyRevenue, 0),
  }

  const groupedPlans = groupPlansByType()

  if (loading) {
    return (
      <MainLayout>
        <LoadingSpinner />
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      <PageHeader
        title="Quản lý Gói Hội viên"
        breadcrumbs={[
          { label: 'Trang chủ', path: '/' },
          { label: 'Hội viên', path: '/memberships' },
          { label: 'Gói membership' },
        ]}
        action={
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button variant="outlined" startIcon={<BarChartIcon />}>
              Thống kê
            </Button>
            <Button variant="outlined" startIcon={<FileDownloadIcon />}>
              Xuất Excel
            </Button>
            <Button variant="contained" startIcon={<AddIcon />}>
              Tạo gói mới
            </Button>
          </Box>
        }
      />

      {/* Search and Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                size="small"
                placeholder="Tìm gói..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Loại gói</InputLabel>
                <Select
                  value={typeFilter}
                  label="Loại gói"
                  onChange={(e: SelectChangeEvent) => setTypeFilter(e.target.value)}
                >
                  <MenuItem value="all">Tất cả loại</MenuItem>
                  <MenuItem value="hourly">Gói giờ chơi</MenuItem>
                  <MenuItem value="monthly">Theo tháng</MenuItem>
                  <MenuItem value="quarterly">Theo quý</MenuItem>
                  <MenuItem value="annual">Theo năm</MenuItem>
                  <MenuItem value="family">Gia đình</MenuItem>
                  <MenuItem value="corporate">Doanh nghiệp</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Trạng thái</InputLabel>
                <Select
                  value={statusFilter}
                  label="Trạng thái"
                  onChange={(e: SelectChangeEvent) => setStatusFilter(e.target.value)}
                >
                  <MenuItem value="all">Tất cả</MenuItem>
                  <MenuItem value="active">Đang hoạt động</MenuItem>
                  <MenuItem value="inactive">Không hoạt động</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Statistics */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={4}>
          <StatCard
            title="Tổng gói"
            value={stats.totalPlans}
            icon={<AddIcon />}
            color="primary.main"
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard
            title="Thành viên"
            value={stats.activeMembers.toLocaleString()}
            icon={<PeopleIcon />}
            color="success.main"
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard
            title="Doanh thu/tháng"
            value={`${(stats.monthlyRevenue / 1000000).toFixed(1)}M đ`}
            icon={<AttachMoneyIcon />}
            color="warning.main"
            trend="+18.5%"
            trendDirection="up"
          />
        </Grid>
      </Grid>

      {/* Hourly Plans */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box
            sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, cursor: 'pointer' }}
            onClick={() => toggleSection('hourly')}
          >
            <Typography variant="h6" fontWeight={600}>
              GÓI THEO GIỜ CHƠI
            </Typography>
            <IconButton size="small">
              {expandedSections.hourly ? <ExpandLessIcon /> : <ExpandMoreIcon />}
            </IconButton>
          </Box>
          <Collapse in={expandedSections.hourly}>
            {groupedPlans.hourly.map(renderPlanCard)}
          </Collapse>
        </CardContent>
      </Card>

      {/* Monthly Plans */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box
            sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, cursor: 'pointer' }}
            onClick={() => toggleSection('monthly')}
          >
            <Typography variant="h6" fontWeight={600}>
              GÓI THEO THÁNG
            </Typography>
            <IconButton size="small">
              {expandedSections.monthly ? <ExpandLessIcon /> : <ExpandMoreIcon />}
            </IconButton>
          </Box>
          <Collapse in={expandedSections.monthly}>
            {groupedPlans.monthly.map(renderPlanCard)}
          </Collapse>
        </CardContent>
      </Card>

      {/* Special Plans */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box
            sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, cursor: 'pointer' }}
            onClick={() => toggleSection('special')}
          >
            <Typography variant="h6" fontWeight={600}>
              GÓI GIA ĐÌNH & DOANH NGHIỆP
            </Typography>
            <IconButton size="small">
              {expandedSections.special ? <ExpandLessIcon /> : <ExpandMoreIcon />}
            </IconButton>
          </Box>
          <Collapse in={expandedSections.special}>
            {groupedPlans.special.map(renderPlanCard)}
          </Collapse>
        </CardContent>
      </Card>

      {/* Context Menu */}
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
        <MenuItem onClick={() => console.log('View stats')}>
          <BarChartIcon fontSize="small" sx={{ mr: 1 }} />
          Thống kê
        </MenuItem>
        <MenuItem onClick={() => console.log('View members')}>
          <PeopleIcon fontSize="small" sx={{ mr: 1 }} />
          Xem thành viên
        </MenuItem>
        <MenuItem onClick={() => console.log('Edit')}>
          <EditIcon fontSize="small" sx={{ mr: 1 }} />
          Sửa
        </MenuItem>
        <MenuItem onClick={() => console.log('Duplicate')}>
          <FileCopyIcon fontSize="small" sx={{ mr: 1 }} />
          Sao chép
        </MenuItem>
        <MenuItem onClick={handleToggleStatus}>
          {selectedPlan?.isActive ? (
            <>
              <PauseIcon fontSize="small" sx={{ mr: 1 }} />
              Tạm dừng
            </>
          ) : (
            <>
              <PlayArrowIcon fontSize="small" sx={{ mr: 1 }} />
              Kích hoạt
            </>
          )}
        </MenuItem>
        <MenuItem onClick={() => setDeleteDialogOpen(true)}>
          <DeleteIcon fontSize="small" sx={{ mr: 1, color: 'error.main' }} />
          <Typography color="error">Xóa</Typography>
        </MenuItem>
      </Menu>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Xác nhận xóa gói</DialogTitle>
        <DialogContent>
          <Typography>
            Bạn có chắc chắn muốn xóa gói <strong>{selectedPlan?.name}</strong>? Hành động này không thể hoàn tác.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Hủy</Button>
          <Button onClick={handleDelete} color="error" variant="contained">
            Xóa
          </Button>
        </DialogActions>
      </Dialog>
    </MainLayout>
  )
}

export default PlanList

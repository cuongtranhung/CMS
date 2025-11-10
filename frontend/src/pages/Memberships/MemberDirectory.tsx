import { useState, useEffect } from 'react'
import {
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  Grid,
  IconButton,
  LinearProgress,
  MenuItem,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
  FormControl,
  InputLabel,
  Select,
  SelectChangeEvent,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material'
import {
  Add as AddIcon,
  Email as EmailIcon,
  Sms as SmsIcon,
  FileDownload as FileDownloadIcon,
  Visibility as VisibilityIcon,
  Edit as EditIcon,
  Pause as PauseIcon,
  Cancel as CancelIcon,
  Search as SearchIcon,
  People as PeopleIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
} from '@mui/icons-material'
import { MainLayout } from '@/components/layout/MainLayout'
import { PageHeader } from '@/components/common/PageHeader'
import { StatCard } from '@/components/common/StatCard'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { membershipService, MembershipDto, MembershipStatus } from '@/services/membershipService'
import { useNavigate } from 'react-router-dom'

export const MemberDirectory = () => {
  const navigate = useNavigate()
  const [members, setMembers] = useState<MembershipDto[]>([])
  const [filteredMembers, setFilteredMembers] = useState<MembershipDto[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [planFilter, setPlanFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [autoRenewFilter, setAutoRenewFilter] = useState<string>('all')
  const [expiringFilter, setExpiringFilter] = useState<string>('all')
  const [selectedMembers, setSelectedMembers] = useState<string[]>([])
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(20)
  const [actionDialogOpen, setActionDialogOpen] = useState(false)
  const [actionType, setActionType] = useState<'freeze' | 'cancel' | null>(null)
  const [selectedMember, setSelectedMember] = useState<MembershipDto | null>(null)

  useEffect(() => {
    loadMembers()
  }, [])

  useEffect(() => {
    filterMembers()
  }, [members, searchQuery, planFilter, statusFilter, autoRenewFilter, expiringFilter])

  const loadMembers = async () => {
    try {
      setLoading(true)
      const data = await membershipService.getMembers()
      setMembers(data)
    } catch (error) {
      console.error('Failed to load members:', error)
    } finally {
      setLoading(false)
    }
  }

  const filterMembers = () => {
    let filtered = [...members]

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (member) =>
          member.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          member.userPhone.includes(searchQuery) ||
          member.userEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
          member.planName.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    // Plan filter
    if (planFilter !== 'all') {
      filtered = filtered.filter((member) => member.planId === planFilter)
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter((member) => member.status === parseInt(statusFilter))
    }

    // Auto-renew filter
    if (autoRenewFilter !== 'all') {
      filtered = filtered.filter((member) => member.autoRenew === (autoRenewFilter === 'true'))
    }

    // Expiring filter
    if (expiringFilter !== 'all') {
      const days = parseInt(expiringFilter)
      filtered = filtered.filter((member) => {
        const daysRemaining = membershipService.getDaysRemaining(member.endDate)
        return daysRemaining > 0 && daysRemaining <= days
      })
    }

    setFilteredMembers(filtered)
  }

  const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      const newSelected = paginatedMembers.map((m) => m.id)
      setSelectedMembers(newSelected)
    } else {
      setSelectedMembers([])
    }
  }

  const handleSelectMember = (memberId: string) => {
    const selectedIndex = selectedMembers.indexOf(memberId)
    let newSelected: string[] = []

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selectedMembers, memberId)
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selectedMembers.slice(1))
    } else if (selectedIndex === selectedMembers.length - 1) {
      newSelected = newSelected.concat(selectedMembers.slice(0, -1))
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selectedMembers.slice(0, selectedIndex),
        selectedMembers.slice(selectedIndex + 1)
      )
    }

    setSelectedMembers(newSelected)
  }

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage)
  }

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10))
    setPage(0)
  }

  const handleAction = (type: 'freeze' | 'cancel', member: MembershipDto) => {
    setActionType(type)
    setSelectedMember(member)
    setActionDialogOpen(true)
  }

  const executeAction = async () => {
    if (!selectedMember || !actionType) return

    try {
      if (actionType === 'freeze') {
        await membershipService.freeze(selectedMember.id, 7, 'Requested by admin')
      } else if (actionType === 'cancel') {
        await membershipService.cancel(selectedMember.id, 'Cancelled by admin')
      }
      await loadMembers()
      setActionDialogOpen(false)
    } catch (error) {
      console.error('Failed to execute action:', error)
    }
  }

  const getStatusChip = (status: MembershipStatus, endDate: string) => {
    const daysRemaining = membershipService.getDaysRemaining(endDate)

    if (status === MembershipStatus.Expired) {
      return <Chip label="Hết hạn" color="error" size="small" />
    }

    if (status === MembershipStatus.Active) {
      if (daysRemaining <= 7) {
        return <Chip label="Sắp hết" color="warning" size="small" />
      }
      return <Chip label="Active" color="success" size="small" />
    }

    if (status === MembershipStatus.Suspended) {
      return <Chip label="Tạm dừng" color="default" size="small" />
    }

    return <Chip label="Đã hủy" color="default" size="small" />
  }

  const calculateStats = () => {
    const total = members.length
    const active = members.filter((m) => m.status === MembershipStatus.Active).length
    const expiring = members.filter((m) => {
      const days = membershipService.getDaysRemaining(m.endDate)
      return days > 0 && days <= 7 && m.status === MembershipStatus.Active
    }).length
    const expired = members.filter((m) => m.status === MembershipStatus.Expired).length

    return {
      total,
      activePercentage: total > 0 ? Math.round((active / total) * 100) : 0,
      expiring,
      expired,
    }
  }

  const stats = calculateStats()
  const paginatedMembers = filteredMembers.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)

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
        title="Danh sách Thành viên"
        breadcrumbs={[
          { label: 'Trang chủ', path: '/' },
          { label: 'Hội viên', path: '/memberships' },
          { label: 'Thành viên' },
        ]}
        action={
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button variant="outlined" startIcon={<EmailIcon />}>
              Email
            </Button>
            <Button variant="outlined" startIcon={<SmsIcon />}>
              SMS
            </Button>
            <Button variant="outlined" startIcon={<FileDownloadIcon />}>
              Xuất
            </Button>
            <Button variant="contained" startIcon={<AddIcon />}>
              Thêm TV
            </Button>
          </Box>
        }
      />

      {/* Search and Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                size="small"
                placeholder="Tìm SĐT, tên, email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: <SearchIcon fontSize="small" sx={{ mr: 1, color: 'action.active' }} />,
                }}
              />
            </Grid>
            <Grid item xs={12} md={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Gói</InputLabel>
                <Select
                  value={planFilter}
                  label="Gói"
                  onChange={(e: SelectChangeEvent) => setPlanFilter(e.target.value)}
                >
                  <MenuItem value="all">Tất cả</MenuItem>
                  {/* Would populate from plans list */}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Trạng thái</InputLabel>
                <Select
                  value={statusFilter}
                  label="Trạng thái"
                  onChange={(e: SelectChangeEvent) => setStatusFilter(e.target.value)}
                >
                  <MenuItem value="all">Tất cả</MenuItem>
                  <MenuItem value={MembershipStatus.Active.toString()}>Active</MenuItem>
                  <MenuItem value={MembershipStatus.Expired.toString()}>Hết hạn</MenuItem>
                  <MenuItem value={MembershipStatus.Suspended.toString()}>Tạm dừng</MenuItem>
                  <MenuItem value={MembershipStatus.Cancelled.toString()}>Đã hủy</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Gia hạn tự động</InputLabel>
                <Select
                  value={autoRenewFilter}
                  label="Gia hạn tự động"
                  onChange={(e: SelectChangeEvent) => setAutoRenewFilter(e.target.value)}
                >
                  <MenuItem value="all">Tất cả</MenuItem>
                  <MenuItem value="true">Có</MenuItem>
                  <MenuItem value="false">Không</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Hết hạn</InputLabel>
                <Select
                  value={expiringFilter}
                  label="Hết hạn"
                  onChange={(e: SelectChangeEvent) => setExpiringFilter(e.target.value)}
                >
                  <MenuItem value="all">Tất cả</MenuItem>
                  <MenuItem value="7">Trong 7 ngày</MenuItem>
                  <MenuItem value="14">Trong 14 ngày</MenuItem>
                  <MenuItem value="30">Trong 30 ngày</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Statistics */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={3}>
          <StatCard
            title="Tổng TV"
            value={stats.total.toLocaleString()}
            icon={<PeopleIcon />}
            color="primary.main"
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <StatCard
            title="Active %"
            value={`${stats.activePercentage}%`}
            icon={<CheckCircleIcon />}
            color="success.main"
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <StatCard
            title="Sắp hết hạn"
            value={stats.expiring}
            icon={<WarningIcon />}
            color="warning.main"
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <StatCard
            title="Hết hạn tháng này"
            value={stats.expired}
            icon={<ErrorIcon />}
            color="error.main"
          />
        </Grid>
      </Grid>

      {/* Members Table */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Danh sách ({filteredMembers.length.toLocaleString()} thành viên)
          </Typography>

          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell padding="checkbox">
                    <Checkbox
                      indeterminate={selectedMembers.length > 0 && selectedMembers.length < paginatedMembers.length}
                      checked={paginatedMembers.length > 0 && selectedMembers.length === paginatedMembers.length}
                      onChange={handleSelectAll}
                    />
                  </TableCell>
                  <TableCell>Họ tên</TableCell>
                  <TableCell>Gói hội viên</TableCell>
                  <TableCell>Sử dụng</TableCell>
                  <TableCell>Hết hạn</TableCell>
                  <TableCell align="right">Giá trị</TableCell>
                  <TableCell>TT</TableCell>
                  <TableCell align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedMembers.map((member) => {
                  const isSelected = selectedMembers.indexOf(member.id) !== -1
                  const progress = membershipService.calculateProgress(member)
                  const daysRemaining = membershipService.getDaysRemaining(member.endDate)

                  return (
                    <TableRow key={member.id} hover selected={isSelected}>
                      <TableCell padding="checkbox">
                        <Checkbox checked={isSelected} onChange={() => handleSelectMember(member.id)} />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>
                          {member.userName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {member.userPhone}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{member.planName}</Typography>
                        {getStatusChip(member.status, member.endDate)}
                      </TableCell>
                      <TableCell>
                        <Box sx={{ minWidth: 120 }}>
                          <LinearProgress
                            variant="determinate"
                            value={progress}
                            sx={{ mb: 0.5, height: 6, borderRadius: 1 }}
                          />
                          <Typography variant="caption" color="text.secondary">
                            {member.hoursUsed !== undefined && member.hoursTotal !== undefined
                              ? `${member.hoursUsed}/${member.hoursTotal} giờ`
                              : `${member.daysUsed}/${member.daysTotal} ngày`}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography
                          variant="body2"
                          color={
                            daysRemaining < 0
                              ? 'error.main'
                              : daysRemaining <= 7
                              ? 'warning.main'
                              : 'text.primary'
                          }
                        >
                          {new Date(member.endDate).toLocaleDateString('vi-VN')}
                        </Typography>
                        <Typography
                          variant="caption"
                          color={
                            daysRemaining < 0
                              ? 'error.main'
                              : daysRemaining <= 7
                              ? 'warning.main'
                              : 'success.main'
                          }
                        >
                          {daysRemaining < 0 ? `❌ ${Math.abs(daysRemaining)} ngày` : `🟢 ${daysRemaining} ngày`}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2">
                          {membershipService.formatCurrency(member.totalSpent)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {member.autoRenew ? (
                          <Chip label="🔄" size="small" color="success" variant="outlined" />
                        ) : (
                          <Chip label="—" size="small" variant="outlined" />
                        )}
                      </TableCell>
                      <TableCell align="center">
                        <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
                          <IconButton
                            size="small"
                            onClick={() => navigate(`/memberships/members/${member.id}`)}
                            title="Xem chi tiết"
                          >
                            <VisibilityIcon fontSize="small" />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={() => navigate(`/memberships/members/${member.id}/edit`)}
                            title="Sửa"
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                          {member.status === MembershipStatus.Active && (
                            <>
                              <IconButton
                                size="small"
                                onClick={() => handleAction('freeze', member)}
                                title="Tạm dừng"
                              >
                                <PauseIcon fontSize="small" />
                              </IconButton>
                              <IconButton
                                size="small"
                                onClick={() => handleAction('cancel', member)}
                                title="Hủy"
                              >
                                <CancelIcon fontSize="small" />
                              </IconButton>
                            </>
                          )}
                        </Box>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            rowsPerPageOptions={[10, 20, 50, 100]}
            component="div"
            count={filteredMembers.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            labelRowsPerPage="Hiển thị:"
            labelDisplayedRows={({ from, to, count }) => `${from}-${to} / ${count}`}
          />
        </CardContent>
      </Card>

      {/* Bulk Actions */}
      {selectedMembers.length > 0 && (
        <Paper
          sx={{
            position: 'fixed',
            bottom: 20,
            left: '50%',
            transform: 'translateX(-50%)',
            p: 2,
            display: 'flex',
            gap: 2,
            alignItems: 'center',
            boxShadow: 3,
          }}
        >
          <Typography variant="body2">Đã chọn: {selectedMembers.length} thành viên</Typography>
          <Button variant="outlined" startIcon={<EmailIcon />}>
            Gửi email
          </Button>
          <Button variant="outlined" startIcon={<SmsIcon />}>
            Gửi SMS
          </Button>
          <Button variant="outlined" startIcon={<FileDownloadIcon />}>
            Xuất
          </Button>
        </Paper>
      )}

      {/* Action Confirmation Dialog */}
      <Dialog open={actionDialogOpen} onClose={() => setActionDialogOpen(false)}>
        <DialogTitle>
          {actionType === 'freeze' ? 'Xác nhận tạm dừng' : 'Xác nhận hủy gói'}
        </DialogTitle>
        <DialogContent>
          <Typography>
            {actionType === 'freeze'
              ? `Bạn có chắc chắn muốn tạm dừng gói hội viên của ${selectedMember?.userName}?`
              : `Bạn có chắc chắn muốn hủy gói hội viên của ${selectedMember?.userName}? Hành động này không thể hoàn tác.`}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setActionDialogOpen(false)}>Hủy</Button>
          <Button onClick={executeAction} color={actionType === 'cancel' ? 'error' : 'warning'} variant="contained">
            Xác nhận
          </Button>
        </DialogActions>
      </Dialog>
    </MainLayout>
  )
}

export default MemberDirectory

import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Chip,
  Card,
  CardContent,
  TextField,
  MenuItem,
  IconButton,
  Avatar,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Grid,
  Paper,
  Checkbox,
  Menu,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  Stack,
  Tooltip,
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterIcon,
  Email as EmailIcon,
  Sms as SmsIcon,
  Group as GroupIcon,
  Download as DownloadIcon,
  Visibility as ViewIcon,
  Edit as EditIcon,
  Note as NoteIcon,
  Send as SendIcon,
  MoreVert as MoreIcon,
  TrendingUp,
  TrendingDown,
  People,
  PersonAdd,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import MainLayout from '../../components/Layout/MainLayout';
import PageHeader from '../../components/Common/PageHeader';
import crmService, {
  CustomerDto,
  CustomerFilters,
  RFMSegment,
  LoyaltyTier,
  CustomerStatsDto,
} from '../../services/crmService';

const CustomerDirectory: React.FC = () => {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<CustomerDto[]>([]);
  const [stats, setStats] = useState<CustomerStatsDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);

  // Filters
  const [filters, setFilters] = useState<CustomerFilters>({
    search: '',
    rfmSegment: undefined,
    loyaltyTier: undefined,
    lastVisit: undefined,
    totalSpentMin: undefined,
    totalSpentMax: undefined,
  });

  // Dialogs
  const [emailDialogOpen, setEmailDialogOpen] = useState(false);
  const [smsDialogOpen, setSmsDialogOpen] = useState(false);
  const [segmentDialogOpen, setSegmentDialogOpen] = useState(false);

  // Action menu
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerDto | null>(null);

  useEffect(() => {
    loadCustomers();
    loadStats();
  }, [page, pageSize, filters]);

  const loadCustomers = async () => {
    try {
      setLoading(true);
      const response = await crmService.getAllCustomers({
        ...filters,
        page: page + 1,
        pageSize,
      });
      setCustomers(response.data);
      setTotal(response.total);
    } catch (error) {
      console.error('Failed to load customers:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const statsData = await crmService.getCustomerStats();
      setStats(statsData);
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  };

  const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      setSelected(customers.map((c) => c.id));
    } else {
      setSelected([]);
    }
  };

  const handleSelectOne = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleFilterChange = (key: keyof CustomerFilters, value: any) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(0);
  };

  const handleResetFilters = () => {
    setFilters({
      search: '',
      rfmSegment: undefined,
      loyaltyTier: undefined,
      lastVisit: undefined,
      totalSpentMin: undefined,
      totalSpentMax: undefined,
    });
  };

  const handleActionMenu = (event: React.MouseEvent<HTMLElement>, customer: CustomerDto) => {
    setAnchorEl(event.currentTarget);
    setSelectedCustomer(customer);
  };

  const handleCloseActionMenu = () => {
    setAnchorEl(null);
    setSelectedCustomer(null);
  };

  const handleViewProfile = (id: string) => {
    navigate(`/customers/${id}`);
  };

  const handleSendEmail = async () => {
    // Implementation for bulk email
    setEmailDialogOpen(false);
    setSelected([]);
  };

  const handleSendSMS = async () => {
    // Implementation for bulk SMS
    setSmsDialogOpen(false);
    setSelected([]);
  };

  const handleAddToSegment = async () => {
    // Implementation for adding to segment
    setSegmentDialogOpen(false);
    setSelected([]);
  };

  const handleExport = async () => {
    try {
      const blob = await crmService.exportCustomers(filters);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `customers_${new Date().toISOString()}.xlsx`;
      link.click();
    } catch (error) {
      console.error('Failed to export customers:', error);
    }
  };

  const getRFMSegmentColor = (segment: RFMSegment): any => {
    const colors: Record<RFMSegment, any> = {
      [RFMSegment.Champions]: 'secondary',
      [RFMSegment.Loyal]: 'primary',
      [RFMSegment.Potential]: 'info',
      [RFMSegment.New]: 'success',
      [RFMSegment.AtRisk]: 'warning',
      [RFMSegment.Hibernating]: 'default',
      [RFMSegment.Lost]: 'error',
      [RFMSegment.AboutToSleep]: 'warning',
      [RFMSegment.NeedAttention]: 'warning',
    };
    return colors[segment] || 'default';
  };

  const getLoyaltyTierColor = (tier: LoyaltyTier): string => {
    const colors: Record<LoyaltyTier, string> = {
      [LoyaltyTier.Bronze]: '#CD7F32',
      [LoyaltyTier.Silver]: '#C0C0C0',
      [LoyaltyTier.Gold]: '#FFD700',
      [LoyaltyTier.Platinum]: '#E5E4E2',
    };
    return colors[tier];
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const formatRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));

    if (diffInDays === 0) return 'Hôm nay';
    if (diffInDays === 1) return 'Hôm qua';
    if (diffInDays < 7) return `${diffInDays} ngày trước`;
    if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} tuần trước`;
    if (diffInDays < 365) return `${Math.floor(diffInDays / 30)} tháng trước`;
    return `${Math.floor(diffInDays / 365)} năm trước`;
  };

  return (
    <MainLayout>
      <PageHeader
        title="Danh Bạ Khách Hàng"
        subtitle="Quản lý thông tin và phân khúc khách hàng"
        action={
          <Button
            variant="contained"
            color="primary"
            startIcon={<PersonAdd />}
            onClick={() => navigate('/customers/new')}
          >
            Thêm Khách Hàng
          </Button>
        }
      />

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" variant="body2">
                    Tổng Khách Hàng
                  </Typography>
                  <Typography variant="h4" sx={{ mt: 1 }}>
                    {stats?.totalCustomers.toLocaleString() || '2,458'}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'primary.main', width: 56, height: 56 }}>
                  <People fontSize="large" />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" variant="body2">
                    Tỷ Lệ Hoạt Động
                  </Typography>
                  <Typography variant="h4" sx={{ mt: 1 }}>
                    {stats?.activePercentage.toFixed(1) || '78.5'}%
                  </Typography>
                  <Box display="flex" alignItems="center" mt={0.5}>
                    <TrendingUp fontSize="small" color="success" />
                    <Typography variant="body2" color="success.main" ml={0.5}>
                      +2.3%
                    </Typography>
                  </Box>
                </Box>
                <Avatar sx={{ bgcolor: 'success.main', width: 56, height: 56 }}>
                  <TrendingUp fontSize="large" />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" variant="body2">
                    Mới Tháng Này
                  </Typography>
                  <Typography variant="h4" sx={{ mt: 1 }}>
                    {stats?.newThisMonth || '127'}
                  </Typography>
                  <Box display="flex" alignItems="center" mt={0.5}>
                    <TrendingUp fontSize="small" color="success" />
                    <Typography variant="body2" color="success.main" ml={0.5}>
                      +8.1%
                    </Typography>
                  </Box>
                </Box>
                <Avatar sx={{ bgcolor: 'info.main', width: 56, height: 56 }}>
                  <PersonAdd fontSize="large" />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" variant="body2">
                    Rời Bỏ (Churn)
                  </Typography>
                  <Typography variant="h4" sx={{ mt: 1 }}>
                    {stats?.churnedThisMonth || '23'}
                  </Typography>
                  <Box display="flex" alignItems="center" mt={0.5}>
                    <TrendingDown fontSize="small" color="error" />
                    <Typography variant="body2" color="error.main" ml={0.5}>
                      -1.2%
                    </Typography>
                  </Box>
                </Box>
                <Avatar sx={{ bgcolor: 'error.main', width: 56, height: 56 }}>
                  <TrendingDown fontSize="large" />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters and Actions */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                placeholder="Tìm tên, email, số điện thoại..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                InputProps={{
                  startAdornment: <SearchIcon color="action" sx={{ mr: 1 }} />,
                }}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth>
                <InputLabel>Phân Khúc RFM</InputLabel>
                <Select
                  value={filters.rfmSegment || ''}
                  onChange={(e) => handleFilterChange('rfmSegment', e.target.value || undefined)}
                  label="Phân Khúc RFM"
                >
                  <MenuItem value="">Tất cả</MenuItem>
                  {Object.values(RFMSegment).map((segment) => (
                    <MenuItem key={segment} value={segment}>
                      {segment}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth>
                <InputLabel>Hạng Thành Viên</InputLabel>
                <Select
                  value={filters.loyaltyTier || ''}
                  onChange={(e) => handleFilterChange('loyaltyTier', e.target.value || undefined)}
                  label="Hạng Thành Viên"
                >
                  <MenuItem value="">Tất cả</MenuItem>
                  {Object.values(LoyaltyTier).map((tier) => (
                    <MenuItem key={tier} value={tier}>
                      {tier}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth>
                <InputLabel>Lần Ghé Cuối</InputLabel>
                <Select
                  value={filters.lastVisit || ''}
                  onChange={(e) => handleFilterChange('lastVisit', e.target.value || undefined)}
                  label="Lần Ghé Cuối"
                >
                  <MenuItem value="">Tất cả</MenuItem>
                  <MenuItem value="last7days">7 ngày qua</MenuItem>
                  <MenuItem value="last30days">30 ngày qua</MenuItem>
                  <MenuItem value="last90days">90 ngày qua</MenuItem>
                  <MenuItem value="inactive">Không hoạt động</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Stack direction="row" spacing={1}>
                <Button
                  variant="outlined"
                  startIcon={<FilterIcon />}
                  onClick={handleResetFilters}
                >
                  Xóa Bộ Lọc
                </Button>
                {selected.length > 0 && (
                  <>
                    <Tooltip title="Gửi Email">
                      <IconButton color="primary" onClick={() => setEmailDialogOpen(true)}>
                        <EmailIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Gửi SMS">
                      <IconButton color="primary" onClick={() => setSmsDialogOpen(true)}>
                        <SmsIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Thêm Vào Nhóm">
                      <IconButton color="primary" onClick={() => setSegmentDialogOpen(true)}>
                        <GroupIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Xuất Dữ Liệu">
                      <IconButton color="primary" onClick={handleExport}>
                        <DownloadIcon />
                      </IconButton>
                    </Tooltip>
                  </>
                )}
              </Stack>
            </Grid>
          </Grid>

          {selected.length > 0 && (
            <Box mt={2}>
              <Chip
                label={`Đã chọn ${selected.length} khách hàng`}
                onDelete={() => setSelected([])}
                color="primary"
              />
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Customer Table */}
      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell padding="checkbox">
                  <Checkbox
                    checked={selected.length === customers.length && customers.length > 0}
                    indeterminate={selected.length > 0 && selected.length < customers.length}
                    onChange={handleSelectAll}
                  />
                </TableCell>
                <TableCell>Khách Hàng</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Số Điện Thoại</TableCell>
                <TableCell>Phân Khúc RFM</TableCell>
                <TableCell>Hạng TV</TableCell>
                <TableCell>Lần Ghé Cuối</TableCell>
                <TableCell align="right">Tổng Chi Tiêu</TableCell>
                <TableCell align="center">Thao Tác</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {customers.map((customer) => (
                <TableRow
                  key={customer.id}
                  hover
                  sx={{ cursor: 'pointer' }}
                  onClick={() => handleViewProfile(customer.id)}
                >
                  <TableCell padding="checkbox" onClick={(e) => e.stopPropagation()}>
                    <Checkbox
                      checked={selected.includes(customer.id)}
                      onChange={() => handleSelectOne(customer.id)}
                    />
                  </TableCell>
                  <TableCell>
                    <Box display="flex" alignItems="center">
                      <Avatar
                        src={customer.avatar}
                        alt={customer.name}
                        sx={{ mr: 2 }}
                      >
                        {customer.name.charAt(0).toUpperCase()}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" fontWeight="medium">
                          {customer.name}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          {customer.totalVisits} lượt đặt
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>{customer.email}</TableCell>
                  <TableCell>{customer.phone}</TableCell>
                  <TableCell>
                    <Chip
                      label={customer.rfmSegment}
                      color={getRFMSegmentColor(customer.rfmSegment)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={customer.loyaltyTier}
                      size="small"
                      sx={{
                        bgcolor: getLoyaltyTierColor(customer.loyaltyTier),
                        color: '#000',
                        fontWeight: 'bold',
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {formatRelativeTime(customer.lastVisit)}
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      {formatDate(customer.lastVisit)}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="body2" fontWeight="medium">
                      {formatCurrency(customer.totalSpent)}
                    </Typography>
                  </TableCell>
                  <TableCell align="center" onClick={(e) => e.stopPropagation()}>
                    <IconButton
                      size="small"
                      onClick={(e) => handleActionMenu(e, customer)}
                    >
                      <MoreIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          component="div"
          count={total}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          rowsPerPage={pageSize}
          onRowsPerPageChange={(e) => {
            setPageSize(parseInt(e.target.value, 10));
            setPage(0);
          }}
          rowsPerPageOptions={[10, 20, 50, 100]}
          labelRowsPerPage="Số hàng mỗi trang:"
          labelDisplayedRows={({ from, to, count }) => `${from}-${to} của ${count}`}
        />
      </Card>

      {/* Action Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleCloseActionMenu}
      >
        <MenuItem onClick={() => {
          if (selectedCustomer) handleViewProfile(selectedCustomer.id);
          handleCloseActionMenu();
        }}>
          <ViewIcon fontSize="small" sx={{ mr: 1 }} />
          Xem Hồ Sơ
        </MenuItem>
        <MenuItem onClick={handleCloseActionMenu}>
          <EditIcon fontSize="small" sx={{ mr: 1 }} />
          Chỉnh Sửa
        </MenuItem>
        <MenuItem onClick={handleCloseActionMenu}>
          <NoteIcon fontSize="small" sx={{ mr: 1 }} />
          Thêm Ghi Chú
        </MenuItem>
        <MenuItem onClick={handleCloseActionMenu}>
          <SendIcon fontSize="small" sx={{ mr: 1 }} />
          Gửi Tin Nhắn
        </MenuItem>
      </Menu>

      {/* Email Dialog */}
      <Dialog open={emailDialogOpen} onClose={() => setEmailDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Gửi Email Cho {selected.length} Khách Hàng</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Tiêu Đề"
            margin="normal"
          />
          <TextField
            fullWidth
            label="Nội Dung"
            margin="normal"
            multiline
            rows={6}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEmailDialogOpen(false)}>Hủy</Button>
          <Button onClick={handleSendEmail} variant="contained">
            Gửi Email
          </Button>
        </DialogActions>
      </Dialog>

      {/* SMS Dialog */}
      <Dialog open={smsDialogOpen} onClose={() => setSmsDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Gửi SMS Cho {selected.length} Khách Hàng</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Tin Nhắn"
            margin="normal"
            multiline
            rows={4}
            helperText="Giới hạn 160 ký tự"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSmsDialogOpen(false)}>Hủy</Button>
          <Button onClick={handleSendSMS} variant="contained">
            Gửi SMS
          </Button>
        </DialogActions>
      </Dialog>

      {/* Segment Dialog */}
      <Dialog open={segmentDialogOpen} onClose={() => setSegmentDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Thêm Vào Nhóm Khách Hàng</DialogTitle>
        <DialogContent>
          <FormControl fullWidth margin="normal">
            <InputLabel>Chọn Nhóm</InputLabel>
            <Select label="Chọn Nhóm">
              <MenuItem value="vip">VIP Customers</MenuItem>
              <MenuItem value="champions">Champions</MenuItem>
              <MenuItem value="atrisk">At Risk</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSegmentDialogOpen(false)}>Hủy</Button>
          <Button onClick={handleAddToSegment} variant="contained">
            Thêm Vào Nhóm
          </Button>
        </DialogActions>
      </Dialog>
    </MainLayout>
  );
};

export default CustomerDirectory;

import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Checkbox,
  Chip,
  IconButton,
  Button,
  TextField,
  MenuItem,
  Grid,
  Typography,
  Tooltip,
  Menu,
  ListItemIcon,
  ListItemText,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Stack,
} from '@mui/material';
import {
  Visibility as ViewIcon,
  Print as PrintIcon,
  Refresh as RefreshIcon,
  FileDownload as ExportIcon,
  MoreVert as MoreIcon,
  MoneyOff as RefundIcon,
  FilterList as FilterIcon,
  Clear as ClearIcon,
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import MainLayout from '../../components/layout/MainLayout';
import PageHeader from '../../components/Common/PageHeader';
import StatCard from '../../components/Common/StatCard';
import paymentService, {
  PaymentDto,
  PaymentMethod,
  PaymentStatus,
  PaymentQueryDto,
  getPaymentMethodLabel,
  getPaymentStatusLabel,
  getPaymentStatusColor,
  getPaymentMethodIcon,
  formatCurrency,
  canRefund,
} from '../../services/paymentService';

interface Filters {
  search: string;
  method: PaymentMethod | 'all';
  status: PaymentStatus | 'all';
  timeRange: 'today' | 'week' | 'month' | 'custom';
  startDate: Date | null;
  endDate: Date | null;
  amountRange: 'all' | 'low' | 'medium' | 'high';
}

const TransactionList: React.FC = () => {
  // State
  const [payments, setPayments] = useState<PaymentDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [total, setTotal] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [activePayment, setActivePayment] = useState<PaymentDto | null>(null);
  const [showFilters, setShowFilters] = useState(true);
  const [refundDialog, setRefundDialog] = useState(false);
  const [refundReason, setRefundReason] = useState('');

  // Statistics
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalRevenueTrend: 0,
    pendingAmount: 0,
    pendingCount: 0,
    successfulCount: 0,
    successfulAmount: 0,
    failedCount: 0,
    failedAmount: 0,
  });

  // Filters
  const [filters, setFilters] = useState<Filters>({
    search: '',
    method: 'all',
    status: 'all',
    timeRange: 'month',
    startDate: null,
    endDate: null,
    amountRange: 'all',
  });

  // Load data
  useEffect(() => {
    loadPayments();
    loadStatistics();
  }, [page, rowsPerPage, filters]);

  const loadPayments = async () => {
    setLoading(true);
    try {
      const query: PaymentQueryDto = {
        search: filters.search || undefined,
        method: filters.method !== 'all' ? filters.method : undefined,
        status: filters.status !== 'all' ? filters.status : undefined,
        startDate: filters.startDate ? format(filters.startDate, 'yyyy-MM-dd') : undefined,
        endDate: filters.endDate ? format(filters.endDate, 'yyyy-MM-dd') : undefined,
        minAmount: getMinAmount(filters.amountRange),
        maxAmount: getMaxAmount(filters.amountRange),
        pageNumber: page + 1,
        pageSize: rowsPerPage,
        sortBy: 'createdAt',
        sortOrder: 'desc',
      };

      const response = await paymentService.getAll(query);
      setPayments(response.data);
      setTotal(response.total);
    } catch (error) {
      console.error('Error loading payments:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadStatistics = async () => {
    try {
      const startDate = filters.startDate ? format(filters.startDate, 'yyyy-MM-dd') : undefined;
      const endDate = filters.endDate ? format(filters.endDate, 'yyyy-MM-dd') : undefined;
      const stats = await paymentService.getStatistics(startDate, endDate);
      setStats(stats);
    } catch (error) {
      console.error('Error loading statistics:', error);
    }
  };

  const getMinAmount = (range: string): number | undefined => {
    if (range === 'medium') return 500000;
    if (range === 'high') return 2000000;
    return undefined;
  };

  const getMaxAmount = (range: string): number | undefined => {
    if (range === 'low') return 500000;
    if (range === 'medium') return 2000000;
    return undefined;
  };

  // Handle time range change
  const handleTimeRangeChange = (range: 'today' | 'week' | 'month' | 'custom') => {
    const now = new Date();
    let startDate: Date | null = null;
    let endDate: Date | null = new Date();

    if (range === 'today') {
      startDate = new Date();
      startDate.setHours(0, 0, 0, 0);
    } else if (range === 'week') {
      startDate = new Date();
      startDate.setDate(now.getDate() - 7);
    } else if (range === 'month') {
      startDate = new Date();
      startDate.setMonth(now.getMonth() - 1);
    }

    setFilters({ ...filters, timeRange: range, startDate, endDate: range !== 'custom' ? endDate : null });
  };

  // Selection handlers
  const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      setSelected(payments.map((p) => p.id));
    } else {
      setSelected([]);
    }
  };

  const handleSelect = (id: string) => {
    const selectedIndex = selected.indexOf(id);
    let newSelected: string[] = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selected, id);
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selected.slice(1));
    } else if (selectedIndex === selected.length - 1) {
      newSelected = newSelected.concat(selected.slice(0, -1));
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(selected.slice(0, selectedIndex), selected.slice(selectedIndex + 1));
    }

    setSelected(newSelected);
  };

  const handleDeselectAll = () => {
    setSelected([]);
  };

  // Menu handlers
  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, payment: PaymentDto) => {
    setAnchorEl(event.currentTarget);
    setActivePayment(payment);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setActivePayment(null);
  };

  // Action handlers
  const handleView = (payment: PaymentDto) => {
    console.log('View payment:', payment);
    // TODO: Navigate to payment detail page
  };

  const handlePrint = (payment: PaymentDto) => {
    console.log('Print payment:', payment);
    // TODO: Implement print functionality
  };

  const handleRefund = async () => {
    if (!activePayment || !refundReason.trim()) return;

    try {
      await paymentService.refund(activePayment.id, {
        reason: refundReason,
      });
      setRefundDialog(false);
      setRefundReason('');
      loadPayments();
      loadStatistics();
    } catch (error) {
      console.error('Error refunding payment:', error);
    }
  };

  const handleExport = async () => {
    try {
      const query: PaymentQueryDto = {
        search: filters.search || undefined,
        method: filters.method !== 'all' ? filters.method : undefined,
        status: filters.status !== 'all' ? filters.status : undefined,
        startDate: filters.startDate ? format(filters.startDate, 'yyyy-MM-dd') : undefined,
        endDate: filters.endDate ? format(filters.endDate, 'yyyy-MM-dd') : undefined,
        minAmount: getMinAmount(filters.amountRange),
        maxAmount: getMaxAmount(filters.amountRange),
      };

      const blob = await paymentService.exportExcel(query);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `transactions_${format(new Date(), 'yyyyMMdd_HHmmss')}.xlsx`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting payments:', error);
    }
  };

  const handleBulkPrint = () => {
    console.log('Bulk print:', selected);
    // TODO: Implement bulk print
  };

  const handleClearFilters = () => {
    setFilters({
      search: '',
      method: 'all',
      status: 'all',
      timeRange: 'month',
      startDate: null,
      endDate: null,
      amountRange: 'all',
    });
  };

  return (
    <MainLayout>
      <PageHeader
        title="Quản lý giao dịch"
        subtitle="Danh sách giao dịch thanh toán"
        actions={
          <Stack direction="row" spacing={1}>
            <Button startIcon={<RefreshIcon />} onClick={loadPayments} disabled={loading}>
              Làm mới
            </Button>
            <Button startIcon={<ExportIcon />} onClick={handleExport} variant="outlined">
              Xuất Excel
            </Button>
          </Stack>
        }
      />

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Tổng doanh thu"
            value={formatCurrency(stats.totalRevenue)}
            trend={stats.totalRevenueTrend}
            icon="💰"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Đang chờ"
            value={formatCurrency(stats.pendingAmount)}
            subtitle={`${stats.pendingCount} giao dịch`}
            icon="⏳"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Thành công"
            value={`${stats.successfulCount}`}
            subtitle={formatCurrency(stats.successfulAmount)}
            icon="✅"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Thất bại"
            value={`${stats.failedCount}`}
            subtitle={formatCurrency(stats.failedAmount)}
            icon="❌"
          />
        </Grid>
      </Grid>

      {/* Filters */}
      <Card sx={{ mb: 2, p: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: showFilters ? 2 : 0 }}>
          <Typography variant="h6">Bộ lọc</Typography>
          <IconButton onClick={() => setShowFilters(!showFilters)}>
            <FilterIcon />
          </IconButton>
        </Box>

        {showFilters && (
          <Grid container spacing={2}>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Tìm kiếm"
                placeholder="Mã GD, khách hàng, SĐT..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              />
            </Grid>

            <Grid item xs={12} md={2}>
              <TextField
                select
                fullWidth
                label="Phương thức"
                value={filters.method}
                onChange={(e) => setFilters({ ...filters, method: e.target.value as any })}
              >
                <MenuItem value="all">Tất cả</MenuItem>
                <MenuItem value={PaymentMethod.Cash}>Tiền mặt</MenuItem>
                <MenuItem value={PaymentMethod.BankTransfer}>Chuyển khoản</MenuItem>
                <MenuItem value={PaymentMethod.MoMo}>MoMo</MenuItem>
                <MenuItem value={PaymentMethod.VNPay}>VNPay</MenuItem>
                <MenuItem value={PaymentMethod.ZaloPay}>ZaloPay</MenuItem>
                <MenuItem value={PaymentMethod.CreditCard}>Thẻ tín dụng</MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12} md={2}>
              <TextField
                select
                fullWidth
                label="Trạng thái"
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value as any })}
              >
                <MenuItem value="all">Tất cả</MenuItem>
                <MenuItem value={PaymentStatus.Pending}>Chờ xử lý</MenuItem>
                <MenuItem value={PaymentStatus.Completed}>Thành công</MenuItem>
                <MenuItem value={PaymentStatus.Failed}>Thất bại</MenuItem>
                <MenuItem value={PaymentStatus.Refunded}>Đã hoàn tiền</MenuItem>
                <MenuItem value={PaymentStatus.Cancelled}>Đã hủy</MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12} md={2}>
              <TextField
                select
                fullWidth
                label="Thời gian"
                value={filters.timeRange}
                onChange={(e) => handleTimeRangeChange(e.target.value as any)}
              >
                <MenuItem value="today">Hôm nay</MenuItem>
                <MenuItem value="week">7 ngày qua</MenuItem>
                <MenuItem value="month">30 ngày qua</MenuItem>
                <MenuItem value="custom">Tùy chỉnh</MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12} md={2}>
              <TextField
                select
                fullWidth
                label="Khoảng tiền"
                value={filters.amountRange}
                onChange={(e) => setFilters({ ...filters, amountRange: e.target.value as any })}
              >
                <MenuItem value="all">Tất cả</MenuItem>
                <MenuItem value="low">&lt; 500k</MenuItem>
                <MenuItem value="medium">500k - 2M</MenuItem>
                <MenuItem value="high">&gt; 2M</MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12} md={1}>
              <Button fullWidth variant="outlined" startIcon={<ClearIcon />} onClick={handleClearFilters}>
                Xóa
              </Button>
            </Grid>

            {filters.timeRange === 'custom' && (
              <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={vi}>
                <Grid item xs={12} md={3}>
                  <DatePicker
                    label="Từ ngày"
                    value={filters.startDate}
                    onChange={(date) => setFilters({ ...filters, startDate: date })}
                    slotProps={{ textField: { fullWidth: true } }}
                  />
                </Grid>
                <Grid item xs={12} md={3}>
                  <DatePicker
                    label="Đến ngày"
                    value={filters.endDate}
                    onChange={(date) => setFilters({ ...filters, endDate: date })}
                    slotProps={{ textField: { fullWidth: true } }}
                  />
                </Grid>
              </LocalizationProvider>
            )}
          </Grid>
        )}
      </Card>

      {/* Bulk Actions */}
      {selected.length > 0 && (
        <Alert
          severity="info"
          sx={{ mb: 2 }}
          action={
            <Stack direction="row" spacing={1}>
              <Button size="small" startIcon={<ExportIcon />} onClick={handleExport}>
                Xuất Excel
              </Button>
              <Button size="small" startIcon={<PrintIcon />} onClick={handleBulkPrint}>
                In hàng loạt
              </Button>
              <Button size="small" onClick={handleDeselectAll}>
                Bỏ chọn
              </Button>
            </Stack>
          }
        >
          Đã chọn {selected.length} giao dịch
        </Alert>
      )}

      {/* Table */}
      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell padding="checkbox">
                  <Checkbox
                    indeterminate={selected.length > 0 && selected.length < payments.length}
                    checked={payments.length > 0 && selected.length === payments.length}
                    onChange={handleSelectAll}
                  />
                </TableCell>
                <TableCell>Mã giao dịch</TableCell>
                <TableCell>Khách hàng</TableCell>
                <TableCell align="right">Số tiền</TableCell>
                <TableCell>Phương thức</TableCell>
                <TableCell>Trạng thái</TableCell>
                <TableCell>Thời gian</TableCell>
                <TableCell align="center">Thao tác</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} align="center">
                    Đang tải...
                  </TableCell>
                </TableRow>
              ) : payments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center">
                    Không có dữ liệu
                  </TableCell>
                </TableRow>
              ) : (
                payments.map((payment) => (
                  <TableRow key={payment.id} hover selected={selected.includes(payment.id)}>
                    <TableCell padding="checkbox">
                      <Checkbox checked={selected.includes(payment.id)} onChange={() => handleSelect(payment.id)} />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight="medium">
                        {payment.transactionCode}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{payment.userName}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {payment.userPhone}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body1" fontWeight="bold" color="primary">
                        {formatCurrency(payment.amount)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <span style={{ fontSize: '1.2rem' }}>{getPaymentMethodIcon(payment.method)}</span>
                        <Typography variant="body2">{getPaymentMethodLabel(payment.method)}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip label={getPaymentStatusLabel(payment.status)} color={getPaymentStatusColor(payment.status)} size="small" />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{format(new Date(payment.createdAt), 'dd/MM HH:mm', { locale: vi })}</Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Stack direction="row" spacing={0.5} justifyContent="center">
                        <Tooltip title="Xem chi tiết">
                          <IconButton size="small" onClick={() => handleView(payment)}>
                            <ViewIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="In">
                          <IconButton size="small" onClick={() => handlePrint(payment)}>
                            <PrintIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        {canRefund(payment) && (
                          <Tooltip title="Hoàn tiền">
                            <IconButton
                              size="small"
                              onClick={() => {
                                setActivePayment(payment);
                                setRefundDialog(true);
                              }}
                            >
                              <RefundIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                        <IconButton size="small" onClick={(e) => handleMenuOpen(e, payment)}>
                          <MoreIcon fontSize="small" />
                        </IconButton>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          component="div"
          count={total}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
          labelRowsPerPage="Số dòng mỗi trang:"
          labelDisplayedRows={({ from, to, count }) => `${from}-${to} của ${count}`}
        />
      </Card>

      {/* Actions Menu */}
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
        <MenuItem
          onClick={() => {
            if (activePayment) handleView(activePayment);
            handleMenuClose();
          }}
        >
          <ListItemIcon>
            <ViewIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Xem chi tiết</ListItemText>
        </MenuItem>
        <MenuItem
          onClick={() => {
            if (activePayment) handlePrint(activePayment);
            handleMenuClose();
          }}
        >
          <ListItemIcon>
            <PrintIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>In phiếu thu</ListItemText>
        </MenuItem>
        {activePayment && canRefund(activePayment) && (
          <MenuItem
            onClick={() => {
              setRefundDialog(true);
              handleMenuClose();
            }}
          >
            <ListItemIcon>
              <RefundIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Hoàn tiền</ListItemText>
          </MenuItem>
        )}
      </Menu>

      {/* Refund Dialog */}
      <Dialog open={refundDialog} onClose={() => setRefundDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Hoàn tiền giao dịch</DialogTitle>
        <DialogContent>
          {activePayment && (
            <Box sx={{ pt: 2 }}>
              <Alert severity="warning" sx={{ mb: 2 }}>
                Bạn có chắc chắn muốn hoàn tiền cho giao dịch {activePayment.transactionCode}?
              </Alert>
              <Typography variant="body2" sx={{ mb: 2 }}>
                Số tiền hoàn: <strong>{formatCurrency(activePayment.amount)}</strong>
              </Typography>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Lý do hoàn tiền"
                placeholder="Nhập lý do hoàn tiền..."
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                required
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRefundDialog(false)}>Hủy</Button>
          <Button onClick={handleRefund} variant="contained" color="primary" disabled={!refundReason.trim()}>
            Xác nhận hoàn tiền
          </Button>
        </DialogActions>
      </Dialog>
    </MainLayout>
  );
};

export default TransactionList;

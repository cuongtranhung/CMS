import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Tooltip,
  Stack,
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  Download,
  Refresh,
  AccountBalanceWallet,
  Receipt,
  Payment,
  AttachMoney,
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import MainLayout from '../../components/Layout/MainLayout';
import PageHeader from '../../components/Common/PageHeader';
import ProcessPayment from './ProcessPayment';

interface PaymentStats {
  revenue: number;
  revenueGrowth: number;
  transactionCount: number;
  transactionBreakdown: {
    completed: number;
    pending: number;
    failed: number;
  };
  averageValue: number;
  averageValueChange: number;
}

interface PaymentMethodData {
  method: string;
  methodCode: string;
  count: number;
  amount: number;
  percentage: number;
  average: number;
  icon: string;
}

interface ChartData {
  revenueByMethod: Array<{ name: string; value: number; color: string }>;
  revenueTrend: Array<{ date: string; amount: number }>;
  transactionsByDay: Array<{ date: string; count: number }>;
}

const PaymentDashboard: React.FC = () => {
  const [timeFilter, setTimeFilter] = useState<string>('this_month');
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [loading, setLoading] = useState(false);
  const [processPaymentOpen, setProcessPaymentOpen] = useState(false);

  // Mock data - replace with API calls
  const [stats, setStats] = useState<PaymentStats>({
    revenue: 245750000,
    revenueGrowth: 15.2,
    transactionCount: 1248,
    transactionBreakdown: {
      completed: 1180,
      pending: 45,
      failed: 23,
    },
    averageValue: 196875,
    averageValueChange: -2.3,
  });

  const [paymentMethods, setPaymentMethods] = useState<PaymentMethodData[]>([
    {
      method: 'MoMo',
      methodCode: 'momo',
      count: 524,
      amount: 103200000,
      percentage: 42,
      average: 197000,
      icon: '📱',
    },
    {
      method: 'Chuyển khoản',
      methodCode: 'bank_transfer',
      count: 474,
      amount: 93400000,
      percentage: 38,
      average: 197000,
      icon: '🏦',
    },
    {
      method: 'Tiền mặt',
      methodCode: 'cash',
      count: 187,
      amount: 37000000,
      percentage: 15,
      average: 198000,
      icon: '💵',
    },
    {
      method: 'VNPay',
      methodCode: 'vnpay',
      count: 40,
      amount: 8000000,
      percentage: 3.2,
      average: 200000,
      icon: '💳',
    },
    {
      method: 'ZaloPay',
      methodCode: 'zalopay',
      count: 23,
      amount: 4150000,
      percentage: 1.8,
      average: 180000,
      icon: '📲',
    },
  ]);

  const [chartData, setChartData] = useState<ChartData>({
    revenueByMethod: [
      { name: 'MoMo', value: 42, color: '#D82D8B' },
      { name: 'Chuyển khoản', value: 38, color: '#1976D2' },
      { name: 'Tiền mặt', value: 15, color: '#2E7D32' },
      { name: 'Khác', value: 5, color: '#757575' },
    ],
    revenueTrend: [], // Would be populated with 30 days of data
    transactionsByDay: [], // Would be populated with daily transaction counts
  });

  useEffect(() => {
    loadDashboardData();
  }, [timeFilter, startDate, endDate]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // TODO: Replace with actual API calls
      // const data = await paymentService.getDashboardStats(timeFilter, startDate, endDate);
      // setStats(data.stats);
      // setPaymentMethods(data.methods);
      // setChartData(data.charts);

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    // TODO: Implement export functionality
    console.log('Exporting payment data...');
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  };

  const formatNumber = (num: number): string => {
    return new Intl.NumberFormat('vi-VN').format(num);
  };

  const getTrendIcon = (value: number) => {
    return value >= 0 ? (
      <TrendingUp sx={{ color: 'success.main', fontSize: 20 }} />
    ) : (
      <TrendingDown sx={{ color: 'error.main', fontSize: 20 }} />
    );
  };

  const getTrendColor = (value: number) => {
    return value >= 0 ? 'success.main' : 'error.main';
  };

  return (
    <MainLayout>
      <PageHeader
        title="Quản lý Thanh toán"
        subtitle="Theo dõi doanh thu và giao dịch thanh toán"
      />

      <Box sx={{ mb: 3 }}>
        <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
          <TextField
            select
            label="Thời gian"
            value={timeFilter}
            onChange={(e) => setTimeFilter(e.target.value)}
            size="small"
            sx={{ minWidth: 200 }}
          >
            <MenuItem value="today">Hôm nay</MenuItem>
            <MenuItem value="yesterday">Hôm qua</MenuItem>
            <MenuItem value="this_week">Tuần này</MenuItem>
            <MenuItem value="last_week">Tuần trước</MenuItem>
            <MenuItem value="this_month">Tháng này</MenuItem>
            <MenuItem value="last_month">Tháng trước</MenuItem>
            <MenuItem value="custom">Tùy chỉnh</MenuItem>
          </TextField>

          {timeFilter === 'custom' && (
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <DatePicker
                label="Từ ngày"
                value={startDate}
                onChange={(date) => setStartDate(date)}
                slotProps={{ textField: { size: 'small' } }}
              />
              <DatePicker
                label="Đến ngày"
                value={endDate}
                onChange={(date) => setEndDate(date)}
                slotProps={{ textField: { size: 'small' } }}
              />
            </LocalizationProvider>
          )}

          <Box sx={{ flexGrow: 1 }} />

          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={loadDashboardData}
            disabled={loading}
          >
            Làm mới
          </Button>

          <Button
            variant="outlined"
            startIcon={<Download />}
            onClick={handleExport}
          >
            Xuất báo cáo
          </Button>

          <Button
            variant="contained"
            startIcon={<Payment />}
            onClick={() => setProcessPaymentOpen(true)}
          >
            Xử lý thanh toán
          </Button>
        </Stack>
      </Box>

      {/* KPI Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                <Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Doanh thu
                  </Typography>
                  <Typography variant="h5" fontWeight="bold">
                    {formatCurrency(stats.revenue)}
                  </Typography>
                  <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mt: 1 }}>
                    {getTrendIcon(stats.revenueGrowth)}
                    <Typography variant="body2" color={getTrendColor(stats.revenueGrowth)}>
                      {stats.revenueGrowth > 0 ? '+' : ''}
                      {stats.revenueGrowth}% so với kỳ trước
                    </Typography>
                  </Stack>
                </Box>
                <AccountBalanceWallet sx={{ fontSize: 40, color: 'primary.main', opacity: 0.3 }} />
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                <Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Tăng trưởng
                  </Typography>
                  <Typography variant="h5" fontWeight="bold" color={getTrendColor(stats.revenueGrowth)}>
                    {stats.revenueGrowth > 0 ? '+' : ''}
                    {stats.revenueGrowth}%
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    So với tháng trước
                  </Typography>
                </Box>
                <TrendingUp sx={{ fontSize: 40, color: 'success.main', opacity: 0.3 }} />
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                <Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Giao dịch
                  </Typography>
                  <Typography variant="h5" fontWeight="bold">
                    {formatNumber(stats.transactionCount)}
                  </Typography>
                  <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                    <Chip label={`${stats.transactionBreakdown.completed} hoàn thành`} size="small" color="success" />
                    <Chip label={`${stats.transactionBreakdown.pending} chờ`} size="small" color="warning" />
                    <Chip label={`${stats.transactionBreakdown.failed} lỗi`} size="small" color="error" />
                  </Stack>
                </Box>
                <Receipt sx={{ fontSize: 40, color: 'info.main', opacity: 0.3 }} />
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                <Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Giá trị trung bình
                  </Typography>
                  <Typography variant="h5" fontWeight="bold">
                    {formatCurrency(stats.averageValue)}
                  </Typography>
                  <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mt: 1 }}>
                    {getTrendIcon(stats.averageValueChange)}
                    <Typography variant="body2" color={getTrendColor(stats.averageValueChange)}>
                      {stats.averageValueChange > 0 ? '+' : ''}
                      {stats.averageValueChange}%
                    </Typography>
                  </Stack>
                </Box>
                <AttachMoney sx={{ fontSize: 40, color: 'warning.main', opacity: 0.3 }} />
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts Section */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Doanh thu theo phương thức thanh toán
              </Typography>
              <Box
                sx={{
                  height: 300,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: 'grey.50',
                  borderRadius: 1,
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  [Pie Chart: MoMo 42%, Bank 38%, Cash 15%, Others 5%]
                  <br />
                  Recharts placeholder - Install recharts package
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Xu hướng doanh thu (30 ngày)
              </Typography>
              <Box
                sx={{
                  height: 300,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: 'grey.50',
                  borderRadius: 1,
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  [Line Chart: Revenue trend over last 30 days]
                  <br />
                  Recharts placeholder - Install recharts package
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Số lượng giao dịch theo ngày
              </Typography>
              <Box
                sx={{
                  height: 300,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: 'grey.50',
                  borderRadius: 1,
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  [Bar Chart: Transaction count by day]
                  <br />
                  Recharts placeholder - Install recharts package
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                So sánh phương thức thanh toán
              </Typography>
              <Box
                sx={{
                  height: 300,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: 'grey.50',
                  borderRadius: 1,
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  [Stacked Bar Chart: Payment method comparison]
                  <br />
                  Recharts placeholder - Install recharts package
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Payment Method Breakdown Table */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Chi tiết theo phương thức thanh toán
          </Typography>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Phương thức</TableCell>
                  <TableCell align="right">Số giao dịch</TableCell>
                  <TableCell align="right">Tổng tiền</TableCell>
                  <TableCell align="right">Tỷ lệ</TableCell>
                  <TableCell align="right">Giá trị TB</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paymentMethods.map((method) => (
                  <TableRow key={method.methodCode} hover>
                    <TableCell>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Typography variant="h6">{method.icon}</Typography>
                        <Typography>{method.method}</Typography>
                      </Stack>
                    </TableCell>
                    <TableCell align="right">
                      <Typography fontWeight="medium">
                        {formatNumber(method.count)} GD
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography fontWeight="medium">
                        {formatCurrency(method.amount)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Chip
                        label={`${method.percentage}%`}
                        size="small"
                        color="primary"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Typography color="text.secondary">
                        {formatCurrency(method.average)}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))}
                <TableRow sx={{ bgcolor: 'grey.50' }}>
                  <TableCell>
                    <Typography fontWeight="bold">Tổng cộng</Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Typography fontWeight="bold">
                      {formatNumber(paymentMethods.reduce((sum, m) => sum + m.count, 0))} GD
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Typography fontWeight="bold">
                      {formatCurrency(paymentMethods.reduce((sum, m) => sum + m.amount, 0))}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Typography fontWeight="bold">100%</Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Typography fontWeight="bold">
                      {formatCurrency(stats.averageValue)}
                    </Typography>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Process Payment Modal */}
      <ProcessPayment
        open={processPaymentOpen}
        onClose={() => setProcessPaymentOpen(false)}
        onSuccess={() => {
          setProcessPaymentOpen(false);
          loadDashboardData();
        }}
      />
    </MainLayout>
  );
};

export default PaymentDashboard;

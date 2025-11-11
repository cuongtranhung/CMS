import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Alert,
  CircularProgress,
  TableSortLabel,
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  Receipt,
  CheckCircle,
  AttachMoney,
  Refresh,
  Payment,
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import MainLayout from '../../components/layout/MainLayout';
import PageHeader from '../../components/common/PageHeader';
import paymentService from '../../services/paymentService';

type TimeRange = '7days' | '30days' | '90days' | 'year' | 'custom';
type SortField = 'method' | 'transactions' | 'revenue' | 'successRate' | 'avgTime';
type SortOrder = 'asc' | 'desc';

interface KPICardData {
  title: string;
  value: string;
  change: number;
  icon: React.ReactNode;
  color: string;
}

interface PaymentMethodPerformance {
  method: string;
  transactions: number;
  revenue: number;
  successRate: number;
  avgTime: number;
}

interface RevenueByMethod {
  method: string;
  revenue: number;
  color: string;
}

interface RevenueByTime {
  date: string;
  revenue: number;
  transactions: number;
}

interface TransactionVolume {
  day: string;
  count: number;
}

const PaymentAnalytics: React.FC = () => {
  const [timeRange, setTimeRange] = useState<TimeRange>('30days');
  const [loading, setLoading] = useState(false);
  const [sortField, setSortField] = useState<SortField>('revenue');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  // KPI Data
  const [kpiData, setKpiData] = useState<KPICardData[]>([
    {
      title: 'Tổng doanh thu',
      value: '125,500,000đ',
      change: 12.5,
      icon: <AttachMoney />,
      color: '#4caf50',
    },
    {
      title: 'Số giao dịch',
      value: '1,234',
      change: 8.2,
      icon: <Receipt />,
      color: '#2196f3',
    },
    {
      title: 'Tỷ lệ thành công',
      value: '98.5%',
      change: 1.2,
      icon: <CheckCircle />,
      color: '#ff9800',
    },
    {
      title: 'Giá trị TB/giao dịch',
      value: '101,700đ',
      change: 5.3,
      icon: <TrendingUp />,
      color: '#9c27b0',
    },
    {
      title: 'Tỷ lệ hoàn tiền',
      value: '1.2%',
      change: -0.5,
      icon: <TrendingDown />,
      color: '#f44336',
    },
    {
      title: 'Phương thức hàng đầu',
      value: 'MoMo',
      change: 0,
      icon: <Payment />,
      color: '#00bcd4',
    },
  ]);

  // Charts Data
  const [revenueByMethod, setRevenueByMethod] = useState<RevenueByMethod[]>([
    { method: 'MoMo', revenue: 45000000, color: '#d82d8b' },
    { method: 'VNPay', revenue: 35000000, color: '#0066b2' },
    { method: 'ZaloPay', revenue: 25000000, color: '#008fe5' },
    { method: 'Tiền mặt', revenue: 15000000, color: '#4caf50' },
    { method: 'Chuyển khoản', revenue: 5500000, color: '#ff9800' },
  ]);

  const [revenueByTime, setRevenueByTime] = useState<RevenueByTime[]>([]);
  const [transactionVolume, setTransactionVolume] = useState<TransactionVolume[]>([]);

  // Performance Table Data
  const [methodPerformance, setMethodPerformance] = useState<PaymentMethodPerformance[]>([
    {
      method: 'MoMo',
      transactions: 456,
      revenue: 45000000,
      successRate: 99.1,
      avgTime: 2.3,
    },
    {
      method: 'VNPay',
      transactions: 389,
      revenue: 35000000,
      successRate: 98.8,
      avgTime: 3.1,
    },
    {
      method: 'ZaloPay',
      transactions: 245,
      revenue: 25000000,
      successRate: 97.5,
      avgTime: 2.8,
    },
    {
      method: 'Tiền mặt',
      transactions: 112,
      revenue: 15000000,
      successRate: 100,
      avgTime: 0,
    },
    {
      method: 'Chuyển khoản',
      transactions: 32,
      revenue: 5500000,
      successRate: 96.9,
      avgTime: 120,
    },
  ]);

  useEffect(() => {
    loadAnalyticsData();
  }, [timeRange]);

  const loadAnalyticsData = async () => {
    setLoading(true);
    try {
      // Generate revenue by time data
      const days = timeRange === '7days' ? 7 : timeRange === '30days' ? 30 : 90;
      const revenueData: RevenueByTime[] = [];
      const volumeData: TransactionVolume[] = [];

      for (let i = days - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });

        revenueData.push({
          date: dateStr,
          revenue: Math.floor(Math.random() * 5000000) + 2000000,
          transactions: Math.floor(Math.random() * 50) + 20,
        });

        volumeData.push({
          day: ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][date.getDay()],
          count: Math.floor(Math.random() * 50) + 20,
        });
      }

      setRevenueByTime(revenueData);
      setTransactionVolume(volumeData);

      // In real app: await paymentService.getAnalytics(timeRange);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSort = (field: SortField) => {
    const isAsc = sortField === field && sortOrder === 'asc';
    setSortOrder(isAsc ? 'desc' : 'asc');
    setSortField(field);

    const sorted = [...methodPerformance].sort((a, b) => {
      const aValue = a[field];
      const bValue = b[field];
      return isAsc ? (aValue > bValue ? 1 : -1) : aValue < bValue ? 1 : -1;
    });

    setMethodPerformance(sorted);
  };

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(value);
  };

  const formatNumber = (value: number): string => {
    return new Intl.NumberFormat('vi-VN').format(value);
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <Paper sx={{ p: 1.5 }}>
          <Typography variant="body2" fontWeight="bold">
            {label}
          </Typography>
          {payload.map((entry: any, index: number) => (
            <Typography key={index} variant="body2" color={entry.color}>
              {entry.name}: {entry.name.includes('Doanh thu') ? formatCurrency(entry.value) : formatNumber(entry.value)}
            </Typography>
          ))}
        </Paper>
      );
    }
    return null;
  };

  return (
    <MainLayout>
      <PageHeader
        title="Phân tích thanh toán"
        subtitle="Thống kê và báo cáo chi tiết về các giao dịch thanh toán"
        breadcrumbs={[
          { label: 'Trang chủ', path: '/' },
          { label: 'Thanh toán', path: '/payments' },
          { label: 'Phân tích' },
        ]}
      />

      <Box sx={{ p: 3 }}>
        {/* Time Range Selector */}
        <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <FormControl sx={{ minWidth: 200 }}>
            <InputLabel>Khoảng thời gian</InputLabel>
            <Select value={timeRange} onChange={(e) => setTimeRange(e.target.value as TimeRange)} label="Khoảng thời gian">
              <MenuItem value="7days">7 ngày qua</MenuItem>
              <MenuItem value="30days">30 ngày qua</MenuItem>
              <MenuItem value="90days">90 ngày qua</MenuItem>
              <MenuItem value="year">Năm nay</MenuItem>
              <MenuItem value="custom">Tùy chỉnh</MenuItem>
            </Select>
          </FormControl>

          <IconButton onClick={loadAnalyticsData} disabled={loading}>
            <Refresh />
          </IconButton>
        </Box>

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : (
          <>
            {/* KPI Cards */}
            <Grid container spacing={3} sx={{ mb: 3 }}>
              {kpiData.map((kpi, index) => (
                <Grid item xs={12} sm={6} md={4} lg={2} key={index}>
                  <Card>
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <Box
                          sx={{
                            bgcolor: `${kpi.color}20`,
                            color: kpi.color,
                            borderRadius: 1,
                            p: 1,
                            mr: 1.5,
                            display: 'flex',
                          }}
                        >
                          {kpi.icon}
                        </Box>
                        {kpi.change !== 0 && (
                          <Chip
                            label={`${kpi.change > 0 ? '+' : ''}${kpi.change}%`}
                            size="small"
                            color={kpi.change > 0 ? 'success' : 'error'}
                            icon={kpi.change > 0 ? <TrendingUp /> : <TrendingDown />}
                          />
                        )}
                      </Box>
                      <Typography variant="body2" color="text.secondary">
                        {kpi.title}
                      </Typography>
                      <Typography variant="h6" fontWeight="bold">
                        {kpi.value}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>

            {/* Charts Row 1 */}
            <Grid container spacing={3} sx={{ mb: 3 }}>
              {/* Revenue by Method - Pie Chart */}
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Doanh thu theo phương thức
                    </Typography>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={revenueByMethod}
                          dataKey="revenue"
                          nameKey="method"
                          cx="50%"
                          cy="50%"
                          outerRadius={100}
                          label={({ method, percent }) => `${method} ${(percent * 100).toFixed(1)}%`}
                        >
                          {revenueByMethod.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </Grid>

              {/* Revenue by Time - Line Chart */}
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Doanh thu theo thời gian (30 ngày)
                    </Typography>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={revenueByTime}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend />
                        <Line type="monotone" dataKey="revenue" name="Doanh thu" stroke="#4caf50" strokeWidth={2} />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            {/* Charts Row 2 */}
            <Grid container spacing={3} sx={{ mb: 3 }}>
              {/* Transaction Volume - Bar Chart */}
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Số lượng giao dịch theo ngày
                    </Typography>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={transactionVolume}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="day" />
                        <YAxis />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend />
                        <Bar dataKey="count" name="Số giao dịch" fill="#2196f3" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </Grid>

              {/* ROI Metrics Placeholder */}
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Chỉ số ROI
                    </Typography>
                    <Box sx={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Typography variant="body2" color="text.secondary">
                        Biểu đồ ROI sẽ được hiển thị tại đây
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            {/* Payment Method Performance Table */}
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Hiệu suất phương thức thanh toán
                </Typography>
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>
                          <TableSortLabel
                            active={sortField === 'method'}
                            direction={sortField === 'method' ? sortOrder : 'asc'}
                            onClick={() => handleSort('method')}
                          >
                            Phương thức
                          </TableSortLabel>
                        </TableCell>
                        <TableCell align="right">
                          <TableSortLabel
                            active={sortField === 'transactions'}
                            direction={sortField === 'transactions' ? sortOrder : 'asc'}
                            onClick={() => handleSort('transactions')}
                          >
                            Số giao dịch
                          </TableSortLabel>
                        </TableCell>
                        <TableCell align="right">
                          <TableSortLabel
                            active={sortField === 'revenue'}
                            direction={sortField === 'revenue' ? sortOrder : 'asc'}
                            onClick={() => handleSort('revenue')}
                          >
                            Doanh thu
                          </TableSortLabel>
                        </TableCell>
                        <TableCell align="right">
                          <TableSortLabel
                            active={sortField === 'successRate'}
                            direction={sortField === 'successRate' ? sortOrder : 'asc'}
                            onClick={() => handleSort('successRate')}
                          >
                            Tỷ lệ thành công
                          </TableSortLabel>
                        </TableCell>
                        <TableCell align="right">
                          <TableSortLabel
                            active={sortField === 'avgTime'}
                            direction={sortField === 'avgTime' ? sortOrder : 'asc'}
                            onClick={() => handleSort('avgTime')}
                          >
                            Thời gian TB (giây)
                          </TableSortLabel>
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {methodPerformance.map((row) => (
                        <TableRow key={row.method} hover>
                          <TableCell>
                            <Typography variant="body2" fontWeight="bold">
                              {row.method}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">{formatNumber(row.transactions)}</TableCell>
                          <TableCell align="right">{formatCurrency(row.revenue)}</TableCell>
                          <TableCell align="right">
                            <Chip
                              label={`${row.successRate}%`}
                              size="small"
                              color={row.successRate >= 99 ? 'success' : row.successRate >= 95 ? 'warning' : 'error'}
                            />
                          </TableCell>
                          <TableCell align="right">
                            {row.avgTime === 0 ? 'N/A' : `${row.avgTime.toFixed(1)}s`}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>

            {/* Insights Section */}
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Nhận xét và khuyến nghị
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={4}>
                    <Alert severity="success" sx={{ mb: 2 }}>
                      <Typography variant="body2" fontWeight="bold" gutterBottom>
                        Phương thức hàng đầu
                      </Typography>
                      <Typography variant="body2">
                        MoMo đang dẫn đầu với 36% tổng doanh thu và tỷ lệ thành công 99.1%. Tốc độ xử lý nhanh (2.3s)
                        tạo trải nghiệm tốt cho khách hàng.
                      </Typography>
                    </Alert>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Alert severity="info" sx={{ mb: 2 }}>
                      <Typography variant="body2" fontWeight="bold" gutterBottom>
                        Giờ cao điểm giao dịch
                      </Typography>
                      <Typography variant="body2">
                        Khung giờ 18:00 - 21:00 chiếm 45% tổng giao dịch. Cần đảm bảo hệ thống ổn định trong thời gian
                        này.
                      </Typography>
                    </Alert>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Alert severity="warning" sx={{ mb: 2 }}>
                      <Typography variant="body2" fontWeight="bold" gutterBottom>
                        Khuyến nghị cải thiện
                      </Typography>
                      <Typography variant="body2">
                        Chuyển khoản ngân hàng có tỷ lệ thành công thấp nhất (96.9%) và thời gian xử lý lâu (2 phút).
                        Nên xem xét tối ưu quy trình.
                      </Typography>
                    </Alert>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </>
        )}
      </Box>
    </MainLayout>
  );
};

export default PaymentAnalytics;

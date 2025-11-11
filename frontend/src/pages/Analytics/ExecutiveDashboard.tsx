import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
  Chip,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  AttachMoney,
  EventAvailable,
  People,
  Assessment,
} from '@mui/icons-material';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import analyticsService, { KPIMetrics, RevenueTrend } from '../../services/analyticsService';

const ExecutiveDashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [period, setPeriod] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [kpis, setKpis] = useState<KPIMetrics | null>(null);
  const [trends, setTrends] = useState<RevenueTrend[]>([]);

  useEffect(() => {
    loadData();
  }, [period]);

  const loadData = async () => {
    setLoading(true);
    setError(null);

    try {
      const endDate = new Date();
      const startDate = new Date();

      switch (period) {
        case '7d':
          startDate.setDate(endDate.getDate() - 7);
          break;
        case '30d':
          startDate.setDate(endDate.getDate() - 30);
          break;
        case '90d':
          startDate.setDate(endDate.getDate() - 90);
          break;
        case '1y':
          startDate.setFullYear(endDate.getFullYear() - 1);
          break;
      }

      const dateRange = {
        start: startDate.toISOString(),
        end: endDate.toISOString(),
      };

      const [kpiData, trendData] = await Promise.all([
        analyticsService.getKPIMetrics('venue-1', dateRange),
        analyticsService.getRevenueTrends('venue-1', dateRange, period === '7d' ? 'day' : period === '30d' ? 'day' : 'week'),
      ]);

      setKpis(kpiData);
      setTrends(trendData);
    } catch (err: any) {
      setError(err.message || 'Không thể tải dữ liệu');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(value);
  };

  const formatPercent = (value: number) => {
    return `${value > 0 ? '+' : ''}${value.toFixed(1)}%`;
  };

  const renderKPICard = (
    title: string,
    value: string | number,
    change: number,
    icon: React.ReactNode,
    color: string
  ) => (
    <Card>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Typography color="textSecondary" gutterBottom variant="body2">
              {title}
            </Typography>
            <Typography variant="h4" component="div" sx={{ my: 1 }}>
              {value}
            </Typography>
            <Box display="flex" alignItems="center" gap={1}>
              {change >= 0 ? (
                <TrendingUp sx={{ color: 'success.main', fontSize: 20 }} />
              ) : (
                <TrendingDown sx={{ color: 'error.main', fontSize: 20 }} />
              )}
              <Typography
                variant="body2"
                sx={{ color: change >= 0 ? 'success.main' : 'error.main' }}
              >
                {formatPercent(change)}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                so với kỳ trước
              </Typography>
            </Box>
          </Box>
          <Box
            sx={{
              backgroundColor: `${color}15`,
              borderRadius: 2,
              p: 1.5,
              color: color,
            }}
          >
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  if (!kpis) {
    return <Alert severity="info">Không có dữ liệu</Alert>;
  }

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" gutterBottom>
            Dashboard Tổng Quan
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Theo dõi hiệu suất kinh doanh và các chỉ số quan trọng
          </Typography>
        </Box>
        <FormControl sx={{ minWidth: 150 }}>
          <InputLabel>Khoảng thời gian</InputLabel>
          <Select value={period} onChange={(e) => setPeriod(e.target.value as any)} label="Khoảng thời gian">
            <MenuItem value="7d">7 ngày</MenuItem>
            <MenuItem value="30d">30 ngày</MenuItem>
            <MenuItem value="90d">90 ngày</MenuItem>
            <MenuItem value="1y">1 năm</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {/* KPI Cards */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} sm={6} md={4}>
          {renderKPICard(
            'Tổng Doanh Thu',
            formatCurrency(kpis.totalRevenue),
            kpis.revenueGrowth,
            <AttachMoney sx={{ fontSize: 32 }} />,
            '#1976d2'
          )}
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          {renderKPICard(
            'Số Lượt Đặt Sân',
            kpis.bookingCount.toLocaleString('vi-VN'),
            kpis.bookingGrowth,
            <EventAvailable sx={{ fontSize: 32 }} />,
            '#2e7d32'
          )}
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          {renderKPICard(
            'Tỷ Lệ Sử Dụng Sân',
            `${kpis.utilizationRate.toFixed(1)}%`,
            kpis.utilizationChange,
            <Assessment sx={{ fontSize: 32 }} />,
            '#ed6c02'
          )}
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          {renderKPICard(
            'Giá Trị Đặt Sân TB',
            formatCurrency(kpis.avgBookingValue),
            kpis.avgValueChange,
            <AttachMoney sx={{ fontSize: 32 }} />,
            '#9c27b0'
          )}
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          {renderKPICard(
            'Tỷ Lệ Giữ Chân KH',
            `${kpis.customerRetention.toFixed(1)}%`,
            kpis.retentionChange,
            <People sx={{ fontSize: 32 }} />,
            '#0288d1'
          )}
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          {renderKPICard(
            'Lợi Nhuận Ròng',
            formatCurrency(kpis.netProfit),
            kpis.profitMargin,
            <TrendingUp sx={{ fontSize: 32 }} />,
            '#388e3c'
          )}
        </Grid>
      </Grid>

      {/* Revenue Trend Chart */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Xu Hướng Doanh Thu
          </Typography>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={trends}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1976d2" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#1976d2" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip
                formatter={(value: number) => formatCurrency(value)}
                labelStyle={{ color: '#000' }}
              />
              <Legend />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#1976d2"
                fillOpacity={1}
                fill="url(#colorRevenue)"
                name="Doanh thu"
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Bookings & Customers Chart */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Lượt Đặt Sân
              </Typography>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={trends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip labelStyle={{ color: '#000' }} />
                  <Legend />
                  <Bar dataKey="bookings" fill="#2e7d32" name="Số lượt đặt" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Khách Hàng
              </Typography>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={trends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip labelStyle={{ color: '#000' }} />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="customers"
                    stroke="#0288d1"
                    strokeWidth={2}
                    name="Số khách hàng"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Alerts Section */}
      <Box mt={3}>
        <Typography variant="h6" gutterBottom>
          Cảnh Báo & Khuyến Nghị
        </Typography>
        <Grid container spacing={2}>
          {kpis.utilizationRate < 60 && (
            <Grid item xs={12} md={6}>
              <Alert severity="warning">
                <Typography variant="subtitle2">Tỷ lệ sử dụng sân thấp</Typography>
                <Typography variant="body2">
                  Tỷ lệ sử dụng sân hiện tại chỉ {kpis.utilizationRate.toFixed(1)}%. Xem xét áp dụng
                  chương trình khuyến mãi để tăng lượng đặt sân.
                </Typography>
              </Alert>
            </Grid>
          )}
          {kpis.revenueGrowth < 0 && (
            <Grid item xs={12} md={6}>
              <Alert severity="error">
                <Typography variant="subtitle2">Doanh thu giảm</Typography>
                <Typography variant="body2">
                  Doanh thu giảm {Math.abs(kpis.revenueGrowth).toFixed(1)}% so với kỳ trước. Cần có
                  biện pháp khắc phục ngay.
                </Typography>
              </Alert>
            </Grid>
          )}
          {kpis.customerRetention > 80 && (
            <Grid item xs={12} md={6}>
              <Alert severity="success">
                <Typography variant="subtitle2">Tỷ lệ giữ chân khách hàng tốt</Typography>
                <Typography variant="body2">
                  Tỷ lệ giữ chân khách hàng đạt {kpis.customerRetention.toFixed(1)}%, vượt chỉ tiêu.
                  Tiếp tục duy trì chất lượng dịch vụ.
                </Typography>
              </Alert>
            </Grid>
          )}
        </Grid>
      </Box>
    </Box>
  );
};

export default ExecutiveDashboard;

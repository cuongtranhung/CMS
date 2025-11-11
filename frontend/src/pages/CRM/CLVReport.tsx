import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Avatar,
  Tabs,
  Tab,
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  AttachMoney as MoneyIcon,
  People as PeopleIcon,
} from '@mui/icons-material';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import MainLayout from '../../components/layout/MainLayout';
import PageHeader from '../../components/Common/PageHeader';
import { crmService } from '../../services/crmService';

interface CLVStats {
  avgCLV: number;
  top10PercentCLV: number;
  bottom50PercentCLV: number;
  medianCLV: number;
  totalCLV: number;
  customerCount: number;
}

interface CLVDistribution {
  range: string;
  count: number;
  percentage: number;
}

interface CLVSegment {
  segment: string;
  customerCount: number;
  avgCLV: number;
  totalValue: number;
  growthTrend: number;
}

interface TopCustomer {
  id: string;
  name: string;
  avatar?: string;
  email: string;
  segment: string;
  clv: number;
  totalSpent: number;
  predictedCLV: number;
  lifetimeMonths: number;
}

interface PredictiveCLV {
  month: string;
  historicalCLV: number;
  predictedCLV: number;
  lowerBound: number;
  upperBound: number;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

const CLVReport: React.FC = () => {
  const [stats, setStats] = useState<CLVStats>({
    avgCLV: 0,
    top10PercentCLV: 0,
    bottom50PercentCLV: 0,
    medianCLV: 0,
    totalCLV: 0,
    customerCount: 0,
  });
  const [distribution, setDistribution] = useState<CLVDistribution[]>([]);
  const [segmentCLV, setSegmentCLV] = useState<CLVSegment[]>([]);
  const [topCustomers, setTopCustomers] = useState<TopCustomer[]>([]);
  const [predictiveCLV, setPredictiveCLV] = useState<PredictiveCLV[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('12m');
  const [activeTab, setActiveTab] = useState(0);

  useEffect(() => {
    loadCLVData();
  }, [timeRange]);

  const loadCLVData = async () => {
    setLoading(true);
    try {
      const [statsData, distributionData, segmentData, topCustomersData, predictiveData] =
        await Promise.all([
          crmService.getCLVStats(),
          crmService.getCLVDistribution(),
          crmService.getCLVBySegment(),
          crmService.getTopCustomersByCLV(50),
          crmService.getPredictiveCLV(timeRange),
        ]);

      setStats(statsData);
      setDistribution(distributionData);
      setSegmentCLV(segmentData);
      setTopCustomers(topCustomersData);
      setPredictiveCLV(predictiveData);
    } catch (error) {
      console.error('Failed to load CLV data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
      maximumFractionDigits: 0,
    }).format(value);
  };

  const getTrendIcon = (trend: number) => {
    return trend >= 0 ? (
      <TrendingUpIcon color="success" fontSize="small" />
    ) : (
      <TrendingDownIcon color="error" fontSize="small" />
    );
  };

  const getCLVTier = (clv: number): { label: string; color: string } => {
    if (clv >= 10000000) return { label: 'Diamond', color: '#e1bee7' };
    if (clv >= 5000000) return { label: 'Platinum', color: '#b3e5fc' };
    if (clv >= 2000000) return { label: 'Gold', color: '#fff9c4' };
    if (clv >= 1000000) return { label: 'Silver', color: '#e0e0e0' };
    return { label: 'Bronze', color: '#bcaaa4' };
  };

  return (
    <MainLayout>
      <PageHeader
        title="Báo cáo CLV"
        subtitle="Customer Lifetime Value - Giá trị vòng đời khách hàng"
        breadcrumbs={[
          { label: 'Trang chủ', path: '/' },
          { label: 'Quản lý Khách hàng', path: '/customers' },
          { label: 'Báo cáo CLV' },
        ]}
        action={
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Khoảng thời gian</InputLabel>
            <Select
              value={timeRange}
              label="Khoảng thời gian"
              onChange={(e) => setTimeRange(e.target.value)}
            >
              <MenuItem value="6m">6 tháng</MenuItem>
              <MenuItem value="12m">12 tháng</MenuItem>
              <MenuItem value="24m">24 tháng</MenuItem>
              <MenuItem value="all">Toàn bộ</MenuItem>
            </Select>
          </FormControl>
        }
      />

      {/* Stats */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <MoneyIcon color="primary" sx={{ mr: 1 }} />
                <Typography color="textSecondary" variant="body2">
                  CLV Trung bình
                </Typography>
              </Box>
              <Typography variant="h5">{formatCurrency(stats.avgCLV)}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <TrendingUpIcon color="success" sx={{ mr: 1 }} />
                <Typography color="textSecondary" variant="body2">
                  Top 10% CLV
                </Typography>
              </Box>
              <Typography variant="h5">{formatCurrency(stats.top10PercentCLV)}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <TrendingDownIcon color="warning" sx={{ mr: 1 }} />
                <Typography color="textSecondary" variant="body2">
                  Bottom 50% CLV
                </Typography>
              </Box>
              <Typography variant="h5">{formatCurrency(stats.bottom50PercentCLV)}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <PeopleIcon color="info" sx={{ mr: 1 }} />
                <Typography color="textSecondary" variant="body2">
                  Median CLV
                </Typography>
              </Box>
              <Typography variant="h5">{formatCurrency(stats.medianCLV)}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* CLV Distribution */}
        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Phân bổ CLV (Histogram)
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={distribution}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="range" angle={-45} textAnchor="end" height={80} />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="count" fill="#8884d8" name="Số khách hàng">
                    {distribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* CLV by Segment */}
        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                CLV theo Phân đoạn
              </Typography>
              <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 300 }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Phân đoạn</TableCell>
                      <TableCell align="right">Số KH</TableCell>
                      <TableCell align="right">CLV TB</TableCell>
                      <TableCell align="right">Tổng giá trị</TableCell>
                      <TableCell align="center">Xu hướng</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {segmentCLV.map((segment) => (
                      <TableRow key={segment.segment}>
                        <TableCell>
                          <Typography variant="body2" fontWeight={500}>
                            {segment.segment}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">{segment.customerCount}</TableCell>
                        <TableCell align="right">
                          {formatCurrency(segment.avgCLV)}
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" fontWeight={500}>
                            {formatCurrency(segment.totalValue)}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            {getTrendIcon(segment.growthTrend)}
                            <Typography
                              variant="body2"
                              color={segment.growthTrend >= 0 ? 'success.main' : 'error.main'}
                              sx={{ ml: 0.5 }}
                            >
                              {segment.growthTrend >= 0 ? '+' : ''}
                              {segment.growthTrend.toFixed(1)}%
                            </Typography>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Predictive CLV */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Dự đoán CLV (12 tháng tới)
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={predictiveCLV}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip
                    formatter={(value: number) => formatCurrency(value)}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="historicalCLV"
                    stroke="#8884d8"
                    strokeWidth={2}
                    name="CLV Thực tế"
                    dot={{ r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="predictedCLV"
                    stroke="#82ca9d"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    name="CLV Dự đoán"
                    dot={{ r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="upperBound"
                    stroke="#ff7300"
                    strokeWidth={1}
                    strokeDasharray="3 3"
                    name="Giới hạn trên"
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="lowerBound"
                    stroke="#ff7300"
                    strokeWidth={1}
                    strokeDasharray="3 3"
                    name="Giới hạn dưới"
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
              <Typography variant="body2" color="textSecondary" sx={{ mt: 2 }}>
                * Dự đoán dựa trên mô hình Machine Learning với dữ liệu lịch sử
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Top Customers by CLV */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Tabs value={activeTab} onChange={(e, v) => setActiveTab(v)}>
                <Tab label="Top 50 Khách hàng" />
                <Tab label="Theo Tier" />
              </Tabs>

              {activeTab === 0 && (
                <TableContainer component={Paper} variant="outlined" sx={{ mt: 2 }}>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Hạng</TableCell>
                        <TableCell>Khách hàng</TableCell>
                        <TableCell>Phân đoạn</TableCell>
                        <TableCell align="right">CLV Hiện tại</TableCell>
                        <TableCell align="right">Tổng chi tiêu</TableCell>
                        <TableCell align="right">CLV Dự đoán</TableCell>
                        <TableCell align="center">Thời gian</TableCell>
                        <TableCell>Tier</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {topCustomers.map((customer, index) => {
                        const tier = getCLVTier(customer.clv);
                        return (
                          <TableRow key={customer.id} hover>
                            <TableCell>
                              <Typography variant="h6" color="primary">
                                #{index + 1}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Avatar src={customer.avatar} sx={{ width: 32, height: 32 }}>
                                  {customer.name[0]}
                                </Avatar>
                                <Box>
                                  <Typography variant="body2" fontWeight={500}>
                                    {customer.name}
                                  </Typography>
                                  <Typography variant="caption" color="textSecondary">
                                    {customer.email}
                                  </Typography>
                                </Box>
                              </Box>
                            </TableCell>
                            <TableCell>
                              <Chip label={customer.segment} size="small" />
                            </TableCell>
                            <TableCell align="right">
                              <Typography variant="body2" fontWeight={600}>
                                {formatCurrency(customer.clv)}
                              </Typography>
                            </TableCell>
                            <TableCell align="right">
                              {formatCurrency(customer.totalSpent)}
                            </TableCell>
                            <TableCell align="right">
                              <Typography variant="body2" color="success.main" fontWeight={500}>
                                {formatCurrency(customer.predictedCLV)}
                              </Typography>
                            </TableCell>
                            <TableCell align="center">
                              {customer.lifetimeMonths} tháng
                            </TableCell>
                            <TableCell>
                              <Chip
                                label={tier.label}
                                size="small"
                                sx={{ bgcolor: tier.color }}
                              />
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}

              {activeTab === 1 && (
                <Grid container spacing={2} sx={{ mt: 1 }}>
                  {[
                    { label: 'Diamond', color: '#e1bee7', min: 10000000 },
                    { label: 'Platinum', color: '#b3e5fc', min: 5000000 },
                    { label: 'Gold', color: '#fff9c4', min: 2000000 },
                    { label: 'Silver', color: '#e0e0e0', min: 1000000 },
                    { label: 'Bronze', color: '#bcaaa4', min: 0 },
                  ].map((tier) => {
                    const tierCustomers = topCustomers.filter(
                      (c) => getCLVTier(c.clv).label === tier.label
                    );
                    const tierTotalCLV = tierCustomers.reduce((sum, c) => sum + c.clv, 0);
                    const tierAvgCLV = tierTotalCLV / tierCustomers.length || 0;

                    return (
                      <Grid item xs={12} sm={6} md={4} key={tier.label}>
                        <Paper
                          variant="outlined"
                          sx={{
                            p: 2,
                            borderLeft: 4,
                            borderLeftColor: tier.color,
                          }}
                        >
                          <Typography variant="h6" gutterBottom>
                            {tier.label}
                          </Typography>
                          <Typography variant="body2" color="textSecondary" gutterBottom>
                            CLV ≥ {formatCurrency(tier.min)}
                          </Typography>
                          <Box sx={{ mt: 2 }}>
                            <Typography variant="caption" color="textSecondary">
                              Số khách hàng
                            </Typography>
                            <Typography variant="h5">{tierCustomers.length}</Typography>
                          </Box>
                          <Box sx={{ mt: 1 }}>
                            <Typography variant="caption" color="textSecondary">
                              Tổng CLV
                            </Typography>
                            <Typography variant="h6">
                              {formatCurrency(tierTotalCLV)}
                            </Typography>
                          </Box>
                          <Box sx={{ mt: 1 }}>
                            <Typography variant="caption" color="textSecondary">
                              CLV TB
                            </Typography>
                            <Typography variant="body1">
                              {formatCurrency(tierAvgCLV)}
                            </Typography>
                          </Box>
                        </Paper>
                      </Grid>
                    );
                  })}
                </Grid>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </MainLayout>
  );
};

export default CLVReport;

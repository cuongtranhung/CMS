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
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip,
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  PeopleAlt as PeopleIcon,
  PersonAdd as PersonAddIcon,
  Loop as RetentionIcon,
  ExitToApp as ChurnIcon,
  AttachMoney as MoneyIcon,
  CheckCircle as ActiveIcon,
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  PieChart,
  Pie,
  BarChart,
  Bar,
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

interface AnalyticsKPI {
  totalCustomers: number;
  growthRate: number;
  retentionRate: number;
  churnRate: number;
  avgCLV: number;
  activeCustomers: number;
}

interface GrowthData {
  month: string;
  customers: number;
  newCustomers: number;
}

interface ChannelData {
  name: string;
  value: number;
  percentage: number;
}

interface CohortData {
  cohort: string;
  month0: number;
  month1: number;
  month2: number;
  month3: number;
  month4: number;
  month5: number;
}

interface EngagementData {
  score: string;
  count: number;
}

interface Insight {
  id: string;
  type: 'success' | 'warning' | 'info';
  title: string;
  description: string;
  metric?: string;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

const CustomerAnalytics: React.FC = () => {
  const [kpis, setKpis] = useState<AnalyticsKPI>({
    totalCustomers: 0,
    growthRate: 0,
    retentionRate: 0,
    churnRate: 0,
    avgCLV: 0,
    activeCustomers: 0,
  });
  const [growthData, setGrowthData] = useState<GrowthData[]>([]);
  const [channelData, setChannelData] = useState<ChannelData[]>([]);
  const [cohortData, setCohortData] = useState<CohortData[]>([]);
  const [engagementData, setEngagementData] = useState<EngagementData[]>([]);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('12m');

  useEffect(() => {
    loadAnalytics();
  }, [timeRange]);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const [kpisData, growth, channels, cohorts, engagement, insightsData] = await Promise.all([
        crmService.getCustomerAnalyticsKPIs(),
        crmService.getCustomerGrowthData(timeRange),
        crmService.getAcquisitionChannels(timeRange),
        crmService.getRetentionCohorts(),
        crmService.getEngagementScoreDistribution(),
        crmService.getCustomerInsights(),
      ]);

      setKpis(kpisData);
      setGrowthData(growth);
      setChannelData(channels);
      setCohortData(cohorts);
      setEngagementData(engagement);
      setInsights(insightsData);
    } catch (error) {
      console.error('Failed to load analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCohortColor = (value: number): string => {
    if (value >= 80) return '#4caf50';
    if (value >= 60) return '#8bc34a';
    if (value >= 40) return '#ffeb3b';
    if (value >= 20) return '#ff9800';
    return '#f44336';
  };

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
      maximumFractionDigits: 0,
    }).format(value);
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'success':
        return 'success.light';
      case 'warning':
        return 'warning.light';
      case 'info':
        return 'info.light';
      default:
        return 'grey.200';
    }
  };

  return (
    <MainLayout>
      <PageHeader
        title="Phân tích Khách hàng"
        subtitle="Thống kê và xu hướng hành vi khách hàng"
        breadcrumbs={[
          { label: 'Trang chủ', path: '/' },
          { label: 'Quản lý Khách hàng', path: '/customers' },
          { label: 'Phân tích' },
        ]}
        action={
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Khoảng thời gian</InputLabel>
            <Select
              value={timeRange}
              label="Khoảng thời gian"
              onChange={(e) => setTimeRange(e.target.value)}
            >
              <MenuItem value="3m">3 tháng</MenuItem>
              <MenuItem value="6m">6 tháng</MenuItem>
              <MenuItem value="12m">12 tháng</MenuItem>
              <MenuItem value="24m">24 tháng</MenuItem>
            </Select>
          </FormControl>
        }
      />

      {/* KPIs */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={2}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <PeopleIcon color="primary" sx={{ mr: 1 }} />
                <Typography color="textSecondary" variant="body2">
                  Tổng KH
                </Typography>
              </Box>
              <Typography variant="h4">{kpis.totalCustomers.toLocaleString()}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={2}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <PersonAddIcon color="success" sx={{ mr: 1 }} />
                <Typography color="textSecondary" variant="body2">
                  Tăng trưởng
                </Typography>
              </Box>
              <Typography variant="h4" color={kpis.growthRate >= 0 ? 'success.main' : 'error.main'}>
                {kpis.growthRate >= 0 ? '+' : ''}{kpis.growthRate.toFixed(1)}%
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={2}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <RetentionIcon color="info" sx={{ mr: 1 }} />
                <Typography color="textSecondary" variant="body2">
                  Giữ chân
                </Typography>
              </Box>
              <Typography variant="h4">{kpis.retentionRate.toFixed(1)}%</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={2}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <ChurnIcon color="error" sx={{ mr: 1 }} />
                <Typography color="textSecondary" variant="body2">
                  Rời bỏ
                </Typography>
              </Box>
              <Typography variant="h4" color="error">
                {kpis.churnRate.toFixed(1)}%
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={2}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <MoneyIcon color="warning" sx={{ mr: 1 }} />
                <Typography color="textSecondary" variant="body2">
                  CLV TB
                </Typography>
              </Box>
              <Typography variant="h5">{formatCurrency(kpis.avgCLV)}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={2}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <ActiveIcon color="success" sx={{ mr: 1 }} />
                <Typography color="textSecondary" variant="body2">
                  KH Hoạt động
                </Typography>
              </Box>
              <Typography variant="h4">{kpis.activeCustomers.toLocaleString()}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Customer Growth Chart */}
        <Grid item xs={12} lg={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Tăng trưởng Khách hàng
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={growthData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="customers"
                    stroke="#8884d8"
                    name="Tổng khách hàng"
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey="newCustomers"
                    stroke="#82ca9d"
                    name="Khách hàng mới"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Acquisition Channels */}
        <Grid item xs={12} lg={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Kênh thu hút KH
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={channelData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percentage }) => `${name} (${percentage.toFixed(1)}%)`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {channelData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <Box sx={{ mt: 2 }}>
                {channelData.map((channel, index) => (
                  <Box
                    key={channel.name}
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      mb: 1,
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Box
                        sx={{
                          width: 12,
                          height: 12,
                          bgcolor: COLORS[index % COLORS.length],
                          mr: 1,
                          borderRadius: '2px',
                        }}
                      />
                      <Typography variant="body2">{channel.name}</Typography>
                    </Box>
                    <Typography variant="body2" fontWeight={500}>
                      {channel.value.toLocaleString()}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Retention Cohorts */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Bảng giữ chân KH theo Cohort (%)
              </Typography>
              <Typography variant="body2" color="textSecondary" gutterBottom sx={{ mb: 2 }}>
                Tỷ lệ khách hàng quay lại theo tháng, phân theo nhóm tham gia
              </Typography>
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Cohort</TableCell>
                      <TableCell align="center" sx={{ fontWeight: 600 }}>Tháng 0</TableCell>
                      <TableCell align="center" sx={{ fontWeight: 600 }}>Tháng 1</TableCell>
                      <TableCell align="center" sx={{ fontWeight: 600 }}>Tháng 2</TableCell>
                      <TableCell align="center" sx={{ fontWeight: 600 }}>Tháng 3</TableCell>
                      <TableCell align="center" sx={{ fontWeight: 600 }}>Tháng 4</TableCell>
                      <TableCell align="center" sx={{ fontWeight: 600 }}>Tháng 5</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {cohortData.map((cohort) => (
                      <TableRow key={cohort.cohort}>
                        <TableCell sx={{ fontWeight: 500 }}>{cohort.cohort}</TableCell>
                        <TableCell
                          align="center"
                          sx={{ bgcolor: getCohortColor(cohort.month0), color: 'white' }}
                        >
                          {cohort.month0}%
                        </TableCell>
                        <TableCell
                          align="center"
                          sx={{ bgcolor: getCohortColor(cohort.month1), color: 'white' }}
                        >
                          {cohort.month1}%
                        </TableCell>
                        <TableCell
                          align="center"
                          sx={{ bgcolor: getCohortColor(cohort.month2), color: 'white' }}
                        >
                          {cohort.month2}%
                        </TableCell>
                        <TableCell
                          align="center"
                          sx={{ bgcolor: getCohortColor(cohort.month3), color: 'white' }}
                        >
                          {cohort.month3}%
                        </TableCell>
                        <TableCell
                          align="center"
                          sx={{ bgcolor: getCohortColor(cohort.month4), color: 'white' }}
                        >
                          {cohort.month4}%
                        </TableCell>
                        <TableCell
                          align="center"
                          sx={{ bgcolor: getCohortColor(cohort.month5), color: 'white' }}
                        >
                          {cohort.month5}%
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
                <Typography variant="caption" color="textSecondary">
                  Màu sắc:
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box sx={{ width: 20, height: 20, bgcolor: '#4caf50' }} />
                  <Typography variant="caption">≥80%</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box sx={{ width: 20, height: 20, bgcolor: '#8bc34a' }} />
                  <Typography variant="caption">60-79%</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box sx={{ width: 20, height: 20, bgcolor: '#ffeb3b' }} />
                  <Typography variant="caption">40-59%</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box sx={{ width: 20, height: 20, bgcolor: '#ff9800' }} />
                  <Typography variant="caption">20-39%</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box sx={{ width: 20, height: 20, bgcolor: '#f44336' }} />
                  <Typography variant="caption">&lt;20%</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Engagement Score Distribution */}
        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Phân bổ Điểm tương tác
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={engagementData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="score" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="count" fill="#8884d8" name="Số khách hàng" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Insights */}
        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Thông tin chi tiết
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {insights.map((insight) => (
                  <Paper
                    key={insight.id}
                    variant="outlined"
                    sx={{
                      p: 2,
                      borderLeft: 4,
                      borderLeftColor: getInsightColor(insight.type),
                    }}
                  >
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="subtitle2" fontWeight={600}>
                        {insight.title}
                      </Typography>
                      {insight.metric && (
                        <Chip
                          label={insight.metric}
                          size="small"
                          color={
                            insight.type === 'success'
                              ? 'success'
                              : insight.type === 'warning'
                              ? 'warning'
                              : 'info'
                          }
                        />
                      )}
                    </Box>
                    <Typography variant="body2" color="textSecondary">
                      {insight.description}
                    </Typography>
                  </Paper>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </MainLayout>
  );
};

export default CustomerAnalytics;

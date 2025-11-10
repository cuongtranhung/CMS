import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  Button,
  Avatar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  MenuItem,
  TextField,
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  AttachMoney as AttachMoneyIcon,
  People as PeopleIcon,
  PersonOff as PersonOffIcon,
  LocalAtm as LocalAtmIcon,
  Autorenew as AutorenewIcon,
  Assessment as AssessmentIcon,
  Lightbulb as LightbulbIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  FileDownload as FileDownloadIcon,
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  PieChart,
  Pie,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import MainLayout from '../../components/Layout/MainLayout';
import PageHeader from '../../components/Common/PageHeader';
import { membershipService } from '../../services/membershipService';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82ca9d'];

const MembershipAnalytics: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('12months');
  const [analytics, setAnalytics] = useState<any>(null);

  useEffect(() => {
    loadAnalytics();
  }, [timeRange]);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const data = await membershipService.getAnalytics(timeRange);
      setAnalytics(data);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExportReport = () => {
    // Export report logic
    console.log('Exporting report...');
  };

  if (loading || !analytics) {
    return (
      <MainLayout>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
          <Typography>Đang tải...</Typography>
        </Box>
      </MainLayout>
    );
  }

  const kpis = [
    {
      title: 'Tổng doanh thu',
      value: `${analytics.totalRevenue.toLocaleString('vi-VN')}đ`,
      change: analytics.revenueChange,
      icon: <AttachMoneyIcon />,
      color: 'primary',
    },
    {
      title: 'Thành viên hoạt động',
      value: analytics.activeMembers.toLocaleString('vi-VN'),
      change: analytics.memberChange,
      icon: <PeopleIcon />,
      color: 'success',
    },
    {
      title: 'Tỷ lệ hủy',
      value: `${analytics.churnRate}%`,
      change: analytics.churnChange,
      icon: <PersonOffIcon />,
      color: 'error',
      inverse: true, // Lower is better
    },
    {
      title: 'LTV trung bình',
      value: `${analytics.averageLTV.toLocaleString('vi-VN')}đ`,
      change: analytics.ltvChange,
      icon: <LocalAtmIcon />,
      color: 'info',
    },
    {
      title: 'Tỷ lệ gia hạn',
      value: `${analytics.renewalRate}%`,
      change: analytics.renewalChange,
      icon: <AutorenewIcon />,
      color: 'warning',
    },
    {
      title: 'Giá trị gói TB',
      value: `${analytics.averagePlanValue.toLocaleString('vi-VN')}đ`,
      change: analytics.planValueChange,
      icon: <AssessmentIcon />,
      color: 'secondary',
    },
  ];

  return (
    <MainLayout>
      <PageHeader
        title="Phân tích thành viên"
        subtitle="Thống kê và phân tích hiệu suất gói thành viên"
        action={
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField
              select
              size="small"
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              sx={{ minWidth: 150 }}
            >
              <MenuItem value="3months">3 tháng</MenuItem>
              <MenuItem value="6months">6 tháng</MenuItem>
              <MenuItem value="12months">12 tháng</MenuItem>
              <MenuItem value="24months">24 tháng</MenuItem>
            </TextField>
            <Button
              variant="outlined"
              startIcon={<FileDownloadIcon />}
              onClick={handleExportReport}
            >
              Xuất báo cáo
            </Button>
          </Box>
        }
      />

      {/* KPI Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {kpis.map((kpi, index) => {
          const isPositive = kpi.inverse ? kpi.change < 0 : kpi.change > 0;
          const changeColor = isPositive ? 'success.main' : 'error.main';

          return (
            <Grid item xs={12} md={6} lg={4} key={index}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box>
                      <Typography color="text.secondary" variant="body2" gutterBottom>
                        {kpi.title}
                      </Typography>
                      <Typography variant="h4" sx={{ my: 1 }}>
                        {kpi.value}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {isPositive ? (
                          <TrendingUpIcon sx={{ color: changeColor, mr: 0.5 }} fontSize="small" />
                        ) : (
                          <TrendingDownIcon sx={{ color: changeColor, mr: 0.5 }} fontSize="small" />
                        )}
                        <Typography
                          variant="body2"
                          sx={{ color: changeColor, fontWeight: 'medium' }}
                        >
                          {Math.abs(kpi.change)}% so với kỳ trước
                        </Typography>
                      </Box>
                    </Box>
                    <Avatar sx={{ bgcolor: `${kpi.color}.main`, width: 56, height: 56 }}>
                      {kpi.icon}
                    </Avatar>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      {/* Charts */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {/* Member Growth Chart */}
        <Grid item xs={12} lg={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Tăng trưởng thành viên
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Số lượng thành viên hoạt động theo thời gian
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={analytics.memberGrowth}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip
                    formatter={(value: any) => value.toLocaleString('vi-VN')}
                    labelFormatter={(label) => `Tháng ${label}`}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="active"
                    stroke="#0088FE"
                    strokeWidth={2}
                    name="Thành viên hoạt động"
                    dot={{ r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="new"
                    stroke="#00C49F"
                    strokeWidth={2}
                    name="Thành viên mới"
                    dot={{ r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="churned"
                    stroke="#FF8042"
                    strokeWidth={2}
                    name="Đã hủy"
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Revenue by Plan */}
        <Grid item xs={12} lg={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Doanh thu theo gói
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Phân bổ doanh thu giữa các gói
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={analytics.revenueByPlan}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {analytics.revenueByPlan.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: any) => `${value.toLocaleString('vi-VN')}đ`}
                  />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Churn Analysis */}
        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Phân tích hủy gói
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Tỷ lệ hủy theo gói thành viên
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={analytics.churnByPlan}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="plan" />
                  <YAxis />
                  <Tooltip
                    formatter={(value: any) => `${value}%`}
                  />
                  <Legend />
                  <Bar dataKey="churnRate" fill="#FF8042" name="Tỷ lệ hủy (%)" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Renewal Funnel */}
        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Phễu gia hạn
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Tỷ lệ chuyển đổi qua các giai đoạn gia hạn
              </Typography>
              <Box sx={{ mt: 2 }}>
                {analytics.renewalFunnel.map((stage: any, index: number) => (
                  <Box key={index} sx={{ mb: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" fontWeight="medium">
                        {stage.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {stage.count.toLocaleString('vi-VN')} ({stage.percentage}%)
                      </Typography>
                    </Box>
                    <Box
                      sx={{
                        width: '100%',
                        height: 40,
                        bgcolor: 'grey.200',
                        borderRadius: 1,
                        position: 'relative',
                        overflow: 'hidden',
                      }}
                    >
                      <Box
                        sx={{
                          width: `${stage.percentage}%`,
                          height: '100%',
                          bgcolor: COLORS[index % COLORS.length],
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transition: 'width 0.5s ease',
                        }}
                      >
                        {stage.percentage > 20 && (
                          <Typography variant="body2" sx={{ color: 'white', fontWeight: 'medium' }}>
                            {stage.percentage}%
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Plan Performance Table */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Hiệu suất theo gói
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                So sánh hiệu suất giữa các gói thành viên
              </Typography>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Gói</TableCell>
                      <TableCell align="right">Thành viên</TableCell>
                      <TableCell align="right">Doanh thu/tháng</TableCell>
                      <TableCell align="right">Tỷ lệ gia hạn</TableCell>
                      <TableCell align="right">Tỷ lệ hủy</TableCell>
                      <TableCell align="right">LTV TB</TableCell>
                      <TableCell align="right">Tỷ lệ sử dụng</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {analytics.planPerformance.map((plan: any) => (
                      <TableRow key={plan.id} hover>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <Typography variant="body2" fontWeight="medium">
                              {plan.name}
                            </Typography>
                            {plan.popular && (
                              <Chip label="Phổ biến" size="small" color="primary" sx={{ ml: 1 }} />
                            )}
                          </Box>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2">
                            {plan.memberCount.toLocaleString('vi-VN')}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2">
                            {plan.monthlyRevenue.toLocaleString('vi-VN')}đ
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Chip
                            label={`${plan.renewalRate}%`}
                            size="small"
                            color={plan.renewalRate >= 80 ? 'success' : plan.renewalRate >= 60 ? 'warning' : 'error'}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Chip
                            label={`${plan.churnRate}%`}
                            size="small"
                            color={plan.churnRate <= 5 ? 'success' : plan.churnRate <= 10 ? 'warning' : 'error'}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2">
                            {plan.averageLTV.toLocaleString('vi-VN')}đ
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Chip
                            label={`${plan.utilizationRate}%`}
                            size="small"
                            color={plan.utilizationRate >= 80 ? 'success' : plan.utilizationRate >= 60 ? 'warning' : 'default'}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Insights and Recommendations */}
      <Grid container spacing={3}>
        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <LightbulbIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6">
                  Thông tin chi tiết
                </Typography>
              </Box>
              <List>
                <ListItem>
                  <ListItemIcon>
                    <CheckCircleIcon color="success" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Gói thành công nhất"
                    secondary={`${analytics.insights.topPlan} với ${analytics.insights.topPlanRevenue.toLocaleString('vi-VN')}đ doanh thu`}
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <WarningIcon color="warning" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Phân khúc tỷ lệ hủy cao"
                    secondary={`${analytics.insights.highChurnSegment} - Cần can thiệp`}
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <TrendingUpIcon color="info" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Xu hướng tăng trưởng"
                    secondary={`Thành viên mới tăng ${analytics.insights.growthTrend}% so với kỳ trước`}
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <AutorenewIcon color="success" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Tỷ lệ gia hạn tốt nhất"
                    secondary={`${analytics.insights.bestRenewalPlan} với ${analytics.insights.bestRenewalRate}%`}
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <AssessmentIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6">
                  Đề xuất
                </Typography>
              </Box>
              <List>
                {analytics.recommendations.map((rec: any, index: number) => (
                  <ListItem key={index}>
                    <ListItemIcon>
                      <CheckCircleIcon color={rec.priority === 'high' ? 'error' : rec.priority === 'medium' ? 'warning' : 'info'} />
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          {rec.title}
                          <Chip
                            label={rec.priority === 'high' ? 'Ưu tiên cao' : rec.priority === 'medium' ? 'Ưu tiên vừa' : 'Ưu tiên thấp'}
                            size="small"
                            color={rec.priority === 'high' ? 'error' : rec.priority === 'medium' ? 'warning' : 'info'}
                            sx={{ ml: 1 }}
                          />
                        </Box>
                      }
                      secondary={rec.description}
                    />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </MainLayout>
  );
};

export default MembershipAnalytics;

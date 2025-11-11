import React, { useState, useEffect } from 'react';
import { Box, Grid, Card, CardContent, Typography, CircularProgress, Alert, ToggleButtonGroup, ToggleButton } from '@mui/material';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import analyticsService, { RevenueTrend, RevenueBreakdown } from '../../services/analyticsService';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

const RevenueCharts: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [chartType, setChartType] = useState<'line' | 'bar' | 'area'>('line');
  const [trends, setTrends] = useState<RevenueTrend[]>([]);
  const [breakdown, setBreakdown] = useState<RevenueBreakdown | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(endDate.getDate() - 30);
      const dateRange = { start: startDate.toISOString(), end: endDate.toISOString() };

      const [trendData, breakdownData] = await Promise.all([
        analyticsService.getRevenueTrends('venue-1', dateRange, 'day'),
        analyticsService.getRevenueBreakdown('venue-1', dateRange),
      ]);

      setTrends(trendData);
      setBreakdown(breakdownData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Box display="flex" justifyContent="center" p={4}><CircularProgress /></Box>;

  const formatCurrency = (value: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Biểu Đồ Doanh Thu</Typography>

      <Box mb={3}>
        <ToggleButtonGroup value={chartType} exclusive onChange={(e, val) => val && setChartType(val)}>
          <ToggleButton value="line">Đường</ToggleButton>
          <ToggleButton value="bar">Cột</ToggleButton>
          <ToggleButton value="area">Vùng</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>Xu Hướng Doanh Thu</Typography>
          <ResponsiveContainer width="100%" height={350}>
            {chartType === 'line' && (
              <LineChart data={trends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                <Legend />
                <Line type="monotone" dataKey="revenue" stroke="#1976d2" strokeWidth={2} name="Doanh thu" />
              </LineChart>
            )}
            {chartType === 'bar' && (
              <BarChart data={trends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                <Legend />
                <Bar dataKey="revenue" fill="#1976d2" name="Doanh thu" />
              </BarChart>
            )}
            {chartType === 'area' && (
              <AreaChart data={trends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                <Legend />
                <Area type="monotone" dataKey="revenue" stroke="#1976d2" fill="#1976d2" fillOpacity={0.3} name="Doanh thu" />
              </AreaChart>
            )}
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {breakdown && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Doanh Thu Theo Nguồn</Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie data={breakdown.bySource} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                      {breakdown.bySource.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => formatCurrency(value)} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Doanh Thu Theo Phương Thức</Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie data={breakdown.byPaymentMethod} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                      {breakdown.byPaymentMethod.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => formatCurrency(value)} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}
    </Box>
  );
};

export default RevenueCharts;

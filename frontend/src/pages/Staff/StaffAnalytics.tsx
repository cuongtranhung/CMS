import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { performanceService, staffService } from '../../services/staffService';

const StaffAnalytics: React.FC = () => {
  const [staff, setStaff] = useState<any[]>([]);
  const [selectedStaff, setSelectedStaff] = useState('');
  const [trends, setTrends] = useState<any>(null);

  useEffect(() => {
    loadStaff();
  }, []);

  useEffect(() => {
    if (selectedStaff) {
      loadTrends();
    }
  }, [selectedStaff]);

  const loadStaff = async () => {
    try {
      const data = await staffService.getAll({ status: 'active' });
      setStaff(data.data);
      if (data.data.length > 0) {
        setSelectedStaff(data.data[0].id);
      }
    } catch (err) {
      console.error('Error loading staff:', err);
    }
  };

  const loadTrends = async () => {
    try {
      const endPeriod = new Date().toISOString().slice(0, 7);
      const startDate = new Date();
      startDate.setMonth(startDate.getMonth() - 5);
      const startPeriod = startDate.toISOString().slice(0, 7);

      const data = await performanceService.getTrends(selectedStaff, startPeriod, endPeriod);
      setTrends(data);
    } catch (err) {
      console.error('Error loading trends:', err);
    }
  };

  const chartData = trends
    ? trends.periods.map((period: string, index: number) => ({
        period,
        revenue: trends.revenue[index] / 1000000,
        bookings: trends.bookings[index],
        rating: trends.rating[index],
        kpiScore: trends.kpiScore[index],
      }))
    : [];

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" sx={{ mb: 3 }}>
        Phân tích nhân viên
      </Typography>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <FormControl fullWidth>
            <InputLabel>Chọn nhân viên</InputLabel>
            <Select value={selectedStaff} label="Chọn nhân viên" onChange={(e) => setSelectedStaff(e.target.value)}>
              {staff.map((s) => (
                <MenuItem key={s.id} value={s.id}>
                  {s.firstName} {s.lastName} - {s.role}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </CardContent>
      </Card>

      {trends && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" fontWeight="bold" gutterBottom>
                  Xu hướng doanh thu & bookings
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="period" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip />
                    <Legend />
                    <Line yAxisId="left" type="monotone" dataKey="revenue" stroke="#8884d8" name="Doanh thu (M)" />
                    <Line yAxisId="right" type="monotone" dataKey="bookings" stroke="#82ca9d" name="Bookings" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" fontWeight="bold" gutterBottom>
                  KPI Score & Đánh giá
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="period" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="kpiScore" fill="#8884d8" name="KPI Score (%)" />
                    <Bar dataKey="rating" fill="#82ca9d" name="Rating (⭐)" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" fontWeight="bold" gutterBottom>
                  Tổng quan 6 tháng
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6} sm={3}>
                    <Typography color="textSecondary">Tổng doanh thu</Typography>
                    <Typography variant="h5" fontWeight="bold">
                      {(trends.revenue.reduce((a: number, b: number) => a + b, 0) / 1000000).toFixed(1)}M đ
                    </Typography>
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <Typography color="textSecondary">Tổng bookings</Typography>
                    <Typography variant="h5" fontWeight="bold">
                      {trends.bookings.reduce((a: number, b: number) => a + b, 0)}
                    </Typography>
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <Typography color="textSecondary">Rating TB</Typography>
                    <Typography variant="h5" fontWeight="bold">
                      {(trends.rating.reduce((a: number, b: number) => a + b, 0) / trends.rating.length).toFixed(1)} ⭐
                    </Typography>
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <Typography color="textSecondary">KPI TB</Typography>
                    <Typography variant="h5" fontWeight="bold">
                      {(trends.kpiScore.reduce((a: number, b: number) => a + b, 0) / trends.kpiScore.length).toFixed(1)}%
                    </Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}
    </Box>
  );
};

export default StaffAnalytics;

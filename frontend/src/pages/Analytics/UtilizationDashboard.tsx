import React, { useState, useEffect } from 'react';
import { Box, Grid, Card, CardContent, Typography, CircularProgress, Chip, LinearProgress } from '@mui/material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import analyticsService, { CourtUtilization } from '../../services/analyticsService';

const UtilizationDashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<CourtUtilization[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(endDate.getDate() - 7);
      const utilization = await analyticsService.getCourtUtilization('venue-1', { start: startDate.toISOString(), end: endDate.toISOString() });
      setData(utilization);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Box display="flex" justifyContent="center" p={4}><CircularProgress /></Box>;

  const avgUtilization = data.reduce((sum, court) => sum + court.utilizationRate, 0) / data.length;

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Dashboard Sử Dụng Sân</Typography>

      <Card sx={{ mb: 3, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
        <CardContent>
          <Typography variant="h6" color="white">Tỷ Lệ Sử Dụng TB (7 ngày)</Typography>
          <Typography variant="h3" color="white">{avgUtilization.toFixed(1)}%</Typography>
        </CardContent>
      </Card>

      <Grid container spacing={3} mb={3}>
        {data.map((court) => (
          <Grid item xs={12} md={6} lg={4} key={court.courtId}>
            <Card>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Typography variant="h6">{court.courtName}</Typography>
                  <Chip label={`${court.utilizationRate.toFixed(1)}%`} color={court.utilizationRate >= 70 ? 'success' : court.utilizationRate >= 50 ? 'warning' : 'error'} />
                </Box>
                <LinearProgress variant="determinate" value={court.utilizationRate} sx={{ mb: 2, height: 10, borderRadius: 5 }} />
                <Box display="flex" justifyContent="space-between" mb={1}>
                  <Typography variant="body2" color="textSecondary">Tổng giờ</Typography>
                  <Typography variant="body2">{court.totalHours}h</Typography>
                </Box>
                <Box display="flex" justifyContent="space-between" mb={1}>
                  <Typography variant="body2" color="textSecondary">Đã đặt</Typography>
                  <Typography variant="body2">{court.bookedHours}h</Typography>
                </Box>
                <Box display="flex" justifyContent="space-between">
                  <Typography variant="body2" color="textSecondary">Doanh thu</Typography>
                  <Typography variant="body2" fontWeight="bold">{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(court.revenue)}</Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>So Sánh Tỷ Lệ Sử Dụng</Typography>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="courtName" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="utilizationRate" fill="#1976d2" name="Tỷ lệ (%)" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </Box>
  );
};

export default UtilizationDashboard;

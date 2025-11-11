import React, { useState, useEffect } from 'react';
import { Box, Grid, Card, CardContent, Typography, CircularProgress, Chip } from '@mui/material';
import { TrendingUp, Campaign, MonetizationOn, People } from '@mui/icons-material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import marketingService, { MarketingMetrics } from '../../services/marketingService';

const MarketingDashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState<MarketingMetrics | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(endDate.getDate() - 30);
      const data = await marketingService.getMarketingMetrics('venue-1', { start: startDate.toISOString(), end: endDate.toISOString() });
      setMetrics(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Box display="flex" justifyContent="center" p={4}><CircularProgress /></Box>;
  if (!metrics) return null;

  const fmt = (val: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Dashboard Marketing</Typography>

      {/* KPI Cards */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                <Box>
                  <Typography color="textSecondary" variant="body2">Tổng Chiến Dịch</Typography>
                  <Typography variant="h4">{metrics.totalCampaigns}</Typography>
                  <Chip label={`${metrics.activeCampaigns} đang chạy`} size="small" color="success" sx={{ mt: 1 }} />
                </Box>
                <Box sx={{ backgroundColor: '#1976d215', borderRadius: 2, p: 1.5 }}>
                  <Campaign sx={{ fontSize: 32, color: '#1976d2' }} />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                <Box>
                  <Typography color="textSecondary" variant="body2">Ngân Sách</Typography>
                  <Typography variant="h4">{fmt(metrics.totalBudget)}</Typography>
                  <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                    Đã chi: {fmt(metrics.totalSpent)}
                  </Typography>
                </Box>
                <Box sx={{ backgroundColor: '#2e7d3215', borderRadius: 2, p: 1.5 }}>
                  <MonetizationOn sx={{ fontSize: 32, color: '#2e7d32' }} />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                <Box>
                  <Typography color="textSecondary" variant="body2">Doanh Thu</Typography>
                  <Typography variant="h4">{fmt(metrics.totalRevenue)}</Typography>
                </Box>
                <Box sx={{ backgroundColor: '#ed6c0215', borderRadius: 2, p: 1.5 }}>
                  <TrendingUp sx={{ fontSize: 32, color: '#ed6c02' }} />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                <Box>
                  <Typography color="white" variant="body2">ROAS</Typography>
                  <Typography variant="h4" color="white">{metrics.overallROAS.toFixed(1)}x</Typography>
                  <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)', mt: 1 }}>
                    Return on Ad Spend
                  </Typography>
                </Box>
                <Box sx={{ backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 2, p: 1.5 }}>
                  <People sx={{ fontSize: 32, color: 'white' }} />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Channel Performance */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>Hiệu Suất Theo Kênh</Typography>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={metrics.channelPerformance}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="channel" />
              <YAxis yAxisId="left" orientation="left" stroke="#1976d2" />
              <YAxis yAxisId="right" orientation="right" stroke="#2e7d32" />
              <Tooltip formatter={(value: number, name: string) => name === 'revenue' ? fmt(value) : value} />
              <Legend />
              <Bar yAxisId="left" dataKey="conversions" fill="#1976d2" name="Chuyển đổi" />
              <Bar yAxisId="right" dataKey="revenue" fill="#2e7d32" name="Doanh thu" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </Box>
  );
};

export default MarketingDashboard;

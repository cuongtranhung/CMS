import React from 'react';
import { Box, Card, CardContent, Typography, Grid } from '@mui/material';
import { FunnelChart, Funnel, LabelList, ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';

const MarketingAnalytics: React.FC = () => {
  const funnelData = [
    { name: 'Tiếp cận', value: 10000 },
    { name: 'Nhấp chuột', value: 3500 },
    { name: 'Xem trang', value: 2100 },
    { name: 'Thêm giỏ hàng', value: 850 },
    { name: 'Thanh toán', value: 420 },
  ];

  const journeyData = [
    { name: 'Social Media', value: 35 },
    { name: 'Email', value: 25 },
    { name: 'Tìm kiếm', value: 20 },
    { name: 'Trực tiếp', value: 15 },
    { name: 'Giới thiệu', value: 5 },
  ];

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  const fmt = (val: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Phân Tích Marketing</Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6">ROI</Typography>
              <Typography variant="h3" color="primary">285%</Typography>
              <Typography variant="body2" color="textSecondary">Return on Investment</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6">CAC</Typography>
              <Typography variant="h3" color="primary">{fmt(75000)}</Typography>
              <Typography variant="body2" color="textSecondary">Customer Acquisition Cost</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6">LTV</Typography>
              <Typography variant="h3" color="primary">{fmt(2450000)}</Typography>
              <Typography variant="body2" color="textSecondary">Lifetime Value</Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={7}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Phễu Chuyển Đổi</Typography>
              <ResponsiveContainer width="100%" height={300}>
                <FunnelChart>
                  <Tooltip />
                  <Funnel dataKey="value" data={funnelData} isAnimationActive>
                    <LabelList position="right" fill="#000" stroke="none" dataKey="name" />
                  </Funnel>
                </FunnelChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={5}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Hành Trình Khách Hàng</Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={journeyData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                    {journeyData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default MarketingAnalytics;

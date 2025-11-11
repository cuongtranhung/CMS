import React from 'react';
import { Box, Card, CardContent, Typography, Grid } from '@mui/material';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

const BookingMetrics: React.FC = () => {
  const data = [
    { name: 'Đã xác nhận', value: 856 },
    { name: 'Đã hủy', value: 102 },
    { name: 'No-show', value: 43 },
  ];
  const COLORS = ['#4caf50', '#f44336', '#ff9800'];

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Chỉ Số Đặt Sân</Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6">Tỷ Lệ Chuyển Đổi</Typography>
              <Typography variant="h3" color="primary">72.5%</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6">Giá Trị TB/Đặt Sân</Typography>
              <Typography variant="h3" color="primary">450,000đ</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Phân Bố Trạng Thái</Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                    {data.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index]} />)}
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

export default BookingMetrics;

import React from 'react';
import { Box, Card, CardContent, Typography, Grid, Alert } from '@mui/material';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const PredictiveAnalytics: React.FC = () => {
  const forecast = [
    { month: 'T1/2025', predicted: 450, actual: 420 },
    { month: 'T2/2025', predicted: 480, actual: 465 },
    { month: 'T3/2025', predicted: 520, actual: null },
    { month: 'T4/2025', predicted: 550, actual: null },
  ];

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Phân Tích Dự Đoán</Typography>
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Alert severity="info">
            Dựa trên dữ liệu lịch sử và xu hướng, hệ thống dự đoán nhu cầu đặt sân và đưa ra khuyến nghị giá.
          </Alert>
        </Grid>
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Dự Báo Nhu Cầu</Typography>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={forecast}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="actual" stroke="#1976d2" name="Thực tế" />
                  <Line type="monotone" dataKey="predicted" stroke="#ff9800" strokeDasharray="5 5" name="Dự đoán" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Khuyến Nghị Giá</Typography>
              <Typography>Sân A: Tăng giá 10% vào giờ cao điểm cuối tuần</Typography>
              <Typography>Sân B: Giảm giá 15% vào buổi sáng T2-T5</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Dự Báo Doanh Thu</Typography>
              <Typography variant="h4" color="primary">1.25 tỷđ</Typography>
              <Typography color="textSecondary">Quý 1/2025 (Độ tin cậy: 87%)</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default PredictiveAnalytics;

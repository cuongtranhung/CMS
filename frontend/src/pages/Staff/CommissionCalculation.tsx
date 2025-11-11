import React, { useState } from 'react';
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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
} from '@mui/material';
import { payrollService } from '../../services/staffService';

const CommissionCalculation: React.FC = () => {
  const [period, setPeriod] = useState(new Date().toISOString().slice(0, 7));
  const [commission, setCommission] = useState<any>(null);

  const mockData = {
    totalRevenue: 50000000,
    commissionRate: 2,
    commission: 1000000,
    breakdown: [
      { bookingId: 'BK001', amount: 500000, commission: 10000 },
      { bookingId: 'BK002', amount: 1200000, commission: 24000 },
      { bookingId: 'BK003', amount: 800000, commission: 16000 },
    ],
  };

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" sx={{ mb: 3 }}>
        Tính hoa hồng
      </Typography>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={4}>
              <Typography color="textSecondary">Tổng doanh thu</Typography>
              <Typography variant="h5" fontWeight="bold">
                {mockData.totalRevenue.toLocaleString('vi-VN')}đ
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography color="textSecondary">Tỷ lệ hoa hồng</Typography>
              <Typography variant="h5" fontWeight="bold" color="primary">
                {mockData.commissionRate}%
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography color="textSecondary">Hoa hồng</Typography>
              <Typography variant="h5" fontWeight="bold" color="success.main">
                {mockData.commission.toLocaleString('vi-VN')}đ
              </Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Typography variant="h6" fontWeight="bold" gutterBottom>
            Chi tiết bookings
          </Typography>
          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Mã booking</TableCell>
                  <TableCell align="right">Doanh thu</TableCell>
                  <TableCell align="right">Hoa hồng (2%)</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {mockData.breakdown.map((item) => (
                  <TableRow key={item.bookingId}>
                    <TableCell>{item.bookingId}</TableCell>
                    <TableCell align="right">{item.amount.toLocaleString('vi-VN')}đ</TableCell>
                    <TableCell align="right">
                      <Chip label={`${item.commission.toLocaleString('vi-VN')}đ`} color="success" size="small" />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  );
};

export default CommissionCalculation;

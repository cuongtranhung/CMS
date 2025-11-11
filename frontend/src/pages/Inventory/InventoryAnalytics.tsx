import React from 'react';
import { Box, Card, CardContent, Grid, Typography, Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import { TrendingUp, AttachMoney, Loop } from '@mui/icons-material';

const InventoryAnalytics: React.FC = () => {
  const stats = {
    rentalRevenue: 65200000,
    salesRevenue: 33100000,
    totalRevenue: 98300000,
    turnoverRate: 2.3,
    profitMargin: 35,
  };

  const topRented = [
    { name: 'Vợt Yonex Astrox 99', count: 156, revenue: 7800000 },
    { name: 'Giày Mizuno Wave Fang', count: 98, revenue: 7840000 },
  ];

  const topSold = [
    { name: 'Bóng Yonex AS-50', qty: 245, revenue: 29400000 },
    { name: 'Áo Yonex Pro', qty: 87, revenue: 39150000 },
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 'bold' }}>Báo cáo & Phân tích</Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <AttachMoney /> Doanh thu thuê
              </Typography>
              <Typography variant="h5" fontWeight="bold" color="primary">{stats.rentalRevenue.toLocaleString()}đ</Typography>
              <Typography variant="body2">66% tổng doanh thu</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <AttachMoney /> Doanh thu bán
              </Typography>
              <Typography variant="h5" fontWeight="bold" color="success.main">{stats.salesRevenue.toLocaleString()}đ</Typography>
              <Typography variant="body2">34% tổng doanh thu</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Loop /> Vòng quay kho
              </Typography>
              <Typography variant="h5" fontWeight="bold">{stats.turnoverRate} tháng</Typography>
              <Typography variant="body2">Hiệu suất tốt</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <TrendingUp /> Top thiết bị cho thuê
              </Typography>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Thiết bị</TableCell>
                    <TableCell align="right">Lượt thuê</TableCell>
                    <TableCell align="right">Doanh thu</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {topRented.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell>{item.name}</TableCell>
                      <TableCell align="right"><strong>{item.count}</strong></TableCell>
                      <TableCell align="right">{item.revenue.toLocaleString()}đ</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <TrendingUp /> Top sản phẩm bán chạy
              </Typography>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Sản phẩm</TableCell>
                    <TableCell align="right">Đã bán</TableCell>
                    <TableCell align="right">Doanh thu</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {topSold.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell>{item.name}</TableCell>
                      <TableCell align="right"><strong>{item.qty}</strong></TableCell>
                      <TableCell align="right">{item.revenue.toLocaleString()}đ</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default InventoryAnalytics;

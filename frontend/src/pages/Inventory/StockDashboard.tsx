import React from 'react';
import { Box, Card, CardContent, Grid, Typography, LinearProgress, Chip, Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import { Warning, TrendingUp, Inventory } from '@mui/icons-material';

const StockDashboard: React.FC = () => {
  const stats = { totalValue: 125500000, lowStock: 12, outOfStock: 8, turnover: 2.3 };
  const alerts = [
    { item: 'Vợt Yonex Astrox 99', current: 2, min: 5, status: 'low' },
    { item: 'Bóng Yonex AS-50', current: 0, min: 20, status: 'out' },
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 'bold' }}>Tổng quan tồn kho</Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary">Giá trị tồn kho</Typography>
              <Typography variant="h5" fontWeight="bold">{stats.totalValue.toLocaleString()}đ</Typography>
              <Chip label="+12%" color="success" size="small" icon={<TrendingUp />} sx={{ mt: 1 }} />
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary">Sắp hết hàng</Typography>
              <Typography variant="h5" fontWeight="bold" color="warning.main">{stats.lowStock}</Typography>
              <Typography variant="body2">Cần đặt hàng sớm</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary">Hết hàng</Typography>
              <Typography variant="h5" fontWeight="bold" color="error.main">{stats.outOfStock}</Typography>
              <Typography variant="body2">Cần nhập gấp</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary">Vòng quay kho</Typography>
              <Typography variant="h5" fontWeight="bold">{stats.turnover} tháng</Typography>
              <Typography variant="body2">Hiệu suất tốt</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Warning color="error" /> Cảnh báo tồn kho
              </Typography>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Thiết bị</TableCell>
                    <TableCell>Tồn hiện tại</TableCell>
                    <TableCell>Tồn tối thiểu</TableCell>
                    <TableCell>Trạng thái</TableCell>
                    <TableCell>Độ ưu tiên</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {alerts.map((alert, index) => (
                    <TableRow key={index}>
                      <TableCell>{alert.item}</TableCell>
                      <TableCell>{alert.current}</TableCell>
                      <TableCell>{alert.min}</TableCell>
                      <TableCell>
                        <Chip label={alert.status === 'out' ? 'Hết hàng' : 'Sắp hết'} color={alert.status === 'out' ? 'error' : 'warning'} size="small" />
                      </TableCell>
                      <TableCell>
                        <LinearProgress variant="determinate" value={alert.status === 'out' ? 100 : 70} color={alert.status === 'out' ? 'error' : 'warning'} />
                      </TableCell>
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

export default StockDashboard;

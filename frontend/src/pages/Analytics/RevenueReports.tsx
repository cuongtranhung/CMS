import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
} from '@mui/material';
import { Download, Print } from '@mui/icons-material';
import analyticsService, { RevenueBreakdown } from '../../services/analyticsService';

const RevenueReports: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<RevenueBreakdown | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError(null);

    try {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(endDate.getDate() - 30);

      const dateRange = {
        start: startDate.toISOString(),
        end: endDate.toISOString(),
      };

      const breakdown = await analyticsService.getRevenueBreakdown('venue-1', dateRange);
      setData(breakdown);
    } catch (err: any) {
      setError(err.message || 'Không thể tải dữ liệu');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(value);
  };

  const handleExport = async () => {
    try {
      const blob = await analyticsService.exportReport('revenue', 'excel', {
        venueId: 'venue-1',
        start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        end: new Date().toISOString(),
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `bao-cao-doanh-thu-${Date.now()}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  if (!data) {
    return <Alert severity="info">Không có dữ liệu</Alert>;
  }

  const totalRevenue = data.bySource.reduce((sum, item) => sum + item.value, 0);

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" gutterBottom>
            Báo Cáo Doanh Thu Chi Tiết
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Phân tích doanh thu theo nguồn, phương thức và thời gian
          </Typography>
        </Box>
        <Box display="flex" gap={2}>
          <Button variant="outlined" startIcon={<Print />}>
            In Báo Cáo
          </Button>
          <Button variant="contained" startIcon={<Download />} onClick={handleExport}>
            Xuất Excel
          </Button>
        </Box>
      </Box>

      {/* Total Revenue */}
      <Card sx={{ mb: 3, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
        <CardContent>
          <Typography variant="h6" color="white" gutterBottom>
            Tổng Doanh Thu (30 ngày)
          </Typography>
          <Typography variant="h3" color="white">
            {formatCurrency(totalRevenue)}
          </Typography>
        </CardContent>
      </Card>

      {/* Revenue by Source */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Doanh Thu Theo Nguồn
              </Typography>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Nguồn</TableCell>
                      <TableCell align="right">Doanh Thu</TableCell>
                      <TableCell align="right">Tỷ Lệ</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {data.bySource.map((item) => (
                      <TableRow key={item.name}>
                        <TableCell>{item.name}</TableCell>
                        <TableCell align="right">{formatCurrency(item.value)}</TableCell>
                        <TableCell align="right">
                          <Chip label={`${item.percentage.toFixed(1)}%`} size="small" color="primary" />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Doanh Thu Theo Phương Thức
              </Typography>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Phương Thức</TableCell>
                      <TableCell align="right">Doanh Thu</TableCell>
                      <TableCell align="right">Tỷ Lệ</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {data.byPaymentMethod.map((item) => (
                      <TableRow key={item.name}>
                        <TableCell>{item.name}</TableCell>
                        <TableCell align="right">{formatCurrency(item.value)}</TableCell>
                        <TableCell align="right">
                          <Chip label={`${item.percentage.toFixed(1)}%`} size="small" color="secondary" />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Revenue by Time Slot */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Doanh Thu Theo Khung Giờ
          </Typography>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Khung Giờ</TableCell>
                  <TableCell align="right">Doanh Thu</TableCell>
                  <TableCell align="right">% Tổng</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {data.byTimeSlot.map((item) => {
                  const percentage = (item.revenue / totalRevenue) * 100;
                  return (
                    <TableRow key={item.hour}>
                      <TableCell>{`${item.hour}:00 - ${item.hour + 1}:00`}</TableCell>
                      <TableCell align="right">{formatCurrency(item.revenue)}</TableCell>
                      <TableCell align="right">{percentage.toFixed(1)}%</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Revenue by Day of Week */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Doanh Thu Theo Ngày Trong Tuần
          </Typography>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Ngày</TableCell>
                  <TableCell align="right">Doanh Thu</TableCell>
                  <TableCell align="right">% Tổng</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {data.byDayOfWeek.map((item) => {
                  const percentage = (item.revenue / totalRevenue) * 100;
                  return (
                    <TableRow key={item.day}>
                      <TableCell>{item.day}</TableCell>
                      <TableCell align="right">{formatCurrency(item.revenue)}</TableCell>
                      <TableCell align="right">{percentage.toFixed(1)}%</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  );
};

export default RevenueReports;

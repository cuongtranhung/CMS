import React, { useState, useEffect } from 'react';
import { Box, Card, CardContent, Typography, CircularProgress, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, ToggleButtonGroup, ToggleButton } from '@mui/material';
import analyticsService, { AgingReport } from '../../services/analyticsService';

const AgingReports: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [type, setType] = useState<'ar' | 'ap'>('ar');
  const [data, setData] = useState<AgingReport[]>([]);

  useEffect(() => {
    analyticsService.getAgingReports('venue-1', type).then(setData).finally(() => setLoading(false));
  }, [type]);

  if (loading) return <Box display="flex" justifyContent="center" p={4}><CircularProgress /></Box>;

  const fmt = (val: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Báo Cáo Công Nợ</Typography>
        <ToggleButtonGroup value={type} exclusive onChange={(e, val) => val && setType(val)}>
          <ToggleButton value="ar">Phải Thu</ToggleButton>
          <ToggleButton value="ap">Phải Trả</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      <Card>
        <CardContent>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Khách Hàng</TableCell>
                  <TableCell align="right">Tổng</TableCell>
                  <TableCell align="right">Hiện Tại</TableCell>
                  <TableCell align="right">1-30 ngày</TableCell>
                  <TableCell align="right">31-60 ngày</TableCell>
                  <TableCell align="right">61-90 ngày</TableCell>
                  <TableCell align="right">&gt;90 ngày</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {data.map((row) => (
                  <TableRow key={row.customerId}>
                    <TableCell>{row.customerName}</TableCell>
                    <TableCell align="right"><strong>{fmt(row.totalAmount)}</strong></TableCell>
                    <TableCell align="right">{fmt(row.current)}</TableCell>
                    <TableCell align="right">{fmt(row.days30)}</TableCell>
                    <TableCell align="right" sx={{ backgroundColor: row.days60 > 0 ? '#fff3e0' : 'transparent' }}>{fmt(row.days60)}</TableCell>
                    <TableCell align="right" sx={{ backgroundColor: row.days90 > 0 ? '#ffe0b2' : 'transparent' }}>{fmt(row.days90)}</TableCell>
                    <TableCell align="right" sx={{ backgroundColor: row.days90Plus > 0 ? '#ffccbc' : 'transparent' }}>{fmt(row.days90Plus)}</TableCell>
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

export default AgingReports;

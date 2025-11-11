import React, { useState, useEffect } from 'react';
import { Box, Card, CardContent, Typography, CircularProgress, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Divider } from '@mui/material';
import analyticsService, { ProfitLossStatement } from '../../services/analyticsService';

const ProfitLoss: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<ProfitLossStatement | null>(null);

  useEffect(() => {
    analyticsService.getProfitLoss('venue-1', '2024-12').then(setData).finally(() => setLoading(false));
  }, []);

  if (loading) return <Box display="flex" justifyContent="center" p={4}><CircularProgress /></Box>;
  if (!data) return <Typography>Không có dữ liệu</Typography>;

  const formatCurrency = (val: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Báo Cáo Lãi/Lỗ</Typography>
      <Card>
        <CardContent>
          <TableContainer>
            <Table>
              <TableBody>
                <TableRow><TableCell colSpan={2}><Typography variant="h6">DOANH THU</Typography></TableCell></TableRow>
                <TableRow><TableCell sx={{ pl: 4 }}>Đặt sân</TableCell><TableCell align="right">{formatCurrency(data.revenue.courtBookings)}</TableCell></TableRow>
                <TableRow><TableCell sx={{ pl: 4 }}>Hội viên</TableCell><TableCell align="right">{formatCurrency(data.revenue.memberships)}</TableCell></TableRow>
                <TableRow><TableCell sx={{ pl: 4 }}>Thuê thiết bị</TableCell><TableCell align="right">{formatCurrency(data.revenue.equipmentRental)}</TableCell></TableRow>
                <TableRow><TableCell sx={{ pl: 4 }}>Khác</TableCell><TableCell align="right">{formatCurrency(data.revenue.other)}</TableCell></TableRow>
                <TableRow sx={{ backgroundColor: '#f5f5f5' }}><TableCell><strong>Tổng Doanh Thu</strong></TableCell><TableCell align="right"><strong>{formatCurrency(data.revenue.total)}</strong></TableCell></TableRow>

                <TableRow><TableCell colSpan={2} sx={{ pt: 3 }}><Typography variant="h6">GIÁ VỐN HÀNG BÁN (COGS)</Typography></TableCell></TableRow>
                <TableRow><TableCell sx={{ pl: 4 }}>Lương nhân viên</TableCell><TableCell align="right">{formatCurrency(data.cogs.staffSalaries)}</TableCell></TableRow>
                <TableRow><TableCell sx={{ pl: 4 }}>Điện nước</TableCell><TableCell align="right">{formatCurrency(data.cogs.utilities)}</TableCell></TableRow>
                <TableRow><TableCell sx={{ pl: 4 }}>Bảo trì</TableCell><TableCell align="right">{formatCurrency(data.cogs.maintenance)}</TableCell></TableRow>
                <TableRow><TableCell sx={{ pl: 4 }}>Khác</TableCell><TableCell align="right">{formatCurrency(data.cogs.other)}</TableCell></TableRow>
                <TableRow sx={{ backgroundColor: '#f5f5f5' }}><TableCell><strong>Tổng COGS</strong></TableCell><TableCell align="right"><strong>{formatCurrency(data.cogs.total)}</strong></TableCell></TableRow>

                <TableRow sx={{ backgroundColor: '#e3f2fd' }}><TableCell><strong>LỢI NHUẬN GỘP</strong></TableCell><TableCell align="right"><strong>{formatCurrency(data.grossProfit)}</strong></TableCell></TableRow>

                <TableRow><TableCell colSpan={2} sx={{ pt: 3 }}><Typography variant="h6">CHI PHÍ HOẠT ĐỘNG</Typography></TableCell></TableRow>
                <TableRow><TableCell sx={{ pl: 4 }}>Marketing</TableCell><TableCell align="right">{formatCurrency(data.operatingExpenses.marketing)}</TableCell></TableRow>
                <TableRow><TableCell sx={{ pl: 4 }}>Hành chính</TableCell><TableCell align="right">{formatCurrency(data.operatingExpenses.administrative)}</TableCell></TableRow>
                <TableRow><TableCell sx={{ pl: 4 }}>Khấu hao</TableCell><TableCell align="right">{formatCurrency(data.operatingExpenses.depreciation)}</TableCell></TableRow>
                <TableRow><TableCell sx={{ pl: 4 }}>Khác</TableCell><TableCell align="right">{formatCurrency(data.operatingExpenses.other)}</TableCell></TableRow>
                <TableRow sx={{ backgroundColor: '#f5f5f5' }}><TableCell><strong>Tổng Chi Phí</strong></TableCell><TableCell align="right"><strong>{formatCurrency(data.operatingExpenses.total)}</strong></TableCell></TableRow>

                <TableRow sx={{ backgroundColor: '#fff3e0' }}><TableCell><strong>EBITDA</strong></TableCell><TableCell align="right"><strong>{formatCurrency(data.ebitda)}</strong></TableCell></TableRow>
                <TableRow><TableCell>Lãi vay & Thuế</TableCell><TableCell align="right">{formatCurrency(data.interestTax)}</TableCell></TableRow>
                <TableRow sx={{ backgroundColor: data.netProfit >= 0 ? '#c8e6c9' : '#ffcdd2' }}><TableCell><strong>LỢI NHUẬN RÒNG</strong></TableCell><TableCell align="right"><strong>{formatCurrency(data.netProfit)}</strong></TableCell></TableRow>
                <TableRow><TableCell><strong>Tỷ Suất Lợi Nhuận</strong></TableCell><TableCell align="right"><strong>{data.profitMargin.toFixed(1)}%</strong></TableCell></TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  );
};

export default ProfitLoss;

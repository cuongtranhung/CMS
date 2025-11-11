import React, { useState, useEffect } from 'react';
import { Box, Card, CardContent, Typography, CircularProgress, Table, TableBody, TableCell, TableContainer, TableRow } from '@mui/material';
import analyticsService, { CashFlowStatement } from '../../services/analyticsService';

const CashFlow: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<CashFlowStatement | null>(null);

  useEffect(() => {
    analyticsService.getCashFlow('venue-1', '2024-12').then(setData).finally(() => setLoading(false));
  }, []);

  if (loading) return <Box display="flex" justifyContent="center" p={4}><CircularProgress /></Box>;
  if (!data) return null;

  const fmt = (val: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Báo Cáo Lưu Chuyển Tiền Tệ</Typography>
      <Card>
        <CardContent>
          <TableContainer>
            <Table>
              <TableBody>
                <TableRow><TableCell colSpan={2}><Typography variant="h6">HOẠT ĐỘNG KINH DOANH</Typography></TableCell></TableRow>
                <TableRow><TableCell sx={{ pl: 4 }}>Thu nhập ròng</TableCell><TableCell align="right">{fmt(data.operating.netIncome)}</TableCell></TableRow>
                <TableRow><TableCell sx={{ pl: 4 }}>Khấu hao</TableCell><TableCell align="right">{fmt(data.operating.depreciation)}</TableCell></TableRow>
                <TableRow><TableCell sx={{ pl: 4 }}>Thay đổi khoản phải thu</TableCell><TableCell align="right">{fmt(data.operating.accountsReceivable)}</TableCell></TableRow>
                <TableRow><TableCell sx={{ pl: 4 }}>Thay đổi khoản phải trả</TableCell><TableCell align="right">{fmt(data.operating.accountsPayable)}</TableCell></TableRow>
                <TableRow sx={{ backgroundColor: '#f5f5f5' }}><TableCell><strong>Tổng</strong></TableCell><TableCell align="right"><strong>{fmt(data.operating.total)}</strong></TableCell></TableRow>

                <TableRow><TableCell colSpan={2} sx={{ pt: 3 }}><Typography variant="h6">HOẠT ĐỘNG ĐẦU TƯ</Typography></TableCell></TableRow>
                <TableRow><TableCell sx={{ pl: 4 }}>Mua thiết bị</TableCell><TableCell align="right">{fmt(data.investing.equipmentPurchases)}</TableCell></TableRow>
                <TableRow><TableCell sx={{ pl: 4 }}>Cải tạo cơ sở</TableCell><TableCell align="right">{fmt(data.investing.facilityImprovements)}</TableCell></TableRow>
                <TableRow sx={{ backgroundColor: '#f5f5f5' }}><TableCell><strong>Tổng</strong></TableCell><TableCell align="right"><strong>{fmt(data.investing.total)}</strong></TableCell></TableRow>

                <TableRow><TableCell colSpan={2} sx={{ pt: 3 }}><Typography variant="h6">HOẠT ĐỘNG TÀI CHÍNH</Typography></TableCell></TableRow>
                <TableRow><TableCell sx={{ pl: 4 }}>Vay mới</TableCell><TableCell align="right">{fmt(data.financing.loanProceeds)}</TableCell></TableRow>
                <TableRow><TableCell sx={{ pl: 4 }}>Trả nợ</TableCell><TableCell align="right">{fmt(data.financing.loanRepayments)}</TableCell></TableRow>
                <TableRow><TableCell sx={{ pl: 4 }}>Cổ tức</TableCell><TableCell align="right">{fmt(data.financing.dividends)}</TableCell></TableRow>
                <TableRow sx={{ backgroundColor: '#f5f5f5' }}><TableCell><strong>Tổng</strong></TableCell><TableCell align="right"><strong>{fmt(data.financing.total)}</strong></TableCell></TableRow>

                <TableRow sx={{ backgroundColor: '#e3f2fd' }}><TableCell><strong>Lưu Chuyển Tiền Ròng</strong></TableCell><TableCell align="right"><strong>{fmt(data.netCashFlow)}</strong></TableCell></TableRow>
                <TableRow><TableCell>Số dư đầu kỳ</TableCell><TableCell align="right">{fmt(data.openingBalance)}</TableCell></TableRow>
                <TableRow sx={{ backgroundColor: '#c8e6c9' }}><TableCell><strong>Số Dư Cuối Kỳ</strong></TableCell><TableCell align="right"><strong>{fmt(data.closingBalance)}</strong></TableCell></TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  );
};

export default CashFlow;

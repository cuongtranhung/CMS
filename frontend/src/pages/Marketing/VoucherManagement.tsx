import React, { useState, useEffect } from 'react';
import { Box, Card, CardContent, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, Button, IconButton } from '@mui/material';
import { Add, Edit, Delete } from '@mui/icons-material';
import marketingService, { Voucher } from '../../services/marketingService';

const VoucherManagement: React.FC = () => {
  const [vouchers, setVouchers] = useState<Voucher[]>([]);

  useEffect(() => {
    marketingService.getVouchers('venue-1').then(setVouchers);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'success';
      case 'inactive': return 'default';
      case 'expired': return 'error';
      default: return 'default';
    }
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Quản Lý Voucher</Typography>
        <Button variant="contained" startIcon={<Add />}>Tạo Voucher</Button>
      </Box>

      <Card>
        <CardContent>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Mã</TableCell>
                  <TableCell>Tên</TableCell>
                  <TableCell>Loại</TableCell>
                  <TableCell align="right">Giá Trị</TableCell>
                  <TableCell align="right">Đã Dùng/Tổng</TableCell>
                  <TableCell>Hạn Sử Dụng</TableCell>
                  <TableCell>Trạng Thái</TableCell>
                  <TableCell align="right">Hành Động</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {vouchers.map((voucher) => (
                  <TableRow key={voucher.id}>
                    <TableCell><strong>{voucher.code}</strong></TableCell>
                    <TableCell>{voucher.name}</TableCell>
                    <TableCell>
                      <Chip label={voucher.type === 'percentage' ? 'Phần trăm' : voucher.type === 'fixed' ? 'Cố định' : 'Giờ miễn phí'} size="small" />
                    </TableCell>
                    <TableCell align="right">{voucher.type === 'percentage' ? `${voucher.value}%` : `${voucher.value.toLocaleString('vi-VN')}đ`}</TableCell>
                    <TableCell align="right">{voucher.usedCount}/{voucher.usageLimit}</TableCell>
                    <TableCell>{new Date(voucher.validTo).toLocaleDateString('vi-VN')}</TableCell>
                    <TableCell><Chip label={voucher.status} color={getStatusColor(voucher.status)} size="small" /></TableCell>
                    <TableCell align="right">
                      <IconButton size="small"><Edit /></IconButton>
                      <IconButton size="small" color="error"><Delete /></IconButton>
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

export default VoucherManagement;

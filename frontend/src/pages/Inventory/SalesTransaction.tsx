import React from 'react';
import { Box, Card, CardContent, Typography, Table, TableBody, TableCell, TableHead, TableRow, Chip, Button } from '@mui/material';
import { Print, Receipt } from '@mui/icons-material';

const SalesTransaction: React.FC = () => {
  const transaction = {
    id: 'INV-2024-001',
    date: '10/11/2024 15:30',
    customer: 'Nguyễn Văn A',
    items: [
      { name: 'Vợt Yonex Astrox 99', qty: 1, price: 3500000 },
      { name: 'Áo Yonex Pro', qty: 2, price: 450000 },
    ],
    subtotal: 4400000,
    tax: 440000,
    total: 4840000,
    paymentMethod: 'Tiền mặt',
    status: 'paid'
  };

  return (
    <Box sx={{ p: 3, maxWidth: 800, mx: 'auto' }}>
      <Card>
        <CardContent>
          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <Typography variant="h4" gutterBottom>HÓA ĐƠN BÁN HÀNG</Typography>
            <Typography variant="h6">Cụm sân Pickleball 911SD</Typography>
            <Typography variant="body2">Địa chỉ: Hà Nội</Typography>
            <Typography variant="body2">SĐT: 0123456789</Typography>
          </Box>
          <Box sx={{ mb: 2 }}>
            <Typography>Số hóa đơn: <strong>{transaction.id}</strong></Typography>
            <Typography>Ngày: <strong>{transaction.date}</strong></Typography>
            <Typography>Khách hàng: <strong>{transaction.customer}</strong></Typography>
          </Box>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Sản phẩm</TableCell>
                <TableCell align="center">SL</TableCell>
                <TableCell align="right">Đơn giá</TableCell>
                <TableCell align="right">Thành tiền</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {transaction.items.map((item, index) => (
                <TableRow key={index}>
                  <TableCell>{item.name}</TableCell>
                  <TableCell align="center">{item.qty}</TableCell>
                  <TableCell align="right">{item.price.toLocaleString()}đ</TableCell>
                  <TableCell align="right">{(item.price * item.qty).toLocaleString()}đ</TableCell>
                </TableRow>
              ))}
              <TableRow>
                <TableCell colSpan={3} align="right"><strong>Tạm tính:</strong></TableCell>
                <TableCell align="right"><strong>{transaction.subtotal.toLocaleString()}đ</strong></TableCell>
              </TableRow>
              <TableRow>
                <TableCell colSpan={3} align="right">VAT (10%):</TableCell>
                <TableCell align="right">{transaction.tax.toLocaleString()}đ</TableCell>
              </TableRow>
              <TableRow>
                <TableCell colSpan={3} align="right"><Typography variant="h6">Tổng cộng:</Typography></TableCell>
                <TableCell align="right"><Typography variant="h6" color="primary">{transaction.total.toLocaleString()}đ</Typography></TableCell>
              </TableRow>
            </TableBody>
          </Table>
          <Box sx={{ mt: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box>
              <Typography>Phương thức: <strong>{transaction.paymentMethod}</strong></Typography>
              <Chip label="Đã thanh toán" color="success" size="small" sx={{ mt: 1 }} />
            </Box>
            <Box>
              <Button variant="outlined" startIcon={<Print />} sx={{ mr: 1 }}>In</Button>
              <Button variant="outlined" startIcon={<Receipt />}>Gửi email</Button>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default SalesTransaction;

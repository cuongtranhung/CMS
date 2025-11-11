import React, { useState } from 'react';
import { Box, Card, CardContent, Grid, TextField, Button, Typography, Table, TableBody, TableCell, TableHead, TableRow, IconButton } from '@mui/material';
import { Add, Delete, Save } from '@mui/icons-material';

const PurchaseOrder: React.FC = () => {
  const [vendor, setVendor] = useState({ name: '', phone: '' });
  const [items, setItems] = useState<any[]>([]);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const tax = subtotal * 0.1;

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 'bold' }}>Tạo đơn đặt hàng</Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Grid container spacing={2}>
                <Grid item xs={6}><TextField fullWidth label="Nhà cung cấp" value={vendor.name} onChange={(e) => setVendor({...vendor, name: e.target.value})} /></Grid>
                <Grid item xs={6}><TextField fullWidth label="SĐT" value={vendor.phone} onChange={(e) => setVendor({...vendor, phone: e.target.value})} /></Grid>
              </Grid>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <Button startIcon={<Add />} onClick={() => setItems([...items, { name: '', qty: 1, price: 0 }])}>Thêm sản phẩm</Button>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Sản phẩm</TableCell>
                    <TableCell>SL</TableCell>
                    <TableCell>Đơn giá</TableCell>
                    <TableCell>Thành tiền</TableCell>
                    <TableCell></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {items.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell><TextField size="small" fullWidth /></TableCell>
                      <TableCell><TextField type="number" size="small" sx={{ width: 80 }} /></TableCell>
                      <TableCell><TextField type="number" size="small" sx={{ width: 120 }} /></TableCell>
                      <TableCell>{(item.qty * item.price).toLocaleString()}đ</TableCell>
                      <TableCell><IconButton size="small" onClick={() => setItems(items.filter((_, i) => i !== index))}><Delete /></IconButton></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6">Tổng kết</Typography>
              <Typography>Tạm tính: {subtotal.toLocaleString()}đ</Typography>
              <Typography>VAT: {tax.toLocaleString()}đ</Typography>
              <Typography variant="h5">{(subtotal + tax).toLocaleString()}đ</Typography>
              <Button fullWidth variant="contained" startIcon={<Save />} sx={{ mt: 2 }}>Tạo đơn</Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default PurchaseOrder;

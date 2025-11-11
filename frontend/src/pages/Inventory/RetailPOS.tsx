import React, { useState } from 'react';
import { Box, Card, CardContent, Grid, Typography, TextField, Button, Table, TableBody, TableCell, TableHead, TableRow, IconButton, Select, MenuItem, FormControl, InputLabel } from '@mui/material';
import { Add, Delete, Payment, Print } from '@mui/icons-material';

const RetailPOS: React.FC = () => {
  const [cart, setCart] = useState<any[]>([]);
  const [paymentMethod, setPaymentMethod] = useState('cash');

  const products = [
    { id: '1', name: 'Vợt Yonex Astrox 99', price: 3500000, stock: 5 },
    { id: '2', name: 'Áo Yonex Pro', price: 450000, stock: 12 },
    { id: '3', name: 'Bóng Yonex AS-50', price: 120000, stock: 50 },
  ];

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = subtotal * 0.1;
  const total = subtotal + tax;

  const addToCart = (product: any) => {
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      setCart(cart.map(item => item.id === product.id ? {...item, quantity: item.quantity + 1} : item));
    } else {
      setCart([...cart, {...product, quantity: 1}]);
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 'bold' }}>Bán lẻ - POS</Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} md={7}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Sản phẩm</Typography>
              <Grid container spacing={2}>
                {products.map((product) => (
                  <Grid item xs={6} md={4} key={product.id}>
                    <Card sx={{ cursor: 'pointer', '&:hover': { boxShadow: 3 } }} onClick={() => addToCart(product)}>
                      <CardContent>
                        <Typography variant="body1" fontWeight="bold" noWrap>{product.name}</Typography>
                        <Typography variant="h6" color="primary">{product.price.toLocaleString()}đ</Typography>
                        <Typography variant="caption">Tồn: {product.stock}</Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={5}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>Giỏ hàng</Typography>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Sản phẩm</TableCell>
                    <TableCell>SL</TableCell>
                    <TableCell>Giá</TableCell>
                    <TableCell></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {cart.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>{item.name}</TableCell>
                      <TableCell>
                        <TextField type="number" size="small" value={item.quantity} sx={{ width: 60 }} />
                      </TableCell>
                      <TableCell>{(item.price * item.quantity).toLocaleString()}đ</TableCell>
                      <TableCell>
                        <IconButton size="small" onClick={() => setCart(cart.filter(i => i.id !== item.id))}>
                          <Delete />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <Box sx={{ mt: 3, p: 2, bgcolor: 'grey.100', borderRadius: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography>Tạm tính:</Typography>
                  <Typography>{subtotal.toLocaleString()}đ</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography>VAT (10%):</Typography>
                  <Typography>{tax.toLocaleString()}đ</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                  <Typography variant="h6">Tổng cộng:</Typography>
                  <Typography variant="h6" fontWeight="bold">{total.toLocaleString()}đ</Typography>
                </Box>
                <FormControl fullWidth sx={{ mb: 2 }}>
                  <InputLabel>Phương thức thanh toán</InputLabel>
                  <Select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                    <MenuItem value="cash">Tiền mặt</MenuItem>
                    <MenuItem value="card">Thẻ</MenuItem>
                    <MenuItem value="momo">MoMo</MenuItem>
                    <MenuItem value="vnpay">VNPay</MenuItem>
                  </Select>
                </FormControl>
                <Button fullWidth variant="contained" size="large" startIcon={<Payment />} disabled={cart.length === 0}>Thanh toán</Button>
                <Button fullWidth variant="outlined" size="large" startIcon={<Print />} sx={{ mt: 1 }} disabled={cart.length === 0}>In hóa đơn</Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default RetailPOS;

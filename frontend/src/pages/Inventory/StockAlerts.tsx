import React from 'react';
import { Box, Card, CardContent, Grid, Typography, Chip, Button } from '@mui/material';
import { ShoppingCart, Warning } from '@mui/icons-material';

const StockAlerts: React.FC = () => {
  const lowStock = [
    { name: 'Vợt Victor ARS-90K', current: 2, min: 5, action: 'Đặt 10 cái' },
    { name: 'Giày Mizuno Wave Fang', current: 3, min: 8, action: 'Đặt 15 đôi' },
  ];
  const outOfStock = [
    { name: 'Bóng Yonex AS-50', current: 0, min: 20, action: 'Đặt 50 hộp' },
    { name: 'Áo Yonex Pro XL', current: 0, min: 10, action: 'Đặt 20 cái' },
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 'bold' }}>Cảnh báo tồn kho</Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Warning color="warning" /> Sắp hết hàng ({lowStock.length})
              </Typography>
              {lowStock.map((item, index) => (
                <Box key={index} sx={{ p: 2, mb: 1, bgcolor: 'warning.light', borderRadius: 1 }}>
                  <Typography fontWeight="bold">{item.name}</Typography>
                  <Typography variant="body2">Tồn: {item.current} / Tối thiểu: {item.min}</Typography>
                  <Button size="small" variant="contained" startIcon={<ShoppingCart />} sx={{ mt: 1 }}>{item.action}</Button>
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Warning color="error" /> Hết hàng ({outOfStock.length})
              </Typography>
              {outOfStock.map((item, index) => (
                <Box key={index} sx={{ p: 2, mb: 1, bgcolor: 'error.light', borderRadius: 1 }}>
                  <Typography fontWeight="bold">{item.name}</Typography>
                  <Typography variant="body2">Tồn: {item.current} / Tối thiểu: {item.min}</Typography>
                  <Button size="small" variant="contained" color="error" startIcon={<ShoppingCart />} sx={{ mt: 1 }}>{item.action}</Button>
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default StockAlerts;

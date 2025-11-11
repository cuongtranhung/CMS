import React, { useState } from 'react';
import { Box, Card, CardContent, Grid, Button, Typography, Table, TableBody, TableCell, TableHead, TableRow, TextField, Select, MenuItem, FormControl, InputLabel } from '@mui/material';
import { Save, ArrowBack } from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';

const ReturnEquipment: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [items, setItems] = useState([
    { id: '1', name: 'Vợt Yonex', condition: 'good', damageFee: 0 },
    { id: '2', name: 'Giày Mizuno', condition: 'good', damageFee: 0 },
  ]);
  const [lateFee, setLateFee] = useState(0);

  const rentalInfo = { customerName: 'Nguyễn Văn A', totalRental: 200000, totalDeposit: 400000, dueDate: '15/11/2024 18:00' };
  const totalDamageFee = items.reduce((sum, item) => sum + item.damageFee, 0);
  const refundAmount = rentalInfo.totalDeposit - totalDamageFee - lateFee;

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/inventory/rentals')} sx={{ mr: 2 }}>Quay lại</Button>
        <Typography variant="h4" fontWeight="bold">Trả thiết bị</Typography>
      </Box>
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>Thông tin đơn thuê</Typography>
              <Grid container spacing={2}>
                <Grid item xs={6}><Typography>Khách hàng:</Typography><Typography fontWeight="bold">{rentalInfo.customerName}</Typography></Grid>
                <Grid item xs={6}><Typography>Hạn trả:</Typography><Typography fontWeight="bold">{rentalInfo.dueDate}</Typography></Grid>
              </Grid>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Kiểm tra tình trạng</Typography>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Thiết bị</TableCell>
                    <TableCell>Tình trạng</TableCell>
                    <TableCell>Phí hư hỏng</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {items.map((item, index) => (
                    <TableRow key={item.id}>
                      <TableCell>{item.name}</TableCell>
                      <TableCell>
                        <FormControl fullWidth size="small">
                          <Select value={item.condition} onChange={(e) => {
                            const newItems = [...items];
                            newItems[index].condition = e.target.value;
                            setItems(newItems);
                          }}>
                            <MenuItem value="good">Tốt</MenuItem>
                            <MenuItem value="fair">Khá</MenuItem>
                            <MenuItem value="damaged">Hư hỏng</MenuItem>
                          </Select>
                        </FormControl>
                      </TableCell>
                      <TableCell>
                        <TextField type="number" size="small" value={item.damageFee} onChange={(e) => {
                          const newItems = [...items];
                          newItems[index].damageFee = parseInt(e.target.value) || 0;
                          setItems(newItems);
                        }} />
                      </TableCell>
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
              <Typography variant="h6" gutterBottom>Thanh toán</Typography>
              <Box sx={{ mb: 2 }}>
                <Typography>Tiền thuê: {rentalInfo.totalRental.toLocaleString()}đ</Typography>
                <Typography>Đặt cọc: {rentalInfo.totalDeposit.toLocaleString()}đ</Typography>
              </Box>
              <Box sx={{ mb: 2 }}>
                <Typography>Phí trễ hạn</Typography>
                <TextField fullWidth type="number" size="small" value={lateFee} onChange={(e) => setLateFee(parseInt(e.target.value) || 0)} />
              </Box>
              <Box sx={{ mb: 2 }}>
                <Typography>Phí hư hỏng: {totalDamageFee.toLocaleString()}đ</Typography>
              </Box>
              <Box sx={{ mb: 3, p: 2, bgcolor: 'success.light', borderRadius: 1 }}>
                <Typography>Hoàn lại khách</Typography>
                <Typography variant="h4" fontWeight="bold">{refundAmount.toLocaleString()}đ</Typography>
              </Box>
              <Button fullWidth variant="contained" startIcon={<Save />}>Xác nhận trả hàng</Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ReturnEquipment;

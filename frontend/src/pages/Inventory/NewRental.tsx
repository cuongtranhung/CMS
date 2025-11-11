import React, { useState } from 'react';
import { Box, Card, CardContent, Grid, TextField, Button, Typography, Table, TableBody, TableCell, TableHead, TableRow, IconButton, Autocomplete } from '@mui/material';
import { Add, Delete, Save } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { createRental } from '../../services/inventoryService';

const NewRental: React.FC = () => {
  const navigate = useNavigate();
  const [customer, setCustomer] = useState({ name: '', phone: '' });
  const [dueDate, setDueDate] = useState('');
  const [items, setItems] = useState<any[]>([]);
  const [selectedEquipment, setSelectedEquipment] = useState<any>(null);

  const mockEquipment = [
    { id: '1', name: 'Vợt Yonex Nanoray Z-Speed', rentalPrice: 50000, available: 5 },
    { id: '2', name: 'Vợt Victor ARS-90K', rentalPrice: 60000, available: 3 },
  ];

  const handleAddItem = () => {
    if (selectedEquipment) {
      setItems([...items, { ...selectedEquipment, quantity: 1, deposit: selectedEquipment.rentalPrice * 2 }]);
    }
  };

  const totalRental = items.reduce((sum, item) => sum + item.rentalPrice * item.quantity, 0);
  const totalDeposit = items.reduce((sum, item) => sum + item.deposit, 0);

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 'bold' }}>Tạo đơn thuê mới</Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>Thông tin khách hàng</Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <TextField fullWidth label="Tên khách hàng" value={customer.name} onChange={(e) => setCustomer({...customer, name: e.target.value})} />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField fullWidth label="Số điện thoại" value={customer.phone} onChange={(e) => setCustomer({...customer, phone: e.target.value})} />
                </Grid>
              </Grid>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Chọn thiết bị</Typography>
              <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                <Autocomplete fullWidth options={mockEquipment} getOptionLabel={(option) => option.name} onChange={(_, value) => setSelectedEquipment(value)} renderInput={(params) => <TextField {...params} label="Tìm thiết bị" />} />
                <Button variant="contained" startIcon={<Add />} onClick={handleAddItem}>Thêm</Button>
              </Box>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Thiết bị</TableCell>
                    <TableCell>Giá thuê</TableCell>
                    <TableCell>Đặt cọc</TableCell>
                    <TableCell></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {items.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell>{item.name}</TableCell>
                      <TableCell>{item.rentalPrice}đ</TableCell>
                      <TableCell>{item.deposit}đ</TableCell>
                      <TableCell>
                        <IconButton size="small" onClick={() => setItems(items.filter((_, i) => i !== index))}>
                          <Delete />
                        </IconButton>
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
              <Typography variant="h6">Tổng kết</Typography>
              <Typography variant="h5" color="primary">{totalRental}đ</Typography>
              <Typography>Đặt cọc: {totalDeposit}đ</Typography>
              <Button fullWidth variant="contained" startIcon={<Save />}>Tạo đơn</Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default NewRental;

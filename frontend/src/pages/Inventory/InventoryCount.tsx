import React from 'react';
import { Box, Card, CardContent, Typography, Table, TableBody, TableCell, TableHead, TableRow, TextField, Button, Chip } from '@mui/material';
import { Save } from '@mui/icons-material';

const InventoryCount: React.FC = () => {
  const items = [
    { name: 'Vợt Yonex Astrox 99', system: 12, actual: 0 },
    { name: 'Vợt Victor ARS-90K', system: 8, actual: 0 },
    { name: 'Bóng Yonex AS-50', system: 45, actual: 0 },
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 'bold' }}>Kiểm kê tồn kho</Typography>
      <Card>
        <CardContent>
          <Typography variant="body2" gutterBottom>Ngày kiểm kê: {new Date().toLocaleDateString('vi-VN')}</Typography>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Thiết bị</TableCell>
                <TableCell>Tồn hệ thống</TableCell>
                <TableCell>Tồn thực tế</TableCell>
                <TableCell>Chênh lệch</TableCell>
                <TableCell>Ghi chú</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {items.map((item, index) => (
                <TableRow key={index}>
                  <TableCell>{item.name}</TableCell>
                  <TableCell><strong>{item.system}</strong></TableCell>
                  <TableCell><TextField type="number" size="small" sx={{ width: 100 }} /></TableCell>
                  <TableCell><Chip label="0" size="small" /></TableCell>
                  <TableCell><TextField size="small" placeholder="Ghi chú..." /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Button variant="contained" startIcon={<Save />} sx={{ mt: 2 }}>Lưu kết quả kiểm kê</Button>
        </CardContent>
      </Card>
    </Box>
  );
};

export default InventoryCount;

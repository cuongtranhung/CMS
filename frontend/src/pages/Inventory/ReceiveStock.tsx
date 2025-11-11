import React from 'react';
import { Box, Card, CardContent, Typography, Table, TableBody, TableCell, TableHead, TableRow, TextField, Button, Chip } from '@mui/material';
import { CheckCircle } from '@mui/icons-material';

const ReceiveStock: React.FC = () => {
  const po = { id: 'PO-2024-001', vendor: 'Yonex Vietnam', items: [
    { name: 'Vợt Yonex Astrox 99', ordered: 10, received: 0 },
    { name: 'Bóng Yonex AS-50', ordered: 50, received: 0 },
  ]};

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 'bold' }}>Nhập kho - {po.id}</Typography>
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>Nhà cung cấp: {po.vendor}</Typography>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Sản phẩm</TableCell>
                <TableCell>Đã đặt</TableCell>
                <TableCell>Nhận được</TableCell>
                <TableCell>Chênh lệch</TableCell>
                <TableCell>Ghi chú</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {po.items.map((item, index) => (
                <TableRow key={index}>
                  <TableCell>{item.name}</TableCell>
                  <TableCell>{item.ordered}</TableCell>
                  <TableCell><TextField type="number" size="small" defaultValue={item.ordered} sx={{ width: 100 }} /></TableCell>
                  <TableCell><Chip label="0" size="small" /></TableCell>
                  <TableCell><TextField size="small" placeholder="Ghi chú..." /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Button variant="contained" startIcon={<CheckCircle />} sx={{ mt: 2 }}>Xác nhận nhập kho</Button>
        </CardContent>
      </Card>
    </Box>
  );
};

export default ReceiveStock;

import React from 'react';
import { Box, Card, Typography, Table, TableBody, TableCell, TableHead, TableRow, Chip, LinearProgress } from '@mui/material';

const StockList: React.FC = () => {
  const items = [
    { name: 'Vợt Yonex Astrox 99', current: 12, min: 5, max: 50, value: 42000000 },
    { name: 'Vợt Victor ARS-90K', current: 2, min: 5, max: 30, value: 4800000 },
    { name: 'Bóng Yonex AS-50', current: 0, min: 20, max: 100, value: 0 },
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 'bold' }}>Danh sách tồn kho (345 mặt hàng)</Typography>
      <Card>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Thiết bị</TableCell>
              <TableCell>Tồn hiện tại</TableCell>
              <TableCell>Min/Max</TableCell>
              <TableCell>Giá trị</TableCell>
              <TableCell>Trạng thái</TableCell>
              <TableCell>Mức độ</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((item, index) => {
              const percentage = (item.current / item.max) * 100;
              const status = item.current === 0 ? 'out' : item.current <= item.min ? 'low' : 'ok';
              return (
                <TableRow key={index}>
                  <TableCell>{item.name}</TableCell>
                  <TableCell><strong>{item.current}</strong></TableCell>
                  <TableCell>{item.min} / {item.max}</TableCell>
                  <TableCell>{item.value.toLocaleString()}đ</TableCell>
                  <TableCell>
                    <Chip label={status === 'out' ? 'Hết' : status === 'low' ? 'Thấp' : 'OK'} color={status === 'out' ? 'error' : status === 'low' ? 'warning' : 'success'} size="small" />
                  </TableCell>
                  <TableCell sx={{ width: 150 }}>
                    <LinearProgress variant="determinate" value={percentage} color={status === 'out' ? 'error' : status === 'low' ? 'warning' : 'success'} />
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Card>
    </Box>
  );
};

export default StockList;

import React from 'react';
import { Box, Card, Typography, Table, TableBody, TableCell, TableHead, TableRow, Chip, Button } from '@mui/material';
import { Add, Build } from '@mui/icons-material';

const EquipmentMaintenance: React.FC = () => {
  const records = [
    { id: '1', equipment: 'Vợt Yonex Astrox 99 #001', type: 'Thay dây', date: '05/11/2024', cost: 150000, status: 'completed', next: '05/12/2024' },
    { id: '2', equipment: 'Máy phát bóng #02', type: 'Bảo trì định kỳ', date: '10/11/2024', cost: 500000, status: 'in_progress', next: '10/01/2025' },
    { id: '3', equipment: 'Vợt Victor #012', type: 'Sửa chữa', date: '08/11/2024', cost: 200000, status: 'scheduled', next: '-' },
  ];

  const totalCost = 15800000;

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight="bold">Lịch sử bảo trì (124 bản ghi)</Typography>
          <Typography variant="body2" color="textSecondary">Tổng chi phí: {totalCost.toLocaleString()}đ</Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />}>Tạo phiếu bảo trì</Button>
      </Box>
      <Card>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Thiết bị</TableCell>
              <TableCell>Loại</TableCell>
              <TableCell>Ngày thực hiện</TableCell>
              <TableCell>Chi phí</TableCell>
              <TableCell>Trạng thái</TableCell>
              <TableCell>Bảo trì tiếp theo</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {records.map((record) => (
              <TableRow key={record.id}>
                <TableCell><Build fontSize="small" sx={{ mr: 1, verticalAlign: 'middle' }} />{record.equipment}</TableCell>
                <TableCell>{record.type}</TableCell>
                <TableCell>{record.date}</TableCell>
                <TableCell>{record.cost.toLocaleString()}đ</TableCell>
                <TableCell>
                  <Chip
                    label={record.status === 'completed' ? 'Hoàn thành' : record.status === 'in_progress' ? 'Đang thực hiện' : 'Đã lên lịch'}
                    color={record.status === 'completed' ? 'success' : record.status === 'in_progress' ? 'primary' : 'default'}
                    size="small"
                  />
                </TableCell>
                <TableCell>{record.next}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </Box>
  );
};

export default EquipmentMaintenance;

import React from 'react';
import { Box, Card, CardContent, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, Avatar } from '@mui/material';

const StaffPerformance: React.FC = () => {
  const staff = [
    { id: 1, name: 'Nguyễn Văn A', bookings: 245, revenue: 110250000, satisfaction: 4.8, attendance: 98 },
    { id: 2, name: 'Trần Thị B', bookings: 189, revenue: 85050000, satisfaction: 4.6, attendance: 95 },
    { id: 3, name: 'Lê Văn C', bookings: 167, revenue: 75150000, satisfaction: 4.7, attendance: 97 },
  ];

  const fmt = (val: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Hiệu Suất Nhân Viên</Typography>
      <Card>
        <CardContent>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Nhân Viên</TableCell>
                  <TableCell align="right">Đặt Sân</TableCell>
                  <TableCell align="right">Doanh Thu</TableCell>
                  <TableCell align="right">Đánh Giá</TableCell>
                  <TableCell align="right">Chuyên Cần</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {staff.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={1}>
                        <Avatar>{s.name[0]}</Avatar>
                        <Typography>{s.name}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell align="right">{s.bookings}</TableCell>
                    <TableCell align="right">{fmt(s.revenue)}</TableCell>
                    <TableCell align="right"><Chip label={`${s.satisfaction}/5`} color="success" size="small" /></TableCell>
                    <TableCell align="right"><Chip label={`${s.attendance}%`} color={s.attendance >= 95 ? 'success' : 'warning'} size="small" /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  );
};

export default StaffPerformance;

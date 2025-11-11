import React from 'react';
import { Box, Card, CardContent, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, Button, IconButton } from '@mui/material';
import { Add, Edit, Delete, PlayArrow, Pause } from '@mui/icons-material';

const ScheduledReports: React.FC = () => {
  const reports = [
    { id: 1, name: 'Báo cáo doanh thu hàng ngày', frequency: 'Hàng ngày', format: 'Excel', nextRun: '2025-01-11 08:00', active: true },
    { id: 2, name: 'Báo cáo sử dụng sân hàng tuần', frequency: 'Hàng tuần', format: 'PDF', nextRun: '2025-01-13 09:00', active: true },
    { id: 3, name: 'Báo cáo tài chính hàng tháng', frequency: 'Hàng tháng', format: 'Excel', nextRun: '2025-02-01 10:00', active: false },
  ];

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Lập Lịch Báo Cáo</Typography>
        <Button variant="contained" startIcon={<Add />}>Tạo Lịch Mới</Button>
      </Box>
      <Card>
        <CardContent>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Tên Báo Cáo</TableCell>
                  <TableCell>Tần Suất</TableCell>
                  <TableCell>Định Dạng</TableCell>
                  <TableCell>Lần Chạy Tiếp Theo</TableCell>
                  <TableCell>Trạng Thái</TableCell>
                  <TableCell align="right">Hành Động</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {reports.map((report) => (
                  <TableRow key={report.id}>
                    <TableCell>{report.name}</TableCell>
                    <TableCell>{report.frequency}</TableCell>
                    <TableCell><Chip label={report.format} size="small" /></TableCell>
                    <TableCell>{report.nextRun}</TableCell>
                    <TableCell><Chip label={report.active ? 'Đang chạy' : 'Tạm dừng'} color={report.active ? 'success' : 'default'} size="small" /></TableCell>
                    <TableCell align="right">
                      <IconButton size="small">{report.active ? <Pause /> : <PlayArrow />}</IconButton>
                      <IconButton size="small"><Edit /></IconButton>
                      <IconButton size="small" color="error"><Delete /></IconButton>
                    </TableCell>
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

export default ScheduledReports;

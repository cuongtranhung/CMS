import React from 'react';
import { Box, Card, CardContent, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, Button, IconButton, Switch } from '@mui/material';
import { Add, Edit, Delete } from '@mui/icons-material';

const MarketingAutomation: React.FC = () => {
  const automations = [
    { id: 1, name: 'Chào mừng khách hàng mới', trigger: 'Đăng ký tài khoản', actions: 3, active: true, triggered: 234 },
    { id: 2, name: 'Nhắc nhở đặt sân', trigger: 'Không hoạt động 30 ngày', actions: 2, active: true, triggered: 89 },
    { id: 3, name: 'Sinh nhật khách hàng', trigger: 'Ngày sinh nhật', actions: 1, active: false, triggered: 45 },
  ];

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Marketing Automation</Typography>
        <Button variant="contained" startIcon={<Add />}>Tạo Workflow Mới</Button>
      </Box>

      <Card>
        <CardContent>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Tên Workflow</TableCell>
                  <TableCell>Kích Hoạt</TableCell>
                  <TableCell align="center">Số Hành Động</TableCell>
                  <TableCell align="center">Đã Kích Hoạt</TableCell>
                  <TableCell align="center">Trạng Thái</TableCell>
                  <TableCell align="right">Hành Động</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {automations.map((auto) => (
                  <TableRow key={auto.id}>
                    <TableCell><strong>{auto.name}</strong></TableCell>
                    <TableCell><Chip label={auto.trigger} size="small" /></TableCell>
                    <TableCell align="center">{auto.actions}</TableCell>
                    <TableCell align="center">{auto.triggered}</TableCell>
                    <TableCell align="center"><Switch checked={auto.active} /></TableCell>
                    <TableCell align="right">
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

export default MarketingAutomation;

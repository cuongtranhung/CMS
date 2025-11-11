import React from 'react';
import { Box, Card, CardContent, Typography, Grid, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Avatar, Switch, FormControlLabel } from '@mui/material';

const ReferralProgram: React.FC = () => {
  const leaderboard = [
    { id: 1, name: 'Nguyễn Văn A', referrals: 15, revenue: 22500000 },
    { id: 2, name: 'Trần Thị B', referrals: 12, revenue: 18000000 },
    { id: 3, name: 'Lê Văn C', referrals: 10, revenue: 15000000 },
  ];

  const fmt = (val: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Chương Trình Giới Thiệu</Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" variant="body2">Người Giới Thiệu</Typography>
              <Typography variant="h3">89</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" variant="body2">Khách Hàng Mới</Typography>
              <Typography variant="h3">127</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" variant="body2">Giới Thiệu Thành Công</Typography>
              <Typography variant="h3">102</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" variant="body2">Doanh Thu</Typography>
              <Typography variant="h3">{fmt(153000000)}</Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Cấu Hình</Typography>
              <FormControlLabel control={<Switch defaultChecked />} label="Kích hoạt chương trình" />
              <Typography variant="body2" sx={{ mt: 2 }}>Phần thưởng người giới thiệu: <strong>50,000đ</strong></Typography>
              <Typography variant="body2">Phần thưởng khách mới: <strong>30,000đ</strong></Typography>
              <Typography variant="body2">Điều kiện: Khách mới đặt sân tối thiểu <strong>2 lần</strong></Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Bảng Xếp Hạng</Typography>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Hạng</TableCell>
                      <TableCell>Người Giới Thiệu</TableCell>
                      <TableCell align="right">Lượt GT</TableCell>
                      <TableCell align="right">Doanh Thu</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {leaderboard.map((user, index) => (
                      <TableRow key={user.id}>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell>
                          <Box display="flex" alignItems="center" gap={1}>
                            <Avatar sx={{ width: 24, height: 24 }}>{user.name[0]}</Avatar>
                            <Typography variant="body2">{user.name}</Typography>
                          </Box>
                        </TableCell>
                        <TableCell align="right">{user.referrals}</TableCell>
                        <TableCell align="right">{fmt(user.revenue)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ReferralProgram;

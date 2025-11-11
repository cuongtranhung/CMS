import React from 'react';
import { Box, Card, CardContent, Typography, Grid, TextField, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import { Save } from '@mui/icons-material';

const LoyaltySettings: React.FC = () => {
  const tiers = [
    { name: 'Bronze', points: 0, discount: 5, priority: false, freeHours: 0, multiplier: 1 },
    { name: 'Silver', points: 1000, discount: 10, priority: true, freeHours: 1, multiplier: 1.5 },
    { name: 'Gold', points: 5000, discount: 15, priority: true, freeHours: 2, multiplier: 2 },
    { name: 'Platinum', points: 10000, discount: 20, priority: true, freeHours: 4, multiplier: 3 },
  ];

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Cấu Hình Loyalty</Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Quy Đổi Điểm</Typography>
              <TextField label="Tỷ lệ tích điểm" fullWidth margin="normal" defaultValue="1 điểm = 1,000đ" />
              <TextField label="Điểm tối thiểu để đổi thưởng" type="number" fullWidth margin="normal" defaultValue="100" />
              <Typography variant="body2" color="textSecondary" sx={{ mt: 2 }}>
                Khách hàng nhận 1 điểm cho mỗi 1,000đ chi tiêu
              </Typography>
              <Button variant="contained" startIcon={<Save />} sx={{ mt: 2 }}>Lưu Cài Đặt</Button>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Hạng Thành Viên Hiện Tại</Typography>
              <Typography variant="body2" gutterBottom>Bronze: 1,234 thành viên</Typography>
              <Typography variant="body2" gutterBottom>Silver: 456 thành viên</Typography>
              <Typography variant="body2" gutterBottom>Gold: 123 thành viên</Typography>
              <Typography variant="body2" gutterBottom>Platinum: 34 thành viên</Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Cấu Hình Hạng</Typography>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Hạng</TableCell>
                      <TableCell align="right">Điểm Yêu Cầu</TableCell>
                      <TableCell align="right">Giảm Giá (%)</TableCell>
                      <TableCell>Ưu Tiên Đặt</TableCell>
                      <TableCell align="right">Giờ Free/Tháng</TableCell>
                      <TableCell align="right">Hệ Số Điểm</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {tiers.map((tier) => (
                      <TableRow key={tier.name}>
                        <TableCell><strong>{tier.name}</strong></TableCell>
                        <TableCell align="right">{tier.points}</TableCell>
                        <TableCell align="right">{tier.discount}%</TableCell>
                        <TableCell>{tier.priority ? 'Có' : 'Không'}</TableCell>
                        <TableCell align="right">{tier.freeHours}h</TableCell>
                        <TableCell align="right">{tier.multiplier}x</TableCell>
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

export default LoyaltySettings;

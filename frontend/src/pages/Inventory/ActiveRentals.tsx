import React from 'react';
import { Box, Card, CardContent, Grid, Typography, Chip, Avatar, IconButton } from '@mui/material';
import { AssignmentReturn, Phone } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const ActiveRentals: React.FC = () => {
  const navigate = useNavigate();
  const rentals = [
    { id: '1', customer: 'Nguyễn Văn A', phone: '0912345678', items: 'Vợt Yonex, Giày', dueDate: '15/11/2024 18:00', status: 'normal' },
    { id: '2', customer: 'Trần Thị B', phone: '0987654321', items: 'Vợt Victor', dueDate: '14/11/2024 20:00', status: 'overdue' },
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 'bold' }}>Đơn thuê đang hoạt động (38)</Typography>
      <Grid container spacing={3}>
        {rentals.map((rental) => (
          <Grid item xs={12} md={6} key={rental.id}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                  <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                    <Avatar>{rental.customer[0]}</Avatar>
                    <Box>
                      <Typography variant="h6">{rental.customer}</Typography>
                      <Typography variant="body2" color="textSecondary">{rental.phone}</Typography>
                    </Box>
                  </Box>
                  <Chip label={rental.status === 'overdue' ? 'Quá hạn' : 'Bình thường'} color={rental.status === 'overdue' ? 'error' : 'success'} />
                </Box>
                <Typography variant="body2" gutterBottom>Thiết bị: {rental.items}</Typography>
                <Typography variant="body2" gutterBottom>Hạn trả: {rental.dueDate}</Typography>
                <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                  <IconButton size="small" color="primary"><Phone /></IconButton>
                  <IconButton size="small" color="success" onClick={() => navigate(`/inventory/rentals/${rental.id}/return`)}><AssignmentReturn /></IconButton>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default ActiveRentals;

import React from 'react';
import { Box, Card, CardContent, Typography, Grid, Chip } from '@mui/material';

const OperationalReports: React.FC = () => {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>Báo Cáo Vận Hành</Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Card><CardContent><Typography variant="h6">Tổng Đặt Sân</Typography><Typography variant="h3">1,234</Typography><Chip label="+12.5%" color="success" /></CardContent></Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card><CardContent><Typography variant="h6">Tỷ Lệ Hủy</Typography><Typography variant="h3">8.2%</Typography><Chip label="-2.1%" color="success" /></CardContent></Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card><CardContent><Typography variant="h6">Tỷ Lệ No-Show</Typography><Typography variant="h3">3.5%</Typography><Chip label="+0.5%" color="error" /></CardContent></Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default OperationalReports;

import React from 'react';
import { Box, Card, CardContent, Typography, TextField, Grid, Select, MenuItem, FormControl, InputLabel, Button } from '@mui/material';
import { Save } from '@mui/icons-material';

const CreateVoucher: React.FC = () => {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>Tạo Voucher Mới</Typography>
      <Card>
        <CardContent>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField label="Mã Voucher" fullWidth required />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField label="Tên Voucher" fullWidth required />
            </Grid>
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>Loại Giảm Giá</InputLabel>
                <Select label="Loại Giảm Giá">
                  <MenuItem value="percentage">Phần trăm (%)</MenuItem>
                  <MenuItem value="fixed">Số tiền cố định</MenuItem>
                  <MenuItem value="freeHours">Giờ miễn phí</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField label="Giá Trị" type="number" fullWidth required />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField label="Giá Trị Tối Thiểu" type="number" fullWidth />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField label="Giảm Tối Đa" type="number" fullWidth />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField label="Số Lượt Sử Dụng" type="number" fullWidth required />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField label="Giới Hạn/Người" type="number" fullWidth />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField label="Từ Ngày" type="date" fullWidth InputLabelProps={{ shrink: true }} />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField label="Đến Ngày" type="date" fullWidth InputLabelProps={{ shrink: true }} />
            </Grid>
            <Grid item xs={12}>
              <TextField label="Mô Tả" fullWidth multiline rows={3} />
            </Grid>
            <Grid item xs={12}>
              <Button variant="contained" startIcon={<Save />}>Tạo Voucher</Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Box>
  );
};

export default CreateVoucher;

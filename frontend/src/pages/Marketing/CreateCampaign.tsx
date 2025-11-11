import React, { useState } from 'react';
import { Box, Card, CardContent, Typography, Stepper, Step, StepLabel, Button, TextField, Grid, Checkbox, FormControlLabel } from '@mui/material';
import { ArrowBack, ArrowForward, Save } from '@mui/icons-material';

const CreateCampaign: React.FC = () => {
  const [activeStep, setActiveStep] = useState(0);
  const steps = ['Thông Tin Cơ Bản', 'Đối Tượng', 'Nội Dung', 'Voucher', 'Xem Lại'];

  const handleNext = () => setActiveStep((prev) => prev + 1);
  const handleBack = () => setActiveStep((prev) => prev - 1);

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Tạo Chiến Dịch Mới</Typography>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Stepper activeStep={activeStep}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          {activeStep === 0 && (
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField label="Tên Chiến Dịch" fullWidth required />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField label="Ngày Bắt Đầu" type="date" fullWidth required InputLabelProps={{ shrink: true }} />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField label="Ngày Kết Thúc" type="date" fullWidth required InputLabelProps={{ shrink: true }} />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField label="Ngân Sách" type="number" fullWidth required />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControlLabel control={<Checkbox />} label="Email" />
                <FormControlLabel control={<Checkbox />} label="SMS" />
                <FormControlLabel control={<Checkbox />} label="Push" />
              </Grid>
            </Grid>
          )}

          {activeStep === 1 && (
            <Box>
              <Typography variant="h6" gutterBottom>Chọn Đối Tượng</Typography>
              <FormControlLabel control={<Checkbox />} label="Tất cả khách hàng" />
              <FormControlLabel control={<Checkbox />} label="Khách hàng mới" />
              <FormControlLabel control={<Checkbox />} label="Khách hàng VIP" />
              <FormControlLabel control={<Checkbox />} label="Khách hàng lâu không hoạt động" />
              <Typography variant="body2" color="textSecondary" sx={{ mt: 2 }}>
                Ước tính: <strong>2,345 khách hàng</strong>
              </Typography>
            </Box>
          )}

          {activeStep === 2 && (
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField label="Tiêu Đề" fullWidth required />
              </Grid>
              <Grid item xs={12}>
                <TextField label="Nội Dung" fullWidth required multiline rows={6} />
              </Grid>
            </Grid>
          )}

          {activeStep === 3 && (
            <Box>
              <Typography variant="h6" gutterBottom>Voucher (Tùy chọn)</Typography>
              <FormControlLabel control={<Checkbox />} label="WEEKEND50 - Giảm 50% cuối tuần" />
              <FormControlLabel control={<Checkbox />} label="WELCOME2025 - Chào mừng năm mới" />
            </Box>
          )}

          {activeStep === 4 && (
            <Box>
              <Typography variant="h6" gutterBottom>Xem Lại Thông Tin</Typography>
              <Typography>Tên: Chiến dịch mẫu</Typography>
              <Typography>Kênh: Email, SMS</Typography>
              <Typography>Đối tượng: 2,345 khách hàng</Typography>
              <Typography>Ngân sách: 5,000,000đ</Typography>
            </Box>
          )}

          <Box display="flex" justifyContent="space-between" mt={3}>
            <Button onClick={handleBack} disabled={activeStep === 0} startIcon={<ArrowBack />}>
              Quay Lại
            </Button>
            {activeStep === steps.length - 1 ? (
              <Button variant="contained" startIcon={<Save />}>Tạo Chiến Dịch</Button>
            ) : (
              <Button variant="contained" onClick={handleNext} endIcon={<ArrowForward />}>
                Tiếp Theo
              </Button>
            )}
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default CreateCampaign;

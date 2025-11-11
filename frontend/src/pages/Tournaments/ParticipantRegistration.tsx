import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Grid,
  MenuItem,
  Alert,
  Stepper,
  Step,
  StepLabel,
  FormControlLabel,
  Checkbox,
} from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import tournamentService, { Participant } from '../../services/tournamentService';

const steps = ['Thông tin cá nhân', 'Xác nhận & Thanh toán'];

const ParticipantRegistration: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    userId: '',
    userName: '',
    userPhone: '',
    email: '',
    skillLevel: '',
    agreeTerms: false,
    paymentMethod: 'cash',
  });

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleNext = () => {
    setActiveStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      setError('');

      if (!formData.agreeTerms) {
        setError('Vui lòng đồng ý với điều khoản và điều kiện');
        return;
      }

      await tournamentService.registerParticipant(id!, {
        userId: formData.userId,
        userName: formData.userName,
        userPhone: formData.userPhone,
        skillLevel: formData.skillLevel,
        status: 'registered',
        paymentStatus: 'pending',
        paymentAmount: 500000, // Entry fee
      });

      setSuccess(true);
      setTimeout(() => {
        navigate(`/tournaments/${id}`);
      }, 2000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Có lỗi xảy ra khi đăng ký');
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                label="Họ và tên"
                value={formData.userName}
                onChange={(e) => handleChange('userName', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                label="Số điện thoại"
                value={formData.userPhone}
                onChange={(e) => handleChange('userPhone', e.target.value)}
                placeholder="+84 xxx xxx xxx"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={formData.email}
                onChange={(e) => handleChange('email', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                select
                fullWidth
                required
                label="Trình độ"
                value={formData.skillLevel}
                onChange={(e) => handleChange('skillLevel', e.target.value)}
              >
                <MenuItem value="beginner">Mới bắt đầu</MenuItem>
                <MenuItem value="intermediate">Trung bình</MenuItem>
                <MenuItem value="advanced">Nâng cao</MenuItem>
                <MenuItem value="professional">Chuyên nghiệp</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <Alert severity="info">
                <Typography variant="body2">
                  <strong>Lệ phí tham gia:</strong> 500,000đ
                </Typography>
                <Typography variant="body2">
                  Phí này bao gồm: Phí thi đấu, áo đấu, và đồ uống trong suốt giải
                </Typography>
              </Alert>
            </Grid>
          </Grid>
        );

      case 1:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Thông tin đăng ký
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary">
                        Họ và tên
                      </Typography>
                      <Typography variant="body1">{formData.userName}</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary">
                        Số điện thoại
                      </Typography>
                      <Typography variant="body1">{formData.userPhone}</Typography>
                    </Grid>
                    {formData.email && (
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary">
                          Email
                        </Typography>
                        <Typography variant="body1">{formData.email}</Typography>
                      </Grid>
                    )}
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary">
                        Trình độ
                      </Typography>
                      <Typography variant="body1">
                        {formData.skillLevel === 'beginner'
                          ? 'Mới bắt đầu'
                          : formData.skillLevel === 'intermediate'
                          ? 'Trung bình'
                          : formData.skillLevel === 'advanced'
                          ? 'Nâng cao'
                          : 'Chuyên nghiệp'}
                      </Typography>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Thanh toán
                  </Typography>
                  <TextField
                    select
                    fullWidth
                    label="Phương thức thanh toán"
                    value={formData.paymentMethod}
                    onChange={(e) => handleChange('paymentMethod', e.target.value)}
                    sx={{ mb: 2 }}
                  >
                    <MenuItem value="cash">Tiền mặt tại quầy</MenuItem>
                    <MenuItem value="bank">Chuyển khoản</MenuItem>
                    <MenuItem value="momo">MoMo</MenuItem>
                    <MenuItem value="vnpay">VNPay</MenuItem>
                  </TextField>

                  {formData.paymentMethod === 'bank' && (
                    <Alert severity="info" sx={{ mb: 2 }}>
                      <Typography variant="body2">
                        <strong>Thông tin chuyển khoản:</strong>
                      </Typography>
                      <Typography variant="body2">Ngân hàng: Vietcombank</Typography>
                      <Typography variant="body2">Số tài khoản: 0123456789</Typography>
                      <Typography variant="body2">
                        Nội dung: DANGKY {formData.userName} {formData.userPhone}
                      </Typography>
                    </Alert>
                  )}

                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      p: 2,
                      backgroundColor: '#f5f5f5',
                      borderRadius: 1,
                    }}
                  >
                    <Typography variant="h6">Tổng tiền:</Typography>
                    <Typography variant="h6" color="primary">
                      500,000đ
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formData.agreeTerms}
                    onChange={(e) => handleChange('agreeTerms', e.target.checked)}
                  />
                }
                label="Tôi đồng ý với điều khoản và điều kiện của giải đấu"
              />
            </Grid>
          </Grid>
        );

      default:
        return null;
    }
  };

  if (success) {
    return (
      <Card>
        <CardContent>
          <Alert severity="success">
            <Typography variant="h6">Đăng ký thành công!</Typography>
            <Typography variant="body2">
              Cảm ơn bạn đã đăng ký tham gia giải đấu. Chúng tôi sẽ liên hệ với bạn sớm nhất.
            </Typography>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Đăng ký tham gia giải đấu
      </Typography>

      <Card>
        <CardContent>
          <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          <Box sx={{ minHeight: 400 }}>{renderStepContent(activeStep)}</Box>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
            <Button disabled={activeStep === 0} onClick={handleBack}>
              Quay lại
            </Button>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button variant="outlined" onClick={() => navigate(`/tournaments/${id}`)}>
                Hủy
              </Button>
              {activeStep === steps.length - 1 ? (
                <Button
                  variant="contained"
                  onClick={handleSubmit}
                  disabled={loading || !formData.agreeTerms}
                >
                  {loading ? 'Đang xử lý...' : 'Xác nhận đăng ký'}
                </Button>
              ) : (
                <Button variant="contained" onClick={handleNext}>
                  Tiếp theo
                </Button>
              )}
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default ParticipantRegistration;

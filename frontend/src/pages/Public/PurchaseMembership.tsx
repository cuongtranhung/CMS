import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Stepper,
  Step,
  StepLabel,
  Paper,
  Grid,
  Card,
  CardContent,
  Button,
  TextField,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  FormLabel,
  Checkbox,
  Divider,
  List,
  ListItem,
  ListItemText,
  Chip,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  InputAdornment,
} from '@mui/material';
import {
  CheckCircle,
  LocalOffer,
  ArrowBack,
  ArrowForward,
  Close,
  ContentCopy,
  Download,
  Share,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { QRCode } from '@/components/common/QRCodeWrapper';

const STEPS = ['Chọn gói', 'Thanh toán', 'Hoàn tất'];

interface Plan {
  id: string;
  name: string;
  price: number;
  duration: string;
  discount: number;
  benefits: string[];
}

const PLANS: Plan[] = [
  {
    id: '3',
    name: 'Gói Tháng Bronze',
    price: 2500000,
    duration: '1 tháng',
    discount: 15,
    benefits: ['Chơi không giới hạn', '1 vé khách mời', 'Giảm 10% đồ uống', 'Thuê vợt miễn phí'],
  },
  {
    id: '4',
    name: 'Gói Tháng Silver',
    price: 3500000,
    duration: '1 tháng',
    discount: 20,
    benefits: [
      'Chơi không giới hạn',
      '2 vé khách mời',
      'Giảm 15% dịch vụ',
      'Thuê vợt + bóng miễn phí',
      '1 buổi HLV/tháng',
    ],
  },
  {
    id: '5',
    name: 'Gói Năm Gold',
    price: 24000000,
    duration: '12 tháng',
    discount: 30,
    benefits: [
      'Chơi không giới hạn',
      '4 vé khách mời',
      'Giảm 20% dịch vụ',
      '2 buổi HLV/tháng',
      'Giải đấu miễn phí',
    ],
  },
];

const PAYMENT_METHODS = [
  { id: 'momo', name: 'Ví MoMo', logo: '💳', fee: 0 },
  { id: 'vnpay', name: 'VNPay', logo: '💳', fee: 0 },
  { id: 'zalopay', name: 'ZaloPay', logo: '💳', fee: 0 },
  { id: 'bank_transfer', name: 'Chuyển khoản ngân hàng', logo: '🏦', fee: 0 },
  { id: 'cash', name: 'Tiền mặt tại quầy', logo: '💵', fee: 0 },
];

const PurchaseMembership: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const initialPlanId = location.state?.planId || '3';

  const [activeStep, setActiveStep] = useState(0);
  const [selectedPlanId, setSelectedPlanId] = useState(initialPlanId);
  const [voucherCode, setVoucherCode] = useState('');
  const [voucherDiscount, setVoucherDiscount] = useState(0);
  const [voucherError, setVoucherError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('momo');
  const [autoRenew, setAutoRenew] = useState(true);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const selectedPlan = PLANS.find((p) => p.id === selectedPlanId);
  const paymentFee = PAYMENT_METHODS.find((m) => m.id === paymentMethod)?.fee || 0;

  const subtotal = selectedPlan?.price || 0;
  const discountAmount = (subtotal * voucherDiscount) / 100;
  const total = subtotal - discountAmount + paymentFee;

  const handleNext = () => {
    if (activeStep === 0) {
      setActiveStep(1);
    } else if (activeStep === 1) {
      if (!termsAccepted) {
        alert('Vui lòng đồng ý với điều khoản sử dụng');
        return;
      }
      // Simulate payment processing
      setTimeout(() => {
        setActiveStep(2);
        setShowSuccess(true);
      }, 1000);
    }
  };

  const handleBack = () => {
    if (activeStep > 0) {
      setActiveStep((prev) => prev - 1);
    } else {
      navigate('/membership/plans');
    }
  };

  const handleApplyVoucher = () => {
    // Mock voucher validation
    if (voucherCode.toUpperCase() === 'WELCOME10') {
      setVoucherDiscount(10);
      setVoucherError('');
    } else if (voucherCode.toUpperCase() === 'VIP20') {
      setVoucherDiscount(20);
      setVoucherError('');
    } else if (voucherCode) {
      setVoucherError('Mã giảm giá không hợp lệ hoặc đã hết hạn');
      setVoucherDiscount(0);
    }
  };

  const membershipNumber = 'MB' + Math.random().toString(36).substring(2, 10).toUpperCase();
  const startDate = new Date().toLocaleDateString('vi-VN');
  const endDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('vi-VN');

  return (
    <Box sx={{ bgcolor: '#f5f5f5', minHeight: '100vh', py: 4 }}>
      <Container maxWidth="lg">
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Button startIcon={<ArrowBack />} onClick={handleBack} sx={{ mb: 2 }}>
            {activeStep === 0 ? 'Quay lại danh sách gói' : 'Quay lại'}
          </Button>
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            Đăng ký thành viên
          </Typography>
        </Box>

        {/* Stepper */}
        <Paper sx={{ p: 3, mb: 4 }}>
          <Stepper activeStep={activeStep}>
            {STEPS.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
        </Paper>

        {/* Step Content */}
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            {/* Step 1: Select Plan */}
            {activeStep === 0 && (
              <Paper sx={{ p: 4 }}>
                <Typography variant="h5" fontWeight="bold" gutterBottom>
                  Chọn gói thành viên
                </Typography>
                <Divider sx={{ mb: 3 }} />
                <FormControl component="fieldset" fullWidth>
                  <RadioGroup value={selectedPlanId} onChange={(e) => setSelectedPlanId(e.target.value)}>
                    <Grid container spacing={2}>
                      {PLANS.map((plan) => (
                        <Grid item xs={12} key={plan.id}>
                          <Card
                            variant="outlined"
                            sx={{
                              border: selectedPlanId === plan.id ? 2 : 1,
                              borderColor: selectedPlanId === plan.id ? 'primary.main' : 'divider',
                              cursor: 'pointer',
                              '&:hover': { boxShadow: 3 },
                            }}
                            onClick={() => setSelectedPlanId(plan.id)}
                          >
                            <CardContent>
                              <Box sx={{ display: 'flex', alignItems: 'flex-start' }}>
                                <Radio value={plan.id} sx={{ mt: -1 }} />
                                <Box sx={{ flexGrow: 1, ml: 2 }}>
                                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                    <Typography variant="h6" fontWeight="bold">
                                      {plan.name}
                                    </Typography>
                                    <Chip
                                      label={`Tiết kiệm ${plan.discount}%`}
                                      size="small"
                                      color="success"
                                      sx={{ ml: 2 }}
                                    />
                                  </Box>
                                  <Typography variant="h5" color="primary" fontWeight="bold" gutterBottom>
                                    {plan.price.toLocaleString('vi-VN')}đ
                                    <Typography
                                      component="span"
                                      variant="body2"
                                      color="text.secondary"
                                      sx={{ ml: 1 }}
                                    >
                                      / {plan.duration}
                                    </Typography>
                                  </Typography>
                                  <List dense>
                                    {plan.benefits.map((benefit, index) => (
                                      <ListItem key={index} sx={{ px: 0 }}>
                                        <CheckCircle fontSize="small" color="success" sx={{ mr: 1 }} />
                                        <ListItemText primary={benefit} />
                                      </ListItem>
                                    ))}
                                  </List>
                                </Box>
                              </Box>
                            </CardContent>
                          </Card>
                        </Grid>
                      ))}
                    </Grid>
                  </RadioGroup>
                </FormControl>
              </Paper>
            )}

            {/* Step 2: Payment */}
            {activeStep === 1 && (
              <Paper sx={{ p: 4 }}>
                <Typography variant="h5" fontWeight="bold" gutterBottom>
                  Thông tin thanh toán
                </Typography>
                <Divider sx={{ mb: 3 }} />

                {/* Voucher Code */}
                <Box sx={{ mb: 4 }}>
                  <Typography variant="subtitle1" fontWeight="medium" gutterBottom>
                    Mã giảm giá
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 2 }}>
                    <TextField
                      fullWidth
                      placeholder="Nhập mã giảm giá"
                      value={voucherCode}
                      onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                      error={!!voucherError}
                      helperText={voucherError}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <LocalOffer />
                          </InputAdornment>
                        ),
                      }}
                    />
                    <Button variant="outlined" onClick={handleApplyVoucher} sx={{ minWidth: 120 }}>
                      Áp dụng
                    </Button>
                  </Box>
                  {voucherDiscount > 0 && (
                    <Alert severity="success" sx={{ mt: 2 }}>
                      Mã giảm giá đã được áp dụng! Bạn được giảm {voucherDiscount}%
                    </Alert>
                  )}
                </Box>

                {/* Payment Method */}
                <Box sx={{ mb: 4 }}>
                  <Typography variant="subtitle1" fontWeight="medium" gutterBottom>
                    Phương thức thanh toán
                  </Typography>
                  <FormControl component="fieldset" fullWidth>
                    <RadioGroup value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                      {PAYMENT_METHODS.map((method) => (
                        <Card
                          key={method.id}
                          variant="outlined"
                          sx={{
                            mb: 1,
                            border: paymentMethod === method.id ? 2 : 1,
                            borderColor: paymentMethod === method.id ? 'primary.main' : 'divider',
                            cursor: 'pointer',
                          }}
                          onClick={() => setPaymentMethod(method.id)}
                        >
                          <CardContent sx={{ py: 2, '&:last-child': { pb: 2 } }}>
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                              <Radio value={method.id} />
                              <Typography variant="h4" sx={{ mx: 2 }}>
                                {method.logo}
                              </Typography>
                              <Box sx={{ flexGrow: 1 }}>
                                <Typography variant="body1" fontWeight="medium">
                                  {method.name}
                                </Typography>
                                {method.fee > 0 && (
                                  <Typography variant="caption" color="text.secondary">
                                    Phí giao dịch: {method.fee.toLocaleString('vi-VN')}đ
                                  </Typography>
                                )}
                              </Box>
                            </Box>
                          </CardContent>
                        </Card>
                      ))}
                    </RadioGroup>
                  </FormControl>
                </Box>

                {/* Auto Renew */}
                <Box sx={{ mb: 3 }}>
                  <FormControlLabel
                    control={<Checkbox checked={autoRenew} onChange={(e) => setAutoRenew(e.target.checked)} />}
                    label={
                      <Box>
                        <Typography variant="body1">Tự động gia hạn</Typography>
                        <Typography variant="caption" color="text.secondary">
                          Gói sẽ tự động gia hạn khi hết hạn. Bạn có thể hủy bất kỳ lúc nào.
                        </Typography>
                      </Box>
                    }
                  />
                </Box>

                {/* Terms */}
                <Box>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={termsAccepted}
                        onChange={(e) => setTermsAccepted(e.target.checked)}
                        required
                      />
                    }
                    label={
                      <Typography variant="body2">
                        Tôi đã đọc và đồng ý với{' '}
                        <Typography component="span" color="primary" sx={{ cursor: 'pointer' }}>
                          điều khoản sử dụng
                        </Typography>{' '}
                        và{' '}
                        <Typography component="span" color="primary" sx={{ cursor: 'pointer' }}>
                          chính sách bảo mật
                        </Typography>
                      </Typography>
                    }
                  />
                </Box>
              </Paper>
            )}

            {/* Step 3: Success */}
            {activeStep === 2 && (
              <Paper sx={{ p: 4 }}>
                <Box sx={{ textAlign: 'center', mb: 4 }}>
                  <CheckCircle sx={{ fontSize: 80, color: 'success.main', mb: 2 }} />
                  <Typography variant="h4" fontWeight="bold" gutterBottom>
                    Đăng ký thành công!
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    Cảm ơn bạn đã đăng ký. Thẻ thành viên của bạn đã sẵn sàng sử dụng.
                  </Typography>
                </Box>

                {/* Virtual Membership Card */}
                <Card
                  sx={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    p: 3,
                    mb: 3,
                  }}
                >
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                    <Box>
                      <Typography variant="caption" sx={{ opacity: 0.9 }}>
                        Thẻ thành viên
                      </Typography>
                      <Typography variant="h5" fontWeight="bold">
                        {selectedPlan?.name}
                      </Typography>
                    </Box>
                    <Chip label="ACTIVE" sx={{ bgcolor: 'success.main', color: 'white' }} />
                  </Box>

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                    <Box>
                      <Typography variant="body2" sx={{ opacity: 0.9, mb: 0.5 }}>
                        Số thẻ
                      </Typography>
                      <Typography variant="h6" fontWeight="bold" letterSpacing={2}>
                        {membershipNumber}
                      </Typography>
                      <Typography variant="body2" sx={{ opacity: 0.9, mt: 2, mb: 0.5 }}>
                        Thời hạn
                      </Typography>
                      <Typography variant="body2">
                        {startDate} - {endDate}
                      </Typography>
                    </Box>
                    <Box sx={{ bgcolor: 'white', p: 1, borderRadius: 1 }}>
                      <QRCode value={membershipNumber} size={80} />
                    </Box>
                  </Box>
                </Card>

                {/* Membership Details */}
                <Grid container spacing={2} sx={{ mb: 3 }}>
                  <Grid item xs={6}>
                    <Paper sx={{ p: 2, textAlign: 'center' }}>
                      <Typography variant="body2" color="text.secondary">
                        Ngày bắt đầu
                      </Typography>
                      <Typography variant="h6" fontWeight="bold">
                        {startDate}
                      </Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={6}>
                    <Paper sx={{ p: 2, textAlign: 'center' }}>
                      <Typography variant="body2" color="text.secondary">
                        Ngày kết thúc
                      </Typography>
                      <Typography variant="h6" fontWeight="bold">
                        {endDate}
                      </Typography>
                    </Paper>
                  </Grid>
                </Grid>

                {/* Benefits Summary */}
                <Paper sx={{ p: 3, mb: 3, bgcolor: '#f5f5f5' }}>
                  <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                    Quyền lợi của bạn
                  </Typography>
                  <List dense>
                    {selectedPlan?.benefits.map((benefit, index) => (
                      <ListItem key={index} sx={{ px: 0 }}>
                        <CheckCircle fontSize="small" color="success" sx={{ mr: 1 }} />
                        <ListItemText primary={benefit} />
                      </ListItem>
                    ))}
                  </List>
                </Paper>

                {/* Actions */}
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={4}>
                    <Button
                      fullWidth
                      variant="outlined"
                      startIcon={<ContentCopy />}
                      onClick={() => {
                        navigator.clipboard.writeText(membershipNumber);
                        alert('Đã sao chép số thẻ!');
                      }}
                    >
                      Sao chép số thẻ
                    </Button>
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Button fullWidth variant="outlined" startIcon={<Download />}>
                      Tải thẻ
                    </Button>
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Button fullWidth variant="outlined" startIcon={<Share />}>
                      Chia sẻ
                    </Button>
                  </Grid>
                </Grid>

                <Button
                  fullWidth
                  variant="contained"
                  size="large"
                  onClick={() => navigate('/my-membership')}
                  sx={{ mt: 3 }}
                >
                  Xem thẻ thành viên của tôi
                </Button>
              </Paper>
            )}
          </Grid>

          {/* Order Summary Sidebar */}
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 3, position: 'sticky', top: 16 }}>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Thông tin đơn hàng
              </Typography>
              <Divider sx={{ mb: 2 }} />

              {selectedPlan && (
                <>
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Gói đã chọn
                    </Typography>
                    <Typography variant="body1" fontWeight="medium">
                      {selectedPlan.name}
                    </Typography>
                    <Chip label={selectedPlan.duration} size="small" sx={{ mt: 0.5 }} />
                  </Box>

                  <Divider sx={{ my: 2 }} />

                  <Box sx={{ mb: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2">Giá gói:</Typography>
                      <Typography variant="body2">{subtotal.toLocaleString('vi-VN')}đ</Typography>
                    </Box>
                    {voucherDiscount > 0 && (
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="body2" color="success.main">
                          Giảm giá ({voucherDiscount}%):
                        </Typography>
                        <Typography variant="body2" color="success.main">
                          -{discountAmount.toLocaleString('vi-VN')}đ
                        </Typography>
                      </Box>
                    )}
                    {paymentFee > 0 && (
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="body2">Phí thanh toán:</Typography>
                        <Typography variant="body2">{paymentFee.toLocaleString('vi-VN')}đ</Typography>
                      </Box>
                    )}
                  </Box>

                  <Divider sx={{ my: 2 }} />

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                    <Typography variant="h6" fontWeight="bold">
                      Tổng cộng:
                    </Typography>
                    <Typography variant="h6" fontWeight="bold" color="primary">
                      {total.toLocaleString('vi-VN')}đ
                    </Typography>
                  </Box>

                  {activeStep < 2 && (
                    <>
                      <Button
                        fullWidth
                        variant="contained"
                        size="large"
                        endIcon={<ArrowForward />}
                        onClick={handleNext}
                        sx={{ mb: 1 }}
                      >
                        {activeStep === 0 ? 'Tiếp tục' : 'Thanh toán'}
                      </Button>
                      <Button fullWidth variant="outlined" onClick={handleBack}>
                        Quay lại
                      </Button>
                    </>
                  )}

                  {autoRenew && activeStep === 1 && (
                    <Alert severity="info" sx={{ mt: 2 }}>
                      Gói sẽ tự động gia hạn vào {endDate}
                    </Alert>
                  )}
                </>
              )}
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default PurchaseMembership;

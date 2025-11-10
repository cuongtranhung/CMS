import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  Box,
  Typography,
  Card,
  CardContent,
  Stack,
  Divider,
  Alert,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  FormLabel,
  Chip,
  IconButton,
  InputAdornment,
  CircularProgress,
  Paper,
} from '@mui/material';
import {
  Search,
  Close,
  Receipt,
  CalendarToday,
  AccessTime,
  Person,
  Phone,
  SportsTennis,
  Payment as PaymentIcon,
  CheckCircle,
  Print,
} from '@mui/icons-material';

interface ProcessPaymentProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  bookingId?: string;
}

interface BookingDetails {
  id: string;
  bookingCode: string;
  customerName: string;
  customerPhone: string;
  courtName: string;
  courtType: string;
  date: string;
  startTime: string;
  endTime: string;
  duration: number;
  totalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  status: string;
}

interface PaymentMethod {
  code: string;
  name: string;
  icon: string;
  type: 'online' | 'offline';
  description?: string;
}

const PAYMENT_METHODS: PaymentMethod[] = [
  {
    code: 'cash',
    name: 'Tiền mặt',
    icon: '💵',
    type: 'offline',
    description: 'Thanh toán trực tiếp tại quầy',
  },
  {
    code: 'bank_transfer',
    name: 'Chuyển khoản',
    icon: '🏦',
    type: 'offline',
    description: 'Chuyển khoản ngân hàng',
  },
  {
    code: 'momo',
    name: 'MoMo',
    icon: '📱',
    type: 'online',
    description: 'Thanh toán qua ví MoMo',
  },
  {
    code: 'vnpay',
    name: 'VNPay',
    icon: '💳',
    type: 'online',
    description: 'Thanh toán qua cổng VNPay',
  },
  {
    code: 'zalopay',
    name: 'ZaloPay',
    icon: '📲',
    type: 'online',
    description: 'Thanh toán qua ví ZaloPay',
  },
];

const ProcessPayment: React.FC<ProcessPaymentProps> = ({
  open,
  onClose,
  onSuccess,
  bookingId: initialBookingId,
}) => {
  const [step, setStep] = useState<'search' | 'payment' | 'receipt'>('search');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [booking, setBooking] = useState<BookingDetails | null>(null);
  const [paymentAmount, setPaymentAmount] = useState<string>('');
  const [selectedMethod, setSelectedMethod] = useState<string>('cash');
  const [transactionId, setTransactionId] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [paymentResult, setPaymentResult] = useState<any>(null);

  useEffect(() => {
    if (open) {
      if (initialBookingId) {
        setSearchQuery(initialBookingId);
        handleSearchBooking(initialBookingId);
      } else {
        resetForm();
      }
    }
  }, [open, initialBookingId]);

  useEffect(() => {
    if (booking) {
      setPaymentAmount(booking.remainingAmount.toString());
    }
  }, [booking]);

  const resetForm = () => {
    setStep('search');
    setSearchQuery('');
    setBooking(null);
    setPaymentAmount('');
    setSelectedMethod('cash');
    setTransactionId('');
    setNotes('');
    setError(null);
    setPaymentResult(null);
  };

  const handleSearchBooking = async (query?: string) => {
    const searchValue = query || searchQuery;
    if (!searchValue.trim()) {
      setError('Vui lòng nhập mã booking hoặc số điện thoại');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // TODO: Replace with actual API call
      // const response = await paymentService.searchBooking(searchValue);

      // Mock data for demonstration
      await new Promise(resolve => setTimeout(resolve, 500));

      const mockBooking: BookingDetails = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        bookingCode: 'BK20250110001',
        customerName: 'Nguyễn Văn A',
        customerPhone: '0901234567',
        courtName: 'Sân 1',
        courtType: 'Pickleball',
        date: '2025-01-15',
        startTime: '14:00',
        endTime: '15:30',
        duration: 90,
        totalAmount: 300000,
        paidAmount: 0,
        remainingAmount: 300000,
        status: 'confirmed',
      };

      setBooking(mockBooking);
      setStep('payment');
    } catch (err: any) {
      setError(err.message || 'Không tìm thấy booking');
    } finally {
      setLoading(false);
    }
  };

  const handleProcessPayment = async () => {
    if (!booking) return;

    const amount = parseFloat(paymentAmount);
    if (isNaN(amount) || amount <= 0) {
      setError('Số tiền không hợp lệ');
      return;
    }

    if (amount > booking.remainingAmount) {
      setError('Số tiền thanh toán vượt quá số tiền còn lại');
      return;
    }

    const method = PAYMENT_METHODS.find(m => m.code === selectedMethod);
    if (!method) {
      setError('Phương thức thanh toán không hợp lệ');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // TODO: Replace with actual API call
      // const response = await paymentService.processPayment({
      //   bookingId: booking.id,
      //   amount,
      //   paymentMethod: selectedMethod,
      //   transactionId,
      //   notes,
      // });

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      // For online methods, simulate gateway redirect
      if (method.type === 'online') {
        // In real implementation, this would redirect to payment gateway
        alert(`Chuyển hướng đến cổng thanh toán ${method.name}...\n\nTrong môi trường thực tế, người dùng sẽ được chuyển đến trang thanh toán của ${method.name}`);
      }

      const result = {
        success: true,
        transactionId: `TXN${Date.now()}`,
        amount,
        paymentMethod: method.name,
        paymentMethodIcon: method.icon,
        timestamp: new Date().toISOString(),
        bookingCode: booking.bookingCode,
        customerName: booking.customerName,
      };

      setPaymentResult(result);
      setStep('receipt');

      // Notify parent component
      setTimeout(() => {
        onSuccess();
      }, 2000);
    } catch (err: any) {
      setError(err.message || 'Có lỗi xảy ra khi xử lý thanh toán');
    } finally {
      setLoading(false);
    }
  };

  const handlePrintReceipt = () => {
    // TODO: Implement print functionality
    window.print();
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  };

  const formatDate = (date: string): string => {
    return new Date(date).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const selectedPaymentMethod = PAYMENT_METHODS.find(m => m.code === selectedMethod);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: { minHeight: '600px' },
      }}
    >
      <DialogTitle>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography variant="h6">
            {step === 'search' && 'Xử lý thanh toán'}
            {step === 'payment' && 'Thông tin thanh toán'}
            {step === 'receipt' && 'Biên lai thanh toán'}
          </Typography>
          <IconButton onClick={onClose} size="small">
            <Close />
          </IconButton>
        </Stack>
      </DialogTitle>

      <DialogContent dividers>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {/* Step 1: Search Booking */}
        {step === 'search' && (
          <Box>
            <TextField
              fullWidth
              label="Mã booking hoặc SĐT khách hàng"
              placeholder="VD: BK20250110001 hoặc 0901234567"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleSearchBooking();
                }
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              }}
              autoFocus
            />
            <Box sx={{ mt: 3, textAlign: 'center' }}>
              <Button
                variant="contained"
                size="large"
                onClick={() => handleSearchBooking()}
                disabled={loading || !searchQuery.trim()}
                startIcon={loading ? <CircularProgress size={20} /> : <Search />}
              >
                {loading ? 'Đang tìm kiếm...' : 'Tìm kiếm'}
              </Button>
            </Box>
          </Box>
        )}

        {/* Step 2: Payment Processing */}
        {step === 'payment' && booking && (
          <Grid container spacing={3}>
            {/* Booking Details */}
            <Grid item xs={12}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Thông tin booking
                  </Typography>
                  <Divider sx={{ my: 1 }} />
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Stack spacing={1}>
                        <Box>
                          <Typography variant="caption" color="text.secondary">
                            Mã booking
                          </Typography>
                          <Typography variant="body2" fontWeight="medium">
                            {booking.bookingCode}
                          </Typography>
                        </Box>
                        <Box>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <Person sx={{ fontSize: 16, color: 'text.secondary' }} />
                            <Typography variant="body2">{booking.customerName}</Typography>
                          </Stack>
                        </Box>
                        <Box>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <Phone sx={{ fontSize: 16, color: 'text.secondary' }} />
                            <Typography variant="body2">{booking.customerPhone}</Typography>
                          </Stack>
                        </Box>
                      </Stack>
                    </Grid>
                    <Grid item xs={6}>
                      <Stack spacing={1}>
                        <Box>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <SportsTennis sx={{ fontSize: 16, color: 'text.secondary' }} />
                            <Typography variant="body2">
                              {booking.courtName} - {booking.courtType}
                            </Typography>
                          </Stack>
                        </Box>
                        <Box>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <CalendarToday sx={{ fontSize: 16, color: 'text.secondary' }} />
                            <Typography variant="body2">{formatDate(booking.date)}</Typography>
                          </Stack>
                        </Box>
                        <Box>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <AccessTime sx={{ fontSize: 16, color: 'text.secondary' }} />
                            <Typography variant="body2">
                              {booking.startTime} - {booking.endTime} ({booking.duration} phút)
                            </Typography>
                          </Stack>
                        </Box>
                      </Stack>
                    </Grid>
                  </Grid>
                  <Divider sx={{ my: 2 }} />
                  <Grid container spacing={2}>
                    <Grid item xs={4}>
                      <Typography variant="caption" color="text.secondary">
                        Tổng tiền
                      </Typography>
                      <Typography variant="h6">
                        {formatCurrency(booking.totalAmount)}
                      </Typography>
                    </Grid>
                    <Grid item xs={4}>
                      <Typography variant="caption" color="text.secondary">
                        Đã thanh toán
                      </Typography>
                      <Typography variant="h6" color="success.main">
                        {formatCurrency(booking.paidAmount)}
                      </Typography>
                    </Grid>
                    <Grid item xs={4}>
                      <Typography variant="caption" color="text.secondary">
                        Còn lại
                      </Typography>
                      <Typography variant="h6" color="error.main">
                        {formatCurrency(booking.remainingAmount)}
                      </Typography>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>

            {/* Payment Amount */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Số tiền thanh toán"
                type="number"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                InputProps={{
                  endAdornment: <InputAdornment position="end">VND</InputAdornment>,
                }}
                helperText={`Số tiền còn lại: ${formatCurrency(booking.remainingAmount)}`}
              />
            </Grid>

            {/* Payment Method Selection */}
            <Grid item xs={12}>
              <FormControl component="fieldset">
                <FormLabel component="legend">Phương thức thanh toán</FormLabel>
                <RadioGroup
                  value={selectedMethod}
                  onChange={(e) => setSelectedMethod(e.target.value)}
                >
                  <Grid container spacing={2} sx={{ mt: 1 }}>
                    {PAYMENT_METHODS.map((method) => (
                      <Grid item xs={12} sm={6} key={method.code}>
                        <Paper
                          variant="outlined"
                          sx={{
                            p: 2,
                            cursor: 'pointer',
                            border: selectedMethod === method.code ? 2 : 1,
                            borderColor:
                              selectedMethod === method.code
                                ? 'primary.main'
                                : 'divider',
                            '&:hover': {
                              borderColor: 'primary.main',
                              bgcolor: 'action.hover',
                            },
                          }}
                          onClick={() => setSelectedMethod(method.code)}
                        >
                          <FormControlLabel
                            value={method.code}
                            control={<Radio />}
                            label={
                              <Stack direction="row" spacing={1} alignItems="center">
                                <Typography variant="h5">{method.icon}</Typography>
                                <Box>
                                  <Typography variant="body1" fontWeight="medium">
                                    {method.name}
                                  </Typography>
                                  <Typography variant="caption" color="text.secondary">
                                    {method.description}
                                  </Typography>
                                </Box>
                              </Stack>
                            }
                            sx={{ width: '100%', m: 0 }}
                          />
                        </Paper>
                      </Grid>
                    ))}
                  </Grid>
                </RadioGroup>
              </FormControl>
            </Grid>

            {/* Online Payment Info */}
            {selectedPaymentMethod?.type === 'online' && (
              <Grid item xs={12}>
                <Alert severity="info">
                  Sau khi nhấn "Xử lý thanh toán", bạn sẽ được chuyển đến trang thanh toán của{' '}
                  {selectedPaymentMethod.name}. Vui lòng hoàn tất thanh toán trong vòng 15 phút.
                </Alert>
              </Grid>
            )}

            {/* Transaction ID (for offline methods) */}
            {selectedPaymentMethod?.type === 'offline' && (
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Mã giao dịch / Tham chiếu"
                  placeholder="VD: Số biên lai, mã chuyển khoản..."
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                />
              </Grid>
            )}

            {/* Notes */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Ghi chú"
                multiline
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ghi chú thêm về giao dịch..."
              />
            </Grid>
          </Grid>
        )}

        {/* Step 3: Receipt */}
        {step === 'receipt' && paymentResult && (
          <Box sx={{ textAlign: 'center' }}>
            <CheckCircle sx={{ fontSize: 80, color: 'success.main', mb: 2 }} />
            <Typography variant="h5" gutterBottom>
              Thanh toán thành công!
            </Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Giao dịch đã được xử lý thành công
            </Typography>

            <Card variant="outlined" sx={{ mt: 3, textAlign: 'left' }}>
              <CardContent>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Biên lai thanh toán
                </Typography>
                <Divider sx={{ my: 2 }} />
                <Stack spacing={2}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Mã giao dịch
                    </Typography>
                    <Typography variant="body1" fontWeight="medium">
                      {paymentResult.transactionId}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Mã booking
                    </Typography>
                    <Typography variant="body1">{paymentResult.bookingCode}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Khách hàng
                    </Typography>
                    <Typography variant="body1">{paymentResult.customerName}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Số tiền
                    </Typography>
                    <Typography variant="h6" color="success.main">
                      {formatCurrency(paymentResult.amount)}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Phương thức
                    </Typography>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Typography variant="h6">{paymentResult.paymentMethodIcon}</Typography>
                      <Typography variant="body1">{paymentResult.paymentMethod}</Typography>
                    </Stack>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Thời gian
                    </Typography>
                    <Typography variant="body1">
                      {new Date(paymentResult.timestamp).toLocaleString('vi-VN')}
                    </Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>

            <Button
              variant="outlined"
              startIcon={<Print />}
              onClick={handlePrintReceipt}
              sx={{ mt: 2 }}
            >
              In biên lai
            </Button>
          </Box>
        )}
      </DialogContent>

      <DialogActions>
        {step === 'search' && (
          <Button onClick={onClose}>Hủy</Button>
        )}

        {step === 'payment' && (
          <>
            <Button onClick={() => setStep('search')}>Quay lại</Button>
            <Button onClick={onClose}>Hủy</Button>
            <Button
              variant="contained"
              onClick={handleProcessPayment}
              disabled={loading || !paymentAmount || parseFloat(paymentAmount) <= 0}
              startIcon={loading ? <CircularProgress size={20} /> : <PaymentIcon />}
            >
              {loading ? 'Đang xử lý...' : 'Xử lý thanh toán'}
            </Button>
          </>
        )}

        {step === 'receipt' && (
          <Button variant="contained" onClick={onClose}>
            Đóng
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default ProcessPayment;

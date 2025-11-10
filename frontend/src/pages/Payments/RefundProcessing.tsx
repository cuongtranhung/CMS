import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  TextField,
  Button,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Alert,
  Divider,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Stepper,
  Step,
  StepLabel,
  CircularProgress,
} from '@mui/material';
import {
  Search,
  Receipt,
  Person,
  Payment,
  CalendarToday,
  Warning,
  CheckCircle,
  Cancel,
} from '@mui/icons-material';
import MainLayout from '../../components/Layout/MainLayout';
import PageHeader from '../../components/common/PageHeader';
import paymentService from '../../services/paymentService';

interface Transaction {
  id: string;
  bookingId: string;
  customerName: string;
  customerPhone: string;
  courtName: string;
  date: string;
  time: string;
  originalAmount: number;
  paymentMethod: string;
  status: string;
  transactionDate: string;
  paymentDetails: {
    accountNumber?: string;
    bankName?: string;
    walletId?: string;
  };
}

interface RefundRequest {
  transactionId: string;
  refundAmount: number;
  refundReason: string;
  refundReasonDetails: string;
  processingFee: number;
  netRefund: number;
}

type RefundStatus = 'pending' | 'approved' | 'processing' | 'completed' | 'rejected';

const RefundProcessing: React.FC = () => {
  const [searchId, setSearchId] = useState('');
  const [loading, setLoading] = useState(false);
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [refundAmount, setRefundAmount] = useState('');
  const [refundReason, setRefundReason] = useState('');
  const [refundReasonDetails, setRefundReasonDetails] = useState('');
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [refundStatus, setRefundStatus] = useState<RefundStatus | null>(null);
  const [activeStep, setActiveStep] = useState(0);

  const refundReasons = [
    'Khách hủy đặt sân',
    'Sân bảo trì đột xuất',
    'Thời tiết xấu',
    'Lỗi hệ thống',
    'Thanh toán trùng',
    'Yêu cầu từ khách hàng',
    'Lý do khác',
  ];

  const refundSteps = ['Tìm giao dịch', 'Nhập thông tin', 'Xác nhận', 'Xử lý hoàn tiền'];

  const PROCESSING_FEE_RATE = 0.02; // 2% phí xử lý
  const APPROVAL_THRESHOLD = 1000000; // 1 triệu VND cần phê duyệt

  const handleSearch = async () => {
    if (!searchId.trim()) {
      return;
    }

    setLoading(true);
    try {
      // Mock transaction data
      const mockTransaction: Transaction = {
        id: searchId,
        bookingId: 'BK-2024-001234',
        customerName: 'Nguyễn Văn A',
        customerPhone: '+84 912 345 678',
        courtName: 'Sân 1 - Pickleball',
        date: '15/01/2024',
        time: '18:00 - 19:30',
        originalAmount: 200000,
        paymentMethod: 'MoMo',
        status: 'completed',
        transactionDate: '10/01/2024 14:30:00',
        paymentDetails: {
          walletId: '0912345678',
        },
      };

      // In real app: await paymentService.getTransaction(searchId);
      setTransaction(mockTransaction);
      setActiveStep(1);
    } catch (error) {
      console.error('Error searching transaction:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateRefund = (): {
    originalAmount: number;
    refundAmount: number;
    processingFee: number;
    netRefund: number;
    needsApproval: boolean;
  } => {
    if (!transaction) {
      return {
        originalAmount: 0,
        refundAmount: 0,
        processingFee: 0,
        netRefund: 0,
        needsApproval: false,
      };
    }

    const originalAmount = transaction.originalAmount;
    const refundAmountValue = parseFloat(refundAmount) || 0;
    const processingFee = refundAmountValue * PROCESSING_FEE_RATE;
    const netRefund = refundAmountValue - processingFee;
    const needsApproval = refundAmountValue > APPROVAL_THRESHOLD;

    return {
      originalAmount,
      refundAmount: refundAmountValue,
      processingFee,
      netRefund,
      needsApproval,
    };
  };

  const handleSetFullRefund = () => {
    if (transaction) {
      setRefundAmount(transaction.originalAmount.toString());
    }
  };

  const handleProceedToConfirm = () => {
    if (!refundAmount || !refundReason) {
      return;
    }
    setActiveStep(2);
  };

  const handleConfirmRefund = () => {
    setConfirmDialogOpen(true);
  };

  const handleProcessRefund = async () => {
    setConfirmDialogOpen(false);
    setActiveStep(3);

    const calculation = calculateRefund();

    if (calculation.needsApproval) {
      // Needs approval workflow
      setRefundStatus('pending');
      setTimeout(() => {
        setRefundStatus('approved');
        setTimeout(() => {
          setRefundStatus('processing');
          setTimeout(() => {
            setRefundStatus('completed');
          }, 2000);
        }, 2000);
      }, 2000);
    } else {
      // Direct processing
      setRefundStatus('processing');
      setTimeout(() => {
        setRefundStatus('completed');
      }, 3000);
    }

    // In real app: await paymentService.processRefund(refundRequest);
  };

  const handleReset = () => {
    setSearchId('');
    setTransaction(null);
    setRefundAmount('');
    setRefundReason('');
    setRefundReasonDetails('');
    setRefundStatus(null);
    setActiveStep(0);
  };

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(value);
  };

  const getPaymentMethodDetails = () => {
    if (!transaction) return null;

    switch (transaction.paymentMethod) {
      case 'MoMo':
      case 'ZaloPay':
        return `Ví điện tử: ${transaction.paymentDetails.walletId}`;
      case 'VNPay':
      case 'Chuyển khoản':
        return `${transaction.paymentDetails.bankName} - ${transaction.paymentDetails.accountNumber}`;
      case 'Tiền mặt':
        return 'Hoàn tiền trực tiếp tại quầy';
      default:
        return transaction.paymentMethod;
    }
  };

  const calculation = calculateRefund();

  return (
    <MainLayout>
      <PageHeader
        title="Xử lý hoàn tiền"
        subtitle="Quản lý yêu cầu hoàn tiền cho các giao dịch thanh toán"
        breadcrumbs={[
          { label: 'Trang chủ', path: '/' },
          { label: 'Thanh toán', path: '/payments' },
          { label: 'Xử lý hoàn tiền' },
        ]}
      />

      <Box sx={{ p: 3 }}>
        {/* Stepper */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Stepper activeStep={activeStep} alternativeLabel>
              {refundSteps.map((label) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>
          </CardContent>
        </Card>

        {/* Step 1: Search Transaction */}
        {activeStep === 0 && (
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Tìm kiếm giao dịch
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
                <TextField
                  fullWidth
                  label="Mã giao dịch"
                  placeholder="Nhập mã giao dịch cần hoàn tiền"
                  value={searchId}
                  onChange={(e) => setSearchId(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  InputProps={{
                    startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />,
                  }}
                />
                <Button variant="contained" onClick={handleSearch} disabled={!searchId.trim() || loading} sx={{ minWidth: 120 }}>
                  {loading ? <CircularProgress size={24} /> : 'Tìm kiếm'}
                </Button>
              </Box>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Enter Refund Details */}
        {activeStep === 1 && transaction && (
          <Grid container spacing={3}>
            {/* Transaction Details */}
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Thông tin giao dịch
                  </Typography>
                  <Table size="small">
                    <TableBody>
                      <TableRow>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Receipt fontSize="small" color="action" />
                            <Typography variant="body2" color="text.secondary">
                              Mã giao dịch
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" fontWeight="bold">
                            {transaction.id}
                          </Typography>
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Person fontSize="small" color="action" />
                            <Typography variant="body2" color="text.secondary">
                              Khách hàng
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">{transaction.customerName}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {transaction.customerPhone}
                          </Typography>
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            Sân đặt
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">{transaction.courtName}</Typography>
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <CalendarToday fontSize="small" color="action" />
                            <Typography variant="body2" color="text.secondary">
                              Thời gian
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {transaction.date} - {transaction.time}
                          </Typography>
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Payment fontSize="small" color="action" />
                            <Typography variant="body2" color="text.secondary">
                              Phương thức
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">{transaction.paymentMethod}</Typography>
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            Số tiền gốc
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="h6" color="primary">
                            {formatCurrency(transaction.originalAmount)}
                          </Typography>
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            Trạng thái
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip label="Đã thanh toán" size="small" color="success" />
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </Grid>

            {/* Refund Form */}
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Thông tin hoàn tiền
                  </Typography>

                  {/* Refund Amount */}
                  <Box sx={{ mt: 2 }}>
                    <TextField
                      fullWidth
                      label="Số tiền hoàn lại"
                      type="number"
                      value={refundAmount}
                      onChange={(e) => setRefundAmount(e.target.value)}
                      inputProps={{ min: 0, max: transaction.originalAmount, step: 1000 }}
                      helperText={`Tối đa: ${formatCurrency(transaction.originalAmount)}`}
                    />
                    <Button size="small" onClick={handleSetFullRefund} sx={{ mt: 1 }}>
                      Hoàn tiền toàn bộ
                    </Button>
                  </Box>

                  {/* Refund Reason */}
                  <FormControl fullWidth sx={{ mt: 2 }}>
                    <InputLabel>Lý do hoàn tiền</InputLabel>
                    <Select value={refundReason} onChange={(e) => setRefundReason(e.target.value)} label="Lý do hoàn tiền">
                      {refundReasons.map((reason) => (
                        <MenuItem key={reason} value={reason}>
                          {reason}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  {/* Refund Reason Details */}
                  <TextField
                    fullWidth
                    label="Chi tiết lý do"
                    multiline
                    rows={3}
                    value={refundReasonDetails}
                    onChange={(e) => setRefundReasonDetails(e.target.value)}
                    placeholder="Nhập thêm chi tiết về lý do hoàn tiền..."
                    sx={{ mt: 2 }}
                  />

                  <Divider sx={{ my: 2 }} />

                  {/* Calculation Summary */}
                  {refundAmount && (
                    <Box>
                      <Typography variant="subtitle2" gutterBottom>
                        Chi tiết hoàn tiền
                      </Typography>
                      <Table size="small">
                        <TableBody>
                          <TableRow>
                            <TableCell>Số tiền gốc:</TableCell>
                            <TableCell align="right">{formatCurrency(calculation.originalAmount)}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>Số tiền hoàn:</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                              {formatCurrency(calculation.refundAmount)}
                            </TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>
                              <Typography variant="body2" color="text.secondary">
                                Phí xử lý (2%):
                              </Typography>
                            </TableCell>
                            <TableCell align="right" sx={{ color: 'error.main' }}>
                              -{formatCurrency(calculation.processingFee)}
                            </TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>
                              <Typography variant="body2" fontWeight="bold">
                                Khách nhận:
                              </Typography>
                            </TableCell>
                            <TableCell align="right">
                              <Typography variant="h6" color="success.main">
                                {formatCurrency(calculation.netRefund)}
                              </Typography>
                            </TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>

                      {calculation.processingFee > 0 && (
                        <Alert severity="warning" icon={<Warning />} sx={{ mt: 2 }}>
                          Phí xử lý hoàn tiền sẽ được trừ từ số tiền hoàn lại
                        </Alert>
                      )}

                      {calculation.needsApproval && (
                        <Alert severity="info" sx={{ mt: 2 }}>
                          Yêu cầu hoàn tiền trên 1 triệu VND cần được phê duyệt
                        </Alert>
                      )}
                    </Box>
                  )}

                  {/* Refund To */}
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Hoàn tiền về
                    </Typography>
                    <Alert severity="info" icon={<Payment />}>
                      {getPaymentMethodDetails()}
                    </Alert>
                  </Box>

                  {/* Action Buttons */}
                  <Box sx={{ mt: 3, display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                    <Button onClick={handleReset}>Hủy</Button>
                    <Button
                      variant="contained"
                      onClick={handleProceedToConfirm}
                      disabled={!refundAmount || !refundReason}
                    >
                      Tiếp tục
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}

        {/* Step 3: Confirmation */}
        {activeStep === 2 && transaction && (
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Xác nhận hoàn tiền
              </Typography>
              <Alert severity="warning" sx={{ mb: 3 }}>
                Vui lòng kiểm tra kỹ thông tin trước khi xác nhận hoàn tiền. Hành động này không thể hoàn tác.
              </Alert>

              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" gutterBottom>
                    Thông tin khách hàng
                  </Typography>
                  <Typography variant="body2">Tên: {transaction.customerName}</Typography>
                  <Typography variant="body2">SĐT: {transaction.customerPhone}</Typography>
                  <Typography variant="body2" sx={{ mt: 2 }}>
                    Phương thức: {transaction.paymentMethod}
                  </Typography>
                  <Typography variant="body2">{getPaymentMethodDetails()}</Typography>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" gutterBottom>
                    Chi tiết hoàn tiền
                  </Typography>
                  <Typography variant="body2">Lý do: {refundReason}</Typography>
                  {refundReasonDetails && (
                    <Typography variant="body2" color="text.secondary">
                      {refundReasonDetails}
                    </Typography>
                  )}
                  <Typography variant="h6" color="success.main" sx={{ mt: 2 }}>
                    Số tiền hoàn: {formatCurrency(calculation.netRefund)}
                  </Typography>
                </Grid>
              </Grid>

              <Box sx={{ mt: 3, display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                <Button onClick={() => setActiveStep(1)}>Quay lại</Button>
                <Button variant="contained" color="primary" onClick={handleConfirmRefund}>
                  Xác nhận hoàn tiền
                </Button>
              </Box>
            </CardContent>
          </Card>
        )}

        {/* Step 4: Processing Status */}
        {activeStep === 3 && (
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 6 }}>
              {refundStatus === 'pending' && (
                <>
                  <CircularProgress size={60} />
                  <Typography variant="h6" sx={{ mt: 3 }}>
                    Đang chờ phê duyệt...
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Yêu cầu hoàn tiền đang được gửi đến quản lý để phê duyệt
                  </Typography>
                </>
              )}

              {refundStatus === 'approved' && (
                <>
                  <CheckCircle sx={{ fontSize: 60, color: 'success.main' }} />
                  <Typography variant="h6" sx={{ mt: 3 }}>
                    Đã phê duyệt
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Yêu cầu hoàn tiền đã được phê duyệt, đang xử lý...
                  </Typography>
                </>
              )}

              {refundStatus === 'processing' && (
                <>
                  <CircularProgress size={60} />
                  <Typography variant="h6" sx={{ mt: 3 }}>
                    Đang xử lý hoàn tiền...
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Vui lòng đợi trong giây lát
                  </Typography>
                </>
              )}

              {refundStatus === 'completed' && (
                <>
                  <CheckCircle sx={{ fontSize: 60, color: 'success.main' }} />
                  <Typography variant="h6" sx={{ mt: 3 }}>
                    Hoàn tiền thành công!
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    Số tiền {formatCurrency(calculation.netRefund)} đã được hoàn lại cho khách hàng
                  </Typography>
                  <Button variant="contained" onClick={handleReset}>
                    Xử lý hoàn tiền mới
                  </Button>
                </>
              )}

              {refundStatus === 'rejected' && (
                <>
                  <Cancel sx={{ fontSize: 60, color: 'error.main' }} />
                  <Typography variant="h6" sx={{ mt: 3 }}>
                    Yêu cầu bị từ chối
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    Yêu cầu hoàn tiền đã bị từ chối bởi quản lý
                  </Typography>
                  <Button variant="contained" onClick={handleReset}>
                    Quay lại
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        )}

        {/* Confirmation Dialog */}
        <Dialog open={confirmDialogOpen} onClose={() => setConfirmDialogOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Xác nhận hoàn tiền</DialogTitle>
          <DialogContent>
            <Alert severity="warning" sx={{ mb: 2 }}>
              Bạn có chắc chắn muốn hoàn tiền {formatCurrency(calculation.netRefund)} cho khách hàng này không?
            </Alert>
            <Typography variant="body2">Hành động này không thể hoàn tác sau khi xử lý.</Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setConfirmDialogOpen(false)}>Hủy</Button>
            <Button onClick={handleProcessRefund} variant="contained" color="primary">
              Xác nhận
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </MainLayout>
  );
};

export default RefundProcessing;

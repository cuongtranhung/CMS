import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Typography,
  Box,
  Tabs,
  Tab,
  Grid,
  Chip,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TextField,
  CircularProgress,
  Alert,
  Divider,
} from '@mui/material';
import {
  Timeline,
  TimelineItem,
  TimelineSeparator,
  TimelineConnector,
  TimelineContent,
  TimelineDot,
} from '@mui/lab';
import {
  Close as CloseIcon,
  Edit as EditIcon,
  Cancel as CancelIcon,
  CheckCircle as CompleteIcon,
  Print as PrintIcon,
  Sms as SmsIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Save as SaveIcon,
} from '@mui/icons-material';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`booking-tabpanel-${index}`}
      aria-labelledby={`booking-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

interface Props {
  open: boolean;
  onClose: () => void;
  bookingId: string;
}

interface BookingDetail {
  id: string;
  bookingCode: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  customer: {
    id: string;
    name: string;
    phone: string;
    email: string;
  };
  court: {
    id: string;
    name: string;
    venue: string;
    type: string;
  };
  startTime: string;
  endTime: string;
  duration: number;
  playersCount: number;
  totalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  paymentStatus: 'unpaid' | 'partial' | 'paid' | 'refunded';
  paymentMethod?: string;
  transactionId?: string;
  bookingNotes?: string;
  adminNotes?: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  payments: Array<{
    id: string;
    amount: number;
    method: string;
    transactionId?: string;
    paidAt: string;
    paidBy: string;
  }>;
  history: Array<{
    id: string;
    timestamp: string;
    action: string;
    description: string;
    user: string;
  }>;
}

const BookingDetailModal: React.FC<Props> = ({ open, onClose, bookingId }) => {
  const [currentTab, setCurrentTab] = useState(0);
  const [booking, setBooking] = useState<BookingDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [notes, setNotes] = useState({
    bookingNotes: '',
    adminNotes: '',
  });

  useEffect(() => {
    if (open && bookingId) {
      loadBookingDetail();
    }
  }, [open, bookingId]);

  const loadBookingDetail = async () => {
    setLoading(true);
    setError(null);
    try {
      // TODO: Replace with actual API call
      // const response = await bookingService.getById(bookingId);
      // setBooking(response.data);

      // Mock data for demonstration
      setTimeout(() => {
        const mockBooking: BookingDetail = {
          id: bookingId,
          bookingCode: 'BK2024001234',
          status: 'confirmed',
          customer: {
            id: 'cust001',
            name: 'Nguyễn Văn A',
            phone: '+84 912 345 678',
            email: 'nguyenvana@email.com',
          },
          court: {
            id: 'court001',
            name: 'Sân 1',
            venue: 'Cụm sân Pickleball Hà Nội',
            type: 'Pickleball',
          },
          startTime: '2024-01-15T14:00:00Z',
          endTime: '2024-01-15T16:00:00Z',
          duration: 120,
          playersCount: 4,
          totalAmount: 400000,
          paidAmount: 400000,
          remainingAmount: 0,
          paymentStatus: 'paid',
          paymentMethod: 'MoMo',
          transactionId: 'MOMO2024001234',
          bookingNotes: 'Cần mượn thêm 2 vợt',
          adminNotes: 'Khách hàng VIP, ưu tiên phục vụ',
          createdAt: '2024-01-10T10:00:00Z',
          updatedAt: '2024-01-10T10:30:00Z',
          createdBy: 'Lê Thị B (Lễ tân)',
          payments: [
            {
              id: 'pay001',
              amount: 400000,
              method: 'MoMo',
              transactionId: 'MOMO2024001234',
              paidAt: '2024-01-10T10:15:00Z',
              paidBy: 'Nguyễn Văn A',
            },
          ],
          history: [
            {
              id: 'hist001',
              timestamp: '2024-01-10T10:00:00Z',
              action: 'created',
              description: 'Đặt sân mới',
              user: 'Lê Thị B (Lễ tân)',
            },
            {
              id: 'hist002',
              timestamp: '2024-01-10T10:15:00Z',
              action: 'payment',
              description: 'Thanh toán 400,000đ qua MoMo',
              user: 'Nguyễn Văn A',
            },
            {
              id: 'hist003',
              timestamp: '2024-01-10T10:30:00Z',
              action: 'confirmed',
              description: 'Xác nhận đặt sân',
              user: 'Lê Thị B (Lễ tân)',
            },
          ],
        };
        setBooking(mockBooking);
        setNotes({
          bookingNotes: mockBooking.bookingNotes || '',
          adminNotes: mockBooking.adminNotes || '',
        });
        setLoading(false);
      }, 500);
    } catch (err) {
      setError('Không thể tải thông tin đặt sân. Vui lòng thử lại.');
      setLoading(false);
    }
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setCurrentTab(newValue);
  };

  const handleSaveNotes = async () => {
    setSaving(true);
    try {
      // TODO: Replace with actual API call
      // await bookingService.updateNotes(bookingId, notes);
      setTimeout(() => {
        setSaving(false);
        // Show success message
      }, 500);
    } catch (err) {
      setSaving(false);
      // Show error message
    }
  };

  const handleEditBooking = () => {
    // TODO: Implement edit booking logic
    console.log('Edit booking:', bookingId);
  };

  const handleCancelBooking = () => {
    // TODO: Implement cancel booking logic with reason dialog
    console.log('Cancel booking:', bookingId);
  };

  const handleCompleteBooking = () => {
    // TODO: Implement complete booking logic
    console.log('Complete booking:', bookingId);
  };

  const handlePrintReceipt = () => {
    // TODO: Implement print receipt logic
    console.log('Print receipt:', bookingId);
  };

  const handleSendSMS = () => {
    // TODO: Implement send SMS logic
    console.log('Send SMS to:', booking?.customer.phone);
  };

  const handleSendEmail = () => {
    // TODO: Implement send email logic
    console.log('Send email to:', booking?.customer.email);
  };

  const handleCallCustomer = () => {
    window.location.href = `tel:${booking?.customer.phone}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'warning';
      case 'confirmed':
        return 'info';
      case 'completed':
        return 'success';
      case 'cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending':
        return 'Chờ xác nhận';
      case 'confirmed':
        return 'Đã xác nhận';
      case 'completed':
        return 'Hoàn thành';
      case 'cancelled':
        return 'Đã hủy';
      default:
        return status;
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'unpaid':
        return 'error';
      case 'partial':
        return 'warning';
      case 'paid':
        return 'success';
      case 'refunded':
        return 'info';
      default:
        return 'default';
    }
  };

  const getPaymentStatusLabel = (status: string) => {
    switch (status) {
      case 'unpaid':
        return 'Chưa thanh toán';
      case 'partial':
        return 'Thanh toán một phần';
      case 'paid':
        return 'Đã thanh toán';
      case 'refunded':
        return 'Đã hoàn tiền';
      default:
        return status;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  };

  const formatDateTime = (dateString: string) => {
    return format(new Date(dateString), 'dd/MM/yyyy HH:mm', { locale: vi });
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'dd/MM/yyyy', { locale: vi });
  };

  const formatTime = (dateString: string) => {
    return format(new Date(dateString), 'HH:mm', { locale: vi });
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'created':
        return <TimelineDot color="primary" />;
      case 'payment':
        return <TimelineDot color="success" />;
      case 'confirmed':
        return <TimelineDot color="info" />;
      case 'modified':
        return <TimelineDot color="warning" />;
      case 'completed':
        return <TimelineDot color="success" />;
      case 'cancelled':
        return <TimelineDot color="error" />;
      default:
        return <TimelineDot />;
    }
  };

  const canEdit = booking?.status !== 'completed' && booking?.status !== 'cancelled';
  const canCancel = booking?.status !== 'completed' && booking?.status !== 'cancelled';
  const canComplete = booking?.status === 'confirmed';

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box>
            <Typography variant="h6">Chi tiết đặt sân</Typography>
            {booking && (
              <Typography variant="body2" color="text.secondary">
                Mã đặt sân: {booking.bookingCode}
              </Typography>
            )}
          </Box>
          <IconButton onClick={onClose} size="small">
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent dividers>
        {loading && (
          <Box display="flex" justifyContent="center" alignItems="center" minHeight={400}>
            <CircularProgress />
          </Box>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {!loading && booking && (
          <>
            <Tabs value={currentTab} onChange={handleTabChange} sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <Tab label="Thông tin booking" />
              <Tab label="Thanh toán" />
              <Tab label="Lịch sử" />
              <Tab label="Ghi chú" />
            </Tabs>

            {/* Tab 1: Thông tin booking */}
            <TabPanel value={currentTab} index={0}>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <Box display="flex" alignItems="center" gap={2}>
                    <Typography variant="h6">Trạng thái:</Typography>
                    <Chip label={getStatusLabel(booking.status)} color={getStatusColor(booking.status)} />
                  </Box>
                </Grid>

                <Grid item xs={12}>
                  <Divider />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Thông tin khách hàng
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    <strong>Họ tên:</strong> {booking.customer.name}
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    <strong>Số điện thoại:</strong> {booking.customer.phone}
                  </Typography>
                  <Typography variant="body1">
                    <strong>Email:</strong> {booking.customer.email}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Thông tin sân
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    <strong>Tên sân:</strong> {booking.court.name}
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    <strong>Cụm sân:</strong> {booking.court.venue}
                  </Typography>
                  <Typography variant="body1">
                    <strong>Loại sân:</strong> {booking.court.type}
                  </Typography>
                </Grid>

                <Grid item xs={12}>
                  <Divider />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Thời gian
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    <strong>Ngày:</strong> {formatDate(booking.startTime)}
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    <strong>Giờ bắt đầu:</strong> {formatTime(booking.startTime)}
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    <strong>Giờ kết thúc:</strong> {formatTime(booking.endTime)}
                  </Typography>
                  <Typography variant="body1">
                    <strong>Thời lượng:</strong> {booking.duration} phút
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Thông tin khác
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    <strong>Số người chơi:</strong> {booking.playersCount}
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    <strong>Ngày tạo:</strong> {formatDateTime(booking.createdAt)}
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    <strong>Cập nhật lần cuối:</strong> {formatDateTime(booking.updatedAt)}
                  </Typography>
                  <Typography variant="body1">
                    <strong>Người tạo:</strong> {booking.createdBy}
                  </Typography>
                </Grid>
              </Grid>
            </TabPanel>

            {/* Tab 2: Thanh toán */}
            <TabPanel value={currentTab} index={1}>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <Box textAlign="center" py={2}>
                    <Typography variant="h4" gutterBottom>
                      {formatCurrency(booking.totalAmount)}
                    </Typography>
                    <Chip
                      label={getPaymentStatusLabel(booking.paymentStatus)}
                      color={getPaymentStatusColor(booking.paymentStatus)}
                      size="large"
                    />
                  </Box>
                </Grid>

                <Grid item xs={12}>
                  <Divider />
                </Grid>

                <Grid item xs={12} sm={4}>
                  <Paper variant="outlined" sx={{ p: 2, textAlign: 'center' }}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Tổng tiền
                    </Typography>
                    <Typography variant="h6">{formatCurrency(booking.totalAmount)}</Typography>
                  </Paper>
                </Grid>

                <Grid item xs={12} sm={4}>
                  <Paper variant="outlined" sx={{ p: 2, textAlign: 'center', borderColor: 'success.main' }}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Đã thanh toán
                    </Typography>
                    <Typography variant="h6" color="success.main">
                      {formatCurrency(booking.paidAmount)}
                    </Typography>
                  </Paper>
                </Grid>

                <Grid item xs={12} sm={4}>
                  <Paper
                    variant="outlined"
                    sx={{
                      p: 2,
                      textAlign: 'center',
                      borderColor: booking.remainingAmount > 0 ? 'error.main' : 'divider',
                    }}
                  >
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Còn lại
                    </Typography>
                    <Typography variant="h6" color={booking.remainingAmount > 0 ? 'error.main' : 'text.primary'}>
                      {formatCurrency(booking.remainingAmount)}
                    </Typography>
                  </Paper>
                </Grid>

                {booking.payments.length > 0 && (
                  <Grid item xs={12}>
                    <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>
                      Lịch sử thanh toán
                    </Typography>
                    <TableContainer component={Paper} variant="outlined">
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>Thời gian</TableCell>
                            <TableCell>Số tiền</TableCell>
                            <TableCell>Phương thức</TableCell>
                            <TableCell>Mã giao dịch</TableCell>
                            <TableCell>Người thanh toán</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {booking.payments.map((payment) => (
                            <TableRow key={payment.id}>
                              <TableCell>{formatDateTime(payment.paidAt)}</TableCell>
                              <TableCell>{formatCurrency(payment.amount)}</TableCell>
                              <TableCell>{payment.method}</TableCell>
                              <TableCell>{payment.transactionId || '-'}</TableCell>
                              <TableCell>{payment.paidBy}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </Grid>
                )}

                {booking.paymentMethod && (
                  <Grid item xs={12}>
                    <Typography variant="body1" gutterBottom>
                      <strong>Phương thức thanh toán:</strong> {booking.paymentMethod}
                    </Typography>
                    {booking.transactionId && (
                      <Typography variant="body1">
                        <strong>Mã giao dịch:</strong> {booking.transactionId}
                      </Typography>
                    )}
                  </Grid>
                )}
              </Grid>
            </TabPanel>

            {/* Tab 3: Lịch sử */}
            <TabPanel value={currentTab} index={2}>
              <Timeline position="right">
                {booking.history.map((event, index) => (
                  <TimelineItem key={event.id}>
                    <TimelineSeparator>
                      {getActionIcon(event.action)}
                      {index < booking.history.length - 1 && <TimelineConnector />}
                    </TimelineSeparator>
                    <TimelineContent>
                      <Paper variant="outlined" sx={{ p: 2 }}>
                        <Typography variant="subtitle2" gutterBottom>
                          {event.description}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          {formatDateTime(event.timestamp)}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Bởi: {event.user}
                        </Typography>
                      </Paper>
                    </TimelineContent>
                  </TimelineItem>
                ))}
              </Timeline>
            </TabPanel>

            {/* Tab 4: Ghi chú */}
            <TabPanel value={currentTab} index={3}>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    multiline
                    rows={4}
                    label="Ghi chú của khách hàng"
                    value={notes.bookingNotes}
                    onChange={(e) => setNotes({ ...notes, bookingNotes: e.target.value })}
                    placeholder="Nhập ghi chú từ khách hàng..."
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    multiline
                    rows={4}
                    label="Ghi chú nội bộ (chỉ nhân viên)"
                    value={notes.adminNotes}
                    onChange={(e) => setNotes({ ...notes, adminNotes: e.target.value })}
                    placeholder="Nhập ghi chú nội bộ..."
                  />
                </Grid>

                <Grid item xs={12}>
                  <Button
                    variant="contained"
                    startIcon={<SaveIcon />}
                    onClick={handleSaveNotes}
                    disabled={saving}
                  >
                    {saving ? 'Đang lưu...' : 'Lưu ghi chú'}
                  </Button>
                </Grid>
              </Grid>
            </TabPanel>
          </>
        )}
      </DialogContent>

      {!loading && booking && (
        <DialogActions sx={{ p: 2, gap: 1, flexWrap: 'wrap' }}>
          <Box sx={{ flexGrow: 1, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            {canEdit && (
              <Button variant="outlined" startIcon={<EditIcon />} onClick={handleEditBooking}>
                Sửa
              </Button>
            )}
            {canCancel && (
              <Button variant="outlined" color="error" startIcon={<CancelIcon />} onClick={handleCancelBooking}>
                Hủy booking
              </Button>
            )}
            {canComplete && (
              <Button variant="outlined" color="success" startIcon={<CompleteIcon />} onClick={handleCompleteBooking}>
                Hoàn thành
              </Button>
            )}
          </Box>

          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Button variant="outlined" startIcon={<PrintIcon />} onClick={handlePrintReceipt}>
              In phiếu
            </Button>
            <Button variant="outlined" startIcon={<SmsIcon />} onClick={handleSendSMS}>
              Gửi SMS
            </Button>
            <Button variant="outlined" startIcon={<EmailIcon />} onClick={handleSendEmail}>
              Gửi Email
            </Button>
            <Button variant="outlined" startIcon={<PhoneIcon />} onClick={handleCallCustomer}>
              Gọi điện
            </Button>
          </Box>
        </DialogActions>
      )}
    </Dialog>
  );
};

export default BookingDetailModal;

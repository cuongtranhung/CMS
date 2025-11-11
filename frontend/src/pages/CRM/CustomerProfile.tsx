import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Chip,
  Card,
  CardContent,
  Avatar,
  Typography,
  Grid,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Divider,
  Stack,
  LinearProgress,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
} from '@mui/material';
import {
  Timeline,
  TimelineItem,
  TimelineSeparator,
  TimelineConnector,
  TimelineContent,
  TimelineDot,
} from '@mui/lab'
import {
  ArrowBack as BackIcon,
  Edit as EditIcon,
  Email as EmailIcon,
  Sms as SmsIcon,
  Note as NoteIcon,
  Group as GroupIcon,
  TrendingUp,
  Phone,
  LocationOn,
  CalendarToday,
  AttachMoney,
  AccountBalance,
  Star,
  EmojiEvents,
  MoreVert,
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import MainLayout from '../../components/layout/MainLayout';
import PageHeader from '../../components/Common/PageHeader';
import crmService, {
  CustomerDto,
  BookingHistoryDto,
  PaymentHistoryDto,
  LoyaltyPointTransaction,
  ActivityDto,
  RFMSegment,
  LoyaltyTier,
} from '../../services/crmService';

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
      id={`customer-tabpanel-${index}`}
      aria-labelledby={`customer-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

const CustomerProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState<CustomerDto | null>(null);
  const [bookings, setBookings] = useState<BookingHistoryDto[]>([]);
  const [payments, setPayments] = useState<PaymentHistoryDto[]>([]);
  const [loyaltyTransactions, setLoyaltyTransactions] = useState<LoyaltyPointTransaction[]>([]);
  const [activities, setActivities] = useState<ActivityDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(0);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [noteDialogOpen, setNoteDialogOpen] = useState(false);

  useEffect(() => {
    if (id) {
      loadCustomerData(id);
    }
  }, [id]);

  const loadCustomerData = async (customerId: string) => {
    try {
      setLoading(true);
      const [
        customerData,
        bookingData,
        paymentData,
        loyaltyData,
        activityData,
      ] = await Promise.all([
        crmService.getCustomerById(customerId),
        crmService.getBookingHistory(customerId),
        crmService.getPaymentHistory(customerId),
        crmService.getLoyaltyTransactions(customerId),
        crmService.getActivityTimeline(customerId),
      ]);

      setCustomer(customerData);
      setBookings(bookingData);
      setPayments(paymentData);
      setLoyaltyTransactions(loyaltyData);
      setActivities(activityData);
    } catch (error) {
      console.error('Failed to load customer data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRFMSegmentColor = (segment: RFMSegment): any => {
    const colors: Record<RFMSegment, any> = {
      [RFMSegment.Champions]: 'secondary',
      [RFMSegment.Loyal]: 'primary',
      [RFMSegment.Potential]: 'info',
      [RFMSegment.New]: 'success',
      [RFMSegment.AtRisk]: 'warning',
      [RFMSegment.Hibernating]: 'default',
      [RFMSegment.Lost]: 'error',
      [RFMSegment.AboutToSleep]: 'warning',
      [RFMSegment.NeedAttention]: 'warning',
    };
    return colors[segment] || 'default';
  };

  const getLoyaltyTierColor = (tier: LoyaltyTier): string => {
    const colors: Record<LoyaltyTier, string> = {
      [LoyaltyTier.Bronze]: '#CD7F32',
      [LoyaltyTier.Silver]: '#C0C0C0',
      [LoyaltyTier.Gold]: '#FFD700',
      [LoyaltyTier.Platinum]: '#E5E4E2',
    };
    return colors[tier];
  };

  const getTierProgress = (tier: LoyaltyTier, points: number): number => {
    const thresholds = {
      [LoyaltyTier.Bronze]: { current: 0, next: 1000 },
      [LoyaltyTier.Silver]: { current: 1000, next: 5000 },
      [LoyaltyTier.Gold]: { current: 5000, next: 10000 },
      [LoyaltyTier.Platinum]: { current: 10000, next: 10000 },
    };
    const threshold = thresholds[tier];
    return ((points - threshold.current) / (threshold.next - threshold.current)) * 100;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'booking':
        return <CalendarToday fontSize="small" />;
      case 'payment':
        return <AttachMoney fontSize="small" />;
      case 'loyalty':
        return <Star fontSize="small" />;
      case 'support':
        return <Phone fontSize="small" />;
      case 'note':
        return <NoteIcon fontSize="small" />;
      case 'communication':
        return <EmailIcon fontSize="small" />;
      default:
        return <MoreVert fontSize="small" />;
    }
  };

  if (loading || !customer) {
    return (
      <MainLayout>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <Typography>Đang tải...</Typography>
        </Box>
      </MainLayout>
    );
  }

  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
  const avgPayment = payments.length > 0 ? totalPaid / payments.length : 0;
  const favoriteCourtMap = new Map<string, number>();
  bookings.forEach((b) => {
    favoriteCourtMap.set(b.courtName, (favoriteCourtMap.get(b.courtName) || 0) + 1);
  });
  const favoriteCourt = Array.from(favoriteCourtMap.entries()).sort((a, b) => b[1] - a[1])[0];

  return (
    <MainLayout>
      <PageHeader
        title="Hồ Sơ Khách Hàng"
        subtitle="Thông tin chi tiết và lịch sử giao dịch"
        action={
          <Button
            variant="outlined"
            startIcon={<BackIcon />}
            onClick={() => navigate('/customers')}
          >
            Quay Lại
          </Button>
        }
      />

      {/* Customer Header */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box display="flex" alignItems="flex-start" justifyContent="space-between">
            <Box display="flex" alignItems="center">
              <Avatar
                src={customer.avatar}
                alt={customer.name}
                sx={{ width: 100, height: 100, mr: 3 }}
              >
                {customer.name.charAt(0).toUpperCase()}
              </Avatar>
              <Box>
                <Typography variant="h4" gutterBottom>
                  {customer.name}
                </Typography>
                <Stack direction="row" spacing={1} mb={2}>
                  <Chip
                    label={customer.rfmSegment}
                    color={getRFMSegmentColor(customer.rfmSegment)}
                    size="small"
                  />
                  <Chip
                    label={customer.loyaltyTier}
                    size="small"
                    sx={{
                      bgcolor: getLoyaltyTierColor(customer.loyaltyTier),
                      color: '#000',
                      fontWeight: 'bold',
                    }}
                  />
                  <Chip
                    label={customer.status}
                    color={customer.status === 'Active' ? 'success' : 'default'}
                    size="small"
                  />
                </Stack>
                <Stack direction="row" spacing={3}>
                  <Box display="flex" alignItems="center">
                    <EmailIcon fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
                    <Typography variant="body2">{customer.email}</Typography>
                  </Box>
                  <Box display="flex" alignItems="center">
                    <Phone fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
                    <Typography variant="body2">{customer.phone}</Typography>
                  </Box>
                  <Box display="flex" alignItems="center">
                    <CalendarToday fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
                    <Typography variant="body2">
                      Tham gia {formatDate(customer.createdAt)}
                    </Typography>
                  </Box>
                </Stack>
              </Box>
            </Box>
            <Stack direction="row" spacing={1}>
              <IconButton color="primary" onClick={() => navigate(`/customers/${id}/edit`)}>
                <EditIcon />
              </IconButton>
              <IconButton color="primary" onClick={() => setNoteDialogOpen(true)}>
                <NoteIcon />
              </IconButton>
              <IconButton color="primary">
                <EmailIcon />
              </IconButton>
              <IconButton color="primary">
                <SmsIcon />
              </IconButton>
              <IconButton onClick={(e) => setAnchorEl(e.currentTarget)}>
                <MoreVert />
              </IconButton>
            </Stack>
          </Box>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" variant="body2">
                Tổng Chi Tiêu
              </Typography>
              <Typography variant="h5" sx={{ mt: 1 }}>
                {formatCurrency(customer.totalSpent)}
              </Typography>
              <Box display="flex" alignItems="center" mt={1}>
                <TrendingUp fontSize="small" color="success" />
                <Typography variant="caption" color="success.main" ml={0.5}>
                  +12.5% tháng này
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" variant="body2">
                Lượt Ghé Thăm
              </Typography>
              <Typography variant="h5" sx={{ mt: 1 }}>
                {customer.totalVisits}
              </Typography>
              <Typography variant="caption" color="textSecondary" display="block" mt={1}>
                Lần cuối: {formatDate(customer.lastVisit)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" variant="body2">
                Điểm Tích Lũy
              </Typography>
              <Typography variant="h5" sx={{ mt: 1 }}>
                {customer.loyaltyPoints.toLocaleString()}
              </Typography>
              <Typography variant="caption" color="textSecondary" display="block" mt={1}>
                Hạng {customer.loyaltyTier}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" variant="body2">
                Giá Trị Trọn Đời (CLV)
              </Typography>
              <Typography variant="h5" sx={{ mt: 1 }}>
                {formatCurrency(customer.clv)}
              </Typography>
              <Typography variant="caption" color="textSecondary" display="block" mt={1}>
                Dự kiến trong 12 tháng
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabs */}
      <Card>
        <Tabs
          value={activeTab}
          onChange={(_, newValue) => setActiveTab(newValue)}
          variant="scrollable"
          scrollButtons="auto"
        >
          <Tab label="Thông Tin Liên Hệ" />
          <Tab label={`Lịch Sử Đặt Sân (${bookings.length})`} />
          <Tab label={`Thanh Toán (${payments.length})`} />
          <Tab label={`Tích Lũy (${loyaltyTransactions.length})`} />
          <Tab label={`Hoạt Động (${activities.length})`} />
        </Tabs>

        <Divider />

        {/* Tab 1: Contact & Info */}
        <TabPanel value={activeTab} index={0}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom>
                Thông Tin Cá Nhân
              </Typography>
              <Box sx={{ pl: 2 }}>
                <Typography variant="body2" color="textSecondary" gutterBottom>
                  Họ Tên
                </Typography>
                <Typography variant="body1" gutterBottom>
                  {customer.name}
                </Typography>

                <Typography variant="body2" color="textSecondary" gutterBottom sx={{ mt: 2 }}>
                  Email
                </Typography>
                <Typography variant="body1" gutterBottom>
                  {customer.email}
                </Typography>

                <Typography variant="body2" color="textSecondary" gutterBottom sx={{ mt: 2 }}>
                  Số Điện Thoại
                </Typography>
                <Typography variant="body1" gutterBottom>
                  {customer.phone}
                </Typography>

                <Typography variant="body2" color="textSecondary" gutterBottom sx={{ mt: 2 }}>
                  Ngày Tham Gia
                </Typography>
                <Typography variant="body1" gutterBottom>
                  {formatDate(customer.createdAt)}
                </Typography>
              </Box>
            </Grid>

            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom>
                Tùy Chọn & Ghi Chú
              </Typography>
              <Box sx={{ pl: 2 }}>
                <Typography variant="body2" color="textSecondary" gutterBottom>
                  Trình Độ Chơi
                </Typography>
                <Typography variant="body1" gutterBottom>
                  {customer.preferences?.skillLevel || 'Chưa cập nhật'}
                </Typography>

                <Typography variant="body2" color="textSecondary" gutterBottom sx={{ mt: 2 }}>
                  Thời Gian Ưa Thích
                </Typography>
                <Typography variant="body1" gutterBottom>
                  {customer.preferences?.preferredTime || 'Chưa cập nhật'}
                </Typography>

                <Typography variant="body2" color="textSecondary" gutterBottom sx={{ mt: 2 }}>
                  Thẻ (Tags)
                </Typography>
                <Stack direction="row" spacing={1} flexWrap="wrap">
                  {customer.tags && customer.tags.length > 0 ? (
                    customer.tags.map((tag, index) => (
                      <Chip key={index} label={tag} size="small" />
                    ))
                  ) : (
                    <Typography variant="body1">Chưa có thẻ</Typography>
                  )}
                </Stack>
              </Box>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Tab 2: Booking History */}
        <TabPanel value={activeTab} index={1}>
          <Box sx={{ mb: 2 }}>
            <Typography variant="body2" color="textSecondary">
              Tổng số lần đặt: <strong>{bookings.length}</strong>
            </Typography>
            {favoriteCourt && (
              <Typography variant="body2" color="textSecondary">
                Sân ưa thích: <strong>{favoriteCourt[0]}</strong> ({favoriteCourt[1]} lần)
              </Typography>
            )}
          </Box>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Ngày Đặt</TableCell>
                  <TableCell>Tên Sân</TableCell>
                  <TableCell>Giờ Bắt Đầu</TableCell>
                  <TableCell>Giờ Kết Thúc</TableCell>
                  <TableCell>Thời Lượng</TableCell>
                  <TableCell align="right">Số Tiền</TableCell>
                  <TableCell>Trạng Thái</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {bookings.slice(0, 10).map((booking) => (
                  <TableRow key={booking.id}>
                    <TableCell>{formatDate(booking.date)}</TableCell>
                    <TableCell>{booking.courtName}</TableCell>
                    <TableCell>{booking.startTime}</TableCell>
                    <TableCell>{booking.endTime}</TableCell>
                    <TableCell>{booking.duration} phút</TableCell>
                    <TableCell align="right">{formatCurrency(booking.amount)}</TableCell>
                    <TableCell>
                      <Chip label={booking.status} size="small" color="primary" />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>

        {/* Tab 3: Payments */}
        <TabPanel value={activeTab} index={2}>
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={4}>
              <Paper sx={{ p: 2 }}>
                <Typography variant="body2" color="textSecondary">
                  Tổng Đã Thanh Toán
                </Typography>
                <Typography variant="h6">{formatCurrency(totalPaid)}</Typography>
              </Paper>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Paper sx={{ p: 2 }}>
                <Typography variant="body2" color="textSecondary">
                  Trung Bình / Lần
                </Typography>
                <Typography variant="h6">{formatCurrency(avgPayment)}</Typography>
              </Paper>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Paper sx={{ p: 2 }}>
                <Typography variant="body2" color="textSecondary">
                  Phương Thức Ưu Tiên
                </Typography>
                <Typography variant="h6">MoMo</Typography>
              </Paper>
            </Grid>
          </Grid>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Ngày Thanh Toán</TableCell>
                  <TableCell>Mã Đặt Sân</TableCell>
                  <TableCell align="right">Số Tiền</TableCell>
                  <TableCell>Phương Thức</TableCell>
                  <TableCell>Mã GD</TableCell>
                  <TableCell>Trạng Thái</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {payments.slice(0, 10).map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell>{formatDateTime(payment.paidAt)}</TableCell>
                    <TableCell>{payment.bookingId}</TableCell>
                    <TableCell align="right">{formatCurrency(payment.amount)}</TableCell>
                    <TableCell>{payment.method}</TableCell>
                    <TableCell>{payment.transactionId || 'N/A'}</TableCell>
                    <TableCell>
                      <Chip
                        label={payment.status}
                        size="small"
                        color={payment.status === 'completed' ? 'success' : 'default'}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>

        {/* Tab 4: Loyalty */}
        <TabPanel value={activeTab} index={3}>
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                    <Typography variant="h6">Số Dư Điểm</Typography>
                    <Avatar sx={{ bgcolor: 'primary.main' }}>
                      <Star />
                    </Avatar>
                  </Box>
                  <Typography variant="h3" color="primary">
                    {customer.loyaltyPoints.toLocaleString()}
                  </Typography>
                  <Typography variant="body2" color="textSecondary" mt={1}>
                    điểm tích lũy
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                    <Typography variant="h6">Hạng Thành Viên</Typography>
                    <Avatar
                      sx={{
                        bgcolor: getLoyaltyTierColor(customer.loyaltyTier),
                        color: '#000',
                      }}
                    >
                      <EmojiEvents />
                    </Avatar>
                  </Box>
                  <Typography variant="h4">{customer.loyaltyTier}</Typography>
                  <Box mt={2}>
                    <Typography variant="body2" color="textSecondary" gutterBottom>
                      Tiến độ lên hạng tiếp theo
                    </Typography>
                    <LinearProgress
                      variant="determinate"
                      value={getTierProgress(customer.loyaltyTier, customer.loyaltyPoints)}
                      sx={{ height: 8, borderRadius: 4 }}
                    />
                    <Typography variant="caption" color="textSecondary" mt={0.5}>
                      {getTierProgress(customer.loyaltyTier, customer.loyaltyPoints).toFixed(0)}%
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          <Typography variant="h6" gutterBottom>
            Lịch Sử Giao Dịch Điểm
          </Typography>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Ngày</TableCell>
                  <TableCell>Loại</TableCell>
                  <TableCell>Lý Do</TableCell>
                  <TableCell align="right">Điểm</TableCell>
                  <TableCell align="right">Số Dư</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loyaltyTransactions.slice(0, 10).map((transaction) => (
                  <TableRow key={transaction.id}>
                    <TableCell>{formatDateTime(transaction.createdAt)}</TableCell>
                    <TableCell>
                      <Chip
                        label={transaction.type}
                        size="small"
                        color={transaction.type === 'earn' ? 'success' : 'default'}
                      />
                    </TableCell>
                    <TableCell>{transaction.reason}</TableCell>
                    <TableCell
                      align="right"
                      sx={{
                        color: transaction.type === 'earn' ? 'success.main' : 'error.main',
                        fontWeight: 'bold',
                      }}
                    >
                      {transaction.type === 'earn' ? '+' : '-'}
                      {transaction.points.toLocaleString()}
                    </TableCell>
                    <TableCell align="right">{transaction.balance.toLocaleString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>

        {/* Tab 5: Activity Timeline */}
        <TabPanel value={activeTab} index={4}>
          <Typography variant="h6" gutterBottom>
            Dòng Thời Gian Hoạt Động ({activities.length} hoạt động)
          </Typography>
          <List>
            {activities.slice(0, 20).map((activity) => (
              <ListItem key={activity.id} alignItems="flex-start">
                <ListItemAvatar>
                  <Avatar sx={{ bgcolor: 'primary.light' }}>
                    {getActivityIcon(activity.type)}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={activity.title}
                  secondary={
                    <>
                      <Typography variant="body2" color="textSecondary">
                        {activity.description}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        {formatDateTime(activity.createdAt)}
                      </Typography>
                    </>
                  }
                />
              </ListItem>
            ))}
          </List>
        </TabPanel>
      </Card>

      {/* Action Menu */}
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
        <MenuItem onClick={() => setAnchorEl(null)}>
          <GroupIcon fontSize="small" sx={{ mr: 1 }} />
          Thêm Vào Nhóm
        </MenuItem>
        <MenuItem onClick={() => setAnchorEl(null)}>
          <TrendingUp fontSize="small" sx={{ mr: 1 }} />
          Xem CLV Chi Tiết
        </MenuItem>
      </Menu>

      {/* Note Dialog */}
      <Dialog open={noteDialogOpen} onClose={() => setNoteDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Thêm Ghi Chú</DialogTitle>
        <DialogContent>
          <TextField fullWidth label="Ghi Chú" margin="normal" multiline rows={4} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNoteDialogOpen(false)}>Hủy</Button>
          <Button variant="contained" onClick={() => setNoteDialogOpen(false)}>
            Lưu
          </Button>
        </DialogActions>
      </Dialog>
    </MainLayout>
  );
};

export default CustomerProfile;

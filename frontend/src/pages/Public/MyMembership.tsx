import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Paper,
  Button,
  Chip,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  LinearProgress,
  Divider,
  Avatar,
  IconButton,
  Switch,
  FormControlLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  Tooltip,
} from '@mui/material';
import {
  CheckCircle,
  Cancel,
  TrendingUp,
  Event,
  Group,
  Download,
  Share,
  Pause,
  Upgrade,
  ContentCopy,
  EmojiEvents,
  SportsBasketball,
  Payment,
  Close,
  Warning,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { QRCode } from '@/components/common/QRCodeWrapper';

interface Membership {
  id: string;
  membershipNumber: string;
  tier: 'Bronze' | 'Silver' | 'Gold' | 'Platinum';
  userName: string;
  userPhoto: string;
  startDate: string;
  endDate: string;
  daysUsed: number;
  totalDays: number;
  status: 'active' | 'frozen' | 'expired';
  autoRenew: boolean;
  benefits: { name: string; included: boolean }[];
  points: number;
  guestPassesLeft: number;
  bookingsThisMonth: number;
}

interface UsageRecord {
  id: string;
  date: string;
  courtName: string;
  duration: string;
  originalPrice: number;
  memberPrice: number;
  savings: number;
}

interface PaymentHistory {
  id: string;
  date: string;
  description: string;
  amount: number;
  method: string;
  status: 'completed' | 'pending' | 'failed';
}

const MOCK_MEMBERSHIP: Membership = {
  id: '1',
  membershipNumber: 'MB7X9K2P4L',
  tier: 'Bronze',
  userName: 'Nguyễn Văn A',
  userPhoto: '',
  startDate: '01/01/2025',
  endDate: '31/01/2025',
  daysUsed: 24,
  totalDays: 30,
  status: 'active',
  autoRenew: true,
  benefits: [
    { name: 'Chơi không giới hạn', included: true },
    { name: 'Ưu tiên đặt sân', included: true },
    { name: 'Vé khách mời', included: true },
    { name: 'Giảm giá đồ uống', included: true },
    { name: 'Thuê vợt miễn phí', included: true },
    { name: 'Buổi tập với HLV', included: false },
    { name: 'Tham gia giải đấu', included: false },
    { name: 'Phòng thay đồ VIP', included: false },
  ],
  points: 1250,
  guestPassesLeft: 1,
  bookingsThisMonth: 12,
};

const MOCK_USAGE_HISTORY: UsageRecord[] = [
  {
    id: '1',
    date: '2025-01-08',
    courtName: 'Sân Pickleball 1',
    duration: '2 giờ',
    originalPrice: 300000,
    memberPrice: 0,
    savings: 300000,
  },
  {
    id: '2',
    date: '2025-01-06',
    courtName: 'Sân Tennis 3',
    duration: '1.5 giờ',
    originalPrice: 225000,
    memberPrice: 0,
    savings: 225000,
  },
  {
    id: '3',
    date: '2025-01-04',
    courtName: 'Sân Pickleball 2',
    duration: '2 giờ',
    originalPrice: 300000,
    memberPrice: 0,
    savings: 300000,
  },
];

const MOCK_PAYMENT_HISTORY: PaymentHistory[] = [
  {
    id: '1',
    date: '2025-01-01',
    description: 'Gói Tháng Bronze - Tháng 1/2025',
    amount: 2500000,
    method: 'MoMo',
    status: 'completed',
  },
  {
    id: '2',
    date: '2024-12-01',
    description: 'Gói Tháng Bronze - Tháng 12/2024',
    amount: 2500000,
    method: 'VNPay',
    status: 'completed',
  },
];

const getTierColor = (tier: string) => {
  switch (tier) {
    case 'Bronze':
      return '#cd7f32';
    case 'Silver':
      return '#c0c0c0';
    case 'Gold':
      return '#ffd700';
    case 'Platinum':
      return '#e5e4e2';
    default:
      return '#666';
  }
};

const MyMembership: React.FC = () => {
  const navigate = useNavigate();
  const [membership] = useState<Membership>(MOCK_MEMBERSHIP);
  const [autoRenew, setAutoRenew] = useState(membership.autoRenew);
  const [showFreezeDialog, setShowFreezeDialog] = useState(false);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [freezeDays, setFreezeDays] = useState(7);

  const usagePercent = (membership.daysUsed / membership.totalDays) * 100;
  const daysLeft = membership.totalDays - membership.daysUsed;
  const isExpiringSoon = daysLeft <= 7;
  const totalSavings = MOCK_USAGE_HISTORY.reduce((sum, record) => sum + record.savings, 0);

  const handleCopyMembershipNumber = () => {
    navigator.clipboard.writeText(membership.membershipNumber);
    alert('Đã sao chép số thẻ!');
  };

  const handleFreezeRequest = () => {
    // Handle freeze logic
    alert(`Đã gửi yêu cầu đóng băng ${freezeDays} ngày`);
    setShowFreezeDialog(false);
  };

  const handleCancelMembership = () => {
    // Handle cancellation logic
    alert('Đã gửi yêu cầu hủy gói thành viên');
    setShowCancelDialog(false);
  };

  return (
    <Box sx={{ bgcolor: '#f5f5f5', minHeight: '100vh', py: 4 }}>
      <Container maxWidth="lg">
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            Thẻ thành viên của tôi
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Quản lý thông tin thành viên và xem lịch sử sử dụng
          </Typography>
        </Box>

        {/* Expiry Warning */}
        {isExpiringSoon && membership.status === 'active' && (
          <Alert severity="warning" sx={{ mb: 3 }} icon={<Warning />}>
            <Typography variant="body2">
              <strong>Thẻ thành viên sắp hết hạn!</strong> Chỉ còn {daysLeft} ngày. Gia hạn ngay để tiếp tục
              nhận ưu đãi.
            </Typography>
            <Button
              variant="contained"
              size="small"
              sx={{ mt: 1 }}
              onClick={() => navigate('/membership/plans')}
            >
              Gia hạn ngay
            </Button>
          </Alert>
        )}

        <Grid container spacing={3}>
          {/* Left Column */}
          <Grid item xs={12} md={8}>
            {/* Virtual Membership Card */}
            <Card
              sx={{
                background: `linear-gradient(135deg, ${getTierColor(membership.tier)} 0%, ${getTierColor(
                  membership.tier
                )}dd 100%)`,
                color: 'white',
                p: 3,
                mb: 3,
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              {/* Background Pattern */}
              <Box
                sx={{
                  position: 'absolute',
                  top: -50,
                  right: -50,
                  width: 200,
                  height: 200,
                  borderRadius: '50%',
                  bgcolor: 'rgba(255,255,255,0.1)',
                }}
              />

              <Box sx={{ position: 'relative', zIndex: 1 }}>
                {/* Header */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
                  <Box>
                    <Typography variant="caption" sx={{ opacity: 0.9 }}>
                      Thẻ thành viên
                    </Typography>
                    <Typography variant="h4" fontWeight="bold">
                      {membership.tier}
                    </Typography>
                  </Box>
                  <Chip
                    label={membership.status === 'active' ? 'ĐANG HOẠT ĐỘNG' : 'ĐÓNG BĂNG'}
                    sx={{
                      bgcolor: membership.status === 'active' ? 'success.main' : 'warning.main',
                      color: 'white',
                      fontWeight: 'bold',
                    }}
                  />
                </Box>

                {/* Member Info */}
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                  <Avatar
                    src={membership.userPhoto}
                    sx={{
                      width: 60,
                      height: 60,
                      mr: 2,
                      border: '3px solid white',
                    }}
                  >
                    {membership.userName.charAt(0)}
                  </Avatar>
                  <Box>
                    <Typography variant="h6" fontWeight="bold">
                      {membership.userName}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', mt: 0.5 }}>
                      <Typography variant="body2" sx={{ opacity: 0.9 }}>
                        {membership.membershipNumber}
                      </Typography>
                      <Tooltip title="Sao chép số thẻ">
                        <IconButton size="small" onClick={handleCopyMembershipNumber} sx={{ color: 'white', ml: 1 }}>
                          <ContentCopy fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Box>
                </Box>

                {/* Bottom Section */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                  <Box>
                    <Typography variant="body2" sx={{ opacity: 0.9, mb: 0.5 }}>
                      Thời hạn
                    </Typography>
                    <Typography variant="body1" fontWeight="medium">
                      {membership.startDate} - {membership.endDate}
                    </Typography>
                  </Box>
                  <Box sx={{ bgcolor: 'white', p: 1, borderRadius: 1 }}>
                    <QRCode value={membership.membershipNumber} size={80} />
                  </Box>
                </Box>
              </Box>
            </Card>

            {/* Card Actions */}
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={4}>
                <Button fullWidth variant="outlined" startIcon={<Download />}>
                  Tải thẻ
                </Button>
              </Grid>
              <Grid item xs={4}>
                <Button fullWidth variant="outlined" startIcon={<Share />}>
                  Chia sẻ
                </Button>
              </Grid>
              <Grid item xs={4}>
                <Button fullWidth variant="outlined" startIcon={<ContentCopy />} onClick={handleCopyMembershipNumber}>
                  Sao chép số
                </Button>
              </Grid>
            </Grid>

            {/* Usage Meter */}
            <Paper sx={{ p: 3, mb: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" fontWeight="bold">
                  Tình trạng sử dụng
                </Typography>
                <Chip label={`${daysLeft} ngày còn lại`} color={isExpiringSoon ? 'warning' : 'primary'} />
              </Box>

              <Box sx={{ position: 'relative', display: 'inline-flex', width: '100%', justifyContent: 'center', mb: 3 }}>
                <Box sx={{ position: 'relative' }}>
                  <CircularProgress
                    variant="determinate"
                    value={100}
                    size={160}
                    thickness={4}
                    sx={{ color: 'grey.200' }}
                  />
                  <CircularProgress
                    variant="determinate"
                    value={usagePercent}
                    size={160}
                    thickness={4}
                    sx={{
                      position: 'absolute',
                      left: 0,
                      color: isExpiringSoon ? 'warning.main' : 'primary.main',
                    }}
                  />
                  <Box
                    sx={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      bottom: 0,
                      right: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Typography variant="h3" fontWeight="bold">
                      {membership.daysUsed}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      / {membership.totalDays} ngày
                    </Typography>
                    <Typography variant="h5" fontWeight="bold" color="primary">
                      {Math.round(usagePercent)}%
                    </Typography>
                  </Box>
                </Box>
              </Box>

              <LinearProgress
                variant="determinate"
                value={usagePercent}
                sx={{
                  height: 8,
                  borderRadius: 4,
                  bgcolor: 'grey.200',
                  '& .MuiLinearProgress-bar': {
                    bgcolor: isExpiringSoon ? 'warning.main' : 'primary.main',
                  },
                }}
              />
            </Paper>

            {/* Benefits Section */}
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Quyền lợi thành viên
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <List>
                {membership.benefits.map((benefit, index) => (
                  <ListItem key={index} sx={{ px: 0 }}>
                    <ListItemIcon sx={{ minWidth: 36 }}>
                      {benefit.included ? (
                        <CheckCircle color="success" />
                      ) : (
                        <Cancel sx={{ color: 'grey.400' }} />
                      )}
                    </ListItemIcon>
                    <ListItemText
                      primary={benefit.name}
                      primaryTypographyProps={{
                        sx: {
                          textDecoration: benefit.included ? 'none' : 'line-through',
                          color: benefit.included ? 'text.primary' : 'text.disabled',
                        },
                      }}
                    />
                  </ListItem>
                ))}
              </List>
            </Paper>

            {/* Usage History */}
            <Paper sx={{ p: 3, mb: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" fontWeight="bold">
                  Lịch sử sử dụng
                </Typography>
                <Chip
                  label={`Đã tiết kiệm ${totalSavings.toLocaleString('vi-VN')}đ`}
                  color="success"
                  icon={<TrendingUp />}
                />
              </Box>
              <Divider sx={{ mb: 2 }} />
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Ngày</TableCell>
                      <TableCell>Sân</TableCell>
                      <TableCell align="right">Thời gian</TableCell>
                      <TableCell align="right">Giá lẻ</TableCell>
                      <TableCell align="right">Tiết kiệm</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {MOCK_USAGE_HISTORY.map((record) => (
                      <TableRow key={record.id}>
                        <TableCell>{record.date}</TableCell>
                        <TableCell>{record.courtName}</TableCell>
                        <TableCell align="right">{record.duration}</TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" sx={{ textDecoration: 'line-through', color: 'text.secondary' }}>
                            {record.originalPrice.toLocaleString('vi-VN')}đ
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" color="success.main" fontWeight="bold">
                            {record.savings.toLocaleString('vi-VN')}đ
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>

            {/* Payment History */}
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Lịch sử thanh toán
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Ngày</TableCell>
                      <TableCell>Mô tả</TableCell>
                      <TableCell>Phương thức</TableCell>
                      <TableCell align="right">Số tiền</TableCell>
                      <TableCell align="center">Trạng thái</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {MOCK_PAYMENT_HISTORY.map((payment) => (
                      <TableRow key={payment.id}>
                        <TableCell>{payment.date}</TableCell>
                        <TableCell>{payment.description}</TableCell>
                        <TableCell>{payment.method}</TableCell>
                        <TableCell align="right">{payment.amount.toLocaleString('vi-VN')}đ</TableCell>
                        <TableCell align="center">
                          <Chip
                            label={
                              payment.status === 'completed'
                                ? 'Thành công'
                                : payment.status === 'pending'
                                ? 'Đang xử lý'
                                : 'Thất bại'
                            }
                            size="small"
                            color={
                              payment.status === 'completed'
                                ? 'success'
                                : payment.status === 'pending'
                                ? 'warning'
                                : 'error'
                            }
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          </Grid>

          {/* Right Column - Quick Stats & Actions */}
          <Grid item xs={12} md={4}>
            {/* Quick Stats */}
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={12}>
                <Card>
                  <CardContent sx={{ textAlign: 'center' }}>
                    <EmojiEvents sx={{ fontSize: 40, color: 'warning.main', mb: 1 }} />
                    <Typography variant="h4" fontWeight="bold" color="primary">
                      {membership.points}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Điểm thưởng
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={6}>
                <Card>
                  <CardContent sx={{ textAlign: 'center' }}>
                    <Group sx={{ fontSize: 32, color: 'info.main', mb: 1 }} />
                    <Typography variant="h5" fontWeight="bold">
                      {membership.guestPassesLeft}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Vé khách mời
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={6}>
                <Card>
                  <CardContent sx={{ textAlign: 'center' }}>
                    <SportsBasketball sx={{ fontSize: 32, color: 'success.main', mb: 1 }} />
                    <Typography variant="h5" fontWeight="bold">
                      {membership.bookingsThisMonth}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Lượt chơi/tháng
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            {/* Actions */}
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Quản lý thành viên
              </Typography>
              <Divider sx={{ mb: 2 }} />

              {/* Auto Renew Toggle */}
              <FormControlLabel
                control={<Switch checked={autoRenew} onChange={(e) => setAutoRenew(e.target.checked)} />}
                label={
                  <Box>
                    <Typography variant="body2" fontWeight="medium">
                      Tự động gia hạn
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Gói sẽ tự động gia hạn khi hết hạn
                    </Typography>
                  </Box>
                }
                sx={{ mb: 2, display: 'flex', alignItems: 'flex-start' }}
              />

              <Button
                fullWidth
                variant="contained"
                startIcon={<Upgrade />}
                sx={{ mb: 1 }}
                onClick={() => navigate('/membership/plans')}
              >
                Nâng cấp gói
              </Button>

              <Button
                fullWidth
                variant="outlined"
                startIcon={<Pause />}
                sx={{ mb: 1 }}
                onClick={() => setShowFreezeDialog(true)}
              >
                Đóng băng gói
              </Button>

              <Button
                fullWidth
                variant="outlined"
                color="error"
                sx={{ mb: 1 }}
                onClick={() => setShowCancelDialog(true)}
              >
                Hủy gói
              </Button>
            </Paper>

            {/* Support */}
            <Paper sx={{ p: 3, bgcolor: 'info.light' }}>
              <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                Cần hỗ trợ?
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Liên hệ với chúng tôi nếu bạn có bất kỳ thắc mắc nào về thẻ thành viên.
              </Typography>
              <Button variant="contained" fullWidth>
                Liên hệ hỗ trợ
              </Button>
            </Paper>
          </Grid>
        </Grid>

        {/* Freeze Dialog */}
        <Dialog open={showFreezeDialog} onClose={() => setShowFreezeDialog(false)} maxWidth="sm" fullWidth>
          <DialogTitle>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              Đóng băng gói thành viên
              <IconButton onClick={() => setShowFreezeDialog(false)}>
                <Close />
              </IconButton>
            </Box>
          </DialogTitle>
          <DialogContent>
            <Alert severity="info" sx={{ mb: 3 }}>
              Bạn có thể đóng băng gói tối đa 15 ngày trong chu kỳ. Phí đóng băng: 100,000đ
            </Alert>
            <TextField
              fullWidth
              type="number"
              label="Số ngày muốn đóng băng"
              value={freezeDays}
              onChange={(e) => setFreezeDays(Number(e.target.value))}
              InputProps={{
                inputProps: { min: 1, max: 15 },
              }}
              helperText="Tối thiểu 1 ngày, tối đa 15 ngày"
            />
          </DialogContent>
          <DialogActions sx={{ p: 3, pt: 0 }}>
            <Button onClick={() => setShowFreezeDialog(false)}>Hủy</Button>
            <Button variant="contained" onClick={handleFreezeRequest}>
              Xác nhận đóng băng
            </Button>
          </DialogActions>
        </Dialog>

        {/* Cancel Dialog */}
        <Dialog open={showCancelDialog} onClose={() => setShowCancelDialog(false)} maxWidth="sm" fullWidth>
          <DialogTitle>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              Hủy gói thành viên
              <IconButton onClick={() => setShowCancelDialog(false)}>
                <Close />
              </IconButton>
            </Box>
          </DialogTitle>
          <DialogContent>
            <Alert severity="warning" sx={{ mb: 3 }}>
              <Typography variant="body2" fontWeight="bold" gutterBottom>
                Lưu ý quan trọng:
              </Typography>
              <Typography variant="body2" component="div">
                <ul style={{ margin: 0, paddingLeft: 20 }}>
                  <li>Hủy gói giữa chừng không được hoàn tiền</li>
                  <li>Bạn có thể chuyển nhượng gói cho người khác</li>
                  <li>Tất cả quyền lợi sẽ mất hiệu lực sau khi hủy</li>
                </ul>
              </Typography>
            </Alert>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Bạn có chắc chắn muốn hủy gói thành viên? Vui lòng cho chúng tôi biết lý do:
            </Typography>
            <TextField fullWidth multiline rows={3} placeholder="Lý do hủy gói (không bắt buộc)" />
          </DialogContent>
          <DialogActions sx={{ p: 3, pt: 0 }}>
            <Button onClick={() => setShowCancelDialog(false)}>Giữ gói</Button>
            <Button variant="contained" color="error" onClick={handleCancelMembership}>
              Xác nhận hủy
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
};

export default MyMembership;

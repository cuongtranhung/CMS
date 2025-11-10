import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  Tabs,
  Tab,
  Avatar,
  Chip,
  Button,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Switch,
  FormControlLabel,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Timeline,
  TimelineItem,
  TimelineSeparator,
  TimelineConnector,
  TimelineContent,
  TimelineDot,
  TimelineOppositeContent,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
} from '@mui/material';
import {
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Edit as EditIcon,
  Pause as PauseIcon,
  TrendingUp as TrendingUpIcon,
  Block as BlockIcon,
  Person as PersonIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  CalendarToday as CalendarIcon,
  Payment as PaymentIcon,
  Timeline as TimelineIcon,
  CardMembership as CardMembershipIcon,
} from '@mui/icons-material';
import MainLayout from '../../components/Layout/MainLayout';
import PageHeader from '../../components/Common/PageHeader';
import { membershipService } from '../../services/membershipService';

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
      id={`member-tabpanel-${index}`}
      aria-labelledby={`member-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

const MemberProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [tabValue, setTabValue] = useState(0);
  const [member, setMember] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [autoRenew, setAutoRenew] = useState(true);
  const [freezeDialogOpen, setFreezeDialogOpen] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [freezeDays, setFreezeDays] = useState(7);
  const [freezeReason, setFreezeReason] = useState('');

  useEffect(() => {
    loadMemberData();
  }, [id]);

  const loadMemberData = async () => {
    try {
      setLoading(true);
      const data = await membershipService.getMemberProfile(id);
      setMember(data);
      setAutoRenew(data.autoRenew);
    } catch (error) {
      console.error('Error loading member data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleAutoRenewToggle = async () => {
    try {
      await membershipService.updateAutoRenew(id, !autoRenew);
      setAutoRenew(!autoRenew);
    } catch (error) {
      console.error('Error updating auto-renew:', error);
    }
  };

  const handleFreeze = async () => {
    try {
      await membershipService.freezeMembership(id, freezeDays, freezeReason);
      setFreezeDialogOpen(false);
      loadMemberData();
    } catch (error) {
      console.error('Error freezing membership:', error);
    }
  };

  const handleCancel = async () => {
    try {
      await membershipService.cancelMembership(id);
      setCancelDialogOpen(false);
      loadMemberData();
    } catch (error) {
      console.error('Error canceling membership:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'frozen':
        return 'warning';
      case 'expired':
        return 'error';
      case 'cancelled':
        return 'default';
      default:
        return 'default';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active':
        return 'Hoạt động';
      case 'frozen':
        return 'Tạm dừng';
      case 'expired':
        return 'Hết hạn';
      case 'cancelled':
        return 'Đã hủy';
      default:
        return status;
    }
  };

  if (loading || !member) {
    return (
      <MainLayout>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
          <Typography>Đang tải...</Typography>
        </Box>
      </MainLayout>
    );
  }

  const usagePercentage = (member.usageThisMonth / member.plan.allowedBookings) * 100;
  const daysRemaining = Math.ceil((new Date(member.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));

  return (
    <MainLayout>
      <PageHeader
        title="Hồ sơ thành viên"
        subtitle={`Chi tiết gói thành viên của ${member.name}`}
        action={
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="outlined"
              startIcon={<EditIcon />}
              onClick={() => navigate(`/memberships/edit/${id}`)}
            >
              Chỉnh sửa
            </Button>
            <Button
              variant="outlined"
              color="warning"
              startIcon={<PauseIcon />}
              onClick={() => setFreezeDialogOpen(true)}
              disabled={member.status !== 'active'}
            >
              Tạm dừng
            </Button>
            <Button
              variant="outlined"
              color="info"
              startIcon={<TrendingUpIcon />}
              onClick={() => navigate(`/memberships/upgrade?memberId=${id}`)}
            >
              Nâng cấp
            </Button>
            <Button
              variant="outlined"
              color="error"
              startIcon={<BlockIcon />}
              onClick={() => setCancelDialogOpen(true)}
              disabled={member.status === 'cancelled'}
            >
              Hủy gói
            </Button>
          </Box>
        }
      />

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    Sử dụng tháng này
                  </Typography>
                  <Typography variant="h4" sx={{ mt: 1 }}>
                    {member.usageThisMonth}/{member.plan.allowedBookings}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    lượt đặt
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'primary.main', width: 56, height: 56 }}>
                  <CardMembershipIcon />
                </Avatar>
              </Box>
              <LinearProgress
                variant="determinate"
                value={Math.min(usagePercentage, 100)}
                sx={{ mt: 2, height: 8, borderRadius: 1 }}
                color={usagePercentage > 90 ? 'error' : usagePercentage > 70 ? 'warning' : 'primary'}
              />
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    Số ngày còn lại
                  </Typography>
                  <Typography variant="h4" sx={{ mt: 1 }}>
                    {daysRemaining}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    ngày
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'success.main', width: 56, height: 56 }}>
                  <CalendarIcon />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    Điểm tích lũy
                  </Typography>
                  <Typography variant="h4" sx={{ mt: 1 }}>
                    {member.loyaltyPoints.toLocaleString('vi-VN')}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    điểm
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'warning.main', width: 56, height: 56 }}>
                  <TrendingUpIcon />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Main Content */}
      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange} aria-label="member profile tabs">
            <Tab label="Thông tin" icon={<PersonIcon />} iconPosition="start" />
            <Tab label="Sử dụng" icon={<CardMembershipIcon />} iconPosition="start" />
            <Tab label="Thanh toán" icon={<PaymentIcon />} iconPosition="start" />
            <Tab label="Hoạt động" icon={<TimelineIcon />} iconPosition="start" />
          </Tabs>
        </Box>

        {/* Info Tab */}
        <TabPanel value={tabValue} index={0}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Thông tin cá nhân
                  </Typography>
                  <Divider sx={{ my: 2 }} />
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                    <Avatar src={member.avatar} sx={{ width: 80, height: 80, mr: 2 }}>
                      {member.name.charAt(0)}
                    </Avatar>
                    <Box>
                      <Typography variant="h6">{member.name}</Typography>
                      <Chip
                        label={getStatusText(member.status)}
                        color={getStatusColor(member.status)}
                        size="small"
                        sx={{ mt: 1 }}
                      />
                    </Box>
                  </Box>
                  <List>
                    <ListItem>
                      <ListItemIcon>
                        <PhoneIcon />
                      </ListItemIcon>
                      <ListItemText primary="Số điện thoại" secondary={member.phone} />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon>
                        <EmailIcon />
                      </ListItemIcon>
                      <ListItemText primary="Email" secondary={member.email} />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon>
                        <CalendarIcon />
                      </ListItemIcon>
                      <ListItemText
                        primary="Ngày sinh"
                        secondary={new Date(member.dateOfBirth).toLocaleDateString('vi-VN')}
                      />
                    </ListItem>
                  </List>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Thông tin gói
                  </Typography>
                  <Divider sx={{ my: 2 }} />
                  <List>
                    <ListItem>
                      <ListItemText
                        primary="Gói thành viên"
                        secondary={
                          <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                            <Typography variant="h6" color="primary">
                              {member.plan.name}
                            </Typography>
                            <Chip
                              label={`${member.plan.price.toLocaleString('vi-VN')}đ/tháng`}
                              size="small"
                              sx={{ ml: 2 }}
                            />
                          </Box>
                        }
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemText
                        primary="Ngày bắt đầu"
                        secondary={new Date(member.startDate).toLocaleDateString('vi-VN')}
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemText
                        primary="Ngày kết thúc"
                        secondary={new Date(member.endDate).toLocaleDateString('vi-VN')}
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemText
                        primary="Tự động gia hạn"
                        secondary={
                          <FormControlLabel
                            control={
                              <Switch
                                checked={autoRenew}
                                onChange={handleAutoRenewToggle}
                                color="primary"
                              />
                            }
                            label={autoRenew ? 'Bật' : 'Tắt'}
                          />
                        }
                      />
                    </ListItem>
                  </List>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Quyền lợi
                  </Typography>
                  <Divider sx={{ my: 2 }} />
                  <Grid container spacing={2}>
                    {member.plan.benefits.map((benefit: string, index: number) => (
                      <Grid item xs={12} md={6} key={index}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <CheckCircleIcon color="success" sx={{ mr: 1 }} />
                          <Typography>{benefit}</Typography>
                        </Box>
                      </Grid>
                    ))}
                  </Grid>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Thẻ khách mời
                  </Typography>
                  <Divider sx={{ my: 2 }} />
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Typography>
                      Đã sử dụng {member.guestPassesUsed}/{member.plan.guestPasses} thẻ
                    </Typography>
                    <LinearProgress
                      variant="determinate"
                      value={(member.guestPassesUsed / member.plan.guestPasses) * 100}
                      sx={{ width: '50%', height: 8, borderRadius: 1 }}
                    />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Usage Tab */}
        <TabPanel value={tabValue} index={1}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Mức độ sử dụng tháng này
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', mt: 2 }}>
                  <Box sx={{ flex: 1, mr: 2 }}>
                    <LinearProgress
                      variant="determinate"
                      value={Math.min(usagePercentage, 100)}
                      sx={{ height: 12, borderRadius: 1 }}
                      color={usagePercentage > 90 ? 'error' : usagePercentage > 70 ? 'warning' : 'primary'}
                    />
                  </Box>
                  <Typography variant="h6">
                    {member.usageThisMonth}/{member.plan.allowedBookings}
                  </Typography>
                </Box>
              </Box>
            </Grid>

            <Grid item xs={12} md={4}>
              <Card variant="outlined">
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    Tổng lượt đặt
                  </Typography>
                  <Typography variant="h4">{member.statistics.totalBookings}</Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={4}>
              <Card variant="outlined">
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    Giờ chơi trung bình
                  </Typography>
                  <Typography variant="h4">{member.statistics.avgHoursPerWeek}h</Typography>
                  <Typography variant="body2" color="text.secondary">
                    mỗi tuần
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={4}>
              <Card variant="outlined">
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    Tỷ lệ tham gia
                  </Typography>
                  <Typography variant="h4">{member.statistics.attendanceRate}%</Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Lịch sử đặt sân
              </Typography>
              <TableContainer component={Paper} variant="outlined">
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Ngày</TableCell>
                      <TableCell>Giờ</TableCell>
                      <TableCell>Sân</TableCell>
                      <TableCell>Loại sân</TableCell>
                      <TableCell>Trạng thái</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {member.bookingHistory.map((booking: any) => (
                      <TableRow key={booking.id}>
                        <TableCell>{new Date(booking.date).toLocaleDateString('vi-VN')}</TableCell>
                        <TableCell>
                          {booking.startTime} - {booking.endTime}
                        </TableCell>
                        <TableCell>{booking.courtName}</TableCell>
                        <TableCell>{booking.courtType}</TableCell>
                        <TableCell>
                          <Chip
                            label={booking.status === 'completed' ? 'Hoàn thành' : 'Đã hủy'}
                            color={booking.status === 'completed' ? 'success' : 'default'}
                            size="small"
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Payment Tab */}
        <TabPanel value={tabValue} index={2}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <Card variant="outlined">
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    Tổng thanh toán
                  </Typography>
                  <Typography variant="h4">{member.totalPaid.toLocaleString('vi-VN')}đ</Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={4}>
              <Card variant="outlined">
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    Thanh toán tiếp theo
                  </Typography>
                  <Typography variant="h5">
                    {member.nextPaymentAmount.toLocaleString('vi-VN')}đ
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {new Date(member.nextPaymentDate).toLocaleDateString('vi-VN')}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={4}>
              <Card variant="outlined">
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    Phương thức thanh toán
                  </Typography>
                  <Typography variant="h6">{member.paymentMethod}</Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Lịch sử thanh toán
              </Typography>
              <TableContainer component={Paper} variant="outlined">
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Ngày</TableCell>
                      <TableCell>Mô tả</TableCell>
                      <TableCell>Phương thức</TableCell>
                      <TableCell align="right">Số tiền</TableCell>
                      <TableCell>Trạng thái</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {member.paymentHistory.map((payment: any) => (
                      <TableRow key={payment.id}>
                        <TableCell>{new Date(payment.date).toLocaleDateString('vi-VN')}</TableCell>
                        <TableCell>{payment.description}</TableCell>
                        <TableCell>{payment.method}</TableCell>
                        <TableCell align="right">{payment.amount.toLocaleString('vi-VN')}đ</TableCell>
                        <TableCell>
                          <Chip
                            label={payment.status === 'completed' ? 'Thành công' : 'Thất bại'}
                            color={payment.status === 'completed' ? 'success' : 'error'}
                            size="small"
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Activity Tab */}
        <TabPanel value={tabValue} index={3}>
          <Timeline position="alternate">
            {member.activityTimeline.map((activity: any, index: number) => (
              <TimelineItem key={index}>
                <TimelineOppositeContent color="text.secondary">
                  {new Date(activity.date).toLocaleDateString('vi-VN')}
                  <br />
                  {new Date(activity.date).toLocaleTimeString('vi-VN')}
                </TimelineOppositeContent>
                <TimelineSeparator>
                  <TimelineDot color={activity.type === 'success' ? 'success' : activity.type === 'warning' ? 'warning' : 'primary'}>
                    {activity.icon}
                  </TimelineDot>
                  {index < member.activityTimeline.length - 1 && <TimelineConnector />}
                </TimelineSeparator>
                <TimelineContent>
                  <Paper elevation={3} sx={{ p: 2 }}>
                    <Typography variant="h6" component="h1">
                      {activity.title}
                    </Typography>
                    <Typography>{activity.description}</Typography>
                  </Paper>
                </TimelineContent>
              </TimelineItem>
            ))}
          </Timeline>
        </TabPanel>
      </Card>

      {/* Freeze Dialog */}
      <Dialog open={freezeDialogOpen} onClose={() => setFreezeDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Tạm dừng gói thành viên</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Gói thành viên sẽ được tạm dừng trong khoảng thời gian bạn chọn. Thời gian này sẽ được cộng thêm vào ngày kết thúc gói.
          </Typography>
          <TextField
            fullWidth
            select
            label="Số ngày tạm dừng"
            value={freezeDays}
            onChange={(e) => setFreezeDays(Number(e.target.value))}
            sx={{ mb: 2 }}
          >
            <MenuItem value={7}>7 ngày</MenuItem>
            <MenuItem value={14}>14 ngày</MenuItem>
            <MenuItem value={30}>30 ngày</MenuItem>
          </TextField>
          <TextField
            fullWidth
            select
            label="Lý do"
            value={freezeReason}
            onChange={(e) => setFreezeReason(e.target.value)}
          >
            <MenuItem value="medical">Y tế</MenuItem>
            <MenuItem value="travel">Du lịch</MenuItem>
            <MenuItem value="personal">Cá nhân</MenuItem>
            <MenuItem value="other">Khác</MenuItem>
          </TextField>
          <Typography variant="body2" color="warning.main" sx={{ mt: 2 }}>
            * Chính sách: Tối đa 30 ngày tạm dừng mỗi năm
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setFreezeDialogOpen(false)}>Hủy</Button>
          <Button onClick={handleFreeze} variant="contained" color="warning">
            Xác nhận
          </Button>
        </DialogActions>
      </Dialog>

      {/* Cancel Dialog */}
      <Dialog open={cancelDialogOpen} onClose={() => setCancelDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Hủy gói thành viên</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            Bạn có chắc chắn muốn hủy gói thành viên này? Hành động này không thể hoàn tác.
          </Typography>
          <Typography variant="body2" color="warning.main" sx={{ mt: 2 }}>
            * Số tiền còn lại sẽ được hoàn trả theo chính sách hoàn tiền
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCancelDialogOpen(false)}>Không</Button>
          <Button onClick={handleCancel} variant="contained" color="error">
            Xác nhận hủy
          </Button>
        </DialogActions>
      </Dialog>
    </MainLayout>
  );
};

export default MemberProfile;

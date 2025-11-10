import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Switch,
  FormControlLabel,
  Tabs,
  Tab,
  Alert,
  Divider,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  CircularProgress,
  Paper,
} from '@mui/material';
import {
  Send,
  Edit,
  Schedule,
  History,
  Sms,
  Email,
  Warning,
  CheckCircle,
  Close,
  Visibility,
} from '@mui/icons-material';
import MainLayout from '../../components/Layout/MainLayout';
import PageHeader from '../../components/common/PageHeader';
import paymentService from '../../services/paymentService';

interface UnpaidBooking {
  id: string;
  bookingId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  courtName: string;
  date: string;
  time: string;
  amount: number;
  dueDate: string;
  daysOverdue: number;
  status: 'pending' | 'overdue' | 'serious';
  lastReminderSent?: string;
  reminderCount: number;
}

interface ReminderConfig {
  enabled: boolean;
  timing: number; // hours before/after
  smsEnabled: boolean;
  emailEnabled: boolean;
}

interface ReminderTemplate {
  id: string;
  type: 'sms' | 'email';
  name: string;
  subject?: string;
  content: string;
}

interface ReminderHistory {
  id: string;
  bookingId: string;
  customerName: string;
  sentDate: string;
  type: 'sms' | 'email';
  status: 'sent' | 'delivered' | 'opened' | 'failed';
  paidAfter: boolean;
}

interface ReminderStats {
  sent: number;
  delivered: number;
  opened: number;
  paidAfter: number;
  successRate: number;
}

const PaymentReminders: React.FC = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(false);

  // Unpaid bookings
  const [unpaidBookings, setUnpaidBookings] = useState<UnpaidBooking[]>([]);
  const [selectedBookings, setSelectedBookings] = useState<string[]>([]);

  // Reminder config
  const [reminderConfigs, setReminderConfigs] = useState<{
    before24h: ReminderConfig;
    onDay: ReminderConfig;
    after1day: ReminderConfig;
    after7days: ReminderConfig;
  }>({
    before24h: { enabled: true, timing: 24, smsEnabled: true, emailEnabled: true },
    onDay: { enabled: true, timing: 0, smsEnabled: true, emailEnabled: false },
    after1day: { enabled: true, timing: -24, smsEnabled: true, emailEnabled: true },
    after7days: { enabled: true, timing: -168, smsEnabled: true, emailEnabled: true },
  });

  // Templates
  const [templates, setTemplates] = useState<ReminderTemplate[]>([
    {
      id: '1',
      type: 'sms',
      name: 'Nhắc nhở trước 24h',
      content:
        'Xin chào {customer_name}, bạn có lịch đặt sân {court} vào {date} {time}. Số tiền cần thanh toán: {amount}. Vui lòng thanh toán trước khi đến sân.',
    },
    {
      id: '2',
      type: 'email',
      name: 'Nhắc nhở quá hạn',
      subject: 'Nhắc nhở thanh toán - Đặt sân {court}',
      content:
        'Kính gửi {customer_name},\n\nChúng tôi nhận thấy bạn chưa thanh toán cho lịch đặt sân {court} vào {date} {time}.\n\nSố tiền: {amount}\nQuá hạn: {days_overdue} ngày\n\nVui lòng thanh toán sớm nhất có thể.\n\nTrân trọng.',
    },
  ]);
  const [editTemplateDialogOpen, setEditTemplateDialogOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<ReminderTemplate | null>(null);

  // History
  const [reminderHistory, setReminderHistory] = useState<ReminderHistory[]>([]);
  const [stats, setStats] = useState<ReminderStats>({
    sent: 245,
    delivered: 238,
    opened: 189,
    paidAfter: 156,
    successRate: 63.7,
  });

  // Send reminder dialog
  const [sendDialogOpen, setSendDialogOpen] = useState(false);
  const [scheduleDialogOpen, setScheduleDialogOpen] = useState(false);

  useEffect(() => {
    loadUnpaidBookings();
    loadReminderHistory();
  }, []);

  const loadUnpaidBookings = async () => {
    setLoading(true);
    try {
      // Mock data
      const mockBookings: UnpaidBooking[] = [
        {
          id: '1',
          bookingId: 'BK-2024-001',
          customerName: 'Nguyễn Văn A',
          customerPhone: '+84 912 345 678',
          customerEmail: 'nguyenvana@email.com',
          courtName: 'Sân 1 - Pickleball',
          date: '15/01/2024',
          time: '18:00 - 19:30',
          amount: 200000,
          dueDate: '15/01/2024',
          daysOverdue: 0,
          status: 'pending',
          reminderCount: 1,
          lastReminderSent: '14/01/2024 10:00',
        },
        {
          id: '2',
          bookingId: 'BK-2024-002',
          customerName: 'Trần Thị B',
          customerPhone: '+84 987 654 321',
          customerEmail: 'tranthib@email.com',
          courtName: 'Sân 2 - Tennis',
          date: '13/01/2024',
          time: '16:00 - 17:30',
          amount: 300000,
          dueDate: '13/01/2024',
          daysOverdue: 2,
          status: 'overdue',
          reminderCount: 2,
          lastReminderSent: '14/01/2024 09:00',
        },
        {
          id: '3',
          bookingId: 'BK-2024-003',
          customerName: 'Lê Văn C',
          customerPhone: '+84 901 234 567',
          customerEmail: 'levanc@email.com',
          courtName: 'Sân 3 - Pickleball',
          date: '08/01/2024',
          time: '19:00 - 20:30',
          amount: 180000,
          dueDate: '08/01/2024',
          daysOverdue: 7,
          status: 'serious',
          reminderCount: 4,
          lastReminderSent: '13/01/2024 14:00',
        },
      ];

      setUnpaidBookings(mockBookings);
      // In real app: await paymentService.getUnpaidBookings();
    } catch (error) {
      console.error('Error loading unpaid bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadReminderHistory = async () => {
    try {
      // Mock history data
      const mockHistory: ReminderHistory[] = [
        {
          id: '1',
          bookingId: 'BK-2024-001',
          customerName: 'Nguyễn Văn A',
          sentDate: '14/01/2024 10:00',
          type: 'sms',
          status: 'delivered',
          paidAfter: false,
        },
        {
          id: '2',
          bookingId: 'BK-2024-002',
          customerName: 'Trần Thị B',
          sentDate: '14/01/2024 09:00',
          type: 'email',
          status: 'opened',
          paidAfter: false,
        },
        {
          id: '3',
          bookingId: 'BK-2024-004',
          customerName: 'Phạm Văn D',
          sentDate: '13/01/2024 15:00',
          type: 'sms',
          status: 'delivered',
          paidAfter: true,
        },
      ];

      setReminderHistory(mockHistory);
      // In real app: await paymentService.getReminderHistory();
    } catch (error) {
      console.error('Error loading reminder history:', error);
    }
  };

  const handleSelectBooking = (bookingId: string) => {
    setSelectedBookings((prev) =>
      prev.includes(bookingId) ? prev.filter((id) => id !== bookingId) : [...prev, bookingId]
    );
  };

  const handleSelectAll = () => {
    if (selectedBookings.length === unpaidBookings.length) {
      setSelectedBookings([]);
    } else {
      setSelectedBookings(unpaidBookings.map((b) => b.id));
    }
  };

  const handleSendNow = async () => {
    if (selectedBookings.length === 0) return;

    try {
      // In real app: await paymentService.sendReminders(selectedBookings);
      setSendDialogOpen(false);
      setSelectedBookings([]);
      loadUnpaidBookings();
      loadReminderHistory();
    } catch (error) {
      console.error('Error sending reminders:', error);
    }
  };

  const handleScheduleReminder = async () => {
    if (selectedBookings.length === 0) return;

    try {
      // In real app: await paymentService.scheduleReminders(selectedBookings, scheduleTime);
      setScheduleDialogOpen(false);
      setSelectedBookings([]);
    } catch (error) {
      console.error('Error scheduling reminders:', error);
    }
  };

  const handleSaveTemplate = () => {
    if (!editingTemplate) return;

    setTemplates((prev) => prev.map((t) => (t.id === editingTemplate.id ? editingTemplate : t)));
    setEditTemplateDialogOpen(false);
    setEditingTemplate(null);
  };

  const handleEditTemplate = (template: ReminderTemplate) => {
    setEditingTemplate({ ...template });
    setEditTemplateDialogOpen(true);
  };

  const replaceVariables = (text: string, booking: UnpaidBooking): string => {
    return text
      .replace('{customer_name}', booking.customerName)
      .replace('{amount}', formatCurrency(booking.amount))
      .replace('{court}', booking.courtName)
      .replace('{date}', booking.date)
      .replace('{time}', booking.time)
      .replace('{days_overdue}', booking.daysOverdue.toString());
  };

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(value);
  };

  const getStatusColor = (status: string): 'default' | 'warning' | 'error' => {
    switch (status) {
      case 'pending':
        return 'default';
      case 'overdue':
        return 'warning';
      case 'serious':
        return 'error';
      default:
        return 'default';
    }
  };

  const getStatusLabel = (status: string): string => {
    switch (status) {
      case 'pending':
        return 'Chưa thanh toán';
      case 'overdue':
        return 'Quá hạn';
      case 'serious':
        return 'Quá hạn nghiêm trọng';
      default:
        return status;
    }
  };

  return (
    <MainLayout>
      <PageHeader
        title="Nhắc nhở thanh toán"
        subtitle="Quản lý và gửi nhắc nhở thanh toán tự động cho khách hàng"
        breadcrumbs={[
          { label: 'Trang chủ', path: '/' },
          { label: 'Thanh toán', path: '/payments' },
          { label: 'Nhắc nhở' },
        ]}
      />

      <Box sx={{ p: 3 }}>
        {/* Stats Cards */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={2.4}>
            <Card>
              <CardContent>
                <Typography variant="body2" color="text.secondary">
                  Đã gửi
                </Typography>
                <Typography variant="h5">{stats.sent}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={2.4}>
            <Card>
              <CardContent>
                <Typography variant="body2" color="text.secondary">
                  Đã nhận
                </Typography>
                <Typography variant="h5">{stats.delivered}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={2.4}>
            <Card>
              <CardContent>
                <Typography variant="body2" color="text.secondary">
                  Đã đọc
                </Typography>
                <Typography variant="h5">{stats.opened}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={2.4}>
            <Card>
              <CardContent>
                <Typography variant="body2" color="text.secondary">
                  Đã thanh toán
                </Typography>
                <Typography variant="h5" color="success.main">
                  {stats.paidAfter}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={2.4}>
            <Card>
              <CardContent>
                <Typography variant="body2" color="text.secondary">
                  Tỷ lệ thành công
                </Typography>
                <Typography variant="h5" color="primary">
                  {stats.successRate}%
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Tabs */}
        <Card>
          <Tabs value={activeTab} onChange={(_, value) => setActiveTab(value)}>
            <Tab label="Danh sách chưa thanh toán" icon={<Warning />} iconPosition="start" />
            <Tab label="Cấu hình tự động" icon={<Schedule />} iconPosition="start" />
            <Tab label="Mẫu tin nhắn" icon={<Edit />} iconPosition="start" />
            <Tab label="Lịch sử gửi" icon={<History />} iconPosition="start" />
          </Tabs>

          {/* Tab 1: Unpaid Bookings */}
          {activeTab === 0 && (
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="h6">Danh sách đơn chưa thanh toán</Typography>
                <Box>
                  <Button
                    variant="outlined"
                    startIcon={<Schedule />}
                    onClick={() => setScheduleDialogOpen(true)}
                    disabled={selectedBookings.length === 0}
                    sx={{ mr: 1 }}
                  >
                    Lên lịch
                  </Button>
                  <Button
                    variant="contained"
                    startIcon={<Send />}
                    onClick={() => setSendDialogOpen(true)}
                    disabled={selectedBookings.length === 0}
                  >
                    Gửi ngay ({selectedBookings.length})
                  </Button>
                </Box>
              </Box>

              {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                  <CircularProgress />
                </Box>
              ) : (
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell padding="checkbox">
                          <input
                            type="checkbox"
                            checked={selectedBookings.length === unpaidBookings.length}
                            onChange={handleSelectAll}
                          />
                        </TableCell>
                        <TableCell>Mã đơn</TableCell>
                        <TableCell>Khách hàng</TableCell>
                        <TableCell>Sân</TableCell>
                        <TableCell>Ngày đặt</TableCell>
                        <TableCell align="right">Số tiền</TableCell>
                        <TableCell>Trạng thái</TableCell>
                        <TableCell>Số lần nhắc</TableCell>
                        <TableCell>Lần gửi cuối</TableCell>
                        <TableCell align="center">Thao tác</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {unpaidBookings.map((booking) => (
                        <TableRow key={booking.id} hover>
                          <TableCell padding="checkbox">
                            <input
                              type="checkbox"
                              checked={selectedBookings.includes(booking.id)}
                              onChange={() => handleSelectBooking(booking.id)}
                            />
                          </TableCell>
                          <TableCell>{booking.bookingId}</TableCell>
                          <TableCell>
                            <Typography variant="body2">{booking.customerName}</Typography>
                            <Typography variant="caption" color="text.secondary">
                              {booking.customerPhone}
                            </Typography>
                          </TableCell>
                          <TableCell>{booking.courtName}</TableCell>
                          <TableCell>
                            {booking.date}
                            <br />
                            <Typography variant="caption" color="text.secondary">
                              {booking.time}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">{formatCurrency(booking.amount)}</TableCell>
                          <TableCell>
                            <Chip
                              label={getStatusLabel(booking.status)}
                              size="small"
                              color={getStatusColor(booking.status)}
                            />
                            {booking.daysOverdue > 0 && (
                              <Typography variant="caption" color="error" display="block">
                                Quá hạn {booking.daysOverdue} ngày
                              </Typography>
                            )}
                          </TableCell>
                          <TableCell>
                            <Chip label={booking.reminderCount} size="small" />
                          </TableCell>
                          <TableCell>
                            <Typography variant="caption">{booking.lastReminderSent || 'Chưa gửi'}</Typography>
                          </TableCell>
                          <TableCell align="center">
                            <IconButton
                              size="small"
                              onClick={() => {
                                setSelectedBookings([booking.id]);
                                setSendDialogOpen(true);
                              }}
                            >
                              <Send fontSize="small" />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </CardContent>
          )}

          {/* Tab 2: Auto Config */}
          {activeTab === 1 && (
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Cấu hình gửi tự động
              </Typography>
              <Alert severity="info" sx={{ mb: 3 }}>
                Hệ thống sẽ tự động gửi nhắc nhở theo cấu hình dưới đây. Bạn có thể bật/tắt từng loại nhắc nhở.
              </Alert>

              <Grid container spacing={3}>
                {/* Before 24h */}
                <Grid item xs={12} md={6}>
                  <Card variant="outlined">
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant="subtitle1" fontWeight="bold">
                          Trước 24 giờ
                        </Typography>
                        <Switch
                          checked={reminderConfigs.before24h.enabled}
                          onChange={(e) =>
                            setReminderConfigs({
                              ...reminderConfigs,
                              before24h: { ...reminderConfigs.before24h, enabled: e.target.checked },
                            })
                          }
                        />
                      </Box>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Gửi nhắc nhở 24 giờ trước khi đến sân
                      </Typography>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={reminderConfigs.before24h.smsEnabled}
                            onChange={(e) =>
                              setReminderConfigs({
                                ...reminderConfigs,
                                before24h: { ...reminderConfigs.before24h, smsEnabled: e.target.checked },
                              })
                            }
                          />
                        }
                        label={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Sms fontSize="small" />
                            SMS
                          </Box>
                        }
                      />
                      <FormControlLabel
                        control={
                          <Switch
                            checked={reminderConfigs.before24h.emailEnabled}
                            onChange={(e) =>
                              setReminderConfigs({
                                ...reminderConfigs,
                                before24h: { ...reminderConfigs.before24h, emailEnabled: e.target.checked },
                              })
                            }
                          />
                        }
                        label={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Email fontSize="small" />
                            Email
                          </Box>
                        }
                      />
                    </CardContent>
                  </Card>
                </Grid>

                {/* On Day */}
                <Grid item xs={12} md={6}>
                  <Card variant="outlined">
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant="subtitle1" fontWeight="bold">
                          Ngày đến sân
                        </Typography>
                        <Switch
                          checked={reminderConfigs.onDay.enabled}
                          onChange={(e) =>
                            setReminderConfigs({
                              ...reminderConfigs,
                              onDay: { ...reminderConfigs.onDay, enabled: e.target.checked },
                            })
                          }
                        />
                      </Box>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Gửi nhắc nhở vào buổi sáng ngày đến sân
                      </Typography>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={reminderConfigs.onDay.smsEnabled}
                            onChange={(e) =>
                              setReminderConfigs({
                                ...reminderConfigs,
                                onDay: { ...reminderConfigs.onDay, smsEnabled: e.target.checked },
                              })
                            }
                          />
                        }
                        label={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Sms fontSize="small" />
                            SMS
                          </Box>
                        }
                      />
                      <FormControlLabel
                        control={
                          <Switch
                            checked={reminderConfigs.onDay.emailEnabled}
                            onChange={(e) =>
                              setReminderConfigs({
                                ...reminderConfigs,
                                onDay: { ...reminderConfigs.onDay, emailEnabled: e.target.checked },
                              })
                            }
                          />
                        }
                        label={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Email fontSize="small" />
                            Email
                          </Box>
                        }
                      />
                    </CardContent>
                  </Card>
                </Grid>

                {/* After 1 day */}
                <Grid item xs={12} md={6}>
                  <Card variant="outlined">
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant="subtitle1" fontWeight="bold">
                          Sau 1 ngày (quá hạn)
                        </Typography>
                        <Switch
                          checked={reminderConfigs.after1day.enabled}
                          onChange={(e) =>
                            setReminderConfigs({
                              ...reminderConfigs,
                              after1day: { ...reminderConfigs.after1day, enabled: e.target.checked },
                            })
                          }
                        />
                      </Box>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Gửi nhắc nhở sau 1 ngày quá hạn thanh toán
                      </Typography>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={reminderConfigs.after1day.smsEnabled}
                            onChange={(e) =>
                              setReminderConfigs({
                                ...reminderConfigs,
                                after1day: { ...reminderConfigs.after1day, smsEnabled: e.target.checked },
                              })
                            }
                          />
                        }
                        label={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Sms fontSize="small" />
                            SMS
                          </Box>
                        }
                      />
                      <FormControlLabel
                        control={
                          <Switch
                            checked={reminderConfigs.after1day.emailEnabled}
                            onChange={(e) =>
                              setReminderConfigs({
                                ...reminderConfigs,
                                after1day: { ...reminderConfigs.after1day, emailEnabled: e.target.checked },
                              })
                            }
                          />
                        }
                        label={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Email fontSize="small" />
                            Email
                          </Box>
                        }
                      />
                    </CardContent>
                  </Card>
                </Grid>

                {/* After 7 days */}
                <Grid item xs={12} md={6}>
                  <Card variant="outlined">
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant="subtitle1" fontWeight="bold">
                          Sau 7 ngày (nghiêm trọng)
                        </Typography>
                        <Switch
                          checked={reminderConfigs.after7days.enabled}
                          onChange={(e) =>
                            setReminderConfigs({
                              ...reminderConfigs,
                              after7days: { ...reminderConfigs.after7days, enabled: e.target.checked },
                            })
                          }
                        />
                      </Box>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Gửi cảnh báo nghiêm trọng sau 7 ngày quá hạn
                      </Typography>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={reminderConfigs.after7days.smsEnabled}
                            onChange={(e) =>
                              setReminderConfigs({
                                ...reminderConfigs,
                                after7days: { ...reminderConfigs.after7days, smsEnabled: e.target.checked },
                              })
                            }
                          />
                        }
                        label={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Sms fontSize="small" />
                            SMS
                          </Box>
                        }
                      />
                      <FormControlLabel
                        control={
                          <Switch
                            checked={reminderConfigs.after7days.emailEnabled}
                            onChange={(e) =>
                              setReminderConfigs({
                                ...reminderConfigs,
                                after7days: { ...reminderConfigs.after7days, emailEnabled: e.target.checked },
                              })
                            }
                          />
                        }
                        label={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Email fontSize="small" />
                            Email
                          </Box>
                        }
                      />
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>

              <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
                <Button variant="contained">Lưu cấu hình</Button>
              </Box>
            </CardContent>
          )}

          {/* Tab 3: Templates */}
          {activeTab === 2 && (
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="h6">Mẫu tin nhắn</Typography>
              </Box>

              <Alert severity="info" sx={{ mb: 3 }}>
                Các biến có sẵn: {'{customer_name}'}, {'{amount}'}, {'{court}'}, {'{date}'}, {'{time}'},{' '}
                {'{days_overdue}'}
              </Alert>

              <Grid container spacing={3}>
                {templates.map((template) => (
                  <Grid item xs={12} md={6} key={template.id}>
                    <Card variant="outlined">
                      <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            {template.type === 'sms' ? <Sms color="primary" /> : <Email color="primary" />}
                            <Typography variant="subtitle1" fontWeight="bold">
                              {template.name}
                            </Typography>
                          </Box>
                          <IconButton onClick={() => handleEditTemplate(template)}>
                            <Edit />
                          </IconButton>
                        </Box>

                        {template.subject && (
                          <>
                            <Typography variant="caption" color="text.secondary">
                              Tiêu đề:
                            </Typography>
                            <Typography variant="body2" gutterBottom>
                              {template.subject}
                            </Typography>
                          </>
                        )}

                        <Typography variant="caption" color="text.secondary">
                          Nội dung:
                        </Typography>
                        <Typography variant="body2" sx={{ whiteSpace: 'pre-line' }}>
                          {template.content}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          )}

          {/* Tab 4: History */}
          {activeTab === 3 && (
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Lịch sử gửi nhắc nhở
              </Typography>

              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Mã đơn</TableCell>
                      <TableCell>Khách hàng</TableCell>
                      <TableCell>Thời gian gửi</TableCell>
                      <TableCell>Loại</TableCell>
                      <TableCell>Trạng thái</TableCell>
                      <TableCell>Đã thanh toán</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {reminderHistory.map((history) => (
                      <TableRow key={history.id} hover>
                        <TableCell>{history.bookingId}</TableCell>
                        <TableCell>{history.customerName}</TableCell>
                        <TableCell>{history.sentDate}</TableCell>
                        <TableCell>
                          <Chip
                            icon={history.type === 'sms' ? <Sms /> : <Email />}
                            label={history.type === 'sms' ? 'SMS' : 'Email'}
                            size="small"
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={
                              history.status === 'sent'
                                ? 'Đã gửi'
                                : history.status === 'delivered'
                                ? 'Đã nhận'
                                : history.status === 'opened'
                                ? 'Đã đọc'
                                : 'Thất bại'
                            }
                            size="small"
                            color={
                              history.status === 'opened'
                                ? 'success'
                                : history.status === 'failed'
                                ? 'error'
                                : 'default'
                            }
                          />
                        </TableCell>
                        <TableCell>
                          {history.paidAfter ? (
                            <CheckCircle color="success" />
                          ) : (
                            <Close color="disabled" />
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          )}
        </Card>

        {/* Send Now Dialog */}
        <Dialog open={sendDialogOpen} onClose={() => setSendDialogOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Gửi nhắc nhở thanh toán</DialogTitle>
          <DialogContent>
            <Alert severity="info" sx={{ mb: 2 }}>
              Bạn đang gửi nhắc nhở cho {selectedBookings.length} đơn đặt sân
            </Alert>
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Kênh gửi</InputLabel>
              <Select defaultValue="both" label="Kênh gửi">
                <MenuItem value="sms">Chỉ SMS</MenuItem>
                <MenuItem value="email">Chỉ Email</MenuItem>
                <MenuItem value="both">Cả SMS và Email</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel>Mẫu tin nhắn</InputLabel>
              <Select defaultValue={templates[0]?.id} label="Mẫu tin nhắn">
                {templates.map((template) => (
                  <MenuItem key={template.id} value={template.id}>
                    {template.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setSendDialogOpen(false)}>Hủy</Button>
            <Button onClick={handleSendNow} variant="contained">
              Gửi ngay
            </Button>
          </DialogActions>
        </Dialog>

        {/* Schedule Dialog */}
        <Dialog open={scheduleDialogOpen} onClose={() => setScheduleDialogOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Lên lịch gửi nhắc nhở</DialogTitle>
          <DialogContent>
            <Alert severity="info" sx={{ mb: 2 }}>
              Lên lịch gửi nhắc nhở cho {selectedBookings.length} đơn đặt sân
            </Alert>
            <TextField fullWidth type="datetime-local" label="Thời gian gửi" sx={{ mb: 2 }} InputLabelProps={{ shrink: true }} />
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Kênh gửi</InputLabel>
              <Select defaultValue="both" label="Kênh gửi">
                <MenuItem value="sms">Chỉ SMS</MenuItem>
                <MenuItem value="email">Chỉ Email</MenuItem>
                <MenuItem value="both">Cả SMS và Email</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel>Mẫu tin nhắn</InputLabel>
              <Select defaultValue={templates[0]?.id} label="Mẫu tin nhắn">
                {templates.map((template) => (
                  <MenuItem key={template.id} value={template.id}>
                    {template.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setScheduleDialogOpen(false)}>Hủy</Button>
            <Button onClick={handleScheduleReminder} variant="contained">
              Lên lịch
            </Button>
          </DialogActions>
        </Dialog>

        {/* Edit Template Dialog */}
        <Dialog open={editTemplateDialogOpen} onClose={() => setEditTemplateDialogOpen(false)} maxWidth="md" fullWidth>
          <DialogTitle>Chỉnh sửa mẫu tin nhắn</DialogTitle>
          <DialogContent>
            {editingTemplate && (
              <>
                <TextField
                  fullWidth
                  label="Tên mẫu"
                  value={editingTemplate.name}
                  onChange={(e) => setEditingTemplate({ ...editingTemplate, name: e.target.value })}
                  sx={{ mb: 2, mt: 1 }}
                />

                {editingTemplate.type === 'email' && (
                  <TextField
                    fullWidth
                    label="Tiêu đề"
                    value={editingTemplate.subject || ''}
                    onChange={(e) => setEditingTemplate({ ...editingTemplate, subject: e.target.value })}
                    sx={{ mb: 2 }}
                  />
                )}

                <TextField
                  fullWidth
                  label="Nội dung"
                  multiline
                  rows={8}
                  value={editingTemplate.content}
                  onChange={(e) => setEditingTemplate({ ...editingTemplate, content: e.target.value })}
                  helperText="Sử dụng các biến: {customer_name}, {amount}, {court}, {date}, {time}, {days_overdue}"
                />

                <Divider sx={{ my: 2 }} />

                <Typography variant="subtitle2" gutterBottom>
                  Xem trước
                </Typography>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'grey.50' }}>
                  {editingTemplate.subject && (
                    <Typography variant="body2" fontWeight="bold" gutterBottom>
                      {editingTemplate.subject}
                    </Typography>
                  )}
                  <Typography variant="body2" sx={{ whiteSpace: 'pre-line' }}>
                    {editingTemplate.content}
                  </Typography>
                </Paper>
              </>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setEditTemplateDialogOpen(false)}>Hủy</Button>
            <Button onClick={handleSaveTemplate} variant="contained">
              Lưu
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </MainLayout>
  );
};

export default PaymentReminders;

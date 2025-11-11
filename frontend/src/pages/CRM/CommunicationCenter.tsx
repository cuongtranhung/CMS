import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Chip,
  Typography,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Grid,
  LinearProgress,
  Tooltip,
  Menu,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import {
  Email as EmailIcon,
  Sms as SmsIcon,
  Notifications as NotificationIcon,
  Add as AddIcon,
  FilterList as FilterIcon,
  MoreVert as MoreIcon,
  Visibility as ViewIcon,
  Delete as DeleteIcon,
  ContentCopy as CopyIcon,
  Schedule as ScheduleIcon,
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import MainLayout from '../../components/layout/MainLayout';
import PageHeader from '../../components/Common/PageHeader';
import { crmService } from '../../services/crmService';

interface Message {
  id: string;
  type: 'email' | 'sms' | 'push';
  subject: string;
  content: string;
  recipients: number;
  sentDate: string;
  status: 'sent' | 'delivered' | 'opened' | 'failed';
  deliveryRate: number;
  openRate: number;
  clickRate: number;
}

interface MessageStats {
  totalSent: number;
  deliveryRate: number;
  openRate: number;
  clickRate: number;
}

interface Template {
  id: string;
  name: string;
  type: 'email' | 'sms' | 'push';
  subject?: string;
  content: string;
}

const CommunicationCenter: React.FC = () => {
  const [activeTab, setActiveTab] = useState<number>(0);
  const [messages, setMessages] = useState<Message[]>([]);
  const [stats, setStats] = useState<MessageStats>({
    totalSent: 0,
    deliveryRate: 0,
    openRate: 0,
    clickRate: 0,
  });
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [composeDialogOpen, setComposeDialogOpen] = useState(false);
  const [templatesDialogOpen, setTemplatesDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [filterMenuAnchor, setFilterMenuAnchor] = useState<null | HTMLElement>(null);

  // Compose form state
  const [messageType, setMessageType] = useState<'email' | 'sms' | 'push'>('email');
  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');
  const [recipientType, setRecipientType] = useState('all');
  const [scheduleDate, setScheduleDate] = useState<Date | null>(null);

  // Filters
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateFromFilter, setDateFromFilter] = useState<Date | null>(null);
  const [dateToFilter, setDateToFilter] = useState<Date | null>(null);

  useEffect(() => {
    loadData();
  }, [activeTab, statusFilter, dateFromFilter, dateToFilter]);

  const loadData = async () => {
    setLoading(true);
    try {
      const type = ['email', 'sms', 'push'][activeTab] as 'email' | 'sms' | 'push';
      const [messagesData, statsData, templatesData] = await Promise.all([
        crmService.getCommunicationMessages(type, statusFilter, dateFromFilter, dateToFilter),
        crmService.getCommunicationStats(type),
        crmService.getMessageTemplates(type),
      ]);
      setMessages(messagesData);
      setStats(statsData);
      setTemplates(templatesData);
    } catch (error) {
      console.error('Failed to load communication data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
    setMessageType(['email', 'sms', 'push'][newValue] as 'email' | 'sms' | 'push');
  };

  const handleComposeMessage = () => {
    setSubject('');
    setContent('');
    setRecipientType('all');
    setScheduleDate(null);
    setComposeDialogOpen(true);
  };

  const handleSendMessage = async () => {
    try {
      await crmService.sendMessage({
        type: messageType,
        subject,
        content,
        recipientType,
        scheduleDate: scheduleDate ? scheduleDate.toISOString() : undefined,
      });
      setComposeDialogOpen(false);
      loadData();
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const handleUseTemplate = (template: Template) => {
    setSubject(template.subject || '');
    setContent(template.content);
    setTemplatesDialogOpen(false);
  };

  const handleViewMessage = (message: Message) => {
    setSelectedMessage(message);
    setViewDialogOpen(true);
  };

  const handleDuplicateMessage = (message: Message) => {
    setMessageType(message.type);
    setSubject(message.subject);
    setContent(message.content);
    setComposeDialogOpen(true);
  };

  const getStatusColor = (status: string): 'success' | 'info' | 'warning' | 'error' => {
    switch (status) {
      case 'delivered':
      case 'opened':
        return 'success';
      case 'sent':
        return 'info';
      case 'failed':
        return 'error';
      default:
        return 'warning';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'email':
        return <EmailIcon />;
      case 'sms':
        return <SmsIcon />;
      case 'push':
        return <NotificationIcon />;
      default:
        return <EmailIcon />;
    }
  };

  const filteredMessages = messages.filter((message) => {
    if (statusFilter !== 'all' && message.status !== statusFilter) return false;
    if (dateFromFilter && new Date(message.sentDate) < dateFromFilter) return false;
    if (dateToFilter && new Date(message.sentDate) > dateToFilter) return false;
    return true;
  });

  return (
    <MainLayout>
      <PageHeader
        title="Trung tâm Giao tiếp"
        subtitle="Quản lý email, SMS và thông báo đẩy"
        breadcrumbs={[
          { label: 'Trang chủ', path: '/' },
          { label: 'Quản lý Khách hàng', path: '/customers' },
          { label: 'Trung tâm Giao tiếp' },
        ]}
        action={
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="outlined"
              startIcon={<FilterIcon />}
              onClick={(e) => setFilterMenuAnchor(e.currentTarget)}
            >
              Lọc
            </Button>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleComposeMessage}
            >
              Soạn tin nhắn
            </Button>
          </Box>
        }
      />

      {/* Stats */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Tổng số đã gửi
              </Typography>
              <Typography variant="h4">{stats.totalSent.toLocaleString()}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Tỷ lệ gửi thành công
              </Typography>
              <Typography variant="h4">{stats.deliveryRate.toFixed(1)}%</Typography>
              <LinearProgress
                variant="determinate"
                value={stats.deliveryRate}
                sx={{ mt: 1 }}
              />
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Tỷ lệ mở
              </Typography>
              <Typography variant="h4">{stats.openRate.toFixed(1)}%</Typography>
              <LinearProgress
                variant="determinate"
                value={stats.openRate}
                sx={{ mt: 1 }}
                color="success"
              />
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Tỷ lệ nhấp chuột
              </Typography>
              <Typography variant="h4">{stats.clickRate.toFixed(1)}%</Typography>
              <LinearProgress
                variant="determinate"
                value={stats.clickRate}
                sx={{ mt: 1 }}
                color="info"
              />
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card>
        <Tabs value={activeTab} onChange={handleTabChange} sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tab icon={<EmailIcon />} label="Email" iconPosition="start" />
          <Tab icon={<SmsIcon />} label="SMS" iconPosition="start" />
          <Tab icon={<NotificationIcon />} label="Thông báo đẩy" iconPosition="start" />
        </Tabs>

        <CardContent>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
              <LinearProgress sx={{ width: '100%' }} />
            </Box>
          ) : (
            <TableContainer component={Paper} variant="outlined">
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell width={50}></TableCell>
                    <TableCell>Chủ đề / Nội dung</TableCell>
                    <TableCell align="center">Người nhận</TableCell>
                    <TableCell>Ngày gửi</TableCell>
                    <TableCell>Trạng thái</TableCell>
                    <TableCell align="center">Tỷ lệ mở</TableCell>
                    <TableCell align="right">Thao tác</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredMessages.slice(0, 50).map((message) => (
                    <TableRow key={message.id} hover>
                      <TableCell>{getTypeIcon(message.type)}</TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={500}>
                          {message.subject || '(Không có chủ đề)'}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          {message.content.substring(0, 60)}...
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Chip label={message.recipients} size="small" />
                      </TableCell>
                      <TableCell>
                        {new Date(message.sentDate).toLocaleString('vi-VN')}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={message.status === 'sent' ? 'Đã gửi' :
                                 message.status === 'delivered' ? 'Đã giao' :
                                 message.status === 'opened' ? 'Đã mở' : 'Thất bại'}
                          color={getStatusColor(message.status)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell align="center">
                        {message.openRate > 0 ? `${message.openRate.toFixed(1)}%` : '-'}
                      </TableCell>
                      <TableCell align="right">
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            setSelectedMessage(message);
                            setAnchorEl(e.currentTarget);
                          }}
                        >
                          <MoreIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      {/* Compose Message Dialog */}
      <Dialog
        open={composeDialogOpen}
        onClose={() => setComposeDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Soạn tin nhắn {messageType === 'email' ? 'Email' : messageType === 'sms' ? 'SMS' : 'Thông báo đẩy'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <FormControl fullWidth>
              <InputLabel>Loại tin nhắn</InputLabel>
              <Select
                value={messageType}
                label="Loại tin nhắn"
                onChange={(e) => setMessageType(e.target.value as 'email' | 'sms' | 'push')}
              >
                <MenuItem value="email">Email</MenuItem>
                <MenuItem value="sms">SMS</MenuItem>
                <MenuItem value="push">Thông báo đẩy</MenuItem>
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel>Người nhận</InputLabel>
              <Select
                value={recipientType}
                label="Người nhận"
                onChange={(e) => setRecipientType(e.target.value)}
              >
                <MenuItem value="all">Tất cả khách hàng</MenuItem>
                <MenuItem value="active">Khách hàng đang hoạt động</MenuItem>
                <MenuItem value="vip">Khách hàng VIP</MenuItem>
                <MenuItem value="inactive">Khách hàng không hoạt động</MenuItem>
                <MenuItem value="custom">Tùy chỉnh</MenuItem>
              </Select>
            </FormControl>

            {messageType !== 'sms' && (
              <TextField
                fullWidth
                label="Chủ đề"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            )}

            <TextField
              fullWidth
              label="Nội dung"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              multiline
              rows={6}
              helperText={`${content.length} ký tự${messageType === 'sms' ? ' (tối đa 160)' : ''}`}
            />

            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <Button
                variant="outlined"
                startIcon={<CopyIcon />}
                onClick={() => setTemplatesDialogOpen(true)}
              >
                Sử dụng mẫu
              </Button>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label="Lên lịch gửi (tùy chọn)"
                  value={scheduleDate}
                  onChange={(newValue) => setScheduleDate(newValue)}
                  slotProps={{ textField: { size: 'small' } }}
                />
              </LocalizationProvider>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setComposeDialogOpen(false)}>Hủy</Button>
          {scheduleDate ? (
            <Button
              variant="contained"
              startIcon={<ScheduleIcon />}
              onClick={handleSendMessage}
            >
              Lên lịch gửi
            </Button>
          ) : (
            <Button variant="contained" onClick={handleSendMessage}>
              Gửi ngay
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {/* Templates Dialog */}
      <Dialog
        open={templatesDialogOpen}
        onClose={() => setTemplatesDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Thư viện mẫu tin nhắn</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
            {templates.map((template) => (
              <Card key={template.id} variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    {template.name}
                  </Typography>
                  {template.subject && (
                    <Typography variant="body2" color="textSecondary" gutterBottom>
                      <strong>Chủ đề:</strong> {template.subject}
                    </Typography>
                  )}
                  <Typography variant="body2" sx={{ mb: 2 }}>
                    {template.content.substring(0, 200)}...
                  </Typography>
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={() => handleUseTemplate(template)}
                  >
                    Sử dụng mẫu này
                  </Button>
                </CardContent>
              </Card>
            ))}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTemplatesDialogOpen(false)}>Đóng</Button>
        </DialogActions>
      </Dialog>

      {/* View Message Dialog */}
      <Dialog
        open={viewDialogOpen}
        onClose={() => setViewDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Chi tiết tin nhắn</DialogTitle>
        <DialogContent>
          {selectedMessage && (
            <Box sx={{ pt: 2 }}>
              <Typography variant="subtitle2" color="textSecondary">
                Loại
              </Typography>
              <Typography variant="body1" gutterBottom>
                {selectedMessage.type === 'email' ? 'Email' :
                 selectedMessage.type === 'sms' ? 'SMS' : 'Thông báo đẩy'}
              </Typography>

              {selectedMessage.subject && (
                <>
                  <Typography variant="subtitle2" color="textSecondary" sx={{ mt: 2 }}>
                    Chủ đề
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    {selectedMessage.subject}
                  </Typography>
                </>
              )}

              <Typography variant="subtitle2" color="textSecondary" sx={{ mt: 2 }}>
                Nội dung
              </Typography>
              <Typography variant="body1" gutterBottom>
                {selectedMessage.content}
              </Typography>

              <Typography variant="subtitle2" color="textSecondary" sx={{ mt: 2 }}>
                Số người nhận
              </Typography>
              <Typography variant="body1" gutterBottom>
                {selectedMessage.recipients}
              </Typography>

              <Typography variant="subtitle2" color="textSecondary" sx={{ mt: 2 }}>
                Ngày gửi
              </Typography>
              <Typography variant="body1" gutterBottom>
                {new Date(selectedMessage.sentDate).toLocaleString('vi-VN')}
              </Typography>

              <Typography variant="subtitle2" color="textSecondary" sx={{ mt: 2 }}>
                Trạng thái
              </Typography>
              <Chip
                label={selectedMessage.status === 'sent' ? 'Đã gửi' :
                       selectedMessage.status === 'delivered' ? 'Đã giao' :
                       selectedMessage.status === 'opened' ? 'Đã mở' : 'Thất bại'}
                color={getStatusColor(selectedMessage.status)}
                size="small"
                sx={{ mt: 1 }}
              />

              <Grid container spacing={2} sx={{ mt: 2 }}>
                <Grid item xs={4}>
                  <Typography variant="subtitle2" color="textSecondary">
                    Tỷ lệ giao
                  </Typography>
                  <Typography variant="h6">
                    {selectedMessage.deliveryRate.toFixed(1)}%
                  </Typography>
                </Grid>
                <Grid item xs={4}>
                  <Typography variant="subtitle2" color="textSecondary">
                    Tỷ lệ mở
                  </Typography>
                  <Typography variant="h6">
                    {selectedMessage.openRate.toFixed(1)}%
                  </Typography>
                </Grid>
                <Grid item xs={4}>
                  <Typography variant="subtitle2" color="textSecondary">
                    Tỷ lệ nhấp
                  </Typography>
                  <Typography variant="h6">
                    {selectedMessage.clickRate.toFixed(1)}%
                  </Typography>
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewDialogOpen(false)}>Đóng</Button>
        </DialogActions>
      </Dialog>

      {/* Message Actions Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
      >
        <MenuItem onClick={() => {
          if (selectedMessage) handleViewMessage(selectedMessage);
          setAnchorEl(null);
        }}>
          <ListItemIcon>
            <ViewIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Xem chi tiết</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => {
          if (selectedMessage) handleDuplicateMessage(selectedMessage);
          setAnchorEl(null);
        }}>
          <ListItemIcon>
            <CopyIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Sao chép</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => setAnchorEl(null)}>
          <ListItemIcon>
            <DeleteIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Xóa</ListItemText>
        </MenuItem>
      </Menu>

      {/* Filter Menu */}
      <Menu
        anchorEl={filterMenuAnchor}
        open={Boolean(filterMenuAnchor)}
        onClose={() => setFilterMenuAnchor(null)}
      >
        <Box sx={{ p: 2, minWidth: 250 }}>
          <FormControl fullWidth size="small" sx={{ mb: 2 }}>
            <InputLabel>Trạng thái</InputLabel>
            <Select
              value={statusFilter}
              label="Trạng thái"
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setFilterMenuAnchor(null);
              }}
            >
              <MenuItem value="all">Tất cả</MenuItem>
              <MenuItem value="sent">Đã gửi</MenuItem>
              <MenuItem value="delivered">Đã giao</MenuItem>
              <MenuItem value="opened">Đã mở</MenuItem>
              <MenuItem value="failed">Thất bại</MenuItem>
            </Select>
          </FormControl>

          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <DatePicker
              label="Từ ngày"
              value={dateFromFilter}
              onChange={(newValue) => setDateFromFilter(newValue)}
              slotProps={{ textField: { size: 'small', fullWidth: true, sx: { mb: 2 } } }}
            />
            <DatePicker
              label="Đến ngày"
              value={dateToFilter}
              onChange={(newValue) => setDateToFilter(newValue)}
              slotProps={{ textField: { size: 'small', fullWidth: true } }}
            />
          </LocalizationProvider>
        </Box>
      </Menu>
    </MainLayout>
  );
};

export default CommunicationCenter;

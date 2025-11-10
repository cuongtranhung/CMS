import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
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
  Avatar,
  Divider,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Tab,
  Tabs,
  Badge,
  Menu,
  ListItemIcon,
  InputAdornment,
  Tooltip,
} from '@mui/material';
import {
  Add as AddIcon,
  FilterList as FilterIcon,
  MoreVert as MoreIcon,
  Person as PersonIcon,
  Send as SendIcon,
  AttachFile as AttachIcon,
  Close as CloseIcon,
  Assignment as AssignIcon,
  Edit as EditIcon,
  Search as SearchIcon,
  CheckCircle as ResolvedIcon,
  AccessTime as OpenIcon,
  Error as HighPriorityIcon,
  Warning as MediumPriorityIcon,
  Info as LowPriorityIcon,
} from '@mui/icons-material';
import MainLayout from '../../components/Layout/MainLayout';
import PageHeader from '../../components/Common/PageHeader';
import { crmService } from '../../services/crmService';

interface Ticket {
  id: string;
  ticketNumber: string;
  customerId: string;
  customerName: string;
  customerAvatar?: string;
  subject: string;
  priority: 'high' | 'medium' | 'low';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  createdAt: string;
  updatedAt: string;
  assignedTo?: string;
  slaStatus: 'ok' | 'warning' | 'breached';
  responseTime?: number;
  resolutionTime?: number;
}

interface TicketMessage {
  id: string;
  ticketId: string;
  senderId: string;
  senderName: string;
  senderType: 'customer' | 'staff';
  content: string;
  attachments?: string[];
  createdAt: string;
  isInternal?: boolean;
}

interface TicketStats {
  totalTickets: number;
  openTickets: number;
  avgResolutionTime: number;
  csatScore: number;
}

const SupportTickets: React.FC = () => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [stats, setStats] = useState<TicketStats>({
    totalTickets: 0,
    openTickets: 0,
    avgResolutionTime: 0,
    csatScore: 0,
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(0);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [ticketMessages, setTicketMessages] = useState<TicketMessage[]>([]);
  const [replyContent, setReplyContent] = useState('');
  const [internalNote, setInternalNote] = useState('');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [filterMenuAnchor, setFilterMenuAnchor] = useState<null | HTMLElement>(null);

  // Filters
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('all');
  const [slaFilter, setSlaFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Create ticket form
  const [newTicket, setNewTicket] = useState({
    customerId: '',
    subject: '',
    description: '',
    priority: 'medium' as 'high' | 'medium' | 'low',
  });

  useEffect(() => {
    loadData();
  }, [activeTab, statusFilter, priorityFilter, assigneeFilter, slaFilter]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [ticketsData, statsData] = await Promise.all([
        crmService.getSupportTickets({
          status: statusFilter,
          priority: priorityFilter,
          assignee: assigneeFilter,
          sla: slaFilter,
          search: searchQuery,
        }),
        crmService.getSupportTicketStats(),
      ]);
      setTickets(ticketsData);
      setStats(statsData);
    } catch (error) {
      console.error('Failed to load support tickets:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadTicketDetails = async (ticketId: string) => {
    try {
      const messages = await crmService.getTicketMessages(ticketId);
      setTicketMessages(messages);
    } catch (error) {
      console.error('Failed to load ticket messages:', error);
    }
  };

  const handleTicketClick = (ticket: Ticket) => {
    setSelectedTicket(ticket);
    loadTicketDetails(ticket.id);
    setDetailDialogOpen(true);
  };

  const handleCreateTicket = async () => {
    try {
      await crmService.createSupportTicket(newTicket);
      setCreateDialogOpen(false);
      setNewTicket({
        customerId: '',
        subject: '',
        description: '',
        priority: 'medium',
      });
      loadData();
    } catch (error) {
      console.error('Failed to create ticket:', error);
    }
  };

  const handleSendReply = async () => {
    if (!selectedTicket || !replyContent.trim()) return;
    try {
      await crmService.addTicketMessage({
        ticketId: selectedTicket.id,
        content: replyContent,
        isInternal: false,
      });
      setReplyContent('');
      loadTicketDetails(selectedTicket.id);
    } catch (error) {
      console.error('Failed to send reply:', error);
    }
  };

  const handleAddInternalNote = async () => {
    if (!selectedTicket || !internalNote.trim()) return;
    try {
      await crmService.addTicketMessage({
        ticketId: selectedTicket.id,
        content: internalNote,
        isInternal: true,
      });
      setInternalNote('');
      loadTicketDetails(selectedTicket.id);
    } catch (error) {
      console.error('Failed to add internal note:', error);
    }
  };

  const handleUpdateTicketStatus = async (ticketId: string, status: string) => {
    try {
      await crmService.updateTicketStatus(ticketId, status);
      loadData();
      if (selectedTicket?.id === ticketId) {
        setSelectedTicket({ ...selectedTicket, status: status as any });
      }
    } catch (error) {
      console.error('Failed to update ticket status:', error);
    }
  };

  const handleAssignTicket = async (ticketId: string, assigneeId: string) => {
    try {
      await crmService.assignTicket(ticketId, assigneeId);
      loadData();
    } catch (error) {
      console.error('Failed to assign ticket:', error);
    }
  };

  const getPriorityColor = (priority: string): 'error' | 'warning' | 'info' => {
    switch (priority) {
      case 'high':
        return 'error';
      case 'medium':
        return 'warning';
      case 'low':
        return 'info';
      default:
        return 'info';
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'high':
        return <HighPriorityIcon fontSize="small" />;
      case 'medium':
        return <MediumPriorityIcon fontSize="small" />;
      case 'low':
        return <LowPriorityIcon fontSize="small" />;
      default:
        return <LowPriorityIcon fontSize="small" />;
    }
  };

  const getStatusColor = (status: string): 'default' | 'primary' | 'success' | 'error' => {
    switch (status) {
      case 'open':
        return 'error';
      case 'in_progress':
        return 'primary';
      case 'resolved':
        return 'success';
      case 'closed':
        return 'default';
      default:
        return 'default';
    }
  };

  const getSlaColor = (slaStatus: string): 'success' | 'warning' | 'error' => {
    switch (slaStatus) {
      case 'ok':
        return 'success';
      case 'warning':
        return 'warning';
      case 'breached':
        return 'error';
      default:
        return 'success';
    }
  };

  const filteredTickets = tickets.filter((ticket) => {
    if (activeTab === 0 && ticket.status !== 'open') return false;
    if (activeTab === 1 && ticket.status !== 'in_progress') return false;
    if (activeTab === 2 && ticket.status !== 'resolved') return false;
    if (activeTab === 3 && ticket.status !== 'closed') return false;
    if (searchQuery && !ticket.subject.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !ticket.ticketNumber.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  return (
    <MainLayout>
      <PageHeader
        title="Hỗ trợ Khách hàng"
        subtitle="Quản lý yêu cầu hỗ trợ và phản hồi khách hàng"
        breadcrumbs={[
          { label: 'Trang chủ', path: '/' },
          { label: 'Quản lý Khách hàng', path: '/customers' },
          { label: 'Hỗ trợ' },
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
              onClick={() => setCreateDialogOpen(true)}
            >
              Tạo yêu cầu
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
                Tổng yêu cầu
              </Typography>
              <Typography variant="h4">{stats.totalTickets}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Đang mở
              </Typography>
              <Typography variant="h4" color="error">
                {stats.openTickets}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                TG giải quyết TB
              </Typography>
              <Typography variant="h4">{stats.avgResolutionTime}h</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Điểm CSAT
              </Typography>
              <Typography variant="h4">{stats.csatScore.toFixed(1)}/5.0</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Search */}
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <TextField
            fullWidth
            placeholder="Tìm kiếm theo số ticket hoặc chủ đề..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
        </CardContent>
      </Card>

      <Card>
        <Tabs
          value={activeTab}
          onChange={(e, v) => setActiveTab(v)}
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab
            label={
              <Badge badgeContent={tickets.filter(t => t.status === 'open').length} color="error">
                Đang mở
              </Badge>
            }
          />
          <Tab
            label={
              <Badge badgeContent={tickets.filter(t => t.status === 'in_progress').length} color="primary">
                Đang xử lý
              </Badge>
            }
          />
          <Tab label="Đã giải quyết" />
          <Tab label="Đã đóng" />
        </Tabs>

        <CardContent>
          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Số Ticket</TableCell>
                  <TableCell>Khách hàng</TableCell>
                  <TableCell>Chủ đề</TableCell>
                  <TableCell>Độ ưu tiên</TableCell>
                  <TableCell>Trạng thái</TableCell>
                  <TableCell>Ngày tạo</TableCell>
                  <TableCell>SLA</TableCell>
                  <TableCell align="right">Thao tác</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredTickets.map((ticket) => (
                  <TableRow
                    key={ticket.id}
                    hover
                    sx={{ cursor: 'pointer' }}
                    onClick={() => handleTicketClick(ticket)}
                  >
                    <TableCell>
                      <Typography variant="body2" fontWeight={500}>
                        {ticket.ticketNumber}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Avatar src={ticket.customerAvatar} sx={{ width: 32, height: 32 }}>
                          {ticket.customerName[0]}
                        </Avatar>
                        <Typography variant="body2">{ticket.customerName}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{ticket.subject}</Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={getPriorityIcon(ticket.priority)}
                        label={ticket.priority === 'high' ? 'Cao' :
                               ticket.priority === 'medium' ? 'Trung bình' : 'Thấp'}
                        color={getPriorityColor(ticket.priority)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={ticket.status === 'open' ? 'Mở' :
                               ticket.status === 'in_progress' ? 'Đang xử lý' :
                               ticket.status === 'resolved' ? 'Đã giải quyết' : 'Đã đóng'}
                        color={getStatusColor(ticket.status)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      {new Date(ticket.createdAt).toLocaleDateString('vi-VN')}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={ticket.slaStatus === 'ok' ? 'OK' :
                               ticket.slaStatus === 'warning' ? 'Cảnh báo' : 'Vi phạm'}
                        color={getSlaColor(ticket.slaStatus)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedTicket(ticket);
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
        </CardContent>
      </Card>

      {/* Ticket Detail Dialog */}
      <Dialog
        open={detailDialogOpen}
        onClose={() => setDetailDialogOpen(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6">
              {selectedTicket?.ticketNumber} - {selectedTicket?.subject}
            </Typography>
            <IconButton onClick={() => setDetailDialogOpen(false)}>
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
              {/* Conversation Thread */}
              <Typography variant="h6" gutterBottom>
                Cuộc trò chuyện
              </Typography>
              <List sx={{ maxHeight: 500, overflow: 'auto', bgcolor: 'background.paper' }}>
                {ticketMessages.map((message) => (
                  <React.Fragment key={message.id}>
                    <ListItem
                      alignItems="flex-start"
                      sx={{
                        bgcolor: message.isInternal ? 'warning.lighter' : 'transparent',
                      }}
                    >
                      <ListItemAvatar>
                        <Avatar>
                          {message.senderType === 'customer' ? <PersonIcon /> : message.senderName[0]}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography variant="subtitle2">
                              {message.senderName}
                              {message.isInternal && (
                                <Chip label="Ghi chú nội bộ" size="small" sx={{ ml: 1 }} />
                              )}
                            </Typography>
                            <Typography variant="caption" color="textSecondary">
                              {new Date(message.createdAt).toLocaleString('vi-VN')}
                            </Typography>
                          </Box>
                        }
                        secondary={
                          <>
                            <Typography variant="body2" sx={{ mt: 1 }}>
                              {message.content}
                            </Typography>
                            {message.attachments && message.attachments.length > 0 && (
                              <Box sx={{ mt: 1 }}>
                                {message.attachments.map((file, idx) => (
                                  <Chip
                                    key={idx}
                                    icon={<AttachIcon />}
                                    label={file}
                                    size="small"
                                    sx={{ mr: 0.5 }}
                                  />
                                ))}
                              </Box>
                            )}
                          </>
                        }
                      />
                    </ListItem>
                    <Divider />
                  </React.Fragment>
                ))}
              </List>

              {/* Reply Box */}
              <Box sx={{ mt: 3 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Trả lời khách hàng
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  rows={4}
                  placeholder="Nhập phản hồi..."
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  sx={{ mb: 1 }}
                />
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button
                    variant="contained"
                    startIcon={<SendIcon />}
                    onClick={handleSendReply}
                    disabled={!replyContent.trim()}
                  >
                    Gửi
                  </Button>
                  <Button variant="outlined" startIcon={<AttachIcon />}>
                    Đính kèm
                  </Button>
                </Box>
              </Box>

              {/* Internal Note */}
              <Box sx={{ mt: 3 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Ghi chú nội bộ
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  rows={2}
                  placeholder="Ghi chú chỉ nhân viên xem được..."
                  value={internalNote}
                  onChange={(e) => setInternalNote(e.target.value)}
                  sx={{ mb: 1 }}
                />
                <Button
                  variant="outlined"
                  onClick={handleAddInternalNote}
                  disabled={!internalNote.trim()}
                >
                  Thêm ghi chú
                </Button>
              </Box>
            </Grid>

            <Grid item xs={12} md={4}>
              {/* Customer Info Sidebar */}
              <Paper variant="outlined" sx={{ p: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Thông tin khách hàng
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Avatar
                    src={selectedTicket?.customerAvatar}
                    sx={{ width: 60, height: 60 }}
                  >
                    {selectedTicket?.customerName[0]}
                  </Avatar>
                  <Box>
                    <Typography variant="subtitle1" fontWeight={500}>
                      {selectedTicket?.customerName}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      Khách hàng VIP
                    </Typography>
                  </Box>
                </Box>
                <Divider sx={{ my: 2 }} />

                <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                  Độ ưu tiên
                </Typography>
                <Chip
                  icon={getPriorityIcon(selectedTicket?.priority || 'low')}
                  label={selectedTicket?.priority === 'high' ? 'Cao' :
                         selectedTicket?.priority === 'medium' ? 'Trung bình' : 'Thấp'}
                  color={getPriorityColor(selectedTicket?.priority || 'low')}
                  size="small"
                  sx={{ mb: 2 }}
                />

                <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                  Trạng thái
                </Typography>
                <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                  <Select
                    value={selectedTicket?.status || 'open'}
                    onChange={(e) => {
                      if (selectedTicket) {
                        handleUpdateTicketStatus(selectedTicket.id, e.target.value);
                      }
                    }}
                  >
                    <MenuItem value="open">Mở</MenuItem>
                    <MenuItem value="in_progress">Đang xử lý</MenuItem>
                    <MenuItem value="resolved">Đã giải quyết</MenuItem>
                    <MenuItem value="closed">Đã đóng</MenuItem>
                  </Select>
                </FormControl>

                <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                  Người xử lý
                </Typography>
                <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                  <Select
                    value={selectedTicket?.assignedTo || ''}
                    onChange={(e) => {
                      if (selectedTicket) {
                        handleAssignTicket(selectedTicket.id, e.target.value);
                      }
                    }}
                    displayEmpty
                  >
                    <MenuItem value="">Chưa phân công</MenuItem>
                    <MenuItem value="staff1">Nguyễn Văn A</MenuItem>
                    <MenuItem value="staff2">Trần Thị B</MenuItem>
                    <MenuItem value="staff3">Lê Văn C</MenuItem>
                  </Select>
                </FormControl>

                <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                  Ngày tạo
                </Typography>
                <Typography variant="body2" sx={{ mb: 2 }}>
                  {selectedTicket && new Date(selectedTicket.createdAt).toLocaleString('vi-VN')}
                </Typography>

                <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                  Cập nhật lần cuối
                </Typography>
                <Typography variant="body2" sx={{ mb: 2 }}>
                  {selectedTicket && new Date(selectedTicket.updatedAt).toLocaleString('vi-VN')}
                </Typography>

                <Divider sx={{ my: 2 }} />

                <Button
                  fullWidth
                  variant="outlined"
                  color="error"
                  startIcon={<CloseIcon />}
                  onClick={() => {
                    if (selectedTicket) {
                      handleUpdateTicketStatus(selectedTicket.id, 'closed');
                      setDetailDialogOpen(false);
                    }
                  }}
                >
                  Đóng yêu cầu
                </Button>
              </Paper>
            </Grid>
          </Grid>
        </DialogContent>
      </Dialog>

      {/* Create Ticket Dialog */}
      <Dialog
        open={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Tạo yêu cầu hỗ trợ mới</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              fullWidth
              label="Khách hàng"
              value={newTicket.customerId}
              onChange={(e) => setNewTicket({ ...newTicket, customerId: e.target.value })}
              placeholder="Tìm kiếm khách hàng..."
            />
            <TextField
              fullWidth
              label="Chủ đề"
              value={newTicket.subject}
              onChange={(e) => setNewTicket({ ...newTicket, subject: e.target.value })}
            />
            <TextField
              fullWidth
              label="Mô tả"
              value={newTicket.description}
              onChange={(e) => setNewTicket({ ...newTicket, description: e.target.value })}
              multiline
              rows={4}
            />
            <FormControl fullWidth>
              <InputLabel>Độ ưu tiên</InputLabel>
              <Select
                value={newTicket.priority}
                label="Độ ưu tiên"
                onChange={(e) => setNewTicket({ ...newTicket, priority: e.target.value as any })}
              >
                <MenuItem value="low">Thấp</MenuItem>
                <MenuItem value="medium">Trung bình</MenuItem>
                <MenuItem value="high">Cao</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateDialogOpen(false)}>Hủy</Button>
          <Button variant="contained" onClick={handleCreateTicket}>
            Tạo yêu cầu
          </Button>
        </DialogActions>
      </Dialog>

      {/* Actions Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
      >
        <MenuItem
          onClick={() => {
            if (selectedTicket) handleTicketClick(selectedTicket);
            setAnchorEl(null);
          }}
        >
          <ListItemIcon>
            <EditIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Xem chi tiết</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => setAnchorEl(null)}>
          <ListItemIcon>
            <AssignIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Phân công</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => setAnchorEl(null)}>
          <ListItemIcon>
            <CloseIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Đóng yêu cầu</ListItemText>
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
            <InputLabel>Độ ưu tiên</InputLabel>
            <Select
              value={priorityFilter}
              label="Độ ưu tiên"
              onChange={(e) => {
                setPriorityFilter(e.target.value);
                setFilterMenuAnchor(null);
              }}
            >
              <MenuItem value="all">Tất cả</MenuItem>
              <MenuItem value="high">Cao</MenuItem>
              <MenuItem value="medium">Trung bình</MenuItem>
              <MenuItem value="low">Thấp</MenuItem>
            </Select>
          </FormControl>

          <FormControl fullWidth size="small" sx={{ mb: 2 }}>
            <InputLabel>Người xử lý</InputLabel>
            <Select
              value={assigneeFilter}
              label="Người xử lý"
              onChange={(e) => {
                setAssigneeFilter(e.target.value);
                setFilterMenuAnchor(null);
              }}
            >
              <MenuItem value="all">Tất cả</MenuItem>
              <MenuItem value="unassigned">Chưa phân công</MenuItem>
              <MenuItem value="me">Của tôi</MenuItem>
            </Select>
          </FormControl>

          <FormControl fullWidth size="small">
            <InputLabel>SLA</InputLabel>
            <Select
              value={slaFilter}
              label="SLA"
              onChange={(e) => {
                setSlaFilter(e.target.value);
                setFilterMenuAnchor(null);
              }}
            >
              <MenuItem value="all">Tất cả</MenuItem>
              <MenuItem value="breached">Vi phạm</MenuItem>
              <MenuItem value="warning">Cảnh báo</MenuItem>
              <MenuItem value="ok">OK</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Menu>
    </MainLayout>
  );
};

export default SupportTickets;

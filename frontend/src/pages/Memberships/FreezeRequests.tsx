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
  TablePagination,
  Paper,
  Chip,
  Avatar,
  TextField,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Pending as PendingIcon,
  Pause as PauseIcon,
  Visibility as VisibilityIcon,
  FilterList as FilterListIcon,
} from '@mui/icons-material';
import MainLayout from '../../components/Layout/MainLayout';
import PageHeader from '../../components/Common/PageHeader';
import { membershipService } from '../../services/membershipService';

interface FreezeRequest {
  id: string;
  memberId: string;
  memberName: string;
  memberAvatar: string;
  planName: string;
  requestDate: string;
  freezePeriod: number;
  reason: string;
  reasonCategory: 'medical' | 'travel' | 'personal' | 'other';
  status: 'pending' | 'approved' | 'rejected' | 'active';
  reviewedBy?: string;
  reviewedDate?: string;
  notes?: string;
}

const FreezeRequests: React.FC = () => {
  const [requests, setRequests] = useState<FreezeRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('all');
  const [selectedRequest, setSelectedRequest] = useState<FreezeRequest | null>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [actionDialogOpen, setActionDialogOpen] = useState(false);
  const [actionType, setActionType] = useState<'approve' | 'reject'>('approve');
  const [actionNotes, setActionNotes] = useState('');

  // Stats
  const [stats, setStats] = useState({
    pending: 0,
    approved: 0,
    rejected: 0,
  });

  useEffect(() => {
    loadRequests();
  }, [page, rowsPerPage, statusFilter, dateFilter]);

  const loadRequests = async () => {
    try {
      setLoading(true);
      const data = await membershipService.getFreezeRequests({
        page: page + 1,
        limit: rowsPerPage,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        dateRange: dateFilter !== 'all' ? dateFilter : undefined,
      });
      setRequests(data.items);
      setTotalCount(data.total);
      setStats(data.stats);
    } catch (error) {
      console.error('Error loading freeze requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleViewDetail = (request: FreezeRequest) => {
    setSelectedRequest(request);
    setDetailDialogOpen(true);
  };

  const handleOpenActionDialog = (request: FreezeRequest, type: 'approve' | 'reject') => {
    setSelectedRequest(request);
    setActionType(type);
    setActionNotes('');
    setActionDialogOpen(true);
  };

  const handleSubmitAction = async () => {
    if (!selectedRequest) return;

    try {
      if (actionType === 'approve') {
        await membershipService.approveFreezeRequest(selectedRequest.id, actionNotes);
      } else {
        await membershipService.rejectFreezeRequest(selectedRequest.id, actionNotes);
      }
      setActionDialogOpen(false);
      loadRequests();
    } catch (error) {
      console.error('Error processing freeze request:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'warning';
      case 'approved':
        return 'success';
      case 'rejected':
        return 'error';
      case 'active':
        return 'info';
      default:
        return 'default';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return 'Chờ duyệt';
      case 'approved':
        return 'Đã duyệt';
      case 'rejected':
        return 'Từ chối';
      case 'active':
        return 'Đang tạm dừng';
      default:
        return status;
    }
  };

  const getReasonText = (category: string) => {
    switch (category) {
      case 'medical':
        return 'Y tế';
      case 'travel':
        return 'Du lịch';
      case 'personal':
        return 'Cá nhân';
      case 'other':
        return 'Khác';
      default:
        return category;
    }
  };

  const getReasonColor = (category: string) => {
    switch (category) {
      case 'medical':
        return 'error';
      case 'travel':
        return 'info';
      case 'personal':
        return 'default';
      case 'other':
        return 'default';
      default:
        return 'default';
    }
  };

  return (
    <MainLayout>
      <PageHeader
        title="Yêu cầu tạm dừng"
        subtitle="Quản lý các yêu cầu tạm dừng gói thành viên"
        action={
          <Button variant="outlined" startIcon={<FilterListIcon />}>
            Xuất báo cáo
          </Button>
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
                    Chờ duyệt
                  </Typography>
                  <Typography variant="h3" sx={{ mt: 1 }}>
                    {stats.pending}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    yêu cầu
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'warning.main', width: 56, height: 56 }}>
                  <PendingIcon />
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
                    Đã duyệt
                  </Typography>
                  <Typography variant="h3" sx={{ mt: 1 }}>
                    {stats.approved}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    yêu cầu
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'success.main', width: 56, height: 56 }}>
                  <CheckCircleIcon />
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
                    Từ chối
                  </Typography>
                  <Typography variant="h3" sx={{ mt: 1 }}>
                    {stats.rejected}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    yêu cầu
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'error.main', width: 56, height: 56 }}>
                  <CancelIcon />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                select
                label="Trạng thái"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <MenuItem value="all">Tất cả</MenuItem>
                <MenuItem value="pending">Chờ duyệt</MenuItem>
                <MenuItem value="approved">Đã duyệt</MenuItem>
                <MenuItem value="rejected">Từ chối</MenuItem>
                <MenuItem value="active">Đang tạm dừng</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                select
                label="Khoảng thời gian"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
              >
                <MenuItem value="all">Tất cả</MenuItem>
                <MenuItem value="today">Hôm nay</MenuItem>
                <MenuItem value="week">Tuần này</MenuItem>
                <MenuItem value="month">Tháng này</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} md={6}>
              <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Typography variant="body2" color="text.secondary">
                  Tổng số: <strong>{totalCount}</strong> yêu cầu
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Requests Table */}
      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Thành viên</TableCell>
                <TableCell>Gói</TableCell>
                <TableCell>Ngày yêu cầu</TableCell>
                <TableCell>Thời gian tạm dừng</TableCell>
                <TableCell>Lý do</TableCell>
                <TableCell>Trạng thái</TableCell>
                <TableCell align="center">Thao tác</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} align="center">
                    <Typography>Đang tải...</Typography>
                  </TableCell>
                </TableRow>
              ) : requests.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center">
                    <Typography>Không có yêu cầu nào</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                requests.map((request) => (
                  <TableRow key={request.id} hover>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Avatar src={request.memberAvatar} sx={{ mr: 2 }}>
                          {request.memberName.charAt(0)}
                        </Avatar>
                        <Box>
                          <Typography variant="body2" fontWeight="medium">
                            {request.memberName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            #{request.memberId}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{request.planName}</Typography>
                    </TableCell>
                    <TableCell>
                      {new Date(request.requestDate).toLocaleDateString('vi-VN')}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={`${request.freezePeriod} ngày`}
                        size="small"
                        variant="outlined"
                        color="primary"
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={getReasonText(request.reasonCategory)}
                        size="small"
                        color={getReasonColor(request.reasonCategory)}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={getStatusText(request.status)}
                        color={getStatusColor(request.status)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                        <Tooltip title="Xem chi tiết">
                          <IconButton size="small" onClick={() => handleViewDetail(request)}>
                            <VisibilityIcon />
                          </IconButton>
                        </Tooltip>
                        {request.status === 'pending' && (
                          <>
                            <Tooltip title="Duyệt">
                              <IconButton
                                size="small"
                                color="success"
                                onClick={() => handleOpenActionDialog(request, 'approve')}
                              >
                                <CheckCircleIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Từ chối">
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => handleOpenActionDialog(request, 'reject')}
                              >
                                <CancelIcon />
                              </IconButton>
                            </Tooltip>
                          </>
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25, 50]}
          component="div"
          count={totalCount}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          labelRowsPerPage="Số dòng mỗi trang:"
          labelDisplayedRows={({ from, to, count }) => `${from}-${to} trong ${count}`}
        />
      </Card>

      {/* Detail Dialog */}
      <Dialog
        open={detailDialogOpen}
        onClose={() => setDetailDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        {selectedRequest && (
          <>
            <DialogTitle>Chi tiết yêu cầu tạm dừng</DialogTitle>
            <DialogContent>
              <Grid container spacing={3} sx={{ mt: 1 }}>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Thành viên
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Avatar src={selectedRequest.memberAvatar} sx={{ mr: 2 }}>
                      {selectedRequest.memberName.charAt(0)}
                    </Avatar>
                    <Box>
                      <Typography variant="body1" fontWeight="medium">
                        {selectedRequest.memberName}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        #{selectedRequest.memberId}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Gói thành viên
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    {selectedRequest.planName}
                  </Typography>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Ngày yêu cầu
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    {new Date(selectedRequest.requestDate).toLocaleDateString('vi-VN')}
                  </Typography>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Thời gian tạm dừng
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    {selectedRequest.freezePeriod} ngày
                  </Typography>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Loại lý do
                  </Typography>
                  <Chip
                    label={getReasonText(selectedRequest.reasonCategory)}
                    color={getReasonColor(selectedRequest.reasonCategory)}
                    size="small"
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Trạng thái
                  </Typography>
                  <Chip
                    label={getStatusText(selectedRequest.status)}
                    color={getStatusColor(selectedRequest.status)}
                    size="small"
                  />
                </Grid>

                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Lý do chi tiết
                  </Typography>
                  <Paper variant="outlined" sx={{ p: 2, bgcolor: 'grey.50' }}>
                    <Typography variant="body2">{selectedRequest.reason}</Typography>
                  </Paper>
                </Grid>

                {selectedRequest.reviewedBy && (
                  <>
                    <Grid item xs={12} md={6}>
                      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                        Người xử lý
                      </Typography>
                      <Typography variant="body1">{selectedRequest.reviewedBy}</Typography>
                    </Grid>

                    <Grid item xs={12} md={6}>
                      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                        Ngày xử lý
                      </Typography>
                      <Typography variant="body1">
                        {new Date(selectedRequest.reviewedDate!).toLocaleDateString('vi-VN')}
                      </Typography>
                    </Grid>

                    {selectedRequest.notes && (
                      <Grid item xs={12}>
                        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                          Ghi chú
                        </Typography>
                        <Paper variant="outlined" sx={{ p: 2, bgcolor: 'grey.50' }}>
                          <Typography variant="body2">{selectedRequest.notes}</Typography>
                        </Paper>
                      </Grid>
                    )}
                  </>
                )}

                <Grid item xs={12}>
                  <Paper sx={{ p: 2, bgcolor: 'warning.lighter', border: '1px solid', borderColor: 'warning.main' }}>
                    <Typography variant="body2" color="warning.dark">
                      <strong>Chính sách:</strong> Thành viên chỉ được phép tạm dừng tối đa 30 ngày mỗi năm.
                      Thời gian tạm dừng sẽ được cộng thêm vào ngày kết thúc gói.
                    </Typography>
                  </Paper>
                </Grid>
              </Grid>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setDetailDialogOpen(false)}>Đóng</Button>
              {selectedRequest.status === 'pending' && (
                <>
                  <Button
                    onClick={() => {
                      setDetailDialogOpen(false);
                      handleOpenActionDialog(selectedRequest, 'reject');
                    }}
                    color="error"
                    variant="outlined"
                  >
                    Từ chối
                  </Button>
                  <Button
                    onClick={() => {
                      setDetailDialogOpen(false);
                      handleOpenActionDialog(selectedRequest, 'approve');
                    }}
                    color="success"
                    variant="contained"
                  >
                    Duyệt
                  </Button>
                </>
              )}
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Action Dialog */}
      <Dialog
        open={actionDialogOpen}
        onClose={() => setActionDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {actionType === 'approve' ? 'Duyệt yêu cầu' : 'Từ chối yêu cầu'}
        </DialogTitle>
        <DialogContent>
          {selectedRequest && (
            <>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                {actionType === 'approve'
                  ? `Bạn có chắc chắn muốn duyệt yêu cầu tạm dừng ${selectedRequest.freezePeriod} ngày của ${selectedRequest.memberName}?`
                  : `Bạn có chắc chắn muốn từ chối yêu cầu tạm dừng của ${selectedRequest.memberName}?`}
              </Typography>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Ghi chú (không bắt buộc)"
                value={actionNotes}
                onChange={(e) => setActionNotes(e.target.value)}
                placeholder="Nhập ghi chú về quyết định của bạn..."
              />
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setActionDialogOpen(false)}>Hủy</Button>
          <Button
            onClick={handleSubmitAction}
            variant="contained"
            color={actionType === 'approve' ? 'success' : 'error'}
          >
            {actionType === 'approve' ? 'Xác nhận duyệt' : 'Xác nhận từ chối'}
          </Button>
        </DialogActions>
      </Dialog>
    </MainLayout>
  );
};

export default FreezeRequests;

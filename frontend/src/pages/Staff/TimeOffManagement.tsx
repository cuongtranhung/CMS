import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  Avatar,
} from '@mui/material';
import { Check as CheckIcon, Close as CloseIcon } from '@mui/icons-material';
import { timeOffService, TimeOffRequest, staffService } from '../../services/staffService';

const TimeOffManagement: React.FC = () => {
  const [requests, setRequests] = useState<TimeOffRequest[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<TimeOffRequest | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [notes, setNotes] = useState('');
  const [action, setAction] = useState<'approved' | 'rejected'>('approved');

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      const data = await timeOffService.getRequests({ status: 'pending' });
      setRequests(data);
    } catch (err) {
      console.error('Error loading requests:', err);
    }
  };

  const handleApprove = (request: TimeOffRequest) => {
    setSelectedRequest(request);
    setAction('approved');
    setDialogOpen(true);
  };

  const handleReject = (request: TimeOffRequest) => {
    setSelectedRequest(request);
    setAction('rejected');
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!selectedRequest) return;

    try {
      await timeOffService.updateStatus(selectedRequest.id, action, notes);
      loadRequests();
      setDialogOpen(false);
      setNotes('');
    } catch (err) {
      alert('Không thể cập nhật yêu cầu');
    }
  };

  const getTypeColor = (type: string) => {
    const colors: Record<string, 'success' | 'error' | 'warning' | 'info'> = {
      vacation: 'success',
      sick: 'error',
      personal: 'warning',
      unpaid: 'info',
    };
    return colors[type] || 'default';
  };

  const getTypeText = (type: string) => {
    const types: Record<string, string> = {
      vacation: 'Nghỉ phép',
      sick: 'Nghỉ ốm',
      personal: 'Nghỉ cá nhân',
      unpaid: 'Nghỉ không lương',
    };
    return types[type] || type;
  };

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" sx={{ mb: 3 }}>
        Quản lý nghỉ phép
      </Typography>

      <Card>
        <CardContent>
          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Nhân viên</TableCell>
                  <TableCell>Loại</TableCell>
                  <TableCell>Từ ngày</TableCell>
                  <TableCell>Đến ngày</TableCell>
                  <TableCell>Số ngày</TableCell>
                  <TableCell>Lý do</TableCell>
                  <TableCell align="center">Hành động</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {requests.map((request) => {
                  const days = Math.ceil(
                    (new Date(request.endDate).getTime() - new Date(request.startDate).getTime()) /
                      (1000 * 60 * 60 * 24)
                  );

                  return (
                    <TableRow key={request.id}>
                      <TableCell>{request.staffId}</TableCell>
                      <TableCell>
                        <Chip label={getTypeText(request.type)} color={getTypeColor(request.type)} size="small" />
                      </TableCell>
                      <TableCell>{new Date(request.startDate).toLocaleDateString('vi-VN')}</TableCell>
                      <TableCell>{new Date(request.endDate).toLocaleDateString('vi-VN')}</TableCell>
                      <TableCell>{days} ngày</TableCell>
                      <TableCell>{request.reason}</TableCell>
                      <TableCell align="center">
                        <IconButton color="success" onClick={() => handleApprove(request)}>
                          <CheckIcon />
                        </IconButton>
                        <IconButton color="error" onClick={() => handleReject(request)}>
                          <CloseIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {action === 'approved' ? 'Duyệt yêu cầu nghỉ phép' : 'Từ chối yêu cầu nghỉ phép'}
        </DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            multiline
            rows={4}
            label="Ghi chú"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Hủy</Button>
          <Button onClick={handleSubmit} variant="contained" color={action === 'approved' ? 'success' : 'error'}>
            {action === 'approved' ? 'Duyệt' : 'Từ chối'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default TimeOffManagement;

import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
} from '@mui/material';
import {
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  AccessTime as AccessTimeIcon,
  ExitToApp as ExitIcon,
} from '@mui/icons-material';
import { attendanceService, Attendance } from '../../services/staffService';

const AttendanceTracking: React.FC = () => {
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    loadAttendance();
  }, [month, statusFilter]);

  const loadAttendance = async () => {
    try {
      const startDate = `${month}-01`;
      const endDate = new Date(new Date(month).setMonth(new Date(month).getMonth() + 1))
        .toISOString()
        .slice(0, 10);

      const data = await attendanceService.getAttendance({
        startDate,
        endDate,
        status: statusFilter !== 'all' ? statusFilter : undefined,
      });
      setAttendance(data);
    } catch (err) {
      console.error('Error loading attendance:', err);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, 'success' | 'error' | 'warning' | 'default'> = {
      present: 'success',
      absent: 'error',
      late: 'warning',
      early_departure: 'warning',
    };
    return colors[status] || 'default';
  };

  const getStatusText = (status: string) => {
    const texts: Record<string, string> = {
      present: 'Có mặt',
      absent: 'Vắng',
      late: 'Đi muộn',
      early_departure: 'Về sớm',
    };
    return texts[status] || status;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'present':
        return <CheckCircleIcon />;
      case 'absent':
        return <CancelIcon />;
      case 'late':
        return <AccessTimeIcon />;
      case 'early_departure':
        return <ExitIcon />;
      default:
        return null;
    }
  };

  // Calculate summary
  const summary = {
    total: attendance.length,
    present: attendance.filter((a) => a.status === 'present').length,
    absent: attendance.filter((a) => a.status === 'absent').length,
    late: attendance.filter((a) => a.status === 'late').length,
  };

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" sx={{ mb: 3 }}>
        Theo dõi chấm công
      </Typography>

      {/* Statistics */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Tổng số
              </Typography>
              <Typography variant="h4" fontWeight="bold">
                {summary.total}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Có mặt
              </Typography>
              <Typography variant="h4" fontWeight="bold" color="success.main">
                {summary.present}
              </Typography>
              <Typography variant="caption">
                {summary.total > 0 ? ((summary.present / summary.total) * 100).toFixed(1) : 0}%
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Vắng mặt
              </Typography>
              <Typography variant="h4" fontWeight="bold" color="error.main">
                {summary.absent}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Đi muộn
              </Typography>
              <Typography variant="h4" fontWeight="bold" color="warning.main">
                {summary.late}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="month"
                label="Tháng"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Trạng thái</InputLabel>
                <Select
                  value={statusFilter}
                  label="Trạng thái"
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <MenuItem value="all">Tất cả</MenuItem>
                  <MenuItem value="present">Có mặt</MenuItem>
                  <MenuItem value="absent">Vắng</MenuItem>
                  <MenuItem value="late">Đi muộn</MenuItem>
                  <MenuItem value="early_departure">Về sớm</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Attendance Table */}
      <Card>
        <CardContent>
          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Nhân viên</TableCell>
                  <TableCell>Ca làm</TableCell>
                  <TableCell>Check-in</TableCell>
                  <TableCell>Check-out</TableCell>
                  <TableCell>Địa điểm check-in</TableCell>
                  <TableCell>Trạng thái</TableCell>
                  <TableCell>Ghi chú</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {attendance.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell>{record.staffId}</TableCell>
                    <TableCell>{record.shiftId}</TableCell>
                    <TableCell>
                      {record.checkInTime
                        ? new Date(record.checkInTime).toLocaleTimeString('vi-VN')
                        : '-'}
                    </TableCell>
                    <TableCell>
                      {record.checkOutTime
                        ? new Date(record.checkOutTime).toLocaleTimeString('vi-VN')
                        : '-'}
                    </TableCell>
                    <TableCell>
                      {record.checkInLocation?.address || '-'}
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={getStatusIcon(record.status)}
                        label={getStatusText(record.status)}
                        color={getStatusColor(record.status)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>{record.notes || '-'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  );
};

export default AttendanceTracking;

import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  Alert,
} from '@mui/material';
import {
  Add as AddIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  MoreVert as MoreVertIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { shiftService, Shift, Staff, staffService } from '../../services/staffService';

const daysOfWeek = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const timeSlots = Array.from({ length: 24 }, (_, i) => `${i}:00`);

const ShiftCalendar: React.FC = () => {
  const navigate = useNavigate();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedShift, setSelectedShift] = useState<Shift | null>(null);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'week' | 'day'>('week');

  useEffect(() => {
    loadData();
  }, [currentDate]);

  const loadData = async () => {
    try {
      setLoading(true);
      const startDate = getWeekStart(currentDate);
      const endDate = getWeekEnd(currentDate);

      const [shiftsData, staffData] = await Promise.all([
        shiftService.getShifts({
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
        }),
        staffService.getAll({ status: 'active' }),
      ]);

      setShifts(shiftsData);
      setStaff(staffData.data);
      setError(null);
    } catch (err) {
      setError('Không thể tải lịch làm việc');
      console.error('Error loading shifts:', err);
    } finally {
      setLoading(false);
    }
  };

  const getWeekStart = (date: Date) => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day;
    return new Date(d.setDate(diff));
  };

  const getWeekEnd = (date: Date) => {
    const start = getWeekStart(date);
    return new Date(start.getTime() + 6 * 24 * 60 * 60 * 1000);
  };

  const getWeekDays = () => {
    const start = getWeekStart(currentDate);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  };

  const handlePreviousWeek = () => {
    setCurrentDate(new Date(currentDate.getTime() - 7 * 24 * 60 * 60 * 1000));
  };

  const handleNextWeek = () => {
    setCurrentDate(new Date(currentDate.getTime() + 7 * 24 * 60 * 60 * 1000));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, shift: Shift) => {
    setAnchorEl(event.currentTarget);
    setSelectedShift(shift);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleEdit = () => {
    if (selectedShift) {
      // Navigate to edit shift
      navigate(`/staff/shifts/edit/${selectedShift.id}`);
    }
    handleMenuClose();
  };

  const handleDelete = async () => {
    if (selectedShift) {
      try {
        await shiftService.deleteShift(selectedShift.id);
        loadData();
        setDeleteDialogOpen(false);
        handleMenuClose();
      } catch (err) {
        alert('Không thể xóa ca làm');
        console.error('Error deleting shift:', err);
      }
    }
  };

  const getShiftColor = (type: string) => {
    const colors: Record<string, string> = {
      Morning: '#4CAF50',
      Afternoon: '#2196F3',
      Evening: '#FF9800',
      Night: '#9C27B0',
    };
    return colors[type] || '#757575';
  };

  const getShiftsForDay = (date: Date) => {
    return shifts.filter((shift) => {
      const shiftDate = new Date(shift.startTime);
      return shiftDate.toDateString() === date.toDateString();
    });
  };

  const getStaffName = (staffId: string) => {
    const member = staff.find((s) => s.id === staffId);
    return member ? `${member.firstName} ${member.lastName}` : 'Unknown';
  };

  const weekDays = getWeekDays();
  const weekStart = weekDays[0];
  const weekEnd = weekDays[6];

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4" fontWeight="bold">
          Lịch làm việc
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button variant="outlined" onClick={() => navigate('/staff/shifts/create')}>
            Tạo ca làm
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/staff/shifts/assign')}
          >
            Phân công
          </Button>
        </Box>
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Controls */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <IconButton onClick={handlePreviousWeek}>
                <ChevronLeftIcon />
              </IconButton>
              <Typography variant="h6">
                {weekStart.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })} -{' '}
                {weekEnd.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })}
              </Typography>
              <IconButton onClick={handleNextWeek}>
                <ChevronRightIcon />
              </IconButton>
            </Box>

            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button variant="outlined" onClick={handleToday}>
                Hôm nay
              </Button>
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel>Xem</InputLabel>
                <Select
                  value={viewMode}
                  label="Xem"
                  onChange={(e) => setViewMode(e.target.value as 'week' | 'day')}
                >
                  <MenuItem value="week">Tuần</MenuItem>
                  <MenuItem value="day">Ngày</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Calendar Grid */}
      <Card>
        <CardContent>
          {loading ? (
            <Typography>Đang tải...</Typography>
          ) : (
            <Grid container spacing={1}>
              {weekDays.map((day, index) => {
                const dayShifts = getShiftsForDay(day);
                const isToday = day.toDateString() === new Date().toDateString();

                return (
                  <Grid item xs={12} md={12 / 7} key={index}>
                    <Box
                      sx={{
                        border: 1,
                        borderColor: isToday ? 'primary.main' : 'divider',
                        borderRadius: 1,
                        p: 1,
                        minHeight: 400,
                        backgroundColor: isToday ? 'primary.50' : 'background.paper',
                      }}
                    >
                      <Box sx={{ textAlign: 'center', mb: 2, pb: 1, borderBottom: 1, borderColor: 'divider' }}>
                        <Typography variant="caption" color="text.secondary">
                          {daysOfWeek[index]}
                        </Typography>
                        <Typography variant="h6" fontWeight="bold">
                          {day.getDate()}
                        </Typography>
                      </Box>

                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                        {dayShifts.map((shift) => {
                          const startTime = new Date(shift.startTime);
                          const endTime = new Date(shift.endTime);

                          return (
                            <Card
                              key={shift.id}
                              sx={{
                                backgroundColor: getShiftColor(shift.type),
                                color: 'white',
                                cursor: 'pointer',
                                '&:hover': {
                                  opacity: 0.9,
                                },
                              }}
                            >
                              <CardContent sx={{ p: 1, '&:last-child': { pb: 1 } }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                                  <Box sx={{ flex: 1 }}>
                                    <Typography variant="caption" fontWeight="bold">
                                      {shift.type}
                                    </Typography>
                                    <Typography variant="caption" display="block">
                                      {startTime.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })} -{' '}
                                      {endTime.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                                    </Typography>
                                    <Typography variant="caption" display="block" sx={{ mt: 0.5 }}>
                                      {getStaffName(shift.staffId)}
                                    </Typography>
                                  </Box>
                                  <IconButton
                                    size="small"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleMenuOpen(e, shift);
                                    }}
                                    sx={{ color: 'white', p: 0 }}
                                  >
                                    <MoreVertIcon fontSize="small" />
                                  </IconButton>
                                </Box>
                              </CardContent>
                            </Card>
                          );
                        })}
                      </Box>
                    </Box>
                  </Grid>
                );
              })}
            </Grid>
          )}
        </CardContent>
      </Card>

      {/* Shift Statistics */}
      <Card sx={{ mt: 3 }}>
        <CardContent>
          <Typography variant="h6" fontWeight="bold" gutterBottom>
            Thống kê tuần
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={6} sm={3}>
              <Typography color="text.secondary">Tổng ca</Typography>
              <Typography variant="h5" fontWeight="bold">
                {shifts.length}
              </Typography>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Typography color="text.secondary">Ca sáng</Typography>
              <Typography variant="h5" fontWeight="bold" sx={{ color: '#4CAF50' }}>
                {shifts.filter((s) => s.type === 'Morning').length}
              </Typography>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Typography color="text.secondary">Ca chiều</Typography>
              <Typography variant="h5" fontWeight="bold" sx={{ color: '#2196F3' }}>
                {shifts.filter((s) => s.type === 'Afternoon').length}
              </Typography>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Typography color="text.secondary">Ca tối</Typography>
              <Typography variant="h5" fontWeight="bold" sx={{ color: '#FF9800' }}>
                {shifts.filter((s) => s.type === 'Evening').length}
              </Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Context Menu */}
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
        <MenuItem onClick={handleEdit}>
          <EditIcon fontSize="small" sx={{ mr: 1 }} />
          Chỉnh sửa
        </MenuItem>
        <MenuItem
          onClick={() => {
            setDeleteDialogOpen(true);
            setAnchorEl(null);
          }}
          sx={{ color: 'error.main' }}
        >
          <DeleteIcon fontSize="small" sx={{ mr: 1 }} />
          Xóa
        </MenuItem>
      </Menu>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Xác nhận xóa</DialogTitle>
        <DialogContent>
          <Typography>Bạn có chắc chắn muốn xóa ca làm này?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Hủy</Button>
          <Button onClick={handleDelete} color="error" variant="contained">
            Xóa
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ShiftCalendar;

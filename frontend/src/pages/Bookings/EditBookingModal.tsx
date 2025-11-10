import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  Box,
  Typography,
  Alert,
  CircularProgress,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Divider,
} from '@mui/material';
import {
  Close as CloseIcon,
  Save as SaveIcon,
  CalendarToday,
  AccessTime,
  Person,
} from '@mui/icons-material';
import { LocalizationProvider, DatePicker, TimePicker } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { format, setHours, setMinutes, startOfDay } from 'date-fns';
import { vi } from 'date-fns/locale';
import { bookingService, BookingDto, UpdateBookingDto } from '@/services/bookingService';
import { courtService, CourtDto } from '@/services/courtService';
import { BookingStatus, CourtStatus } from '@/types';

interface EditBookingModalProps {
  open: boolean;
  onClose: () => void;
  bookingId: string;
  onSuccess: () => void;
}

interface EditFormData {
  courtId: string;
  date: Date;
  startTime: Date;
  endTime: Date;
  numberOfPlayers: number;
  notes: string;
}

const EditBookingModal: React.FC<EditBookingModalProps> = ({ open, onClose, bookingId, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [booking, setBooking] = useState<BookingDto | null>(null);
  const [courts, setCourts] = useState<CourtDto[]>([]);
  const [formData, setFormData] = useState<EditFormData>({
    courtId: '',
    date: new Date(),
    startTime: new Date(),
    endTime: new Date(),
    numberOfPlayers: 2,
    notes: '',
  });
  const [originalPrice, setOriginalPrice] = useState(0);
  const [newPrice, setNewPrice] = useState(0);

  useEffect(() => {
    if (open && bookingId) {
      loadBookingData();
      loadCourts();
    }
  }, [open, bookingId]);

  useEffect(() => {
    if (formData.courtId && formData.startTime && formData.endTime) {
      calculateNewPrice();
    }
  }, [formData.courtId, formData.startTime, formData.endTime]);

  const loadBookingData = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await bookingService.getById(bookingId);
      setBooking(data);

      // Parse times
      const startTime = new Date(data.startTime);
      const endTime = new Date(data.endTime);

      setFormData({
        courtId: data.courtId,
        date: startTime,
        startTime: startTime,
        endTime: endTime,
        numberOfPlayers: data.numberOfPlayers,
        notes: data.notes || '',
      });

      setOriginalPrice(data.totalAmount);
      setNewPrice(data.totalAmount);
    } catch (err) {
      console.error('Failed to load booking:', err);
      setError('Không thể tải thông tin đặt sân');
    } finally {
      setLoading(false);
    }
  };

  const loadCourts = async () => {
    try {
      const data = await courtService.getAll();
      // Filter available courts
      const availableCourts = data.filter((c) => c.status === CourtStatus.Available);
      setCourts(availableCourts);
    } catch (err) {
      console.error('Failed to load courts:', err);
    }
  };

  const calculateNewPrice = () => {
    if (!formData.courtId || !booking) return;

    // Calculate duration in hours
    const duration = (formData.endTime.getTime() - formData.startTime.getTime()) / (1000 * 60 * 60);
    const originalDuration = bookingService.calculateDuration(booking.startTime, booking.endTime);

    // Simple price calculation based on duration ratio
    const pricePerHour = booking.totalAmount / originalDuration;
    const calculatedPrice = Math.round(pricePerHour * duration);

    setNewPrice(calculatedPrice);
  };

  const handleInputChange = (field: keyof EditFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setError(null);
  };

  const handleDateChange = (newDate: Date | null) => {
    if (!newDate) return;

    // Update date while preserving time
    const updatedStartTime = new Date(newDate);
    updatedStartTime.setHours(formData.startTime.getHours(), formData.startTime.getMinutes());

    const updatedEndTime = new Date(newDate);
    updatedEndTime.setHours(formData.endTime.getHours(), formData.endTime.getMinutes());

    setFormData((prev) => ({
      ...prev,
      date: newDate,
      startTime: updatedStartTime,
      endTime: updatedEndTime,
    }));
  };

  const handleStartTimeChange = (newTime: Date | null) => {
    if (!newTime) return;

    // Update start time while preserving date
    const updatedStartTime = new Date(formData.date);
    updatedStartTime.setHours(newTime.getHours(), newTime.getMinutes());

    setFormData((prev) => ({
      ...prev,
      startTime: updatedStartTime,
    }));
  };

  const handleEndTimeChange = (newTime: Date | null) => {
    if (!newTime) return;

    // Update end time while preserving date
    const updatedEndTime = new Date(formData.date);
    updatedEndTime.setHours(newTime.getHours(), newTime.getMinutes());

    setFormData((prev) => ({
      ...prev,
      endTime: updatedEndTime,
    }));
  };

  const validateForm = (): boolean => {
    if (!formData.courtId) {
      setError('Vui lòng chọn sân');
      return false;
    }

    if (formData.startTime >= formData.endTime) {
      setError('Giờ kết thúc phải sau giờ bắt đầu');
      return false;
    }

    if (formData.numberOfPlayers < 1) {
      setError('Số người chơi phải lớn hơn 0');
      return false;
    }

    // Check if booking can be edited
    if (booking && (booking.status === BookingStatus.Completed || booking.status === BookingStatus.Cancelled)) {
      setError('Không thể sửa booking đã hoàn thành hoặc đã hủy');
      return false;
    }

    return true;
  };

  const checkOverlappingBookings = async (): Promise<boolean> => {
    try {
      // Get bookings for the selected court and date range
      const existingBookings = await bookingService.getByCourtAndDate(
        formData.courtId,
        formData.startTime.toISOString(),
        formData.endTime.toISOString()
      );

      // Check for overlaps (excluding current booking)
      const hasOverlap = existingBookings.some((b) => {
        if (b.id === bookingId) return false; // Skip current booking
        if (b.status === BookingStatus.Cancelled) return false; // Skip cancelled bookings

        const bookingStart = new Date(b.startTime);
        const bookingEnd = new Date(b.endTime);

        // Check if times overlap
        return (
          (formData.startTime >= bookingStart && formData.startTime < bookingEnd) ||
          (formData.endTime > bookingStart && formData.endTime <= bookingEnd) ||
          (formData.startTime <= bookingStart && formData.endTime >= bookingEnd)
        );
      });

      if (hasOverlap) {
        setError('Sân đã được đặt trong khung giờ này. Vui lòng chọn thời gian khác.');
        return false;
      }

      return true;
    } catch (err) {
      console.error('Failed to check overlapping bookings:', err);
      setError('Không thể kiểm tra trùng lịch đặt sân');
      return false;
    }
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    // Check for overlapping bookings
    const noOverlap = await checkOverlappingBookings();
    if (!noOverlap) return;

    setSaving(true);
    setError(null);

    try {
      const updateData: UpdateBookingDto = {
        startTime: formData.startTime.toISOString(),
        endTime: formData.endTime.toISOString(),
        numberOfPlayers: formData.numberOfPlayers,
        notes: formData.notes || undefined,
      };

      await bookingService.update(bookingId, updateData);
      onSuccess();
      handleClose();
    } catch (err: any) {
      console.error('Failed to update booking:', err);
      setError(err.response?.data?.message || 'Không thể cập nhật đặt sân');
    } finally {
      setSaving(false);
    }
  };

  const handleClose = () => {
    setFormData({
      courtId: '',
      date: new Date(),
      startTime: new Date(),
      endTime: new Date(),
      numberOfPlayers: 2,
      notes: '',
    });
    setError(null);
    setBooking(null);
    onClose();
  };

  const canEdit = booking && booking.status !== BookingStatus.Completed && booking.status !== BookingStatus.Cancelled;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Typography variant="h6">Sửa thông tin đặt sân</Typography>
          <IconButton onClick={handleClose} size="small">
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent dividers>
        {loading && (
          <Box display="flex" justifyContent="center" alignItems="center" minHeight={400}>
            <CircularProgress />
          </Box>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {!loading && booking && (
          <>
            {!canEdit && (
              <Alert severity="warning" sx={{ mb: 3 }}>
                Không thể sửa booking đã hoàn thành hoặc đã hủy
              </Alert>
            )}

            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Mã đặt sân: <strong>{booking.id}</strong>
                </Typography>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Khách hàng: <strong>{booking.userName}</strong>
                </Typography>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  select
                  fullWidth
                  label="Sân"
                  value={formData.courtId}
                  onChange={(e) => handleInputChange('courtId', e.target.value)}
                  disabled={!canEdit}
                  required
                >
                  {courts.length === 0 ? (
                    <MenuItem disabled>Không có sân khả dụng</MenuItem>
                  ) : (
                    courts.map((court) => (
                      <MenuItem key={court.id} value={court.id}>
                        {court.name} - {court.courtNumber}
                      </MenuItem>
                    ))
                  )}
                </TextField>
              </Grid>

              <Grid item xs={12}>
                <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={vi}>
                  <DatePicker
                    label="Ngày đặt"
                    value={formData.date}
                    onChange={handleDateChange}
                    disabled={!canEdit}
                    minDate={new Date()}
                    format="dd/MM/yyyy"
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        required: true,
                        InputProps: {
                          startAdornment: (
                            <InputAdornment position="start">
                              <CalendarToday />
                            </InputAdornment>
                          ),
                        },
                      },
                    }}
                  />
                </LocalizationProvider>
              </Grid>

              <Grid item xs={12} md={6}>
                <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={vi}>
                  <TimePicker
                    label="Giờ bắt đầu"
                    value={formData.startTime}
                    onChange={handleStartTimeChange}
                    disabled={!canEdit}
                    ampm={false}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        required: true,
                        InputProps: {
                          startAdornment: (
                            <InputAdornment position="start">
                              <AccessTime />
                            </InputAdornment>
                          ),
                        },
                      },
                    }}
                  />
                </LocalizationProvider>
              </Grid>

              <Grid item xs={12} md={6}>
                <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={vi}>
                  <TimePicker
                    label="Giờ kết thúc"
                    value={formData.endTime}
                    onChange={handleEndTimeChange}
                    disabled={!canEdit}
                    ampm={false}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        required: true,
                        InputProps: {
                          startAdornment: (
                            <InputAdornment position="start">
                              <AccessTime />
                            </InputAdornment>
                          ),
                        },
                      },
                    }}
                  />
                </LocalizationProvider>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  type="number"
                  label="Số người chơi"
                  value={formData.numberOfPlayers}
                  onChange={(e) => handleInputChange('numberOfPlayers', parseInt(e.target.value))}
                  disabled={!canEdit}
                  inputProps={{ min: 1, max: 8 }}
                  required
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Person />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Ghi chú"
                  value={formData.notes}
                  onChange={(e) => handleInputChange('notes', e.target.value)}
                  disabled={!canEdit}
                  placeholder="Thêm ghi chú nếu cần..."
                />
              </Grid>

              {/* Price Recalculation Display */}
              {canEdit && originalPrice !== newPrice && (
                <Grid item xs={12}>
                  <Paper variant="outlined" sx={{ p: 2, bgcolor: 'info.50' }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Thay đổi giá
                    </Typography>
                    <Divider sx={{ my: 1 }} />
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        Giá cũ:
                      </Typography>
                      <Typography variant="body2">{formatCurrency(originalPrice)}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        Giá mới:
                      </Typography>
                      <Typography variant="body2" color="primary" fontWeight={600}>
                        {formatCurrency(newPrice)}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="body2" color="text.secondary">
                        Chênh lệch:
                      </Typography>
                      <Typography
                        variant="body2"
                        color={newPrice > originalPrice ? 'error.main' : 'success.main'}
                        fontWeight={600}
                      >
                        {newPrice > originalPrice ? '+' : ''}
                        {formatCurrency(newPrice - originalPrice)}
                      </Typography>
                    </Box>
                  </Paper>
                </Grid>
              )}
            </Grid>
          </>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 2 }}>
        <Button onClick={handleClose} disabled={saving}>
          Hủy
        </Button>
        {canEdit && (
          <Button
            variant="contained"
            color="primary"
            onClick={handleSave}
            disabled={saving || !canEdit}
            startIcon={saving ? <CircularProgress size={20} /> : <SaveIcon />}
          >
            {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default EditBookingModal;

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
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  Checkbox,
  FormGroup,
  Paper,
  List,
  ListItem,
  ListItemText,
  Divider,
  Chip,
} from '@mui/material';
import {
  Close as CloseIcon,
  Repeat as RepeatIcon,
  CalendarToday,
  AccessTime,
  Person,
  Check as CheckIcon,
} from '@mui/icons-material';
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { format, addDays, addWeeks, addMonths, isBefore, isAfter, setHours, setMinutes, startOfDay } from 'date-fns';
import { vi } from 'date-fns/locale';
import { bookingService, CreateBookingDto, BookingType } from '@/services/bookingService';
import { courtService, CourtDto } from '@/services/courtService';
import { customerService, CustomerDto } from '@/services/customerService';
import { CourtStatus } from '@/types';

interface RecurringBookingFormProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface RecurringFormData {
  courtId: string;
  userId: string;
  customerName: string;
  startDate: Date;
  endDate: Date;
  startTime: string;
  endTime: string;
  numberOfPlayers: number;
  notes: string;
  pattern: 'daily' | 'weekly' | 'monthly';
  dailyInterval: number; // Every N days
  weeklyDays: boolean[]; // [Sun, Mon, Tue, Wed, Thu, Fri, Sat]
}

const RecurringBookingForm: React.FC<RecurringBookingFormProps> = ({ open, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [courts, setCourts] = useState<CourtDto[]>([]);
  const [customers, setCustomers] = useState<CustomerDto[]>([]);
  const [previewDates, setPreviewDates] = useState<Date[]>([]);
  const [totalCost, setTotalCost] = useState(0);

  const [formData, setFormData] = useState<RecurringFormData>({
    courtId: '',
    userId: '',
    customerName: '',
    startDate: new Date(),
    endDate: addMonths(new Date(), 1), // Default to 1 month
    startTime: '08:00',
    endTime: '10:00',
    numberOfPlayers: 2,
    notes: '',
    pattern: 'weekly',
    dailyInterval: 1,
    weeklyDays: [false, true, false, true, false, false, false], // Default Mon & Wed
  });

  const dayNames = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

  useEffect(() => {
    if (open) {
      loadInitialData();
    }
  }, [open]);

  useEffect(() => {
    if (formData.startDate && formData.endDate && formData.pattern) {
      generatePreviewDates();
    }
  }, [formData.startDate, formData.endDate, formData.pattern, formData.dailyInterval, formData.weeklyDays]);

  useEffect(() => {
    if (previewDates.length > 0) {
      calculateTotalCost();
    }
  }, [previewDates, formData.startTime, formData.endTime]);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      const [courtsData, customersData] = await Promise.all([
        courtService.getAll(),
        customerService.getAll(),
      ]);

      const availableCourts = courtsData.filter((c) => c.status === CourtStatus.Available);
      setCourts(availableCourts);
      setCustomers(customersData);
    } catch (err) {
      console.error('Failed to load data:', err);
      setError('Không thể tải dữ liệu ban đầu');
    } finally {
      setLoading(false);
    }
  };

  const generatePreviewDates = () => {
    const dates: Date[] = [];
    let currentDate = new Date(formData.startDate);
    const maxDate = new Date(formData.endDate);

    // Limit to 3 months max
    const threeMonthsFromStart = addMonths(formData.startDate, 3);
    const effectiveMaxDate = isBefore(maxDate, threeMonthsFromStart) ? maxDate : threeMonthsFromStart;

    while (isBefore(currentDate, effectiveMaxDate) || currentDate.getTime() === effectiveMaxDate.getTime()) {
      if (shouldIncludeDate(currentDate)) {
        dates.push(new Date(currentDate));
      }

      // Increment based on pattern
      if (formData.pattern === 'daily') {
        currentDate = addDays(currentDate, formData.dailyInterval);
      } else if (formData.pattern === 'weekly') {
        currentDate = addDays(currentDate, 1);
      } else if (formData.pattern === 'monthly') {
        currentDate = addMonths(currentDate, 1);
      }

      // Safety limit: max 100 bookings
      if (dates.length >= 100) break;
    }

    setPreviewDates(dates);
  };

  const shouldIncludeDate = (date: Date): boolean => {
    if (formData.pattern === 'daily') {
      return true; // Already handled by interval
    } else if (formData.pattern === 'weekly') {
      const dayOfWeek = date.getDay();
      return formData.weeklyDays[dayOfWeek];
    } else if (formData.pattern === 'monthly') {
      // Same day each month
      return date.getDate() === formData.startDate.getDate();
    }
    return false;
  };

  const calculateTotalCost = () => {
    // Simple price calculation: 100,000 VND per hour (base price)
    const [startHour] = formData.startTime.split(':').map(Number);
    const [endHour] = formData.endTime.split(':').map(Number);
    const duration = endHour - startHour;
    const pricePerHour = 100000; // Base price
    const pricePerBooking = pricePerHour * duration;
    const total = pricePerBooking * previewDates.length;

    setTotalCost(total);
  };

  const handleInputChange = (field: keyof RecurringFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setError(null);
  };

  const handleWeeklyDayToggle = (dayIndex: number) => {
    const newWeeklyDays = [...formData.weeklyDays];
    newWeeklyDays[dayIndex] = !newWeeklyDays[dayIndex];
    setFormData((prev) => ({ ...prev, weeklyDays: newWeeklyDays }));
  };

  const handleCustomerChange = (customerId: string) => {
    const customer = customers.find((c) => c.id === customerId);
    if (customer) {
      setFormData((prev) => ({
        ...prev,
        userId: customerId,
        customerName: customer.fullName,
      }));
    }
  };

  const validateForm = (): boolean => {
    if (!formData.courtId) {
      setError('Vui lòng chọn sân');
      return false;
    }

    if (!formData.userId) {
      setError('Vui lòng chọn khách hàng');
      return false;
    }

    if (!formData.startDate || !formData.endDate) {
      setError('Vui lòng chọn khoảng thời gian');
      return false;
    }

    if (isAfter(formData.startDate, formData.endDate)) {
      setError('Ngày kết thúc phải sau ngày bắt đầu');
      return false;
    }

    const monthsDiff = (formData.endDate.getTime() - formData.startDate.getTime()) / (1000 * 60 * 60 * 24 * 30);
    if (monthsDiff > 3) {
      setError('Chỉ có thể đặt lịch định kỳ trong vòng 3 tháng');
      return false;
    }

    if (formData.pattern === 'weekly' && !formData.weeklyDays.some((day) => day)) {
      setError('Vui lòng chọn ít nhất một ngày trong tuần');
      return false;
    }

    if (previewDates.length === 0) {
      setError('Không có ngày nào được tạo với cấu hình này');
      return false;
    }

    if (previewDates.length > 100) {
      setError('Không thể tạo quá 100 booking cùng lúc');
      return false;
    }

    return true;
  };

  const handleCreateAll = async () => {
    if (!validateForm()) return;

    setCreating(true);
    setError(null);

    try {
      let successCount = 0;
      let failCount = 0;

      // Create bookings sequentially to avoid overwhelming the server
      for (const date of previewDates) {
        try {
          const [startHour, startMinute] = formData.startTime.split(':').map(Number);
          const [endHour, endMinute] = formData.endTime.split(':').map(Number);

          const startTime = setMinutes(setHours(startOfDay(date), startHour), startMinute);
          const endTime = setMinutes(setHours(startOfDay(date), endHour), endMinute);

          const bookingData: CreateBookingDto = {
            courtId: formData.courtId,
            userId: formData.userId,
            startTime: startTime.toISOString(),
            endTime: endTime.toISOString(),
            type: BookingType.Recurring,
            numberOfPlayers: formData.numberOfPlayers,
            notes: formData.notes || undefined,
            isRecurring: true,
            recurrencePattern: JSON.stringify({
              pattern: formData.pattern,
              originalStartDate: formData.startDate.toISOString(),
              originalEndDate: formData.endDate.toISOString(),
            }),
          };

          await bookingService.create(bookingData);
          successCount++;
        } catch (err) {
          console.error('Failed to create booking for date:', date, err);
          failCount++;
        }
      }

      if (successCount > 0) {
        onSuccess();
        handleClose();
      } else {
        setError('Không thể tạo booking nào. Vui lòng thử lại.');
      }

      if (failCount > 0) {
        setError(`Đã tạo ${successCount} booking. Có ${failCount} booking thất bại.`);
      }
    } catch (err: any) {
      console.error('Failed to create recurring bookings:', err);
      setError(err.response?.data?.message || 'Không thể tạo booking định kỳ');
    } finally {
      setCreating(false);
    }
  };

  const handleClose = () => {
    setFormData({
      courtId: '',
      userId: '',
      customerName: '',
      startDate: new Date(),
      endDate: addMonths(new Date(), 1),
      startTime: '08:00',
      endTime: '10:00',
      numberOfPlayers: 2,
      notes: '',
      pattern: 'weekly',
      dailyInterval: 1,
      weeklyDays: [false, true, false, true, false, false, false],
    });
    setPreviewDates([]);
    setTotalCost(0);
    setError(null);
    onClose();
  };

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
          <Box display="flex" alignItems="center" gap={1}>
            <RepeatIcon />
            <Typography variant="h6">Đặt sân định kỳ</Typography>
          </Box>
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

        {!loading && (
          <Grid container spacing={3}>
            {/* Court & Customer Selection */}
            <Grid item xs={12} md={6}>
              <TextField
                select
                fullWidth
                label="Chọn sân"
                value={formData.courtId}
                onChange={(e) => handleInputChange('courtId', e.target.value)}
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

            <Grid item xs={12} md={6}>
              <TextField
                select
                fullWidth
                label="Chọn khách hàng"
                value={formData.userId}
                onChange={(e) => handleCustomerChange(e.target.value)}
                required
              >
                {customers.length === 0 ? (
                  <MenuItem disabled>Không có khách hàng</MenuItem>
                ) : (
                  customers.map((customer) => (
                    <MenuItem key={customer.id} value={customer.id}>
                      {customer.fullName} - {customer.phone}
                    </MenuItem>
                  ))
                )}
              </TextField>
            </Grid>

            {/* Date Range */}
            <Grid item xs={12} md={6}>
              <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={vi}>
                <DatePicker
                  label="Ngày bắt đầu"
                  value={formData.startDate}
                  onChange={(date) => handleInputChange('startDate', date || new Date())}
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
                <DatePicker
                  label="Ngày kết thúc (tối đa 3 tháng)"
                  value={formData.endDate}
                  onChange={(date) => handleInputChange('endDate', date || addMonths(new Date(), 1))}
                  minDate={formData.startDate}
                  maxDate={addMonths(formData.startDate, 3)}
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

            {/* Time Selection */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Giờ bắt đầu"
                type="time"
                value={formData.startTime}
                onChange={(e) => handleInputChange('startTime', e.target.value)}
                required
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <AccessTime />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Giờ kết thúc"
                type="time"
                value={formData.endTime}
                onChange={(e) => handleInputChange('endTime', e.target.value)}
                required
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <AccessTime />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            {/* Recurrence Pattern */}
            <Grid item xs={12}>
              <FormControl component="fieldset" fullWidth>
                <FormLabel component="legend">Lặp lại theo</FormLabel>
                <RadioGroup
                  row
                  value={formData.pattern}
                  onChange={(e) => handleInputChange('pattern', e.target.value as any)}
                >
                  <FormControlLabel value="daily" control={<Radio />} label="Hàng ngày" />
                  <FormControlLabel value="weekly" control={<Radio />} label="Hàng tuần" />
                  <FormControlLabel value="monthly" control={<Radio />} label="Hàng tháng" />
                </RadioGroup>
              </FormControl>
            </Grid>

            {/* Daily Pattern Options */}
            {formData.pattern === 'daily' && (
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  type="number"
                  label="Lặp lại mỗi (ngày)"
                  value={formData.dailyInterval}
                  onChange={(e) => handleInputChange('dailyInterval', parseInt(e.target.value) || 1)}
                  inputProps={{ min: 1, max: 30 }}
                  helperText="Ví dụ: 2 = Lặp lại mỗi 2 ngày"
                />
              </Grid>
            )}

            {/* Weekly Pattern Options */}
            {formData.pattern === 'weekly' && (
              <Grid item xs={12}>
                <FormControl component="fieldset" fullWidth>
                  <FormLabel component="legend">Chọn ngày trong tuần</FormLabel>
                  <FormGroup row>
                    {dayNames.map((day, index) => (
                      <FormControlLabel
                        key={index}
                        control={
                          <Checkbox
                            checked={formData.weeklyDays[index]}
                            onChange={() => handleWeeklyDayToggle(index)}
                          />
                        }
                        label={day}
                      />
                    ))}
                  </FormGroup>
                </FormControl>
              </Grid>
            )}

            {/* Monthly Pattern Info */}
            {formData.pattern === 'monthly' && (
              <Grid item xs={12}>
                <Alert severity="info">
                  Lịch sẽ lặp lại vào ngày {formData.startDate.getDate()} hàng tháng
                </Alert>
              </Grid>
            )}

            {/* Other Fields */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                type="number"
                label="Số người chơi"
                value={formData.numberOfPlayers}
                onChange={(e) => handleInputChange('numberOfPlayers', parseInt(e.target.value))}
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
                rows={2}
                label="Ghi chú"
                value={formData.notes}
                onChange={(e) => handleInputChange('notes', e.target.value)}
                placeholder="Thêm ghi chú nếu cần..."
              />
            </Grid>

            {/* Preview Section */}
            {previewDates.length > 0 && (
              <>
                <Grid item xs={12}>
                  <Divider />
                </Grid>

                <Grid item xs={12}>
                  <Paper variant="outlined" sx={{ p: 2, bgcolor: 'primary.50' }}>
                    <Typography variant="subtitle1" gutterBottom fontWeight={600}>
                      Xem trước lịch đặt sân
                    </Typography>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          Tổng số buổi:
                        </Typography>
                        <Typography variant="h6" color="primary">
                          {previewDates.length} buổi
                        </Typography>
                      </Box>
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          Tổng chi phí dự kiến:
                        </Typography>
                        <Typography variant="h6" color="primary">
                          {formatCurrency(totalCost)}
                        </Typography>
                      </Box>
                    </Box>

                    <List
                      sx={{
                        maxHeight: 200,
                        overflow: 'auto',
                        bgcolor: 'background.paper',
                        borderRadius: 1,
                      }}
                    >
                      {previewDates.map((date, index) => (
                        <ListItem key={index} divider={index < previewDates.length - 1}>
                          <ListItemText
                            primary={format(date, 'EEEE, dd/MM/yyyy', { locale: vi })}
                            secondary={`${formData.startTime} - ${formData.endTime}`}
                          />
                          <Chip label={`#${index + 1}`} size="small" color="primary" variant="outlined" />
                        </ListItem>
                      ))}
                    </List>
                  </Paper>
                </Grid>
              </>
            )}
          </Grid>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 2 }}>
        <Button onClick={handleClose} disabled={creating}>
          Hủy
        </Button>
        <Button
          variant="contained"
          color="primary"
          onClick={handleCreateAll}
          disabled={creating || previewDates.length === 0}
          startIcon={creating ? <CircularProgress size={20} /> : <CheckIcon />}
        >
          {creating ? `Đang tạo... (${previewDates.length})` : `Tạo tất cả (${previewDates.length} buổi)`}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default RecurringBookingForm;

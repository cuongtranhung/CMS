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
  FormControlLabel,
  Checkbox,
  Paper,
  List,
  ListItem,
  ListItemText,
  Divider,
  Chip,
  Radio,
  RadioGroup,
  FormControl,
  FormLabel,
} from '@mui/material';
import {
  Close as CloseIcon,
  Groups as GroupsIcon,
  CalendarToday,
  AccessTime,
  Person,
  Phone,
  Check as CheckIcon,
} from '@mui/icons-material';
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { format, setHours, setMinutes, startOfDay, addHours } from 'date-fns';
import { vi } from 'date-fns/locale';
import { bookingService, CreateBookingDto, BookingType } from '@/services/bookingService';
import { courtService, CourtDto } from '@/services/courtService';
import { customerService, CustomerDto, CreateCustomerDto } from '@/services/customerService';
import { CourtStatus, CourtType } from '@/types';

interface GroupBookingFormProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface GroupFormData {
  // Group Info
  groupName: string;
  contactPerson: string;
  contactPhone: string;
  numberOfPlayers: number;

  // Booking Details
  selectedCourtIds: string[];
  date: Date;
  startTime: string;
  endTime: string;
  notes: string;

  // Payment
  splitPayment: 'group' | 'per-court';
}

const GroupBookingForm: React.FC<GroupBookingFormProps> = ({ open, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [courts, setCourts] = useState<CourtDto[]>([]);
  const [contactCustomer, setContactCustomer] = useState<CustomerDto | null>(null);

  const [formData, setFormData] = useState<GroupFormData>({
    groupName: '',
    contactPerson: '',
    contactPhone: '',
    numberOfPlayers: 0,
    selectedCourtIds: [],
    date: new Date(),
    startTime: '08:00',
    endTime: '10:00',
    notes: '',
    splitPayment: 'group',
  });

  const timeSlots = Array.from({ length: 16 }, (_, i) => {
    const hour = i + 6; // Start from 6:00 AM
    return {
      value: `${hour.toString().padStart(2, '0')}:00`,
      label: `${hour.toString().padStart(2, '0')}:00`,
    };
  });

  useEffect(() => {
    if (open) {
      loadCourts();
    }
  }, [open]);

  const loadCourts = async () => {
    setLoading(true);
    try {
      const data = await courtService.getAll();
      // Filter available courts
      const availableCourts = data.filter((c) => c.status === CourtStatus.Available);
      setCourts(availableCourts);
    } catch (err) {
      console.error('Failed to load courts:', err);
      setError('Không thể tải danh sách sân');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof GroupFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setError(null);
  };

  const handleCourtToggle = (courtId: string) => {
    setFormData((prev) => {
      const isSelected = prev.selectedCourtIds.includes(courtId);
      const newSelectedCourtIds = isSelected
        ? prev.selectedCourtIds.filter((id) => id !== courtId)
        : [...prev.selectedCourtIds, courtId];

      return { ...prev, selectedCourtIds: newSelectedCourtIds };
    });
  };

  const searchContactByPhone = async () => {
    if (!formData.contactPhone.trim()) return;

    try {
      const results = await customerService.search(formData.contactPhone);
      if (results.length > 0) {
        const customer = results[0];
        setContactCustomer(customer);
        setFormData((prev) => ({
          ...prev,
          contactPerson: customer.fullName,
        }));
      } else {
        setContactCustomer(null);
      }
    } catch (err) {
      console.error('Failed to search customer:', err);
    }
  };

  const calculateTotalPrice = (): number => {
    if (formData.selectedCourtIds.length === 0) return 0;

    const [startHour] = formData.startTime.split(':').map(Number);
    const [endHour] = formData.endTime.split(':').map(Number);
    const duration = endHour - startHour;

    // Simple pricing: 100,000 VND per hour per court (base price)
    const pricePerHour = 100000;
    const pricePerCourt = pricePerHour * duration;
    const totalPrice = pricePerCourt * formData.selectedCourtIds.length;

    return totalPrice;
  };

  const calculatePricePerCourt = (): number => {
    if (formData.selectedCourtIds.length === 0) return 0;
    return calculateTotalPrice() / formData.selectedCourtIds.length;
  };

  const validateForm = (): boolean => {
    if (!formData.groupName.trim()) {
      setError('Vui lòng nhập tên nhóm');
      return false;
    }

    if (!formData.contactPerson.trim()) {
      setError('Vui lòng nhập tên người liên hệ');
      return false;
    }

    if (!formData.contactPhone.trim()) {
      setError('Vui lòng nhập số điện thoại');
      return false;
    }

    if (formData.numberOfPlayers < 1) {
      setError('Vui lòng nhập số người chơi');
      return false;
    }

    if (formData.selectedCourtIds.length === 0) {
      setError('Vui lòng chọn ít nhất một sân');
      return false;
    }

    if (!formData.startTime || !formData.endTime) {
      setError('Vui lòng chọn giờ bắt đầu và kết thúc');
      return false;
    }

    const [startHour] = formData.startTime.split(':').map(Number);
    const [endHour] = formData.endTime.split(':').map(Number);

    if (endHour <= startHour) {
      setError('Giờ kết thúc phải sau giờ bắt đầu');
      return false;
    }

    return true;
  };

  const handleCreateAll = async () => {
    if (!validateForm()) return;

    setCreating(true);
    setError(null);

    try {
      let customerId = contactCustomer?.id;

      // Create customer if not exists
      if (!customerId) {
        const newCustomer: CreateCustomerDto = {
          fullName: formData.contactPerson,
          phone: formData.contactPhone,
          isMember: false,
        };
        const customer = await customerService.createQuick(newCustomer);
        customerId = customer.id;
      }

      // Calculate times
      const [startHour, startMinute] = formData.startTime.split(':').map(Number);
      const [endHour, endMinute] = formData.endTime.split(':').map(Number);

      const startTime = setMinutes(setHours(startOfDay(formData.date), startHour), startMinute);
      const endTime = setMinutes(setHours(startOfDay(formData.date), endHour), endMinute);

      let successCount = 0;
      let failCount = 0;

      // Create booking for each selected court
      for (const courtId of formData.selectedCourtIds) {
        try {
          const bookingData: CreateBookingDto = {
            courtId: courtId,
            userId: customerId,
            startTime: startTime.toISOString(),
            endTime: endTime.toISOString(),
            type: BookingType.Group,
            numberOfPlayers: formData.numberOfPlayers,
            notes: `Nhóm: ${formData.groupName}\n${formData.notes || ''}`,
          };

          await bookingService.create(bookingData);
          successCount++;
        } catch (err) {
          console.error('Failed to create booking for court:', courtId, err);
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
      console.error('Failed to create group bookings:', err);
      setError(err.response?.data?.message || 'Không thể tạo booking nhóm');
    } finally {
      setCreating(false);
    }
  };

  const handleClose = () => {
    setFormData({
      groupName: '',
      contactPerson: '',
      contactPhone: '',
      numberOfPlayers: 0,
      selectedCourtIds: [],
      date: new Date(),
      startTime: '08:00',
      endTime: '10:00',
      notes: '',
      splitPayment: 'group',
    });
    setContactCustomer(null);
    setError(null);
    onClose();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  };

  const getSelectedCourts = () => {
    return courts.filter((court) => formData.selectedCourtIds.includes(court.id));
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box display="flex" alignItems="center" gap={1}>
            <GroupsIcon />
            <Typography variant="h6">Đặt sân nhóm</Typography>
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
            {/* Group Information */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" gutterBottom fontWeight={600}>
                Thông tin nhóm
              </Typography>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Tên nhóm"
                value={formData.groupName}
                onChange={(e) => handleInputChange('groupName', e.target.value)}
                required
                placeholder="Ví dụ: Nhóm Pickleball Hà Nội"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <GroupsIcon />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="number"
                label="Tổng số người chơi"
                value={formData.numberOfPlayers || ''}
                onChange={(e) => handleInputChange('numberOfPlayers', parseInt(e.target.value) || 0)}
                required
                inputProps={{ min: 1 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Person />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Người liên hệ"
                value={formData.contactPerson}
                onChange={(e) => handleInputChange('contactPerson', e.target.value)}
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

            <Grid item xs={12} md={6}>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <TextField
                  fullWidth
                  label="Số điện thoại"
                  value={formData.contactPhone}
                  onChange={(e) => handleInputChange('contactPhone', e.target.value)}
                  onBlur={searchContactByPhone}
                  required
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Phone />
                      </InputAdornment>
                    ),
                  }}
                />
              </Box>
              {contactCustomer && (
                <Typography variant="caption" color="success.main" sx={{ mt: 0.5, display: 'block' }}>
                  Khách hàng đã tồn tại: {contactCustomer.fullName}
                </Typography>
              )}
            </Grid>

            <Grid item xs={12}>
              <Divider />
            </Grid>

            {/* Booking Details */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" gutterBottom fontWeight={600}>
                Chọn sân và thời gian
              </Typography>
            </Grid>

            <Grid item xs={12}>
              <Paper variant="outlined" sx={{ p: 2 }}>
                <Typography variant="body2" gutterBottom color="text.secondary">
                  Chọn các sân để đặt cùng lúc
                </Typography>
                <Grid container spacing={1}>
                  {courts.map((court) => (
                    <Grid item xs={12} sm={6} md={4} key={court.id}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={formData.selectedCourtIds.includes(court.id)}
                            onChange={() => handleCourtToggle(court.id)}
                          />
                        }
                        label={
                          <Box>
                            <Typography variant="body2" fontWeight={600}>
                              {court.name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {court.type === CourtType.Pickleball ? 'Pickleball' : 'Tennis'} - {court.courtNumber}
                            </Typography>
                          </Box>
                        }
                      />
                    </Grid>
                  ))}
                </Grid>
                {formData.selectedCourtIds.length > 0 && (
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="caption" color="primary">
                      Đã chọn {formData.selectedCourtIds.length} sân
                    </Typography>
                  </Box>
                )}
              </Paper>
            </Grid>

            <Grid item xs={12}>
              <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={vi}>
                <DatePicker
                  label="Ngày đặt"
                  value={formData.date}
                  onChange={(date) => handleInputChange('date', date || new Date())}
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
              <TextField
                select
                fullWidth
                label="Giờ bắt đầu"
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
              >
                {timeSlots.map((slot) => (
                  <MenuItem key={slot.value} value={slot.value}>
                    {slot.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                select
                fullWidth
                label="Giờ kết thúc"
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
              >
                {timeSlots.map((slot) => (
                  <MenuItem key={slot.value} value={slot.value}>
                    {slot.label}
                  </MenuItem>
                ))}
              </TextField>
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

            <Grid item xs={12}>
              <Divider />
            </Grid>

            {/* Payment Options */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" gutterBottom fontWeight={600}>
                Phương thức thanh toán
              </Typography>
            </Grid>

            <Grid item xs={12}>
              <FormControl component="fieldset">
                <FormLabel component="legend">Cách tính tiền</FormLabel>
                <RadioGroup
                  value={formData.splitPayment}
                  onChange={(e) => handleInputChange('splitPayment', e.target.value)}
                >
                  <FormControlLabel
                    value="group"
                    control={<Radio />}
                    label={
                      <Box>
                        <Typography variant="body2">Tổng nhóm</Typography>
                        <Typography variant="caption" color="text.secondary">
                          Tính tổng tiền cho toàn bộ nhóm
                        </Typography>
                      </Box>
                    }
                  />
                  <FormControlLabel
                    value="per-court"
                    control={<Radio />}
                    label={
                      <Box>
                        <Typography variant="body2">Tính riêng theo sân</Typography>
                        <Typography variant="caption" color="text.secondary">
                          Mỗi sân tính tiền riêng
                        </Typography>
                      </Box>
                    }
                  />
                </RadioGroup>
              </FormControl>
            </Grid>

            {/* Summary */}
            {formData.selectedCourtIds.length > 0 && (
              <>
                <Grid item xs={12}>
                  <Divider />
                </Grid>

                <Grid item xs={12}>
                  <Paper variant="outlined" sx={{ p: 2, bgcolor: 'primary.50' }}>
                    <Typography variant="subtitle1" gutterBottom fontWeight={600}>
                      Tổng quan đặt sân
                    </Typography>
                    <List>
                      {getSelectedCourts().map((court) => (
                        <ListItem key={court.id} divider>
                          <ListItemText
                            primary={`${court.name} - ${court.courtNumber}`}
                            secondary={`${formData.startTime} - ${formData.endTime} | ${format(
                              formData.date,
                              'dd/MM/yyyy',
                              { locale: vi }
                            )}`}
                          />
                          {formData.splitPayment === 'per-court' && (
                            <Chip label={formatCurrency(calculatePricePerCourt())} color="primary" />
                          )}
                        </ListItem>
                      ))}
                    </List>

                    <Divider sx={{ my: 2 }} />

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          Tổng số sân:
                        </Typography>
                        <Typography variant="h6">{formData.selectedCourtIds.length} sân</Typography>
                      </Box>
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          {formData.splitPayment === 'group' ? 'Tổng tiền nhóm:' : 'Tổng tiền:'}
                        </Typography>
                        <Typography variant="h6" color="primary">
                          {formatCurrency(calculateTotalPrice())}
                        </Typography>
                      </Box>
                    </Box>

                    {formData.splitPayment === 'per-court' && (
                      <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                        Mỗi sân: {formatCurrency(calculatePricePerCourt())}
                      </Typography>
                    )}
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
          disabled={creating || formData.selectedCourtIds.length === 0}
          startIcon={creating ? <CircularProgress size={20} /> : <CheckIcon />}
        >
          {creating
            ? `Đang tạo...`
            : `Tạo ${formData.selectedCourtIds.length} booking (${formatCurrency(calculateTotalPrice())})`}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default GroupBookingForm;

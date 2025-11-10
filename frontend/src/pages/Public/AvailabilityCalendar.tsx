import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Paper,
  Button,
  Chip,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Card,
  CardContent,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Breadcrumbs,
  Link,
  Stack,
  Tooltip,
  useTheme,
  useMediaQuery,
  LinearProgress,
  Alert,
} from '@mui/material';
import {
  NavigateNext as NavigateNextIcon,
  ArrowBack as ArrowBackIcon,
  ArrowForward as ArrowForwardIcon,
  FilterList as FilterListIcon,
  Info as InfoIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Build as BuildIcon,
  Schedule as ScheduleIcon,
} from '@mui/icons-material';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';
import { vi } from 'date-fns/locale';

// Mock services
const venueService = {
  getVenueById: async (id: string) => ({
    id,
    name: 'Cụm sân Pickleball Hà Đông',
    openingHours: { start: 6, end: 22 },
  }),
};

const courtService = {
  getCourtsByVenue: async (venueId: string) => [
    { id: '1', name: 'Sân 1', type: 'Pickleball Indoor', price: 150000 },
    { id: '2', name: 'Sân 2', type: 'Pickleball Indoor', price: 150000 },
    { id: '3', name: 'Sân 3', type: 'Pickleball Outdoor', price: 100000 },
    { id: '4', name: 'Sân 4', type: 'Pickleball Outdoor', price: 100000 },
    { id: '5', name: 'Sân 5', type: 'Pickleball Outdoor', price: 100000 },
    { id: '6', name: 'Sân 6', type: 'Tennis Indoor', price: 200000 },
    { id: '7', name: 'Sân 7', type: 'Tennis Outdoor', price: 150000 },
    { id: '8', name: 'Sân 8', type: 'Tennis Outdoor', price: 150000 },
  ],
};

const bookingService = {
  getAvailability: async (venueId: string, date: string) => {
    // Mock availability data
    // Status: 'available', 'booked', 'partially_booked', 'maintenance'
    const courts = await courtService.getCourtsByVenue(venueId);
    const availability: Record<string, Record<number, string>> = {};

    courts.forEach((court) => {
      availability[court.id] = {};
      for (let hour = 6; hour < 22; hour++) {
        const random = Math.random();
        if (court.id === '4' && hour >= 10 && hour <= 12) {
          availability[court.id][hour] = 'maintenance';
        } else if (random > 0.7) {
          availability[court.id][hour] = 'booked';
        } else if (random > 0.5) {
          availability[court.id][hour] = 'partially_booked';
        } else {
          availability[court.id][hour] = 'available';
        }
      }
    });

    return availability;
  },
};

type BookingStatus = 'available' | 'booked' | 'partially_booked' | 'maintenance';

interface TimeSlot {
  courtId: string;
  courtName: string;
  hour: number;
  status: BookingStatus;
  price: number;
}

const AvailabilityCalendar: React.FC = () => {
  const { venueId } = useParams<{ venueId: string }>();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [venue, setVenue] = useState<any>(null);
  const [courts, setCourts] = useState<any[]>([]);
  const [filteredCourts, setFilteredCourts] = useState<any[]>([]);
  const [availability, setAvailability] = useState<Record<string, Record<number, string>>>({});
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [courtTypeFilter, setCourtTypeFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [bookingDialogOpen, setBookingDialogOpen] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [wsConnected, setWsConnected] = useState(true); // Mock WebSocket connection

  // Customer info for booking
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');

  useEffect(() => {
    loadData();
  }, [venueId, selectedDate]);

  useEffect(() => {
    filterCourts();
  }, [courts, courtTypeFilter]);

  // Mock WebSocket connection
  useEffect(() => {
    const interval = setInterval(() => {
      setWsConnected((prev) => !prev);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    if (!venueId) return;

    try {
      setLoading(true);
      const dateStr = selectedDate.toISOString().split('T')[0];
      const [venueData, courtsData, availabilityData] = await Promise.all([
        venueService.getVenueById(venueId),
        courtService.getCourtsByVenue(venueId),
        bookingService.getAvailability(venueId, dateStr),
      ]);

      setVenue(venueData);
      setCourts(courtsData);
      setAvailability(availabilityData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterCourts = () => {
    if (courtTypeFilter === 'all') {
      setFilteredCourts(courts);
    } else {
      setFilteredCourts(
        courts.filter((court) =>
          court.type.toLowerCase().includes(courtTypeFilter.toLowerCase())
        )
      );
    }
  };

  const handleDateChange = (newDate: Date | null) => {
    if (newDate) {
      setSelectedDate(newDate);
    }
  };

  const handlePreviousDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() - 1);
    setSelectedDate(newDate);
  };

  const handleNextDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + 1);
    setSelectedDate(newDate);
  };

  const getStatusColor = (status: BookingStatus) => {
    switch (status) {
      case 'available':
        return theme.palette.success.light;
      case 'partially_booked':
        return theme.palette.warning.light;
      case 'booked':
        return theme.palette.grey[400];
      case 'maintenance':
        return theme.palette.error.light;
      default:
        return theme.palette.grey[200];
    }
  };

  const getStatusLabel = (status: BookingStatus) => {
    switch (status) {
      case 'available':
        return 'Còn trống';
      case 'partially_booked':
        return 'Một phần';
      case 'booked':
        return 'Đã đặt';
      case 'maintenance':
        return 'Bảo trì';
      default:
        return '';
    }
  };

  const handleCellClick = (court: any, hour: number, status: BookingStatus) => {
    if (status === 'available' || status === 'partially_booked') {
      setSelectedSlot({
        courtId: court.id,
        courtName: court.name,
        hour,
        status,
        price: court.price,
      });
      setBookingDialogOpen(true);
    }
  };

  const handleBooking = () => {
    // Validate customer info
    if (!customerName || !customerPhone) {
      alert('Vui lòng điền đầy đủ thông tin');
      return;
    }

    // Mock booking API call
    console.log('Booking:', {
      venueId,
      courtId: selectedSlot?.courtId,
      date: selectedDate.toISOString().split('T')[0],
      time: `${selectedSlot?.hour}:00`,
      customerName,
      customerPhone,
      customerEmail,
      price: selectedSlot?.price,
    });

    alert('Đặt sân thành công! Chúng tôi sẽ liên hệ xác nhận trong ít phút.');
    setBookingDialogOpen(false);
    resetBookingForm();
    loadData(); // Refresh availability
  };

  const resetBookingForm = () => {
    setCustomerName('');
    setCustomerPhone('');
    setCustomerEmail('');
    setSelectedSlot(null);
  };

  const generateTimeSlots = () => {
    if (!venue) return [];
    const slots = [];
    for (let hour = venue.openingHours.start; hour < venue.openingHours.end; hour++) {
      slots.push(hour);
    }
    return slots;
  };

  const timeSlots = generateTimeSlots();

  const courtTypes = ['all', 'pickleball', 'tennis', 'indoor', 'outdoor'];

  if (loading || !venue) {
    return (
      <Box sx={{ width: '100%', mt: 2 }}>
        <LinearProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh', pb: 4 }}>
      {/* Breadcrumbs */}
      <Container sx={{ py: 2 }}>
        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />}>
          <Link
            color="inherit"
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            sx={{ cursor: 'pointer' }}
          >
            Trang chủ
          </Link>
          <Link
            color="inherit"
            href={`/venue/${venueId}`}
            onClick={(e) => {
              e.preventDefault();
              navigate(`/venue/${venueId}`);
            }}
            sx={{ cursor: 'pointer' }}
          >
            {venue.name}
          </Link>
          <Typography color="text.primary">Lịch trống</Typography>
        </Breadcrumbs>
      </Container>

      <Container>
        {/* Header */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="h4" gutterBottom fontWeight="bold">
            Lịch trống - {venue.name}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Chọn ngày và khung giờ phù hợp để đặt sân
          </Typography>
        </Box>

        {/* WebSocket Status */}
        <Alert
          severity={wsConnected ? 'success' : 'warning'}
          icon={<InfoIcon />}
          sx={{ mb: 2 }}
        >
          {wsConnected
            ? 'Đang cập nhật theo thời gian thực'
            : 'Đang kết nối lại...'}
        </Alert>

        {/* Controls */}
        <Paper sx={{ p: 2, mb: 3 }}>
          <Grid container spacing={2} alignItems="center">
            {/* Date Navigation */}
            <Grid item xs={12} md={6}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <IconButton onClick={handlePreviousDay} disabled={selectedDate <= new Date()}>
                  <ArrowBackIcon />
                </IconButton>

                <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={vi}>
                  <DatePicker
                    label="Chọn ngày"
                    value={selectedDate}
                    onChange={handleDateChange}
                    minDate={new Date()}
                    maxDate={(() => {
                      const maxDate = new Date();
                      maxDate.setDate(maxDate.getDate() + 30);
                      return maxDate;
                    })()}
                    slotProps={{
                      textField: {
                        size: 'small',
                        fullWidth: true,
                      },
                    }}
                  />
                </LocalizationProvider>

                <IconButton onClick={handleNextDay}>
                  <ArrowForwardIcon />
                </IconButton>
              </Box>
            </Grid>

            {/* Court Type Filter */}
            <Grid item xs={12} md={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Loại sân</InputLabel>
                <Select
                  value={courtTypeFilter}
                  label="Loại sân"
                  onChange={(e) => setCourtTypeFilter(e.target.value)}
                  startAdornment={<FilterListIcon sx={{ mr: 1 }} />}
                >
                  <MenuItem value="all">Tất cả</MenuItem>
                  <MenuItem value="pickleball">Pickleball</MenuItem>
                  <MenuItem value="tennis">Tennis</MenuItem>
                  <MenuItem value="indoor">Indoor</MenuItem>
                  <MenuItem value="outdoor">Outdoor</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            {/* Legend */}
            <Grid item xs={12} md={2}>
              <Tooltip
                title={
                  <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                      <Box
                        sx={{
                          width: 16,
                          height: 16,
                          bgcolor: getStatusColor('available'),
                          border: '1px solid #ccc',
                        }}
                      />
                      <Typography variant="caption">Còn trống</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                      <Box
                        sx={{
                          width: 16,
                          height: 16,
                          bgcolor: getStatusColor('partially_booked'),
                          border: '1px solid #ccc',
                        }}
                      />
                      <Typography variant="caption">Một phần</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                      <Box
                        sx={{
                          width: 16,
                          height: 16,
                          bgcolor: getStatusColor('booked'),
                          border: '1px solid #ccc',
                        }}
                      />
                      <Typography variant="caption">Đã đặt</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box
                        sx={{
                          width: 16,
                          height: 16,
                          bgcolor: getStatusColor('maintenance'),
                          border: '1px solid #ccc',
                        }}
                      />
                      <Typography variant="caption">Bảo trì</Typography>
                    </Box>
                  </Box>
                }
              >
                <Button startIcon={<InfoIcon />} fullWidth>
                  Chú thích
                </Button>
              </Tooltip>
            </Grid>
          </Grid>
        </Paper>

        {/* Availability Grid */}
        <Paper sx={{ overflowX: 'auto' }}>
          <Box sx={{ minWidth: isMobile ? 800 : 'auto', p: 2 }}>
            {/* Header Row */}
            <Grid container spacing={1}>
              {/* Court Names Column */}
              <Grid item xs={2}>
                <Box
                  sx={{
                    height: 60,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 'bold',
                  }}
                >
                  Sân / Giờ
                </Box>
              </Grid>

              {/* Time Slot Headers */}
              {timeSlots.map((hour) => (
                <Grid item xs={10 / timeSlots.length} key={hour}>
                  <Box
                    sx={{
                      height: 60,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      bgcolor: 'primary.main',
                      color: 'white',
                      borderRadius: 1,
                      fontWeight: 'bold',
                      fontSize: isMobile ? '0.7rem' : '0.875rem',
                    }}
                  >
                    <ScheduleIcon sx={{ fontSize: 16, mr: 0.5 }} />
                    {`${hour}:00`}
                  </Box>
                </Grid>
              ))}
            </Grid>

            {/* Court Rows */}
            {filteredCourts.map((court) => (
              <Grid container spacing={1} key={court.id} sx={{ mt: 1 }}>
                {/* Court Name */}
                <Grid item xs={2}>
                  <Card sx={{ height: 60 }}>
                    <CardContent sx={{ p: 1, '&:last-child': { pb: 1 } }}>
                      <Typography
                        variant="body2"
                        fontWeight="bold"
                        sx={{ fontSize: isMobile ? '0.7rem' : '0.875rem' }}
                      >
                        {court.name}
                      </Typography>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ fontSize: isMobile ? '0.6rem' : '0.75rem' }}
                      >
                        {court.type}
                      </Typography>
                      <Typography
                        variant="caption"
                        color="primary.main"
                        fontWeight="bold"
                        sx={{ fontSize: isMobile ? '0.6rem' : '0.75rem' }}
                      >
                        {court.price.toLocaleString('vi-VN')}đ
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>

                {/* Time Slots */}
                {timeSlots.map((hour) => {
                  const status = availability[court.id]?.[hour] || 'available';
                  const isClickable = status === 'available' || status === 'partially_booked';

                  return (
                    <Grid item xs={10 / timeSlots.length} key={hour}>
                      <Tooltip
                        title={
                          isClickable
                            ? `Click để đặt ${court.name} lúc ${hour}:00`
                            : getStatusLabel(status as BookingStatus)
                        }
                      >
                        <Box
                          onClick={() =>
                            isClickable &&
                            handleCellClick(court, hour, status as BookingStatus)
                          }
                          sx={{
                            height: 60,
                            bgcolor: getStatusColor(status as BookingStatus),
                            border: '1px solid',
                            borderColor: 'divider',
                            borderRadius: 1,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: isClickable ? 'pointer' : 'not-allowed',
                            transition: 'all 0.2s',
                            '&:hover': isClickable
                              ? {
                                  transform: 'scale(1.05)',
                                  boxShadow: 2,
                                  bgcolor: theme.palette.primary.light,
                                }
                              : {},
                          }}
                        >
                          {status === 'maintenance' && <BuildIcon fontSize="small" />}
                          {status === 'booked' && <CancelIcon fontSize="small" />}
                          {status === 'available' && <CheckCircleIcon fontSize="small" />}
                        </Box>
                      </Tooltip>
                    </Grid>
                  );
                })}
              </Grid>
            ))}
          </Box>
        </Paper>

        {/* Summary Stats */}
        <Grid container spacing={2} sx={{ mt: 3 }}>
          <Grid item xs={6} sm={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h4" color="success.main" fontWeight="bold">
                {Object.values(availability)
                  .flatMap((slots) => Object.values(slots))
                  .filter((s) => s === 'available').length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Khung giờ trống
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={6} sm={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h4" color="warning.main" fontWeight="bold">
                {Object.values(availability)
                  .flatMap((slots) => Object.values(slots))
                  .filter((s) => s === 'partially_booked').length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Đặt một phần
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={6} sm={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h4" color="error.main" fontWeight="bold">
                {Object.values(availability)
                  .flatMap((slots) => Object.values(slots))
                  .filter((s) => s === 'booked').length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Đã đặt
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={6} sm={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h4" color="text.secondary" fontWeight="bold">
                {Object.values(availability)
                  .flatMap((slots) => Object.values(slots))
                  .filter((s) => s === 'maintenance').length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Bảo trì
              </Typography>
            </Paper>
          </Grid>
        </Grid>
      </Container>

      {/* Booking Dialog */}
      <Dialog
        open={bookingDialogOpen}
        onClose={() => {
          setBookingDialogOpen(false);
          resetBookingForm();
        }}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Đặt sân</DialogTitle>
        <DialogContent>
          {selectedSlot && (
            <>
              <Alert severity="info" sx={{ mb: 2 }}>
                <Typography variant="body2" fontWeight="bold" gutterBottom>
                  Thông tin đặt sân
                </Typography>
                <Typography variant="body2">
                  • Sân: {selectedSlot.courtName}
                </Typography>
                <Typography variant="body2">
                  • Ngày: {selectedDate.toLocaleDateString('vi-VN')}
                </Typography>
                <Typography variant="body2">
                  • Giờ: {selectedSlot.hour}:00 - {selectedSlot.hour + 1}:00
                </Typography>
                <Typography variant="body2" fontWeight="bold" color="primary.main">
                  • Giá: {selectedSlot.price.toLocaleString('vi-VN')}đ
                </Typography>
              </Alert>

              <Stack spacing={2}>
                <TextField
                  label="Họ tên *"
                  fullWidth
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Nguyễn Văn A"
                />

                <TextField
                  label="Số điện thoại *"
                  fullWidth
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="0912345678"
                />

                <TextField
                  label="Email"
                  fullWidth
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="email@example.com"
                />

                <Alert severity="warning">
                  Chúng tôi sẽ gọi điện xác nhận trong vòng 5 phút. Vui lòng giữ máy.
                </Alert>
              </Stack>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setBookingDialogOpen(false);
              resetBookingForm();
            }}
          >
            Hủy
          </Button>
          <Button variant="contained" onClick={handleBooking}>
            Xác nhận đặt sân
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AvailabilityCalendar;

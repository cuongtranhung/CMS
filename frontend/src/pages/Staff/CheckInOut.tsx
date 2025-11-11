import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  Avatar,
  Chip,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  LocationOn as LocationIcon,
  CheckCircle as CheckCircleIcon,
  Schedule as ScheduleIcon,
} from '@mui/icons-material';
import { attendanceService, shiftService, Shift } from '../../services/staffService';

const CheckInOut: React.FC = () => {
  const [currentShift, setCurrentShift] = useState<Shift | null>(null);
  const [attendanceId, setAttendanceId] = useState<string | null>(null);
  const [location, setLocation] = useState<GeolocationPosition | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Mock staff ID - in real app, get from auth context
  const staffId = 'staff-1';

  useEffect(() => {
    loadCurrentShift();
    getCurrentLocation();
  }, []);

  const loadCurrentShift = async () => {
    try {
      const now = new Date();
      const shifts = await shiftService.getShifts({
        staffId,
        startDate: now.toISOString(),
        endDate: now.toISOString(),
      });

      if (shifts.length > 0) {
        setCurrentShift(shifts[0]);
      }
    } catch (err) {
      console.error('Error loading shift:', err);
    }
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation(position);
        },
        (error) => {
          setError('Không thể lấy vị trí. Vui lòng bật GPS.');
          console.error('Geolocation error:', error);
        }
      );
    } else {
      setError('Trình duyệt không hỗ trợ GPS');
    }
  };

  const handleCheckIn = async () => {
    if (!currentShift) {
      setError('Không tìm thấy ca làm hiện tại');
      return;
    }

    if (!location) {
      setError('Vui lòng bật GPS để check-in');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const attendance = await attendanceService.checkIn({
        staffId,
        shiftId: currentShift.id,
        location: {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          address: 'Địa chỉ hiện tại', // In real app, reverse geocode
        },
      });

      setAttendanceId(attendance.id);
      setSuccess('Check-in thành công!');
    } catch (err) {
      setError('Không thể check-in');
      console.error('Check-in error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckOut = async () => {
    if (!attendanceId) {
      setError('Chưa check-in');
      return;
    }

    if (!location) {
      setError('Vui lòng bật GPS để check-out');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      await attendanceService.checkOut(attendanceId, {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        address: 'Địa chỉ hiện tại',
      });

      setSuccess('Check-out thành công!');
      setAttendanceId(null);
      setCurrentShift(null);
    } catch (err) {
      setError('Không thể check-out');
      console.error('Check-out error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ maxWidth: 600, mx: 'auto', mt: 4 }}>
      <Typography variant="h4" fontWeight="bold" sx={{ mb: 3, textAlign: 'center' }}>
        Chấm công
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 3 }}>
          {success}
        </Alert>
      )}

      {/* Current Time */}
      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ textAlign: 'center' }}>
          <Typography variant="h3" fontWeight="bold">
            {new Date().toLocaleTimeString('vi-VN')}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {new Date().toLocaleDateString('vi-VN', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </Typography>
        </CardContent>
      </Card>

      {/* Current Shift */}
      {currentShift ? (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" fontWeight="bold" gutterBottom>
              Ca làm hiện tại
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <ScheduleIcon sx={{ mr: 1, color: 'text.secondary' }} />
                  <Typography>
                    {new Date(currentShift.startTime).toLocaleTimeString('vi-VN')} -{' '}
                    {new Date(currentShift.endTime).toLocaleTimeString('vi-VN')}
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12}>
                <Chip label={currentShift.type} color="primary" />
                <Chip
                  label={currentShift.status}
                  color={currentShift.status === 'confirmed' ? 'success' : 'default'}
                  sx={{ ml: 1 }}
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      ) : (
        <Alert severity="info" sx={{ mb: 3 }}>
          Không có ca làm việc hiện tại
        </Alert>
      )}

      {/* Location */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <LocationIcon sx={{ mr: 1 }} />
            <Typography variant="h6" fontWeight="bold">
              Vị trí hiện tại
            </Typography>
          </Box>
          {location ? (
            <Box>
              <Typography variant="body2" color="text.secondary">
                Latitude: {location.coords.latitude.toFixed(6)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Longitude: {location.coords.longitude.toFixed(6)}
              </Typography>
              <Typography variant="body2" color="success.main" sx={{ mt: 1 }}>
                <CheckCircleIcon fontSize="small" sx={{ verticalAlign: 'middle', mr: 0.5 }} />
                GPS đã được bật
              </Typography>
            </Box>
          ) : (
            <Typography variant="body2" color="error.main">
              Chưa xác định vị trí
            </Typography>
          )}
        </CardContent>
      </Card>

      {/* Actions */}
      <Grid container spacing={2}>
        <Grid item xs={6}>
          <Button
            fullWidth
            variant="contained"
            color="success"
            size="large"
            onClick={handleCheckIn}
            disabled={!currentShift || loading || Boolean(attendanceId)}
            sx={{ height: 80, fontSize: '1.2rem' }}
          >
            {loading ? <CircularProgress size={24} /> : 'Check-in'}
          </Button>
        </Grid>
        <Grid item xs={6}>
          <Button
            fullWidth
            variant="contained"
            color="error"
            size="large"
            onClick={handleCheckOut}
            disabled={!attendanceId || loading}
            sx={{ height: 80, fontSize: '1.2rem' }}
          >
            {loading ? <CircularProgress size={24} /> : 'Check-out'}
          </Button>
        </Grid>
      </Grid>

      {/* Instructions */}
      <Alert severity="info" sx={{ mt: 3 }}>
        <Typography variant="body2">
          <strong>Lưu ý:</strong> Vui lòng bật GPS và đảm bảo bạn đang ở trong phạm vi địa điểm làm việc để chấm công.
        </Typography>
      </Alert>
    </Box>
  );
};

export default CheckInOut;

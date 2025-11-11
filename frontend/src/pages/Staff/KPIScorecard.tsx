import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  LinearProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import { performanceService, staffService, Staff } from '../../services/staffService';

const KPIScorecard: React.FC = () => {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [selectedStaff, setSelectedStaff] = useState('');
  const [metrics, setMetrics] = useState<any>(null);
  const [period, setPeriod] = useState(new Date().toISOString().slice(0, 7));

  useEffect(() => {
    loadStaff();
  }, []);

  useEffect(() => {
    if (selectedStaff) {
      loadMetrics();
    }
  }, [selectedStaff, period]);

  const loadStaff = async () => {
    try {
      const data = await staffService.getAll({ status: 'active' });
      setStaff(data.data);
      if (data.data.length > 0) {
        setSelectedStaff(data.data[0].id);
      }
    } catch (err) {
      console.error('Error loading staff:', err);
    }
  };

  const loadMetrics = async () => {
    try {
      const data = await performanceService.getKPI(selectedStaff, period);
      setMetrics(data);
    } catch (err) {
      console.error('Error loading KPI:', err);
    }
  };

  const kpiItems = metrics ? [
    { label: 'Tỷ lệ hoàn thành ca', value: (metrics.completedShifts / metrics.totalShifts) * 100, target: 95 },
    { label: 'Tỷ lệ đúng giờ', value: ((metrics.totalShifts - metrics.lateCount) / metrics.totalShifts) * 100, target: 90 },
    { label: 'Số booking xử lý', value: (metrics.bookingsHandled / 100) * 100, target: 100 },
    { label: 'Đánh giá khách hàng', value: (metrics.customerRating / 5) * 100, target: 80 },
  ] : [];

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" sx={{ mb: 3 }}>
        KPI Scorecard
      </Typography>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6}>
          <FormControl fullWidth>
            <InputLabel>Nhân viên</InputLabel>
            <Select value={selectedStaff} label="Nhân viên" onChange={(e) => setSelectedStaff(e.target.value)}>
              {staff.map((s) => (
                <MenuItem key={s.id} value={s.id}>
                  {s.firstName} {s.lastName} - {s.role}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={6}>
          <FormControl fullWidth>
            <InputLabel>Tháng</InputLabel>
            <Select value={period} label="Tháng" onChange={(e) => setPeriod(e.target.value)}>
              {Array.from({ length: 6 }, (_, i) => {
                const d = new Date();
                d.setMonth(d.getMonth() - i);
                return d.toISOString().slice(0, 7);
              }).map((p) => (
                <MenuItem key={p} value={p}>{p}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
      </Grid>

      {metrics && (
        <>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Tổng quan KPI
              </Typography>
              <Grid container spacing={3}>
                <Grid item xs={6} sm={3}>
                  <Typography color="textSecondary">KPI Score</Typography>
                  <Typography variant="h4" fontWeight="bold" color="primary.main">
                    {metrics.kpiScore}%
                  </Typography>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Typography color="textSecondary">Doanh thu</Typography>
                  <Typography variant="h4" fontWeight="bold">
                    {metrics.revenue.toLocaleString('vi-VN')}đ
                  </Typography>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Typography color="textSecondary">Hoa hồng</Typography>
                  <Typography variant="h4" fontWeight="bold" color="success.main">
                    {metrics.commission.toLocaleString('vi-VN')}đ
                  </Typography>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Typography color="textSecondary">Bookings</Typography>
                  <Typography variant="h4" fontWeight="bold">
                    {metrics.bookingsHandled}
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          <Grid container spacing={3}>
            {kpiItems.map((item, index) => (
              <Grid item xs={12} sm={6} key={index}>
                <Card>
                  <CardContent>
                    <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                      {item.label}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'baseline', mb: 1 }}>
                      <Typography variant="h4" fontWeight="bold">
                        {item.value.toFixed(1)}%
                      </Typography>
                      <Typography variant="body2" color="textSecondary" sx={{ ml: 1 }}>
                        / Mục tiêu: {item.target}%
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={Math.min(item.value, 100)}
                      sx={{ height: 8, borderRadius: 4 }}
                      color={item.value >= item.target ? 'success' : 'warning'}
                    />
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </>
      )}
    </Box>
  );
};

export default KPIScorecard;

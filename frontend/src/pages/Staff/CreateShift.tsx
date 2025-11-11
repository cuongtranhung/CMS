import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Grid,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Alert,
  Chip,
} from '@mui/material';
import { Save as SaveIcon, Cancel as CancelIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { shiftService } from '../../services/staffService';

const shiftTemplates = [
  { name: 'Ca sáng', type: 'Morning', startTime: '06:00', endTime: '14:00' },
  { name: 'Ca chiều', type: 'Afternoon', startTime: '14:00', endTime: '22:00' },
  { name: 'Ca tối', type: 'Evening', startTime: '18:00', endTime: '02:00' },
];

const CreateShift: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    type: 'Morning',
    startTime: '06:00',
    endTime: '14:00',
    daysOfWeek: [] as number[],
  });

  const handleTemplateSelect = (template: typeof shiftTemplates[0]) => {
    setFormData({
      ...formData,
      name: template.name,
      type: template.type,
      startTime: template.startTime,
      endTime: template.endTime,
    });
  };

  const handleDayToggle = (day: number) => {
    setFormData({
      ...formData,
      daysOfWeek: formData.daysOfWeek.includes(day)
        ? formData.daysOfWeek.filter((d) => d !== day)
        : [...formData.daysOfWeek, day].sort(),
    });
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      await shiftService.createTemplate({
        name: formData.name,
        type: formData.type as any,
        startTime: formData.startTime,
        endTime: formData.endTime,
        daysOfWeek: formData.daysOfWeek,
        venueId: 'default',
        requiredStaff: 1,
      });
      navigate('/staff/shifts');
    } catch (err) {
      setError('Không thể tạo mẫu ca làm');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" sx={{ mb: 3 }}>
        Tạo mẫu ca làm
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Thông tin ca làm
              </Typography>

              <Grid container spacing={2} sx={{ mt: 1 }}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    required
                    label="Tên ca"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </Grid>

                <Grid item xs={12} sm={4}>
                  <FormControl fullWidth required>
                    <InputLabel>Loại ca</InputLabel>
                    <Select
                      value={formData.type}
                      label="Loại ca"
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    >
                      <MenuItem value="Morning">Sáng</MenuItem>
                      <MenuItem value="Afternoon">Chiều</MenuItem>
                      <MenuItem value="Evening">Tối</MenuItem>
                      <MenuItem value="Night">Đêm</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    required
                    type="time"
                    label="Giờ bắt đầu"
                    value={formData.startTime}
                    onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>

                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    required
                    type="time"
                    label="Giờ kết thúc"
                    value={formData.endTime}
                    onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>

                <Grid item xs={12}>
                  <Typography variant="subtitle2" gutterBottom>
                    Các ngày trong tuần
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    {['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'].map((day, index) => (
                      <Chip
                        key={index}
                        label={day}
                        onClick={() => handleDayToggle(index)}
                        color={formData.daysOfWeek.includes(index) ? 'primary' : 'default'}
                        variant={formData.daysOfWeek.includes(index) ? 'filled' : 'outlined'}
                      />
                    ))}
                  </Box>
                </Grid>
              </Grid>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
                <Button
                  variant="outlined"
                  startIcon={<CancelIcon />}
                  onClick={() => navigate('/staff/shifts')}
                >
                  Hủy
                </Button>
                <Button
                  variant="contained"
                  startIcon={<SaveIcon />}
                  onClick={handleSubmit}
                  disabled={loading || !formData.name || formData.daysOfWeek.length === 0}
                >
                  {loading ? 'Đang lưu...' : 'Lưu'}
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Mẫu có sẵn
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {shiftTemplates.map((template, index) => (
                  <Button
                    key={index}
                    variant="outlined"
                    onClick={() => handleTemplateSelect(template)}
                    sx={{ justifyContent: 'start', textAlign: 'left' }}
                  >
                    <Box>
                      <Typography fontWeight="bold">{template.name}</Typography>
                      <Typography variant="caption">
                        {template.startTime} - {template.endTime}
                      </Typography>
                    </Box>
                  </Button>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default CreateShift;

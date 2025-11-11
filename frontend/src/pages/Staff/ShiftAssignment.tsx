import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Checkbox,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
} from '@mui/material';
import { Save as SaveIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { staffService, shiftService, Staff, ShiftTemplate } from '../../services/staffService';

const ShiftAssignment: React.FC = () => {
  const navigate = useNavigate();
  const [staff, setStaff] = useState<Staff[]>([]);
  const [templates, setTemplates] = useState<ShiftTemplate[]>([]);
  const [selectedStaff, setSelectedStaff] = useState<string[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [staffData, templatesData] = await Promise.all([
        staffService.getAll({ status: 'active' }),
        shiftService.getTemplates(),
      ]);
      setStaff(staffData.data);
      setTemplates(templatesData);
    } catch (err) {
      setError('Không thể tải dữ liệu');
    }
  };

  const handleStaffToggle = (staffId: string) => {
    setSelectedStaff((prev) =>
      prev.includes(staffId) ? prev.filter((id) => id !== staffId) : [...prev, staffId]
    );
  };

  const handleSubmit = async () => {
    if (!selectedTemplate || !startDate || !endDate || selectedStaff.length === 0) {
      setError('Vui lòng điền đầy đủ thông tin');
      return;
    }

    try {
      setLoading(true);
      await shiftService.applyTemplate(selectedTemplate, startDate, endDate, selectedStaff);
      navigate('/staff/shifts');
    } catch (err) {
      setError('Không thể phân công ca làm');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" sx={{ mb: 3 }}>
        Phân công ca làm
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Chọn mẫu ca làm
              </Typography>
              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Mẫu ca</InputLabel>
                <Select
                  value={selectedTemplate}
                  label="Mẫu ca"
                  onChange={(e) => setSelectedTemplate(e.target.value)}
                >
                  {templates.map((template) => (
                    <MenuItem key={template.id} value={template.id}>
                      {template.name} ({template.startTime} - {template.endTime})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    type="date"
                    label="Từ ngày"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    type="date"
                    label="Đến ngày"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card sx={{ maxHeight: 600, overflow: 'auto' }}>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Chọn nhân viên ({selectedStaff.length})
              </Typography>
              <List>
                {staff.map((member) => (
                  <ListItem
                    key={member.id}
                    button
                    onClick={() => handleStaffToggle(member.id)}
                  >
                    <Checkbox
                      checked={selectedStaff.includes(member.id)}
                      tabIndex={-1}
                      disableRipple
                    />
                    <ListItemAvatar>
                      <Avatar src={member.avatar}>
                        {member.firstName[0]}{member.lastName[0]}
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={`${member.firstName} ${member.lastName}`}
                      secondary={member.role}
                    />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
        <Button variant="outlined" onClick={() => navigate('/staff/shifts')}>
          Hủy
        </Button>
        <Button
          variant="contained"
          startIcon={<SaveIcon />}
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? 'Đang lưu...' : 'Phân công'}
        </Button>
      </Box>
    </Box>
  );
};

export default ShiftAssignment;

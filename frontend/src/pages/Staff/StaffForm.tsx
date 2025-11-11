import React, { useState, useEffect } from 'react';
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
  Chip,
  InputAdornment,
  Alert,
  Stepper,
  Step,
  StepLabel,
  Avatar,
  IconButton,
} from '@mui/material';
import {
  Save as SaveIcon,
  Cancel as CancelIcon,
  PhotoCamera as PhotoCameraIcon,
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import { staffService, StaffFormData, Staff } from '../../services/staffService';

const steps = ['Thông tin cá nhân', 'Vai trò & Hợp đồng', 'Thông tin ngân hàng'];

const StaffForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  const [formData, setFormData] = useState<StaffFormData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    role: 'Receptionist',
    hireDate: new Date().toISOString().split('T')[0],
    contractType: 'full_time',
    salary: 0,
    commissionRate: 2,
    skills: [],
    certifications: [],
    emergencyContact: {
      name: '',
      phone: '',
      relationship: '',
    },
    address: '',
    dateOfBirth: '',
    idNumber: '',
  });

  const [skillInput, setSkillInput] = useState('');
  const [certificationInput, setCertificationInput] = useState('');

  useEffect(() => {
    if (isEdit && id) {
      loadStaff(id);
    }
  }, [id, isEdit]);

  const loadStaff = async (staffId: string) => {
    try {
      setLoading(true);
      const staff = await staffService.getById(staffId);
      setFormData({
        firstName: staff.firstName,
        lastName: staff.lastName,
        email: staff.email,
        phone: staff.phone,
        role: staff.role,
        hireDate: staff.hireDate.split('T')[0],
        contractType: staff.contractType,
        salary: staff.salary,
        commissionRate: staff.commissionRate,
        venueId: staff.venueId,
        skills: staff.skills,
        certifications: staff.certifications,
        emergencyContact: staff.emergencyContact,
        address: staff.address,
        dateOfBirth: staff.dateOfBirth.split('T')[0],
        idNumber: staff.idNumber,
        bankAccount: staff.bankAccount,
      });
      if (staff.avatar) {
        setAvatarPreview(staff.avatar);
      }
    } catch (err) {
      setError('Không thể tải thông tin nhân viên');
      console.error('Error loading staff:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: string, value: any) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setFormData((prev) => ({
        ...prev,
        [parent]: {
          ...(prev as any)[parent],
          [child]: value,
        },
      }));
    } else {
      setFormData((prev) => ({ ...prev, [field]: value }));
    }
  };

  const handleAddSkill = () => {
    if (skillInput.trim()) {
      setFormData((prev) => ({
        ...prev,
        skills: [...prev.skills, skillInput.trim()],
      }));
      setSkillInput('');
    }
  };

  const handleDeleteSkill = (skill: string) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skill),
    }));
  };

  const handleAddCertification = () => {
    if (certificationInput.trim()) {
      setFormData((prev) => ({
        ...prev,
        certifications: [...prev.certifications, certificationInput.trim()],
      }));
      setCertificationInput('');
    }
  };

  const handleDeleteCertification = (cert: string) => {
    setFormData((prev) => ({
      ...prev,
      certifications: prev.certifications.filter((c) => c !== cert),
    }));
  };

  const handleNext = () => {
    setActiveStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      setError(null);

      if (isEdit && id) {
        await staffService.update(id, formData);
      } else {
        await staffService.create(formData);
      }

      navigate('/staff');
    } catch (err) {
      setError('Không thể lưu thông tin nhân viên');
      console.error('Error saving staff:', err);
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
              <Box sx={{ position: 'relative' }}>
                <Avatar
                  src={avatarPreview || undefined}
                  sx={{ width: 120, height: 120 }}
                >
                  {formData.firstName[0]}{formData.lastName[0]}
                </Avatar>
                <IconButton
                  sx={{
                    position: 'absolute',
                    bottom: 0,
                    right: 0,
                    backgroundColor: 'primary.main',
                    color: 'white',
                    '&:hover': { backgroundColor: 'primary.dark' },
                  }}
                  size="small"
                >
                  <PhotoCameraIcon fontSize="small" />
                </IconButton>
              </Box>
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                label="Họ"
                value={formData.lastName}
                onChange={(e) => handleChange('lastName', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                label="Tên"
                value={formData.firstName}
                onChange={(e) => handleChange('firstName', e.target.value)}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                type="email"
                label="Email"
                value={formData.email}
                onChange={(e) => handleChange('email', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                label="Số điện thoại"
                value={formData.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                InputProps={{
                  startAdornment: <InputAdornment position="start">+84</InputAdornment>,
                }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                type="date"
                label="Ngày sinh"
                value={formData.dateOfBirth}
                onChange={(e) => handleChange('dateOfBirth', e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                label="CMND/CCCD"
                value={formData.idNumber}
                onChange={(e) => handleChange('idNumber', e.target.value)}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Địa chỉ"
                value={formData.address}
                onChange={(e) => handleChange('address', e.target.value)}
              />
            </Grid>

            <Grid item xs={12}>
              <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                Liên hệ khẩn cấp
              </Typography>
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Tên người liên hệ"
                value={formData.emergencyContact.name}
                onChange={(e) => handleChange('emergencyContact.name', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Số điện thoại"
                value={formData.emergencyContact.phone}
                onChange={(e) => handleChange('emergencyContact.phone', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Mối quan hệ"
                value={formData.emergencyContact.relationship}
                onChange={(e) => handleChange('emergencyContact.relationship', e.target.value)}
              />
            </Grid>
          </Grid>
        );

      case 1:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth required>
                <InputLabel>Vai trò</InputLabel>
                <Select
                  value={formData.role}
                  label="Vai trò"
                  onChange={(e) => handleChange('role', e.target.value)}
                >
                  <MenuItem value="Admin">Admin</MenuItem>
                  <MenuItem value="Manager">Quản lý</MenuItem>
                  <MenuItem value="Receptionist">Lễ tân</MenuItem>
                  <MenuItem value="Coach">Huấn luyện viên</MenuItem>
                  <MenuItem value="Maintenance">Bảo trì</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6}>
              <FormControl fullWidth required>
                <InputLabel>Loại hợp đồng</InputLabel>
                <Select
                  value={formData.contractType}
                  label="Loại hợp đồng"
                  onChange={(e) => handleChange('contractType', e.target.value)}
                >
                  <MenuItem value="full_time">Toàn thời gian</MenuItem>
                  <MenuItem value="part_time">Bán thời gian</MenuItem>
                  <MenuItem value="contract">Hợp đồng</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                type="date"
                label="Ngày vào làm"
                value={formData.hireDate}
                onChange={(e) => handleChange('hireDate', e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                type="number"
                label="Lương cơ bản"
                value={formData.salary}
                onChange={(e) => handleChange('salary', Number(e.target.value))}
                InputProps={{
                  endAdornment: <InputAdornment position="end">VND</InputAdornment>,
                }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="number"
                label="Tỷ lệ hoa hồng"
                value={formData.commissionRate}
                onChange={(e) => handleChange('commissionRate', Number(e.target.value))}
                InputProps={{
                  endAdornment: <InputAdornment position="end">%</InputAdornment>,
                }}
              />
            </Grid>

            <Grid item xs={12}>
              <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                Kỹ năng
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                <TextField
                  fullWidth
                  placeholder="Thêm kỹ năng"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAddSkill()}
                />
                <Button variant="outlined" onClick={handleAddSkill}>
                  Thêm
                </Button>
              </Box>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {formData.skills.map((skill) => (
                  <Chip
                    key={skill}
                    label={skill}
                    onDelete={() => handleDeleteSkill(skill)}
                  />
                ))}
              </Box>
            </Grid>

            <Grid item xs={12}>
              <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                Chứng chỉ
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                <TextField
                  fullWidth
                  placeholder="Thêm chứng chỉ"
                  value={certificationInput}
                  onChange={(e) => setCertificationInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAddCertification()}
                />
                <Button variant="outlined" onClick={handleAddCertification}>
                  Thêm
                </Button>
              </Box>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {formData.certifications.map((cert) => (
                  <Chip
                    key={cert}
                    label={cert}
                    color="primary"
                    variant="outlined"
                    onDelete={() => handleDeleteCertification(cert)}
                  />
                ))}
              </Box>
            </Grid>
          </Grid>
        );

      case 2:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                Thông tin tài khoản ngân hàng
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Thông tin này sẽ được sử dụng để chuyển lương
              </Typography>
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Tên ngân hàng"
                value={formData.bankAccount?.bankName || ''}
                onChange={(e) => handleChange('bankAccount.bankName', e.target.value)}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Số tài khoản"
                value={formData.bankAccount?.accountNumber || ''}
                onChange={(e) => handleChange('bankAccount.accountNumber', e.target.value)}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Chủ tài khoản"
                value={formData.bankAccount?.accountHolder || ''}
                onChange={(e) => handleChange('bankAccount.accountHolder', e.target.value)}
              />
            </Grid>
          </Grid>
        );

      default:
        return null;
    }
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" fontWeight="bold">
          {isEdit ? 'Chỉnh sửa nhân viên' : 'Thêm nhân viên mới'}
        </Typography>
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Stepper */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Stepper activeStep={activeStep}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
        </CardContent>
      </Card>

      {/* Form */}
      <Card>
        <CardContent>
          {renderStepContent(activeStep)}

          {/* Actions */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
            <Button
              variant="outlined"
              startIcon={<CancelIcon />}
              onClick={() => navigate('/staff')}
            >
              Hủy
            </Button>

            <Box sx={{ display: 'flex', gap: 2 }}>
              {activeStep > 0 && (
                <Button onClick={handleBack}>
                  Quay lại
                </Button>
              )}

              {activeStep < steps.length - 1 ? (
                <Button variant="contained" onClick={handleNext}>
                  Tiếp theo
                </Button>
              ) : (
                <Button
                  variant="contained"
                  startIcon={<SaveIcon />}
                  onClick={handleSubmit}
                  disabled={loading}
                >
                  {loading ? 'Đang lưu...' : 'Lưu'}
                </Button>
              )}
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default StaffForm;

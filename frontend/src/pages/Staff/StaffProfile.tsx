import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Avatar,
  Grid,
  Chip,
  Button,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Tabs,
  Tab,
  Alert,
} from '@mui/material';
import {
  Edit as EditIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  CalendarToday as CalendarIcon,
  LocationOn as LocationIcon,
  CreditCard as CreditCardIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import { staffService, Staff } from '../../services/staffService';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index }) => (
  <div hidden={value !== index}>
    {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
  </div>
);

const StaffProfile: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [staff, setStaff] = useState<Staff | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tabValue, setTabValue] = useState(0);

  useEffect(() => {
    if (id) {
      loadStaff(id);
    }
  }, [id]);

  const loadStaff = async (staffId: string) => {
    try {
      setLoading(true);
      const data = await staffService.getById(staffId);
      setStaff(data);
      setError(null);
    } catch (err) {
      setError('Không thể tải thông tin nhân viên');
      console.error('Error loading staff:', err);
    } finally {
      setLoading(false);
    }
  };

  const getRoleColor = (role: string) => {
    const colors: Record<string, 'error' | 'warning' | 'info' | 'success' | 'primary'> = {
      Admin: 'error',
      Manager: 'warning',
      Receptionist: 'info',
      Coach: 'success',
      Maintenance: 'primary',
    };
    return colors[role] || 'default';
  };

  const getStatusIcon = (status: string) => {
    return status === 'active' ? <CheckCircleIcon /> : <CancelIcon />;
  };

  const getContractTypeText = (type: string) => {
    const types: Record<string, string> = {
      full_time: 'Toàn thời gian',
      part_time: 'Bán thời gian',
      contract: 'Hợp đồng',
    };
    return types[type] || type;
  };

  // Mock permissions data - should come from API
  const permissions = {
    Booking: {
      view: true,
      create: true,
      edit: true,
      delete: staff?.role === 'Admin' || staff?.role === 'Manager',
    },
    Court: {
      view: true,
      create: staff?.role === 'Admin' || staff?.role === 'Manager',
      edit: staff?.role === 'Admin' || staff?.role === 'Manager',
      delete: staff?.role === 'Admin',
    },
    Customer: {
      view: true,
      create: true,
      edit: true,
      delete: staff?.role === 'Admin' || staff?.role === 'Manager',
    },
    Staff: {
      view: staff?.role === 'Admin' || staff?.role === 'Manager',
      create: staff?.role === 'Admin',
      edit: staff?.role === 'Admin',
      delete: staff?.role === 'Admin',
    },
    Payment: {
      view: true,
      create: true,
      edit: staff?.role === 'Admin' || staff?.role === 'Manager',
      delete: staff?.role === 'Admin',
    },
    Report: {
      view: staff?.role === 'Admin' || staff?.role === 'Manager',
      create: false,
      edit: false,
      delete: false,
    },
  };

  if (loading) {
    return <Typography>Đang tải...</Typography>;
  }

  if (error || !staff) {
    return (
      <Alert severity="error">
        {error || 'Không tìm thấy nhân viên'}
      </Alert>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4" fontWeight="bold">
          Hồ sơ nhân viên
        </Typography>
        <Button
          variant="contained"
          startIcon={<EditIcon />}
          onClick={() => navigate(`/staff/edit/${id}`)}
        >
          Chỉnh sửa
        </Button>
      </Box>

      {/* Profile Header */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={3}>
            <Grid item xs={12} md={3} sx={{ textAlign: 'center' }}>
              <Avatar
                src={staff.avatar}
                sx={{ width: 150, height: 150, mx: 'auto', mb: 2 }}
              >
                {staff.firstName[0]}{staff.lastName[0]}
              </Avatar>
              <Typography variant="h5" fontWeight="bold" gutterBottom>
                {staff.firstName} {staff.lastName}
              </Typography>
              <Chip
                label={staff.role}
                color={getRoleColor(staff.role)}
                sx={{ mb: 1 }}
              />
              <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 1 }}>
                {getStatusIcon(staff.status)}
                <Typography variant="body2" color="text.secondary">
                  {staff.status === 'active' ? 'Đang làm việc' : 'Không hoạt động'}
                </Typography>
              </Box>
            </Grid>

            <Grid item xs={12} md={9}>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <EmailIcon sx={{ mr: 2, color: 'text.secondary' }} />
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Email
                      </Typography>
                      <Typography variant="body1">{staff.email}</Typography>
                    </Box>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <PhoneIcon sx={{ mr: 2, color: 'text.secondary' }} />
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Số điện thoại
                      </Typography>
                      <Typography variant="body1">{staff.phone}</Typography>
                    </Box>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <CalendarIcon sx={{ mr: 2, color: 'text.secondary' }} />
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Ngày sinh
                      </Typography>
                      <Typography variant="body1">
                        {new Date(staff.dateOfBirth).toLocaleDateString('vi-VN')}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <CreditCardIcon sx={{ mr: 2, color: 'text.secondary' }} />
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        CMND/CCCD
                      </Typography>
                      <Typography variant="body1">{staff.idNumber}</Typography>
                    </Box>
                  </Box>
                </Grid>

                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <LocationIcon sx={{ mr: 2, color: 'text.secondary' }} />
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Địa chỉ
                      </Typography>
                      <Typography variant="body1">{staff.address}</Typography>
                    </Box>
                  </Box>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Card>
        <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)}>
          <Tab label="Thông tin công việc" />
          <Tab label="Quyền hạn" />
          <Tab label="Kỹ năng & Chứng chỉ" />
          <Tab label="Liên hệ khẩn cấp" />
        </Tabs>

        <CardContent>
          {/* Work Information Tab */}
          <TabPanel value={tabValue} index={0}>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <Typography variant="caption" color="text.secondary">
                  Loại hợp đồng
                </Typography>
                <Typography variant="body1" fontWeight="bold">
                  {getContractTypeText(staff.contractType)}
                </Typography>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography variant="caption" color="text.secondary">
                  Ngày vào làm
                </Typography>
                <Typography variant="body1" fontWeight="bold">
                  {new Date(staff.hireDate).toLocaleDateString('vi-VN')}
                </Typography>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography variant="caption" color="text.secondary">
                  Lương cơ bản
                </Typography>
                <Typography variant="body1" fontWeight="bold">
                  {staff.salary.toLocaleString('vi-VN')} VND
                </Typography>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography variant="caption" color="text.secondary">
                  Tỷ lệ hoa hồng
                </Typography>
                <Typography variant="body1" fontWeight="bold">
                  {staff.commissionRate}%
                </Typography>
              </Grid>

              {staff.bankAccount && (
                <>
                  <Grid item xs={12}>
                    <Divider sx={{ my: 2 }} />
                    <Typography variant="h6" fontWeight="bold" gutterBottom>
                      Thông tin ngân hàng
                    </Typography>
                  </Grid>

                  <Grid item xs={12} sm={4}>
                    <Typography variant="caption" color="text.secondary">
                      Ngân hàng
                    </Typography>
                    <Typography variant="body1">{staff.bankAccount.bankName}</Typography>
                  </Grid>

                  <Grid item xs={12} sm={4}>
                    <Typography variant="caption" color="text.secondary">
                      Số tài khoản
                    </Typography>
                    <Typography variant="body1">{staff.bankAccount.accountNumber}</Typography>
                  </Grid>

                  <Grid item xs={12} sm={4}>
                    <Typography variant="caption" color="text.secondary">
                      Chủ tài khoản
                    </Typography>
                    <Typography variant="body1">{staff.bankAccount.accountHolder}</Typography>
                  </Grid>
                </>
              )}
            </Grid>
          </TabPanel>

          {/* Permissions Tab */}
          <TabPanel value={tabValue} index={1}>
            <Typography variant="h6" fontWeight="bold" gutterBottom>
              Ma trận phân quyền
            </Typography>
            <TableContainer component={Paper} variant="outlined">
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Module</TableCell>
                    <TableCell align="center">Xem</TableCell>
                    <TableCell align="center">Tạo mới</TableCell>
                    <TableCell align="center">Chỉnh sửa</TableCell>
                    <TableCell align="center">Xóa</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {Object.entries(permissions).map(([module, perms]) => (
                    <TableRow key={module}>
                      <TableCell>{module}</TableCell>
                      <TableCell align="center">
                        {perms.view ? <CheckCircleIcon color="success" /> : <CancelIcon color="error" />}
                      </TableCell>
                      <TableCell align="center">
                        {perms.create ? <CheckCircleIcon color="success" /> : <CancelIcon color="error" />}
                      </TableCell>
                      <TableCell align="center">
                        {perms.edit ? <CheckCircleIcon color="success" /> : <CancelIcon color="error" />}
                      </TableCell>
                      <TableCell align="center">
                        {perms.delete ? <CheckCircleIcon color="success" /> : <CancelIcon color="error" />}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </TabPanel>

          {/* Skills & Certifications Tab */}
          <TabPanel value={tabValue} index={2}>
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Kỹ năng
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {staff.skills && staff.skills.length > 0 ? (
                  staff.skills.map((skill) => (
                    <Chip key={skill} label={skill} color="primary" />
                  ))
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    Chưa có kỹ năng
                  </Typography>
                )}
              </Box>
            </Box>

            <Box>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Chứng chỉ
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {staff.certifications && staff.certifications.length > 0 ? (
                  staff.certifications.map((cert) => (
                    <Chip key={cert} label={cert} color="success" variant="outlined" />
                  ))
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    Chưa có chứng chỉ
                  </Typography>
                )}
              </Box>
            </Box>
          </TabPanel>

          {/* Emergency Contact Tab */}
          <TabPanel value={tabValue} index={3}>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={4}>
                <Typography variant="caption" color="text.secondary">
                  Tên người liên hệ
                </Typography>
                <Typography variant="body1" fontWeight="bold">
                  {staff.emergencyContact.name || 'Chưa cập nhật'}
                </Typography>
              </Grid>

              <Grid item xs={12} sm={4}>
                <Typography variant="caption" color="text.secondary">
                  Số điện thoại
                </Typography>
                <Typography variant="body1" fontWeight="bold">
                  {staff.emergencyContact.phone || 'Chưa cập nhật'}
                </Typography>
              </Grid>

              <Grid item xs={12} sm={4}>
                <Typography variant="caption" color="text.secondary">
                  Mối quan hệ
                </Typography>
                <Typography variant="body1" fontWeight="bold">
                  {staff.emergencyContact.relationship || 'Chưa cập nhật'}
                </Typography>
              </Grid>
            </Grid>
          </TabPanel>
        </CardContent>
      </Card>
    </Box>
  );
};

export default StaffProfile;

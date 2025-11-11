import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  InputAdornment,
  Grid,
  Avatar,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Pagination,
  Tooltip,
  Alert,
} from '@mui/material';
import {
  Search as SearchIcon,
  Add as AddIcon,
  MoreVert as MoreVertIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  CalendarToday as CalendarIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  AccessTime as AccessTimeIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { staffService, Staff } from '../../services/staffService';

const StaffDirectory: React.FC = () => {
  const navigate = useNavigate();
  const [staff, setStaff] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
  const [statistics, setStatistics] = useState({
    total: 0,
    active: 0,
    byRole: {} as Record<string, number>,
  });

  const limit = 12;

  useEffect(() => {
    loadStaff();
    loadStatistics();
  }, [page, searchTerm, roleFilter, statusFilter]);

  const loadStaff = async () => {
    try {
      setLoading(true);
      const response = await staffService.getAll({
        page,
        limit,
        search: searchTerm || undefined,
        role: roleFilter !== 'all' ? roleFilter : undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
      });
      setStaff(response.data);
      setTotalPages(Math.ceil(response.total / limit));
      setError(null);
    } catch (err) {
      setError('Không thể tải danh sách nhân viên');
      console.error('Error loading staff:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadStatistics = async () => {
    try {
      const stats = await staffService.getStatistics();
      setStatistics(stats);
    } catch (err) {
      console.error('Error loading statistics:', err);
    }
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, staff: Staff) => {
    setAnchorEl(event.currentTarget);
    setSelectedStaff(staff);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedStaff(null);
  };

  const handleEdit = () => {
    if (selectedStaff) {
      navigate(`/staff/edit/${selectedStaff.id}`);
    }
    handleMenuClose();
  };

  const handleDelete = async () => {
    if (selectedStaff && window.confirm('Bạn có chắc chắn muốn xóa nhân viên này?')) {
      try {
        await staffService.delete(selectedStaff.id);
        loadStaff();
        loadStatistics();
        handleMenuClose();
      } catch (err) {
        alert('Không thể xóa nhân viên');
        console.error('Error deleting staff:', err);
      }
    }
  };

  const handleViewProfile = () => {
    if (selectedStaff) {
      navigate(`/staff/profile/${selectedStaff.id}`);
    }
    handleMenuClose();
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
    switch (status) {
      case 'active':
        return <CheckCircleIcon color="success" fontSize="small" />;
      case 'inactive':
        return <CancelIcon color="error" fontSize="small" />;
      case 'on_leave':
        return <AccessTimeIcon color="warning" fontSize="small" />;
      default:
        return null;
    }
  };

  const getStatusText = (status: string) => {
    const statusMap: Record<string, string> = {
      active: 'Đang làm việc',
      inactive: 'Nghỉ việc',
      on_leave: 'Nghỉ phép',
    };
    return statusMap[status] || status;
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4" fontWeight="bold">
          Quản lý Nhân viên
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/staff/new')}
        >
          Thêm nhân viên
        </Button>
      </Box>

      {/* Statistics */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Tổng nhân viên
              </Typography>
              <Typography variant="h4" fontWeight="bold">
                {statistics.total}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Đang làm việc
              </Typography>
              <Typography variant="h4" fontWeight="bold" color="success.main">
                {statistics.active}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Quản lý
              </Typography>
              <Typography variant="h4" fontWeight="bold">
                {(statistics.byRole.Admin || 0) + (statistics.byRole.Manager || 0)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Nhân viên phục vụ
              </Typography>
              <Typography variant="h4" fontWeight="bold">
                {(statistics.byRole.Receptionist || 0) + (statistics.byRole.Coach || 0)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                placeholder="Tìm kiếm theo tên, email, số điện thoại..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <FormControl fullWidth>
                <InputLabel>Vai trò</InputLabel>
                <Select
                  value={roleFilter}
                  label="Vai trò"
                  onChange={(e) => setRoleFilter(e.target.value)}
                >
                  <MenuItem value="all">Tất cả vai trò</MenuItem>
                  <MenuItem value="Admin">Admin</MenuItem>
                  <MenuItem value="Manager">Quản lý</MenuItem>
                  <MenuItem value="Receptionist">Lễ tân</MenuItem>
                  <MenuItem value="Coach">Huấn luyện viên</MenuItem>
                  <MenuItem value="Maintenance">Bảo trì</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <FormControl fullWidth>
                <InputLabel>Trạng thái</InputLabel>
                <Select
                  value={statusFilter}
                  label="Trạng thái"
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <MenuItem value="all">Tất cả trạng thái</MenuItem>
                  <MenuItem value="active">Đang làm việc</MenuItem>
                  <MenuItem value="inactive">Nghỉ việc</MenuItem>
                  <MenuItem value="on_leave">Nghỉ phép</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Staff Grid */}
      {loading ? (
        <Typography>Đang tải...</Typography>
      ) : (
        <>
          <Grid container spacing={3}>
            {staff.map((member) => (
              <Grid item xs={12} sm={6} md={4} key={member.id}>
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    cursor: 'pointer',
                    '&:hover': {
                      boxShadow: 4,
                    },
                  }}
                  onClick={() => navigate(`/staff/profile/${member.id}`)}
                >
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                      <Avatar
                        src={member.avatar}
                        sx={{ width: 64, height: 64 }}
                      >
                        {member.firstName[0]}{member.lastName[0]}
                      </Avatar>
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMenuOpen(e, member);
                        }}
                      >
                        <MoreVertIcon />
                      </IconButton>
                    </Box>

                    <Typography variant="h6" fontWeight="bold" gutterBottom>
                      {member.firstName} {member.lastName}
                    </Typography>

                    <Box sx={{ mb: 2 }}>
                      <Chip
                        label={member.role}
                        color={getRoleColor(member.role)}
                        size="small"
                        sx={{ mr: 1 }}
                      />
                      <Chip
                        icon={getStatusIcon(member.status)}
                        label={getStatusText(member.status)}
                        size="small"
                        variant="outlined"
                      />
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <EmailIcon fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
                      <Typography variant="body2" color="text.secondary" noWrap>
                        {member.email}
                      </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <PhoneIcon fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
                      <Typography variant="body2" color="text.secondary">
                        {member.phone}
                      </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <CalendarIcon fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
                      <Typography variant="body2" color="text.secondary">
                        Ngày vào: {new Date(member.hireDate).toLocaleDateString('vi-VN')}
                      </Typography>
                    </Box>

                    {member.skills && member.skills.length > 0 && (
                      <Box sx={{ mt: 2 }}>
                        {member.skills.slice(0, 2).map((skill) => (
                          <Chip
                            key={skill}
                            label={skill}
                            size="small"
                            variant="outlined"
                            sx={{ mr: 0.5, mb: 0.5 }}
                          />
                        ))}
                        {member.skills.length > 2 && (
                          <Chip
                            label={`+${member.skills.length - 2}`}
                            size="small"
                            variant="outlined"
                          />
                        )}
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          {/* Pagination */}
          {totalPages > 1 && (
            <Box sx={{ mt: 3, display: 'flex', justifyContent: 'center' }}>
              <Pagination
                count={totalPages}
                page={page}
                onChange={(e, value) => setPage(value)}
                color="primary"
              />
            </Box>
          )}
        </>
      )}

      {/* Context Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleViewProfile}>
          Xem hồ sơ
        </MenuItem>
        <MenuItem onClick={handleEdit}>
          <EditIcon fontSize="small" sx={{ mr: 1 }} />
          Chỉnh sửa
        </MenuItem>
        <MenuItem onClick={handleDelete} sx={{ color: 'error.main' }}>
          <DeleteIcon fontSize="small" sx={{ mr: 1 }} />
          Xóa
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default StaffDirectory;

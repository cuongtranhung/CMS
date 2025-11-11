import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Grid,
  TextField,
  Button,
  Typography,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Paper,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Search as SearchIcon,
  Add as AddIcon,
  Visibility as ViewIcon,
  AssignmentReturn as ReturnIcon,
  Cancel as CancelIcon,
  Warning as WarningIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { getRentals, Rental } from '../../services/inventoryService';

const RentalManagement: React.FC = () => {
  const navigate = useNavigate();
  const [rentals, setRentals] = useState<Rental[]>([]);
  const [filteredRentals, setFilteredRentals] = useState<Rental[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const stats = {
    active: 38,
    overdue: 5,
    todayReturns: 12,
    totalRevenue: 65200000,
  };

  useEffect(() => {
    fetchRentals();
  }, []);

  useEffect(() => {
    filterRentals();
  }, [rentals, searchTerm, statusFilter]);

  const fetchRentals = async () => {
    try {
      setLoading(true);
      const response = await getRentals();
      setRentals(response.data || []);
    } catch (error) {
      console.error('Error fetching rentals:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterRentals = () => {
    let filtered = [...rentals];

    if (searchTerm) {
      filtered = filtered.filter(
        (rental) =>
          rental.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          rental.customerPhone.includes(searchTerm) ||
          rental.id.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter((rental) => rental.status === statusFilter);
    }

    setFilteredRentals(filtered);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'overdue':
        return 'error';
      case 'returned':
        return 'default';
      case 'cancelled':
        return 'warning';
      default:
        return 'default';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active':
        return 'Đang thuê';
      case 'overdue':
        return 'Quá hạn';
      case 'returned':
        return 'Đã trả';
      case 'cancelled':
        return 'Đã hủy';
      default:
        return status;
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
          Quản lý cho thuê
        </Typography>
        <Button variant="contained" color="primary" startIcon={<AddIcon />} onClick={() => navigate('/inventory/rentals/new')}>
          Tạo đơn thuê mới
        </Button>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Đang cho thuê
              </Typography>
              <Typography variant="h4" color="success.main">
                {stats.active}
              </Typography>
              <Typography variant="body2">Thiết bị đang được thuê</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Quá hạn
              </Typography>
              <Typography variant="h4" color="error.main">
                {stats.overdue}
              </Typography>
              <Typography variant="body2">Cần liên hệ khách hàng</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Trả hôm nay
              </Typography>
              <Typography variant="h4">{stats.todayReturns}</Typography>
              <Typography variant="body2">Đơn đến hạn trả</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Doanh thu tháng này
              </Typography>
              <Typography variant="h6" color="success.main">
                {formatCurrency(stats.totalRevenue)}
              </Typography>
              <Typography variant="body2">Từ cho thuê thiết bị</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                placeholder="Tìm kiếm theo tên, SĐT, mã đơn..."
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
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Trạng thái</InputLabel>
                <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} label="Trạng thái">
                  <MenuItem value="all">Tất cả</MenuItem>
                  <MenuItem value="active">Đang thuê</MenuItem>
                  <MenuItem value="overdue">Quá hạn</MenuItem>
                  <MenuItem value="returned">Đã trả</MenuItem>
                  <MenuItem value="cancelled">Đã hủy</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={3}>
              <Button fullWidth variant="outlined" onClick={() => navigate('/inventory/rentals/active')}>
                Xem đơn đang thuê
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Rentals Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Mã đơn</TableCell>
              <TableCell>Khách hàng</TableCell>
              <TableCell>Thiết bị</TableCell>
              <TableCell>Thời gian thuê</TableCell>
              <TableCell>Hạn trả</TableCell>
              <TableCell>Tổng tiền</TableCell>
              <TableCell>Trạng thái</TableCell>
              <TableCell align="center">Thao tác</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredRentals.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((rental) => {
              const isOverdue = new Date(rental.dueAt) < new Date() && rental.status === 'active';
              return (
                <TableRow key={rental.id} hover>
                  <TableCell>
                    <Typography variant="body2" fontWeight="bold">
                      #{rental.id.slice(0, 8)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight="bold">
                      {rental.customerName}
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      {rental.customerPhone}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {rental.items.length} thiết bị
                    </Typography>
                  </TableCell>
                  <TableCell>{formatDate(rental.rentedAt)}</TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      {isOverdue && <WarningIcon color="error" fontSize="small" />}
                      <Typography variant="body2" color={isOverdue ? 'error' : 'inherit'}>
                        {formatDate(rental.dueAt)}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight="bold">
                      {formatCurrency(rental.totalRental)}
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      Đặt cọc: {formatCurrency(rental.totalDeposit)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={getStatusLabel(rental.status)}
                      color={getStatusColor(rental.status) as any}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="center">
                    <Tooltip title="Chi tiết">
                      <IconButton size="small" onClick={() => navigate(`/inventory/rentals/${rental.id}`)}>
                        <ViewIcon />
                      </IconButton>
                    </Tooltip>
                    {rental.status === 'active' && (
                      <>
                        <Tooltip title="Trả thiết bị">
                          <IconButton size="small" color="primary" onClick={() => navigate(`/inventory/rentals/${rental.id}/return`)}>
                            <ReturnIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Hủy đơn">
                          <IconButton size="small" color="error">
                            <CancelIcon />
                          </IconButton>
                        </Tooltip>
                      </>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
        <TablePagination
          component="div"
          count={filteredRentals.length}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => setRowsPerPage(parseInt(e.target.value, 10))}
          rowsPerPageOptions={[10, 25, 50]}
        />
      </TableContainer>
    </Box>
  );
};

export default RentalManagement;

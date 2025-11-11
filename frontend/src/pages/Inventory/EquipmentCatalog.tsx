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
  IconButton,
  InputAdornment,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Avatar,
  Tooltip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Search as SearchIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  QrCode as QrCodeIcon,
  Visibility as ViewIcon,
  SportsBaseball,
  SportsTennis,
  Checkroom,
  ShoppingCart,
  FilterList,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { getEquipment, deleteEquipment, Equipment } from '../../services/inventoryService';

const EquipmentCatalog: React.FC = () => {
  const navigate = useNavigate();
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [filteredEquipment, setFilteredEquipment] = useState<Equipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(12);
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; equipment: Equipment | null }>({
    open: false,
    equipment: null,
  });

  const categories = [
    { value: 'all', label: 'Tất cả', icon: <FilterList /> },
    { value: 'racket', label: 'Vợt', icon: <SportsTennis /> },
    { value: 'ball', label: 'Bóng', icon: <SportsBaseball /> },
    { value: 'shoe', label: 'Giày', icon: <Checkroom /> },
    { value: 'shirt', label: 'Áo', icon: <Checkroom /> },
    { value: 'accessory', label: 'Phụ kiện', icon: <ShoppingCart /> },
    { value: 'other', label: 'Khác', icon: <FilterList /> },
  ];

  const stats = {
    total: 345,
    rackets: 120,
    balls: 85,
    shoes: 60,
    shirts: 50,
    accessories: 30,
    totalValue: 125500000,
    lowStock: 12,
    outOfStock: 8,
  };

  useEffect(() => {
    fetchEquipment();
  }, []);

  useEffect(() => {
    filterEquipment();
  }, [equipment, searchTerm, categoryFilter, statusFilter]);

  const fetchEquipment = async () => {
    try {
      setLoading(true);
      const response = await getEquipment();
      setEquipment(response.data || []);
    } catch (error) {
      console.error('Error fetching equipment:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterEquipment = () => {
    let filtered = [...equipment];

    if (searchTerm) {
      filtered = filtered.filter(
        (item) =>
          item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.brand?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (categoryFilter !== 'all') {
      filtered = filtered.filter((item) => item.category === categoryFilter);
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter((item) => item.status === statusFilter);
    }

    setFilteredEquipment(filtered);
  };

  const handleDelete = async () => {
    if (!deleteDialog.equipment) return;

    try {
      await deleteEquipment(deleteDialog.equipment.id);
      fetchEquipment();
      setDeleteDialog({ open: false, equipment: null });
    } catch (error) {
      console.error('Error deleting equipment:', error);
    }
  };

  const getStockStatus = (item: Equipment) => {
    if (item.quantity === 0) return { label: 'Hết hàng', color: 'error' };
    if (item.quantity <= item.reorderPoint) return { label: 'Sắp hết', color: 'warning' };
    return { label: 'Còn hàng', color: 'success' };
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  };

  const getCategoryIcon = (category: string) => {
    const cat = categories.find((c) => c.value === category);
    return cat?.icon || <FilterList />;
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
          Danh mục thiết bị
        </Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={() => navigate('/inventory/equipment/new')}
        >
          Thêm thiết bị
        </Button>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Tổng số mặt hàng
              </Typography>
              <Typography variant="h4">{stats.total}</Typography>
              <Typography variant="body2" color="success.main">
                Giá trị: {formatCurrency(stats.totalValue)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Vợt
              </Typography>
              <Typography variant="h4">{stats.rackets}</Typography>
              <Typography variant="body2">Mặt hàng cho thuê chính</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Cảnh báo tồn kho
              </Typography>
              <Typography variant="h4" color="warning.main">
                {stats.lowStock}
              </Typography>
              <Typography variant="body2">Sắp hết hàng</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Hết hàng
              </Typography>
              <Typography variant="h4" color="error.main">
                {stats.outOfStock}
              </Typography>
              <Typography variant="body2">Cần nhập hàng gấp</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                placeholder="Tìm kiếm thiết bị..."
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
                <InputLabel>Danh mục</InputLabel>
                <Select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} label="Danh mục">
                  {categories.map((cat) => (
                    <MenuItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Trạng thái</InputLabel>
                <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} label="Trạng thái">
                  <MenuItem value="all">Tất cả</MenuItem>
                  <MenuItem value="active">Hoạt động</MenuItem>
                  <MenuItem value="inactive">Ngừng hoạt động</MenuItem>
                  <MenuItem value="maintenance">Bảo trì</MenuItem>
                  <MenuItem value="retired">Đã loại bỏ</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={2}>
              <Button
                fullWidth
                variant={viewMode === 'grid' ? 'contained' : 'outlined'}
                onClick={() => setViewMode(viewMode === 'grid' ? 'table' : 'grid')}
              >
                {viewMode === 'grid' ? 'Bảng' : 'Lưới'}
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Equipment Grid View */}
      {viewMode === 'grid' && (
        <>
          <Grid container spacing={3}>
            {filteredEquipment.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((item) => {
              const stockStatus = getStockStatus(item);
              return (
                <Grid item xs={12} sm={6} md={4} lg={3} key={item.id}>
                  <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                    <Box
                      sx={{
                        height: 200,
                        bgcolor: 'grey.200',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        position: 'relative',
                      }}
                    >
                      {item.photos && item.photos.length > 0 ? (
                        <img
                          src={item.photos[0]}
                          alt={item.name}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      ) : (
                        <Avatar sx={{ width: 80, height: 80 }}>{getCategoryIcon(item.category)}</Avatar>
                      )}
                      <Chip
                        label={stockStatus.label}
                        color={stockStatus.color as any}
                        size="small"
                        sx={{ position: 'absolute', top: 8, right: 8 }}
                      />
                    </Box>
                    <CardContent sx={{ flexGrow: 1 }}>
                      <Typography variant="h6" gutterBottom noWrap>
                        {item.name}
                      </Typography>
                      <Typography variant="body2" color="textSecondary" gutterBottom>
                        SKU: {item.sku}
                      </Typography>
                      {item.brand && (
                        <Typography variant="body2" gutterBottom>
                          {item.brand} {item.model}
                        </Typography>
                      )}
                      <Box sx={{ mt: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="body2" color="textSecondary">
                          Tồn kho: {item.quantity} {item.unit}
                        </Typography>
                        {item.isRentable && (
                          <Chip label={formatCurrency(item.rentalPrice || 0)} size="small" color="primary" />
                        )}
                      </Box>
                    </CardContent>
                    <Box sx={{ p: 2, pt: 0, display: 'flex', justifyContent: 'space-between' }}>
                      <Tooltip title="Xem chi tiết">
                        <IconButton size="small" onClick={() => navigate(`/inventory/equipment/${item.id}`)}>
                          <ViewIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Mã QR">
                        <IconButton size="small">
                          <QrCodeIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Chỉnh sửa">
                        <IconButton size="small" onClick={() => navigate(`/inventory/equipment/${item.id}/edit`)}>
                          <EditIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Xóa">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => setDeleteDialog({ open: true, equipment: item })}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
            <TablePagination
              component="div"
              count={filteredEquipment.length}
              page={page}
              onPageChange={(_, newPage) => setPage(newPage)}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={(e) => setRowsPerPage(parseInt(e.target.value, 10))}
              rowsPerPageOptions={[12, 24, 48]}
            />
          </Box>
        </>
      )}

      {/* Equipment Table View */}
      {viewMode === 'table' && (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Tên thiết bị</TableCell>
                <TableCell>SKU</TableCell>
                <TableCell>Danh mục</TableCell>
                <TableCell>Tồn kho</TableCell>
                <TableCell>Giá thuê</TableCell>
                <TableCell>Giá bán</TableCell>
                <TableCell>Trạng thái</TableCell>
                <TableCell align="center">Thao tác</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredEquipment.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((item) => {
                const stockStatus = getStockStatus(item);
                return (
                  <TableRow key={item.id} hover>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Avatar>{getCategoryIcon(item.category)}</Avatar>
                        <Box>
                          <Typography variant="body2" fontWeight="bold">
                            {item.name}
                          </Typography>
                          <Typography variant="caption" color="textSecondary">
                            {item.brand} {item.model}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>{item.sku}</TableCell>
                    <TableCell>
                      {categories.find((c) => c.value === item.category)?.label || item.category}
                    </TableCell>
                    <TableCell>
                      <Chip label={`${item.quantity} ${item.unit}`} color={stockStatus.color as any} size="small" />
                    </TableCell>
                    <TableCell>{item.isRentable ? formatCurrency(item.rentalPrice || 0) : '-'}</TableCell>
                    <TableCell>{item.isRetailable ? formatCurrency(item.retailPrice || 0) : '-'}</TableCell>
                    <TableCell>
                      <Chip
                        label={item.status === 'active' ? 'Hoạt động' : 'Ngừng'}
                        color={item.status === 'active' ? 'success' : 'default'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="center">
                      <IconButton size="small" onClick={() => navigate(`/inventory/equipment/${item.id}`)}>
                        <ViewIcon />
                      </IconButton>
                      <IconButton size="small" onClick={() => navigate(`/inventory/equipment/${item.id}/edit`)}>
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => setDeleteDialog({ open: true, equipment: item })}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          <TablePagination
            component="div"
            count={filteredEquipment.length}
            page={page}
            onPageChange={(_, newPage) => setPage(newPage)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(e) => setRowsPerPage(parseInt(e.target.value, 10))}
            rowsPerPageOptions={[10, 25, 50]}
          />
        </TableContainer>
      )}

      {/* Delete Dialog */}
      <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, equipment: null })}>
        <DialogTitle>Xác nhận xóa</DialogTitle>
        <DialogContent>
          <Typography>
            Bạn có chắc chắn muốn xóa thiết bị <strong>{deleteDialog.equipment?.name}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, equipment: null })}>Hủy</Button>
          <Button onClick={handleDelete} color="error" variant="contained">
            Xóa
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default EquipmentCatalog;

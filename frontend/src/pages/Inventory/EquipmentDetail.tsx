import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Grid,
  Button,
  Typography,
  Chip,
  IconButton,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Avatar,
  Divider,
} from '@mui/material';
import {
  ArrowBack as BackIcon,
  Edit as EditIcon,
  QrCode as QrCodeIcon,
  Print as PrintIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import {
  getEquipmentById,
  getEquipmentRentalHistory,
  getEquipmentMaintenanceHistory,
  Equipment,
} from '../../services/inventoryService';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index }) => {
  return (
    <div role="tabpanel" hidden={value !== index}>
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
};

const EquipmentDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [equipment, setEquipment] = useState<Equipment | null>(null);
  const [loading, setLoading] = useState(true);
  const [tabValue, setTabValue] = useState(0);
  const [rentalHistory, setRentalHistory] = useState<any[]>([]);
  const [maintenanceHistory, setMaintenanceHistory] = useState<any[]>([]);

  useEffect(() => {
    if (id) {
      fetchEquipment();
      fetchRentalHistory();
      fetchMaintenanceHistory();
    }
  }, [id]);

  const fetchEquipment = async () => {
    try {
      setLoading(true);
      const response = await getEquipmentById(id!);
      setEquipment(response.data);
    } catch (error) {
      console.error('Error fetching equipment:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRentalHistory = async () => {
    try {
      const response = await getEquipmentRentalHistory(id!, { limit: 50 });
      setRentalHistory(response.data || []);
    } catch (error) {
      console.error('Error fetching rental history:', error);
    }
  };

  const fetchMaintenanceHistory = async () => {
    try {
      const response = await getEquipmentMaintenanceHistory(id!, { limit: 50 });
      setMaintenanceHistory(response.data || []);
    } catch (error) {
      console.error('Error fetching maintenance history:', error);
    }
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

  if (loading || !equipment) {
    return <Typography>Đang tải...</Typography>;
  }

  const stats = {
    totalRentals: 156,
    totalRevenue: 12450000,
    avgRentalDuration: 2.5,
    lastMaintenance: '15/10/2024',
    maintenanceCount: 8,
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <IconButton onClick={() => navigate('/inventory/equipment')} sx={{ mr: 2 }}>
            <BackIcon />
          </IconButton>
          <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
            Chi tiết thiết bị
          </Typography>
        </Box>
        <Box>
          <Button variant="outlined" startIcon={<QrCodeIcon />} sx={{ mr: 1 }}>
            Mã QR
          </Button>
          <Button variant="outlined" startIcon={<PrintIcon />} sx={{ mr: 1 }}>
            In
          </Button>
          <Button variant="outlined" startIcon={<EditIcon />} sx={{ mr: 1 }} onClick={() => navigate(`/inventory/equipment/${id}/edit`)}>
            Sửa
          </Button>
          <Button variant="outlined" color="error" startIcon={<DeleteIcon />}>
            Xóa
          </Button>
        </Box>
      </Box>

      <Grid container spacing={3}>
        {/* Left Column - Main Info */}
        <Grid item xs={12} md={8}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Grid container spacing={3}>
                <Grid item xs={12} md={4}>
                  <Box
                    sx={{
                      height: 300,
                      bgcolor: 'grey.200',
                      borderRadius: 2,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {equipment.photos && equipment.photos.length > 0 ? (
                      <img
                        src={equipment.photos[0]}
                        alt={equipment.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 8 }}
                      />
                    ) : (
                      <Avatar sx={{ width: 100, height: 100 }}>
                        <Typography variant="h4">{equipment.name[0]}</Typography>
                      </Avatar>
                    )}
                  </Box>
                </Grid>
                <Grid item xs={12} md={8}>
                  <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold' }}>
                    {equipment.name}
                  </Typography>
                  <Box sx={{ mb: 2 }}>
                    <Chip
                      label={equipment.status === 'active' ? 'Hoạt động' : 'Ngừng'}
                      color={equipment.status === 'active' ? 'success' : 'default'}
                      size="small"
                      sx={{ mr: 1 }}
                    />
                    <Chip
                      label={equipment.condition === 'new' ? 'Mới' : 'Đã sử dụng'}
                      color={equipment.condition === 'new' ? 'primary' : 'default'}
                      size="small"
                    />
                  </Box>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="textSecondary">
                        Mã SKU
                      </Typography>
                      <Typography variant="body1" fontWeight="bold">
                        {equipment.sku}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="textSecondary">
                        Danh mục
                      </Typography>
                      <Typography variant="body1" fontWeight="bold">
                        {equipment.category}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="textSecondary">
                        Thương hiệu
                      </Typography>
                      <Typography variant="body1" fontWeight="bold">
                        {equipment.brand || '-'}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="textSecondary">
                        Mẫu mã
                      </Typography>
                      <Typography variant="body1" fontWeight="bold">
                        {equipment.model || '-'}
                      </Typography>
                    </Grid>
                  </Grid>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="body2" color="textSecondary" gutterBottom>
                    Mô tả
                  </Typography>
                  <Typography variant="body1">{equipment.description || 'Không có mô tả'}</Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* Stats Cards */}
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={6} md={3}>
              <Card>
                <CardContent>
                  <Typography variant="body2" color="textSecondary">
                    Số lần thuê
                  </Typography>
                  <Typography variant="h5" fontWeight="bold">
                    {stats.totalRentals}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={6} md={3}>
              <Card>
                <CardContent>
                  <Typography variant="body2" color="textSecondary">
                    Doanh thu
                  </Typography>
                  <Typography variant="h6" fontWeight="bold" color="success.main">
                    {formatCurrency(stats.totalRevenue)}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={6} md={3}>
              <Card>
                <CardContent>
                  <Typography variant="body2" color="textSecondary">
                    Thời gian TB
                  </Typography>
                  <Typography variant="h5" fontWeight="bold">
                    {stats.avgRentalDuration}h
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={6} md={3}>
              <Card>
                <CardContent>
                  <Typography variant="body2" color="textSecondary">
                    Bảo trì
                  </Typography>
                  <Typography variant="h5" fontWeight="bold">
                    {stats.maintenanceCount}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Tabs */}
          <Card>
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
                <Tab label="Lịch sử cho thuê" />
                <Tab label="Lịch sử bảo trì" />
                <Tab label="Thông số kỹ thuật" />
              </Tabs>
            </Box>

            <TabPanel value={tabValue} index={0}>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Khách hàng</TableCell>
                      <TableCell>Thời gian thuê</TableCell>
                      <TableCell>Thời gian trả</TableCell>
                      <TableCell>Giá thuê</TableCell>
                      <TableCell>Trạng thái</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {rentalHistory.length > 0 ? (
                      rentalHistory.map((rental, index) => (
                        <TableRow key={index}>
                          <TableCell>{rental.customerName}</TableCell>
                          <TableCell>{formatDate(rental.rentedAt)}</TableCell>
                          <TableCell>{rental.returnedAt ? formatDate(rental.returnedAt) : 'Chưa trả'}</TableCell>
                          <TableCell>{formatCurrency(rental.rentalPrice)}</TableCell>
                          <TableCell>
                            <Chip
                              label={rental.status === 'returned' ? 'Đã trả' : 'Đang thuê'}
                              color={rental.status === 'returned' ? 'success' : 'warning'}
                              size="small"
                            />
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={5} align="center">
                          Chưa có lịch sử cho thuê
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </TabPanel>

            <TabPanel value={tabValue} index={1}>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Loại</TableCell>
                      <TableCell>Mô tả</TableCell>
                      <TableCell>Ngày thực hiện</TableCell>
                      <TableCell>Chi phí</TableCell>
                      <TableCell>Người thực hiện</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {maintenanceHistory.length > 0 ? (
                      maintenanceHistory.map((maintenance, index) => (
                        <TableRow key={index}>
                          <TableCell>
                            <Chip label={maintenance.type} size="small" />
                          </TableCell>
                          <TableCell>{maintenance.description}</TableCell>
                          <TableCell>{formatDate(maintenance.completedAt)}</TableCell>
                          <TableCell>{formatCurrency(maintenance.cost)}</TableCell>
                          <TableCell>{maintenance.performedBy}</TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={5} align="center">
                          Chưa có lịch sử bảo trì
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </TabPanel>

            <TabPanel value={tabValue} index={2}>
              <Grid container spacing={2}>
                {equipment.specifications &&
                  Object.entries(equipment.specifications).map(([key, value]) => (
                    <Grid item xs={6} md={4} key={key}>
                      <Typography variant="body2" color="textSecondary">
                        {key}
                      </Typography>
                      <Typography variant="body1" fontWeight="bold">
                        {value as string}
                      </Typography>
                    </Grid>
                  ))}
                {(!equipment.specifications || Object.keys(equipment.specifications).length === 0) && (
                  <Grid item xs={12}>
                    <Typography color="textSecondary" align="center">
                      Không có thông số kỹ thuật
                    </Typography>
                  </Grid>
                )}
              </Grid>
            </TabPanel>
          </Card>
        </Grid>

        {/* Right Column - Additional Info */}
        <Grid item xs={12} md={4}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Giá cả
              </Typography>
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="textSecondary">
                  Giá nhập
                </Typography>
                <Typography variant="h6" fontWeight="bold">
                  {formatCurrency(equipment.purchasePrice || 0)}
                </Typography>
              </Box>
              {equipment.isRentable && (
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="textSecondary">
                    Giá thuê
                  </Typography>
                  <Typography variant="h6" fontWeight="bold" color="primary.main">
                    {formatCurrency(equipment.rentalPrice || 0)}/giờ
                  </Typography>
                </Box>
              )}
              {equipment.isRetailable && (
                <Box>
                  <Typography variant="body2" color="textSecondary">
                    Giá bán
                  </Typography>
                  <Typography variant="h6" fontWeight="bold" color="success.main">
                    {formatCurrency(equipment.retailPrice || 0)}
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>

          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Tồn kho
              </Typography>
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="textSecondary">
                  Số lượng hiện tại
                </Typography>
                <Typography variant="h4" fontWeight="bold">
                  {equipment.quantity} {equipment.unit}
                </Typography>
              </Box>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="body2" color="textSecondary">
                    Tối thiểu
                  </Typography>
                  <Typography variant="body1" fontWeight="bold">
                    {equipment.minStock}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="textSecondary">
                    Tối đa
                  </Typography>
                  <Typography variant="body1" fontWeight="bold">
                    {equipment.maxStock}
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="body2" color="textSecondary">
                    Điểm đặt hàng lại
                  </Typography>
                  <Typography variant="body1" fontWeight="bold">
                    {equipment.reorderPoint}
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                QR Code
              </Typography>
              <Box
                sx={{
                  height: 200,
                  bgcolor: 'grey.200',
                  borderRadius: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mb: 2,
                }}
              >
                {equipment.qrCode ? (
                  <img src={equipment.qrCode} alt="QR Code" style={{ width: '100%', height: '100%' }} />
                ) : (
                  <Typography color="textSecondary">Chưa có mã QR</Typography>
                )}
              </Box>
              <Button fullWidth variant="outlined" startIcon={<QrCodeIcon />}>
                Tải xuống QR
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default EquipmentDetail;

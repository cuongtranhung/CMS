import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Chip,
  Avatar,
  LinearProgress,
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
} from '@mui/material';
import {
  Warning as WarningIcon,
  CheckCircle as CheckIcon,
  MoreVert as MoreIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  CardGiftcard as GiftIcon,
  TrendingDown as TrendingDownIcon,
  Psychology as PsychologyIcon,
  BarChart as BarChartIcon,
} from '@mui/icons-material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import MainLayout from '../../components/layout/MainLayout';
import PageHeader from '../../components/Common/PageHeader';
import { crmService } from '../../services/crmService';

interface ChurnStats {
  atRiskCount: number;
  predictionAccuracy: number;
  preventedChurn: number;
  totalSaved: number;
}

interface AtRiskCustomer {
  id: string;
  name: string;
  avatar?: string;
  email: string;
  phone: string;
  churnProbability: number;
  daysSinceLastVisit: number;
  totalSpent: number;
  riskFactors: string[];
  segment: string;
  predictedChurnDate?: string;
}

interface ChurnDistribution {
  range: string;
  count: number;
  percentage: number;
}

interface RetentionAction {
  id: string;
  customerId: string;
  actionType: 'email' | 'call' | 'discount' | 'membership';
  description: string;
  assignedTo?: string;
  status: 'pending' | 'completed' | 'failed';
  createdAt: string;
}

const ChurnPrediction: React.FC = () => {
  const [stats, setStats] = useState<ChurnStats>({
    atRiskCount: 0,
    predictionAccuracy: 0,
    preventedChurn: 0,
    totalSaved: 0,
  });
  const [atRiskCustomers, setAtRiskCustomers] = useState<AtRiskCustomer[]>([]);
  const [distribution, setDistribution] = useState<ChurnDistribution[]>([]);
  const [loading, setLoading] = useState(true);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<AtRiskCustomer | null>(null);
  const [actionDialogOpen, setActionDialogOpen] = useState(false);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);

  // Action form state
  const [actionType, setActionType] = useState<'email' | 'call' | 'discount' | 'membership'>('email');
  const [actionDescription, setActionDescription] = useState('');
  const [assignedTo, setAssignedTo] = useState('');

  useEffect(() => {
    loadChurnData();
  }, []);

  const loadChurnData = async () => {
    setLoading(true);
    try {
      const [statsData, customersData, distributionData] = await Promise.all([
        crmService.getChurnPredictionStats(),
        crmService.getAtRiskCustomers(),
        crmService.getChurnDistribution(),
      ]);
      setStats(statsData);
      setAtRiskCustomers(customersData);
      setDistribution(distributionData);
    } catch (error) {
      console.error('Failed to load churn prediction data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleActionClick = (customer: AtRiskCustomer, actionType: 'email' | 'call' | 'discount' | 'membership') => {
    setSelectedCustomer(customer);
    setActionType(actionType);
    setActionDescription('');
    setAssignedTo('');
    setActionDialogOpen(true);
    setAnchorEl(null);
  };

  const handleCreateAction = async () => {
    if (!selectedCustomer) return;
    try {
      await crmService.createRetentionAction({
        customerId: selectedCustomer.id,
        actionType,
        description: actionDescription,
        assignedTo,
      });
      setActionDialogOpen(false);
      loadChurnData();
    } catch (error) {
      console.error('Failed to create retention action:', error);
    }
  };

  const handleViewDetails = (customer: AtRiskCustomer) => {
    setSelectedCustomer(customer);
    setDetailDialogOpen(true);
    setAnchorEl(null);
  };

  const getChurnColor = (probability: number): string => {
    if (probability >= 80) return '#d32f2f';
    if (probability >= 60) return '#f57c00';
    if (probability >= 40) return '#ffa726';
    return '#ffb74d';
  };

  const getRiskLevelText = (probability: number): string => {
    if (probability >= 80) return 'Rất cao';
    if (probability >= 60) return 'Cao';
    if (probability >= 40) return 'Trung bình';
    return 'Thấp';
  };

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
      maximumFractionDigits: 0,
    }).format(value);
  };

  const getActionIcon = (actionType: string) => {
    switch (actionType) {
      case 'email':
        return <EmailIcon fontSize="small" />;
      case 'call':
        return <PhoneIcon fontSize="small" />;
      case 'discount':
        return <GiftIcon fontSize="small" />;
      case 'membership':
        return <CheckIcon fontSize="small" />;
      default:
        return <EmailIcon fontSize="small" />;
    }
  };

  const getActionLabel = (actionType: string): string => {
    switch (actionType) {
      case 'email':
        return 'Gửi email ưu đãi';
      case 'call':
        return 'Gọi điện tư vấn';
      case 'discount':
        return 'Tặng mã giảm giá';
      case 'membership':
        return 'Ưu đãi thành viên';
      default:
        return actionType;
    }
  };

  return (
    <MainLayout>
      <PageHeader
        title="Dự đoán Rời bỏ"
        subtitle="Machine Learning dự đoán khách hàng có nguy cơ rời bỏ"
        breadcrumbs={[
          { label: 'Trang chủ', path: '/' },
          { label: 'Quản lý Khách hàng', path: '/customers' },
          { label: 'Dự đoán Rời bỏ' },
        ]}
      />

      {/* Stats */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <WarningIcon color="error" sx={{ mr: 1 }} />
                <Typography color="textSecondary" variant="body2">
                  KH có nguy cơ
                </Typography>
              </Box>
              <Typography variant="h4" color="error">
                {stats.atRiskCount}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <PsychologyIcon color="primary" sx={{ mr: 1 }} />
                <Typography color="textSecondary" variant="body2">
                  Độ chính xác
                </Typography>
              </Box>
              <Typography variant="h4">{stats.predictionAccuracy.toFixed(1)}%</Typography>
              <LinearProgress
                variant="determinate"
                value={stats.predictionAccuracy}
                sx={{ mt: 1 }}
              />
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <CheckIcon color="success" sx={{ mr: 1 }} />
                <Typography color="textSecondary" variant="body2">
                  Đã giữ chân
                </Typography>
              </Box>
              <Typography variant="h4" color="success.main">
                {stats.preventedChurn}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <TrendingDownIcon color="info" sx={{ mr: 1 }} />
                <Typography color="textSecondary" variant="body2">
                  Tiết kiệm được
                </Typography>
              </Box>
              <Typography variant="h5">{formatCurrency(stats.totalSaved)}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* At-Risk Customers Table */}
        <Grid item xs={12} lg={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Top 20 khách hàng có nguy cơ cao nhất
              </Typography>
              <TableContainer component={Paper} variant="outlined">
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Khách hàng</TableCell>
                      <TableCell align="center">Xác suất rời bỏ</TableCell>
                      <TableCell align="center">Lần cuối</TableCell>
                      <TableCell align="right">Tổng chi tiêu</TableCell>
                      <TableCell>Yếu tố nguy cơ</TableCell>
                      <TableCell align="right">Hành động</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {atRiskCustomers.slice(0, 20).map((customer) => (
                      <TableRow key={customer.id} hover>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Avatar src={customer.avatar} sx={{ width: 32, height: 32 }}>
                              {customer.name[0]}
                            </Avatar>
                            <Box>
                              <Typography variant="body2" fontWeight={500}>
                                {customer.name}
                              </Typography>
                              <Typography variant="caption" color="textSecondary">
                                {customer.segment}
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell align="center">
                          <Box>
                            <Typography
                              variant="h6"
                              sx={{ color: getChurnColor(customer.churnProbability) }}
                            >
                              {customer.churnProbability.toFixed(1)}%
                            </Typography>
                            <LinearProgress
                              variant="determinate"
                              value={customer.churnProbability}
                              sx={{
                                height: 6,
                                borderRadius: 1,
                                bgcolor: 'grey.200',
                                '& .MuiLinearProgress-bar': {
                                  bgcolor: getChurnColor(customer.churnProbability),
                                },
                              }}
                            />
                            <Typography variant="caption" color="textSecondary">
                              {getRiskLevelText(customer.churnProbability)}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell align="center">
                          <Typography variant="body2">
                            {customer.daysSinceLastVisit} ngày
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" fontWeight={500}>
                            {formatCurrency(customer.totalSpent)}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                            {customer.riskFactors.slice(0, 2).map((factor, idx) => (
                              <Chip
                                key={idx}
                                label={factor}
                                size="small"
                                color="error"
                                variant="outlined"
                              />
                            ))}
                            {customer.riskFactors.length > 2 && (
                              <Chip
                                label={`+${customer.riskFactors.length - 2}`}
                                size="small"
                                variant="outlined"
                              />
                            )}
                          </Box>
                        </TableCell>
                        <TableCell align="right">
                          <IconButton
                            size="small"
                            onClick={(e) => {
                              setSelectedCustomer(customer);
                              setAnchorEl(e.currentTarget);
                            }}
                          >
                            <MoreIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Churn Probability Distribution */}
        <Grid item xs={12} lg={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Phân bổ Xác suất Rời bỏ
              </Typography>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={distribution} layout="horizontal">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="range" type="category" width={100} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="count" name="Số khách hàng">
                    {distribution.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={getChurnColor(
                          parseInt(entry.range.split('-')[0]) || 0
                        )}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>

              <Box sx={{ mt: 2 }}>
                {distribution.map((item, index) => (
                  <Box
                    key={item.range}
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      mb: 1,
                      p: 1,
                      bgcolor: 'grey.50',
                      borderRadius: 1,
                    }}
                  >
                    <Typography variant="body2">{item.range}</Typography>
                    <Box sx={{ display: 'flex', gap: 2 }}>
                      <Typography variant="body2" fontWeight={500}>
                        {item.count}
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        ({item.percentage.toFixed(1)}%)
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Actions Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
      >
        <MenuItem onClick={() => selectedCustomer && handleViewDetails(selectedCustomer)}>
          <ListItemIcon>
            <BarChartIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Xem chi tiết</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => selectedCustomer && handleActionClick(selectedCustomer, 'email')}>
          <ListItemIcon>
            <EmailIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Gửi email ưu đãi</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => selectedCustomer && handleActionClick(selectedCustomer, 'call')}>
          <ListItemIcon>
            <PhoneIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Gọi điện tư vấn</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => selectedCustomer && handleActionClick(selectedCustomer, 'discount')}>
          <ListItemIcon>
            <GiftIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Tặng mã giảm giá</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => selectedCustomer && handleActionClick(selectedCustomer, 'membership')}>
          <ListItemIcon>
            <CheckIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Ưu đãi thành viên</ListItemText>
        </MenuItem>
      </Menu>

      {/* Action Dialog */}
      <Dialog
        open={actionDialogOpen}
        onClose={() => setActionDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Tạo hành động giữ chân khách hàng
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              fullWidth
              label="Khách hàng"
              value={selectedCustomer?.name || ''}
              disabled
            />
            <FormControl fullWidth>
              <InputLabel>Loại hành động</InputLabel>
              <Select
                value={actionType}
                label="Loại hành động"
                onChange={(e) => setActionType(e.target.value as any)}
              >
                <MenuItem value="email">Gửi email ưu đãi</MenuItem>
                <MenuItem value="call">Gọi điện tư vấn</MenuItem>
                <MenuItem value="discount">Tặng mã giảm giá</MenuItem>
                <MenuItem value="membership">Ưu đãi thành viên</MenuItem>
              </Select>
            </FormControl>
            <TextField
              fullWidth
              label="Mô tả chi tiết"
              value={actionDescription}
              onChange={(e) => setActionDescription(e.target.value)}
              multiline
              rows={4}
            />
            <FormControl fullWidth>
              <InputLabel>Phân công cho</InputLabel>
              <Select
                value={assignedTo}
                label="Phân công cho"
                onChange={(e) => setAssignedTo(e.target.value)}
              >
                <MenuItem value="">Không phân công</MenuItem>
                <MenuItem value="staff1">Nguyễn Văn A</MenuItem>
                <MenuItem value="staff2">Trần Thị B</MenuItem>
                <MenuItem value="staff3">Lê Văn C</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setActionDialogOpen(false)}>Hủy</Button>
          <Button variant="contained" onClick={handleCreateAction}>
            Tạo hành động
          </Button>
        </DialogActions>
      </Dialog>

      {/* Customer Detail Dialog */}
      <Dialog
        open={detailDialogOpen}
        onClose={() => setDetailDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Chi tiết dự đoán rời bỏ
        </DialogTitle>
        <DialogContent dividers>
          {selectedCustomer && (
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                  <Avatar src={selectedCustomer.avatar} sx={{ width: 60, height: 60 }}>
                    {selectedCustomer.name[0]}
                  </Avatar>
                  <Box>
                    <Typography variant="h6">{selectedCustomer.name}</Typography>
                    <Typography variant="body2" color="textSecondary">
                      {selectedCustomer.email} • {selectedCustomer.phone}
                    </Typography>
                    <Chip
                      label={selectedCustomer.segment}
                      size="small"
                      sx={{ mt: 0.5 }}
                    />
                  </Box>
                </Box>
              </Grid>

              <Grid item xs={6}>
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="caption" color="textSecondary">
                    Xác suất rời bỏ
                  </Typography>
                  <Typography
                    variant="h4"
                    sx={{ color: getChurnColor(selectedCustomer.churnProbability) }}
                  >
                    {selectedCustomer.churnProbability.toFixed(1)}%
                  </Typography>
                  <LinearProgress
                    variant="determinate"
                    value={selectedCustomer.churnProbability}
                    sx={{
                      mt: 1,
                      height: 8,
                      borderRadius: 1,
                      '& .MuiLinearProgress-bar': {
                        bgcolor: getChurnColor(selectedCustomer.churnProbability),
                      },
                    }}
                  />
                </Paper>
              </Grid>

              <Grid item xs={6}>
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="caption" color="textSecondary">
                    Dự kiến rời bỏ
                  </Typography>
                  <Typography variant="h6">
                    {selectedCustomer.predictedChurnDate
                      ? new Date(selectedCustomer.predictedChurnDate).toLocaleDateString('vi-VN')
                      : 'Trong 30 ngày'}
                  </Typography>
                  <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                    {selectedCustomer.daysSinceLastVisit} ngày kể từ lần cuối
                  </Typography>
                </Paper>
              </Grid>

              <Grid item xs={12}>
                <Typography variant="subtitle2" gutterBottom>
                  Yếu tố nguy cơ
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {selectedCustomer.riskFactors.map((factor, idx) => (
                    <Chip
                      key={idx}
                      label={factor}
                      color="error"
                      variant="outlined"
                    />
                  ))}
                </Box>
              </Grid>

              <Grid item xs={12}>
                <Typography variant="subtitle2" gutterBottom>
                  Thông tin tài chính
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Paper variant="outlined" sx={{ p: 2 }}>
                      <Typography variant="caption" color="textSecondary">
                        Tổng chi tiêu
                      </Typography>
                      <Typography variant="h6">
                        {formatCurrency(selectedCustomer.totalSpent)}
                      </Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={6}>
                    <Paper variant="outlined" sx={{ p: 2 }}>
                      <Typography variant="caption" color="textSecondary">
                        Giá trị tiềm năng bị mất
                      </Typography>
                      <Typography variant="h6" color="error">
                        {formatCurrency(selectedCustomer.totalSpent * 0.3)}
                      </Typography>
                    </Paper>
                  </Grid>
                </Grid>
              </Grid>

              <Grid item xs={12}>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'info.lighter' }}>
                  <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                    💡 Khuyến nghị hành động
                  </Typography>
                  <Typography variant="body2">
                    • Liên hệ cá nhân trong vòng 3 ngày
                    <br />
                    • Cung cấp ưu đãi đặc biệt hoặc quà tặng
                    <br />
                    • Khảo sát lý do giảm hoạt động
                    <br />• Mời tham gia sự kiện/chương trình mới
                  </Typography>
                </Paper>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailDialogOpen(false)}>Đóng</Button>
          <Button
            variant="contained"
            onClick={() => {
              setDetailDialogOpen(false);
              if (selectedCustomer) {
                handleActionClick(selectedCustomer, 'email');
              }
            }}
          >
            Tạo hành động giữ chân
          </Button>
        </DialogActions>
      </Dialog>
    </MainLayout>
  );
};

export default ChurnPrediction;

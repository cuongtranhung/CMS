import React, { useState } from 'react';
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Chip,
  IconButton,
  TextField,
  MenuItem,
  Grid,
  Card,
  CardContent,
  Typography,
  Stack,
  InputAdornment,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlRadioGroup,
  Radio,
  FormControlLabel,
  Alert,
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterIcon,
  Send as SendIcon,
  Schedule as ScheduleIcon,
  History as HistoryIcon,
  Warning as WarningIcon,
  TrendingUp as TrendingUpIcon,
  Email as EmailIcon,
  Sms as SmsIcon,
} from '@mui/icons-material';
import MainLayout from '../../components/layout/MainLayout';
import PageHeader from '../../components/Common/PageHeader';

interface Debtor {
  id: string;
  customerName: string;
  phone: string;
  email: string;
  totalDebt: number;
  overdueAmount: number;
  daysOverdue: number;
  lastPaymentDate: Date | null;
  oldestInvoiceDate: Date;
}

const mockDebtors: Debtor[] = [
  {
    id: '1',
    customerName: 'Nguyễn Văn A',
    phone: '0912345678',
    email: 'nguyenvana@example.com',
    totalDebt: 2500000,
    overdueAmount: 1500000,
    daysOverdue: 45,
    lastPaymentDate: new Date('2024-11-20'),
    oldestInvoiceDate: new Date('2024-11-15'),
  },
  {
    id: '2',
    customerName: 'Trần Thị B',
    phone: '0987654321',
    email: 'tranthib@example.com',
    totalDebt: 1800000,
    overdueAmount: 1800000,
    daysOverdue: 60,
    lastPaymentDate: null,
    oldestInvoiceDate: new Date('2024-11-01'),
  },
  {
    id: '3',
    customerName: 'Lê Văn C',
    phone: '0901234567',
    email: 'levanc@example.com',
    totalDebt: 3200000,
    overdueAmount: 800000,
    daysOverdue: 15,
    lastPaymentDate: new Date('2024-12-20'),
    oldestInvoiceDate: new Date('2024-12-15'),
  },
  {
    id: '4',
    customerName: 'Phạm Thị D',
    phone: '0909876543',
    email: 'phamthid@example.com',
    totalDebt: 1200000,
    overdueAmount: 1200000,
    daysOverdue: 90,
    lastPaymentDate: new Date('2024-08-10'),
    oldestInvoiceDate: new Date('2024-10-01'),
  },
];

interface AgingBucket {
  label: string;
  range: string;
  amount: number;
  count: number;
  color: string;
}

const DebtManagement: React.FC = () => {
  const [debtors] = useState<Debtor[]>(mockDebtors);
  const [searchTerm, setSearchTerm] = useState('');
  const [overdueFilter, setOverdueFilter] = useState<string>('all');
  const [minAmount, setMinAmount] = useState<string>('');
  const [maxAmount, setMaxAmount] = useState<string>('');
  const [reminderDialogOpen, setReminderDialogOpen] = useState(false);
  const [paymentPlanDialogOpen, setPaymentPlanDialogOpen] = useState(false);
  const [selectedDebtor, setSelectedDebtor] = useState<Debtor | null>(null);
  const [reminderMethod, setReminderMethod] = useState<'email' | 'sms'>('email');

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  };

  const formatDate = (date: Date | null) => {
    if (!date) return 'Chưa có';
    return new Intl.DateFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(date);
  };

  const handleSendReminder = (debtor: Debtor) => {
    setSelectedDebtor(debtor);
    setReminderDialogOpen(true);
  };

  const handleConfirmReminder = () => {
    console.log('Send reminder to:', selectedDebtor, 'via', reminderMethod);
    setReminderDialogOpen(false);
    setSelectedDebtor(null);
  };

  const handlePaymentPlan = (debtor: Debtor) => {
    setSelectedDebtor(debtor);
    setPaymentPlanDialogOpen(true);
  };

  const handleViewHistory = (debtor: Debtor) => {
    console.log('View history for:', debtor);
  };

  const filteredDebtors = debtors.filter((debtor) => {
    const matchesSearch =
      debtor.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      debtor.phone.includes(searchTerm);
    const matchesOverdue =
      overdueFilter === 'all' ||
      (overdueFilter === 'overdue' && debtor.daysOverdue > 0);
    const matchesAmount =
      (!minAmount || debtor.totalDebt >= parseFloat(minAmount)) &&
      (!maxAmount || debtor.totalDebt <= parseFloat(maxAmount));
    return matchesSearch && matchesOverdue && matchesAmount;
  });

  const totalDebt = filteredDebtors.reduce((sum, debtor) => sum + debtor.totalDebt, 0);
  const totalOverdue = filteredDebtors.reduce((sum, debtor) => sum + debtor.overdueAmount, 0);
  const debtorCount = filteredDebtors.length;
  const paidAmount = 12500000; // Mock data
  const collectionRate = ((paidAmount / (totalDebt + paidAmount)) * 100).toFixed(1);

  // Calculate aging buckets
  const agingBuckets: AgingBucket[] = [
    {
      label: '0-30 ngày',
      range: '0-30',
      amount: 0,
      count: 0,
      color: '#4caf50',
    },
    {
      label: '31-60 ngày',
      range: '31-60',
      amount: 0,
      count: 0,
      color: '#ff9800',
    },
    {
      label: '61-90 ngày',
      range: '61-90',
      amount: 0,
      count: 0,
      color: '#f44336',
    },
    {
      label: '>90 ngày',
      range: '90+',
      amount: 0,
      count: 0,
      color: '#9c27b0',
    },
  ];

  filteredDebtors.forEach((debtor) => {
    if (debtor.daysOverdue <= 30) {
      agingBuckets[0].amount += debtor.overdueAmount;
      agingBuckets[0].count += 1;
    } else if (debtor.daysOverdue <= 60) {
      agingBuckets[1].amount += debtor.overdueAmount;
      agingBuckets[1].count += 1;
    } else if (debtor.daysOverdue <= 90) {
      agingBuckets[2].amount += debtor.overdueAmount;
      agingBuckets[2].count += 1;
    } else {
      agingBuckets[3].amount += debtor.overdueAmount;
      agingBuckets[3].count += 1;
    }
  });

  const getDaysOverdueColor = (days: number) => {
    if (days <= 30) return 'success';
    if (days <= 60) return 'warning';
    return 'error';
  };

  return (
    <MainLayout>
      <PageHeader
        title="Quản lý Công nợ"
        subtitle="Theo dõi và quản lý công nợ khách hàng"
      />

      {/* Statistics Cards */}
      <Box sx={{ mb: 3 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Box>
                    <Typography color="textSecondary" gutterBottom variant="body2">
                      Tổng công nợ
                    </Typography>
                    <Typography variant="h5" color="error.main">
                      {formatCurrency(totalDebt)}
                    </Typography>
                  </Box>
                  <WarningIcon sx={{ fontSize: 40, color: 'error.light' }} />
                </Stack>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Box>
                    <Typography color="textSecondary" gutterBottom variant="body2">
                      Nợ quá hạn
                    </Typography>
                    <Typography variant="h5" color="warning.main">
                      {formatCurrency(totalOverdue)}
                    </Typography>
                  </Box>
                  <TrendingUpIcon sx={{ fontSize: 40, color: 'warning.light' }} />
                </Stack>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Box>
                    <Typography color="textSecondary" gutterBottom variant="body2">
                      Số khách hàng nợ
                    </Typography>
                    <Typography variant="h5">{debtorCount}</Typography>
                  </Box>
                  <HistoryIcon sx={{ fontSize: 40, color: 'info.light' }} />
                </Stack>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Box>
                    <Typography color="textSecondary" gutterBottom variant="body2">
                      Tỷ lệ thu hồi
                    </Typography>
                    <Typography variant="h5" color="success.main">
                      {collectionRate}%
                    </Typography>
                  </Box>
                  <TrendingUpIcon sx={{ fontSize: 40, color: 'success.light' }} />
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>

      {/* Aging Report */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Báo cáo công nợ theo tuổi nợ
        </Typography>
        <Grid container spacing={2}>
          {agingBuckets.map((bucket) => (
            <Grid item xs={12} sm={6} md={3} key={bucket.label}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="body2" color="textSecondary" gutterBottom>
                    {bucket.label}
                  </Typography>
                  <Typography variant="h6" sx={{ color: bucket.color }}>
                    {formatCurrency(bucket.amount)}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    {bucket.count} khách hàng
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Paper>

      {/* Filters */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              size="small"
              placeholder="Tìm theo tên hoặc số điện thoại..."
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
          <Grid item xs={12} sm={6} md={2}>
            <TextField
              fullWidth
              select
              size="small"
              label="Trạng thái"
              value={overdueFilter}
              onChange={(e) => setOverdueFilter(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <FilterIcon />
                  </InputAdornment>
                ),
              }}
            >
              <MenuItem value="all">Tất cả</MenuItem>
              <MenuItem value="overdue">Chỉ quá hạn</MenuItem>
            </TextField>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              size="small"
              type="number"
              label="Số tiền từ"
              value={minAmount}
              onChange={(e) => setMinAmount(e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              size="small"
              type="number"
              label="Số tiền đến"
              value={maxAmount}
              onChange={(e) => setMaxAmount(e.target.value)}
            />
          </Grid>
        </Grid>
      </Paper>

      {/* Debtor List */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Khách hàng</TableCell>
              <TableCell>Liên hệ</TableCell>
              <TableCell align="right">Tổng nợ</TableCell>
              <TableCell align="right">Nợ quá hạn</TableCell>
              <TableCell align="center">Số ngày quá hạn</TableCell>
              <TableCell>Thanh toán gần nhất</TableCell>
              <TableCell align="center">Thao tác</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredDebtors.map((debtor) => (
              <TableRow key={debtor.id} hover>
                <TableCell>
                  <Typography variant="body2" fontWeight="medium">
                    {debtor.customerName}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{debtor.phone}</Typography>
                  <Typography variant="caption" color="textSecondary">
                    {debtor.email}
                  </Typography>
                </TableCell>
                <TableCell align="right">
                  <Typography variant="body2" fontWeight="bold" color="error.main">
                    {formatCurrency(debtor.totalDebt)}
                  </Typography>
                </TableCell>
                <TableCell align="right">
                  <Typography variant="body2" color="warning.main">
                    {formatCurrency(debtor.overdueAmount)}
                  </Typography>
                </TableCell>
                <TableCell align="center">
                  {debtor.daysOverdue > 0 ? (
                    <Chip
                      label={`${debtor.daysOverdue} ngày`}
                      color={getDaysOverdueColor(debtor.daysOverdue)}
                      size="small"
                    />
                  ) : (
                    <Typography variant="body2" color="textSecondary">
                      -
                    </Typography>
                  )}
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{formatDate(debtor.lastPaymentDate)}</Typography>
                </TableCell>
                <TableCell align="center">
                  <Stack direction="row" spacing={0.5} justifyContent="center">
                    <Tooltip title="Gửi nhắc nhở">
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => handleSendReminder(debtor)}
                      >
                        <SendIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Lịch thanh toán">
                      <IconButton
                        size="small"
                        color="info"
                        onClick={() => handlePaymentPlan(debtor)}
                      >
                        <ScheduleIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Lịch sử">
                      <IconButton
                        size="small"
                        color="default"
                        onClick={() => handleViewHistory(debtor)}
                      >
                        <HistoryIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Send Reminder Dialog */}
      <Dialog
        open={reminderDialogOpen}
        onClose={() => setReminderDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Gửi nhắc nhở thanh toán</DialogTitle>
        <DialogContent>
          {selectedDebtor && (
            <>
              <Alert severity="info" sx={{ mb: 2 }}>
                Khách hàng: <strong>{selectedDebtor.customerName}</strong>
                <br />
                Tổng nợ: <strong>{formatCurrency(selectedDebtor.totalDebt)}</strong>
                <br />
                Quá hạn: <strong>{selectedDebtor.daysOverdue} ngày</strong>
              </Alert>
              <FormControl component="fieldset">
                <FormLabel component="legend">Phương thức gửi</FormLabel>
                <RadioGroup
                  value={reminderMethod}
                  onChange={(e) => setReminderMethod(e.target.value as 'email' | 'sms')}
                >
                  <FormControlLabel
                    value="email"
                    control={<Radio />}
                    label={
                      <Stack direction="row" spacing={1} alignItems="center">
                        <EmailIcon />
                        <Typography>Email ({selectedDebtor.email})</Typography>
                      </Stack>
                    }
                  />
                  <FormControlLabel
                    value="sms"
                    control={<Radio />}
                    label={
                      <Stack direction="row" spacing={1} alignItems="center">
                        <SmsIcon />
                        <Typography>SMS ({selectedDebtor.phone})</Typography>
                      </Stack>
                    }
                  />
                </RadioGroup>
              </FormControl>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Nội dung nhắc nhở"
                defaultValue={`Kính gửi ${selectedDebtor.customerName},\n\nQuý khách hiện còn nợ ${formatCurrency(selectedDebtor.totalDebt)} đã quá hạn ${selectedDebtor.daysOverdue} ngày. Vui lòng thanh toán trong thời gian sớm nhất.\n\nTrân trọng,\nCụm Sân 911SD`}
                sx={{ mt: 2 }}
              />
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReminderDialogOpen(false)}>Hủy</Button>
          <Button onClick={handleConfirmReminder} variant="contained" startIcon={<SendIcon />}>
            Gửi nhắc nhở
          </Button>
        </DialogActions>
      </Dialog>

      {/* Payment Plan Dialog */}
      <Dialog
        open={paymentPlanDialogOpen}
        onClose={() => setPaymentPlanDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Lập kế hoạch thanh toán</DialogTitle>
        <DialogContent>
          {selectedDebtor && (
            <>
              <Alert severity="info" sx={{ mb: 2 }}>
                Khách hàng: <strong>{selectedDebtor.customerName}</strong>
                <br />
                Tổng nợ: <strong>{formatCurrency(selectedDebtor.totalDebt)}</strong>
              </Alert>
              <TextField
                fullWidth
                type="number"
                label="Số kỳ thanh toán"
                defaultValue={3}
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                type="number"
                label="Số tiền mỗi kỳ"
                defaultValue={(selectedDebtor.totalDebt / 3).toFixed(0)}
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                type="date"
                label="Ngày thanh toán đầu tiên"
                InputLabelProps={{ shrink: true }}
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Ghi chú"
                placeholder="Nhập ghi chú về kế hoạch thanh toán..."
              />
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPaymentPlanDialogOpen(false)}>Hủy</Button>
          <Button
            onClick={() => {
              console.log('Create payment plan for:', selectedDebtor);
              setPaymentPlanDialogOpen(false);
            }}
            variant="contained"
          >
            Tạo kế hoạch
          </Button>
        </DialogActions>
      </Dialog>
    </MainLayout>
  );
};

export default DebtManagement;

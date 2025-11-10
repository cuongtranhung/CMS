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
  Menu,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Visibility as ViewIcon,
  Print as PrintIcon,
  Email as EmailIcon,
  Download as DownloadIcon,
  MoreVert as MoreIcon,
  GetApp as ExportIcon,
  PictureAsPdf as PdfIcon,
  Description as ExcelIcon,
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import MainLayout from '../../components/Layout/MainLayout';
import PageHeader from '../../components/Common/PageHeader';

interface Invoice {
  id: string;
  invoiceNumber: string;
  customerName: string;
  customerId: string;
  issueDate: Date;
  dueDate: Date;
  totalAmount: number;
  paidAmount: number;
  status: 'paid' | 'unpaid' | 'partial' | 'overdue';
}

const mockInvoices: Invoice[] = [
  {
    id: '1',
    invoiceNumber: 'INV-2025-001',
    customerName: 'Nguyễn Văn A',
    customerId: 'CUST001',
    issueDate: new Date('2025-01-15'),
    dueDate: new Date('2025-01-30'),
    totalAmount: 2500000,
    paidAmount: 2500000,
    status: 'paid',
  },
  {
    id: '2',
    invoiceNumber: 'INV-2025-002',
    customerName: 'Trần Thị B',
    customerId: 'CUST002',
    issueDate: new Date('2025-01-20'),
    dueDate: new Date('2025-02-05'),
    totalAmount: 1800000,
    paidAmount: 0,
    status: 'unpaid',
  },
  {
    id: '3',
    invoiceNumber: 'INV-2025-003',
    customerName: 'Lê Văn C',
    customerId: 'CUST003',
    issueDate: new Date('2025-01-10'),
    dueDate: new Date('2025-01-25'),
    totalAmount: 3200000,
    paidAmount: 1500000,
    status: 'partial',
  },
  {
    id: '4',
    invoiceNumber: 'INV-2025-004',
    customerName: 'Phạm Thị D',
    customerId: 'CUST004',
    issueDate: new Date('2024-12-20'),
    dueDate: new Date('2025-01-05'),
    totalAmount: 1500000,
    paidAmount: 0,
    status: 'overdue',
  },
];

const InvoiceList: React.FC = () => {
  const [invoices] = useState<Invoice[]>(mockInvoices);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, invoice: Invoice) => {
    setAnchorEl(event.currentTarget);
    setSelectedInvoice(invoice);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedInvoice(null);
  };

  const handleViewInvoice = (invoice: Invoice) => {
    console.log('View invoice:', invoice);
    // Navigate to invoice detail page
  };

  const handlePrintInvoice = (invoice: Invoice) => {
    console.log('Print invoice:', invoice);
    handleMenuClose();
  };

  const handleSendEmail = (invoice: Invoice) => {
    console.log('Send email:', invoice);
    handleMenuClose();
  };

  const handleExport = (format: 'excel' | 'pdf') => {
    console.log('Export to:', format);
  };

  const getStatusColor = (status: Invoice['status']) => {
    switch (status) {
      case 'paid':
        return 'success';
      case 'unpaid':
        return 'error';
      case 'partial':
        return 'warning';
      case 'overdue':
        return 'error';
      default:
        return 'default';
    }
  };

  const getStatusLabel = (status: Invoice['status']) => {
    switch (status) {
      case 'paid':
        return 'Đã thanh toán';
      case 'unpaid':
        return 'Chưa thanh toán';
      case 'partial':
        return 'Thanh toán một phần';
      case 'overdue':
        return 'Quá hạn';
      default:
        return status;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(date);
  };

  const filteredInvoices = invoices.filter((invoice) => {
    const matchesSearch =
      invoice.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.customerName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || invoice.status === statusFilter;
    const matchesDateRange =
      (!startDate || invoice.issueDate >= startDate) &&
      (!endDate || invoice.issueDate <= endDate);
    return matchesSearch && matchesStatus && matchesDateRange;
  });

  const totalInvoices = filteredInvoices.length;
  const paidInvoices = filteredInvoices.filter((inv) => inv.status === 'paid').length;
  const paidPercentage = totalInvoices > 0 ? ((paidInvoices / totalInvoices) * 100).toFixed(1) : '0';
  const outstandingAmount = filteredInvoices.reduce((sum, inv) => {
    if (inv.status !== 'paid') {
      return sum + (inv.totalAmount - inv.paidAmount);
    }
    return sum;
  }, 0);

  return (
    <MainLayout>
      <PageHeader
        title="Quản lý Hóa đơn"
        subtitle="Quản lý và theo dõi hóa đơn thanh toán"
        action={
          <Button variant="contained" startIcon={<AddIcon />} color="primary">
            Tạo hóa đơn mới
          </Button>
        }
      />

      <Box sx={{ mb: 3 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom variant="body2">
                  Tổng hóa đơn
                </Typography>
                <Typography variant="h4">{totalInvoices}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom variant="body2">
                  Tỷ lệ thanh toán
                </Typography>
                <Typography variant="h4" color="success.main">
                  {paidPercentage}%
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom variant="body2">
                  Doanh thu
                </Typography>
                <Typography variant="h5">
                  {formatCurrency(filteredInvoices.reduce((sum, inv) => sum + inv.paidAmount, 0))}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom variant="body2">
                  Còn phải thu
                </Typography>
                <Typography variant="h5" color="error.main">
                  {formatCurrency(outstandingAmount)}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              size="small"
              placeholder="Tìm theo số hóa đơn hoặc tên khách hàng..."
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
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <FilterIcon />
                  </InputAdornment>
                ),
              }}
            >
              <MenuItem value="all">Tất cả</MenuItem>
              <MenuItem value="paid">Đã thanh toán</MenuItem>
              <MenuItem value="unpaid">Chưa thanh toán</MenuItem>
              <MenuItem value="partial">Thanh toán một phần</MenuItem>
              <MenuItem value="overdue">Quá hạn</MenuItem>
            </TextField>
          </Grid>
          <Grid item xs={12} sm={6} md={2}>
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <DatePicker
                label="Từ ngày"
                value={startDate}
                onChange={(newValue) => setStartDate(newValue)}
                slotProps={{
                  textField: {
                    size: 'small',
                    fullWidth: true,
                  },
                }}
              />
            </LocalizationProvider>
          </Grid>
          <Grid item xs={12} sm={6} md={2}>
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <DatePicker
                label="Đến ngày"
                value={endDate}
                onChange={(newValue) => setEndDate(newValue)}
                slotProps={{
                  textField: {
                    size: 'small',
                    fullWidth: true,
                  },
                }}
              />
            </LocalizationProvider>
          </Grid>
          <Grid item xs={12} sm={6} md={2}>
            <Stack direction="row" spacing={1}>
              <Tooltip title="Xuất Excel">
                <IconButton
                  color="primary"
                  onClick={() => handleExport('excel')}
                  sx={{ border: 1, borderColor: 'divider' }}
                >
                  <ExcelIcon />
                </IconButton>
              </Tooltip>
              <Tooltip title="Xuất PDF">
                <IconButton
                  color="error"
                  onClick={() => handleExport('pdf')}
                  sx={{ border: 1, borderColor: 'divider' }}
                >
                  <PdfIcon />
                </IconButton>
              </Tooltip>
            </Stack>
          </Grid>
        </Grid>
      </Paper>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Số hóa đơn</TableCell>
              <TableCell>Khách hàng</TableCell>
              <TableCell>Ngày phát hành</TableCell>
              <TableCell>Ngày đến hạn</TableCell>
              <TableCell align="right">Tổng tiền</TableCell>
              <TableCell align="right">Đã thanh toán</TableCell>
              <TableCell>Trạng thái</TableCell>
              <TableCell align="center">Thao tác</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredInvoices.map((invoice) => (
              <TableRow key={invoice.id} hover>
                <TableCell>
                  <Typography variant="body2" fontWeight="medium">
                    {invoice.invoiceNumber}
                  </Typography>
                </TableCell>
                <TableCell>{invoice.customerName}</TableCell>
                <TableCell>{formatDate(invoice.issueDate)}</TableCell>
                <TableCell>{formatDate(invoice.dueDate)}</TableCell>
                <TableCell align="right">{formatCurrency(invoice.totalAmount)}</TableCell>
                <TableCell align="right">{formatCurrency(invoice.paidAmount)}</TableCell>
                <TableCell>
                  <Chip
                    label={getStatusLabel(invoice.status)}
                    color={getStatusColor(invoice.status)}
                    size="small"
                  />
                </TableCell>
                <TableCell align="center">
                  <Stack direction="row" spacing={0.5} justifyContent="center">
                    <Tooltip title="Xem chi tiết">
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => handleViewInvoice(invoice)}
                      >
                        <ViewIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="In hóa đơn">
                      <IconButton
                        size="small"
                        color="default"
                        onClick={() => handlePrintInvoice(invoice)}
                      >
                        <PrintIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Gửi email">
                      <IconButton
                        size="small"
                        color="info"
                        onClick={() => handleSendEmail(invoice)}
                      >
                        <EmailIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <IconButton
                      size="small"
                      onClick={(e) => handleMenuOpen(e, invoice)}
                    >
                      <MoreIcon fontSize="small" />
                    </IconButton>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => selectedInvoice && handleViewInvoice(selectedInvoice)}>
          <ListItemIcon>
            <ViewIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Xem chi tiết</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => selectedInvoice && handlePrintInvoice(selectedInvoice)}>
          <ListItemIcon>
            <PrintIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>In hóa đơn</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => selectedInvoice && handleSendEmail(selectedInvoice)}>
          <ListItemIcon>
            <EmailIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Gửi email</ListItemText>
        </MenuItem>
        <MenuItem onClick={handleMenuClose}>
          <ListItemIcon>
            <DownloadIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Tải xuống PDF</ListItemText>
        </MenuItem>
      </Menu>
    </MainLayout>
  );
};

export default InvoiceList;

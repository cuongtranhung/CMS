import React, { useState, useRef } from 'react';
import {
  Box,
  Paper,
  Button,
  Typography,
  Grid,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Stack,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from '@mui/material';
import {
  Print as PrintIcon,
  Download as DownloadIcon,
  Email as EmailIcon,
  CheckCircle as CheckIcon,
  ArrowBack as BackIcon,
} from '@mui/icons-material';
import { useReactToPrint } from 'react-to-print';
import MainLayout from '../../components/Layout/MainLayout';
import PageHeader from '../../components/Common/PageHeader';

interface InvoiceLineItem {
  id: string;
  description: string;
  courtName: string;
  date: Date;
  startTime: string;
  endTime: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}

interface InvoiceData {
  invoiceNumber: string;
  issueDate: Date;
  dueDate: Date;
  status: 'paid' | 'unpaid' | 'partial' | 'overdue';
  customer: {
    name: string;
    phone: string;
    email: string;
    address: string;
  };
  venue: {
    name: string;
    address: string;
    phone: string;
    email: string;
    taxCode: string;
  };
  items: InvoiceLineItem[];
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  total: number;
  paidAmount: number;
  notes: string;
  paymentMethod?: string;
  paymentDate?: Date;
}

const mockInvoice: InvoiceData = {
  invoiceNumber: 'INV-2025-001',
  issueDate: new Date('2025-01-15'),
  dueDate: new Date('2025-01-30'),
  status: 'paid',
  customer: {
    name: 'Nguyễn Văn A',
    phone: '0912345678',
    email: 'nguyenvana@example.com',
    address: '123 Đường ABC, Quận 1, TP. Hồ Chí Minh',
  },
  venue: {
    name: 'Cụm Sân Pickleball 911SD',
    address: '456 Đường XYZ, Quận 2, TP. Hồ Chí Minh',
    phone: '0987654321',
    email: 'info@911sd.vn',
    taxCode: '0123456789',
  },
  items: [
    {
      id: '1',
      description: 'Thuê sân Pickleball',
      courtName: 'Sân A1',
      date: new Date('2025-01-10'),
      startTime: '08:00',
      endTime: '10:00',
      quantity: 2,
      unitPrice: 150000,
      amount: 300000,
    },
    {
      id: '2',
      description: 'Thuê sân Pickleball',
      courtName: 'Sân A2',
      date: new Date('2025-01-12'),
      startTime: '14:00',
      endTime: '16:00',
      quantity: 2,
      unitPrice: 150000,
      amount: 300000,
    },
    {
      id: '3',
      description: 'Thuê sân Tennis',
      courtName: 'Sân B1',
      date: new Date('2025-01-14'),
      startTime: '18:00',
      endTime: '20:00',
      quantity: 2,
      unitPrice: 200000,
      amount: 400000,
    },
  ],
  subtotal: 1000000,
  taxRate: 0,
  taxAmount: 0,
  total: 1000000,
  paidAmount: 1000000,
  notes: 'Cảm ơn quý khách đã sử dụng dịch vụ!',
  paymentMethod: 'Chuyển khoản',
  paymentDate: new Date('2025-01-15'),
};

const InvoiceDetail: React.FC = () => {
  const [invoice] = useState<InvoiceData>(mockInvoice);
  const [emailDialogOpen, setEmailDialogOpen] = useState(false);
  const [emailAddress, setEmailAddress] = useState(invoice.customer.email);
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    content: () => printRef.current,
    documentTitle: invoice.invoiceNumber,
  });

  const handleDownloadPDF = () => {
    console.log('Download PDF');
  };

  const handleSendEmail = () => {
    console.log('Send email to:', emailAddress);
    setEmailDialogOpen(false);
  };

  const handleMarkAsPaid = () => {
    console.log('Mark as paid');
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

  const getStatusColor = (status: InvoiceData['status']) => {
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

  const getStatusLabel = (status: InvoiceData['status']) => {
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

  return (
    <MainLayout>
      <PageHeader
        title="Chi tiết Hóa đơn"
        subtitle={invoice.invoiceNumber}
        action={
          <Stack direction="row" spacing={2}>
            <Button startIcon={<BackIcon />} onClick={() => window.history.back()}>
              Quay lại
            </Button>
            <Button
              variant="outlined"
              startIcon={<PrintIcon />}
              onClick={handlePrint}
            >
              In hóa đơn
            </Button>
            <Button
              variant="outlined"
              startIcon={<DownloadIcon />}
              onClick={handleDownloadPDF}
            >
              Tải PDF
            </Button>
            <Button
              variant="outlined"
              startIcon={<EmailIcon />}
              onClick={() => setEmailDialogOpen(true)}
            >
              Gửi email
            </Button>
            {invoice.status !== 'paid' && (
              <Button
                variant="contained"
                startIcon={<CheckIcon />}
                color="success"
                onClick={handleMarkAsPaid}
              >
                Đánh dấu đã thanh toán
              </Button>
            )}
          </Stack>
        }
      />

      <Paper ref={printRef} sx={{ p: 4 }}>
        {/* Invoice Header */}
        <Box sx={{ mb: 4, textAlign: 'center' }}>
          <Typography variant="h3" fontWeight="bold" gutterBottom>
            HÓA ĐƠN
          </Typography>
          <Typography variant="h6" color="textSecondary">
            {invoice.invoiceNumber}
          </Typography>
          <Box sx={{ mt: 2 }}>
            <Chip
              label={getStatusLabel(invoice.status)}
              color={getStatusColor(invoice.status)}
              size="medium"
            />
          </Box>
        </Box>

        <Grid container spacing={4} sx={{ mb: 4 }}>
          {/* Bill From */}
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="textSecondary" gutterBottom>
              Từ
            </Typography>
            <Typography variant="h6" fontWeight="bold" gutterBottom>
              {invoice.venue.name}
            </Typography>
            <Typography variant="body2">{invoice.venue.address}</Typography>
            <Typography variant="body2">Điện thoại: {invoice.venue.phone}</Typography>
            <Typography variant="body2">Email: {invoice.venue.email}</Typography>
            <Typography variant="body2">Mã số thuế: {invoice.venue.taxCode}</Typography>
          </Grid>

          {/* Bill To */}
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="textSecondary" gutterBottom>
              Đến
            </Typography>
            <Typography variant="h6" fontWeight="bold" gutterBottom>
              {invoice.customer.name}
            </Typography>
            <Typography variant="body2">{invoice.customer.address}</Typography>
            <Typography variant="body2">Điện thoại: {invoice.customer.phone}</Typography>
            <Typography variant="body2">Email: {invoice.customer.email}</Typography>
          </Grid>
        </Grid>

        <Grid container spacing={2} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="textSecondary">
              Ngày phát hành
            </Typography>
            <Typography variant="body1" fontWeight="medium">
              {formatDate(invoice.issueDate)}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="textSecondary">
              Ngày đến hạn
            </Typography>
            <Typography variant="body1" fontWeight="medium">
              {formatDate(invoice.dueDate)}
            </Typography>
          </Grid>
        </Grid>

        <Divider sx={{ my: 3 }} />

        {/* Line Items */}
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Mô tả</TableCell>
                <TableCell>Sân</TableCell>
                <TableCell>Ngày</TableCell>
                <TableCell>Thời gian</TableCell>
                <TableCell align="center">Số giờ</TableCell>
                <TableCell align="right">Đơn giá</TableCell>
                <TableCell align="right">Thành tiền</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {invoice.items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{item.description}</TableCell>
                  <TableCell>{item.courtName}</TableCell>
                  <TableCell>{formatDate(item.date)}</TableCell>
                  <TableCell>
                    {item.startTime} - {item.endTime}
                  </TableCell>
                  <TableCell align="center">{item.quantity}</TableCell>
                  <TableCell align="right">{formatCurrency(item.unitPrice)}</TableCell>
                  <TableCell align="right">{formatCurrency(item.amount)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        <Divider sx={{ my: 3 }} />

        {/* Totals */}
        <Grid container justifyContent="flex-end">
          <Grid item xs={12} sm={6} md={4}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body1">Tạm tính:</Typography>
              <Typography variant="body1">{formatCurrency(invoice.subtotal)}</Typography>
            </Box>
            {invoice.taxRate > 0 && (
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body1">VAT ({invoice.taxRate * 100}%):</Typography>
                <Typography variant="body1">{formatCurrency(invoice.taxAmount)}</Typography>
              </Box>
            )}
            <Divider sx={{ my: 2 }} />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6" fontWeight="bold">
                Tổng cộng:
              </Typography>
              <Typography variant="h6" fontWeight="bold" color="primary">
                {formatCurrency(invoice.total)}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body1">Đã thanh toán:</Typography>
              <Typography variant="body1" color="success.main">
                {formatCurrency(invoice.paidAmount)}
              </Typography>
            </Box>
            {invoice.total - invoice.paidAmount > 0 && (
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body1" fontWeight="bold">
                  Còn lại:
                </Typography>
                <Typography variant="body1" fontWeight="bold" color="error.main">
                  {formatCurrency(invoice.total - invoice.paidAmount)}
                </Typography>
              </Box>
            )}
          </Grid>
        </Grid>

        {/* Payment Information */}
        {invoice.status === 'paid' && invoice.paymentDate && (
          <>
            <Divider sx={{ my: 3 }} />
            <Box sx={{ bgcolor: 'success.light', p: 2, borderRadius: 1 }}>
              <Typography variant="subtitle2" gutterBottom>
                Thông tin thanh toán
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="textSecondary">
                    Phương thức
                  </Typography>
                  <Typography variant="body1" fontWeight="medium">
                    {invoice.paymentMethod}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="textSecondary">
                    Ngày thanh toán
                  </Typography>
                  <Typography variant="body1" fontWeight="medium">
                    {formatDate(invoice.paymentDate)}
                  </Typography>
                </Grid>
              </Grid>
            </Box>
          </>
        )}

        {/* Notes */}
        {invoice.notes && (
          <>
            <Divider sx={{ my: 3 }} />
            <Box>
              <Typography variant="subtitle2" gutterBottom>
                Ghi chú
              </Typography>
              <Typography variant="body2" color="textSecondary">
                {invoice.notes}
              </Typography>
            </Box>
          </>
        )}

        {/* Footer */}
        <Box sx={{ mt: 6, textAlign: 'center', color: 'textSecondary' }}>
          <Typography variant="body2">
            Cảm ơn quý khách đã sử dụng dịch vụ của chúng tôi!
          </Typography>
        </Box>
      </Paper>

      {/* Email Dialog */}
      <Dialog open={emailDialogOpen} onClose={() => setEmailDialogOpen(false)}>
        <DialogTitle>Gửi hóa đơn qua Email</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Địa chỉ Email"
            type="email"
            fullWidth
            value={emailAddress}
            onChange={(e) => setEmailAddress(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEmailDialogOpen(false)}>Hủy</Button>
          <Button onClick={handleSendEmail} variant="contained">
            Gửi
          </Button>
        </DialogActions>
      </Dialog>
    </MainLayout>
  );
};

export default InvoiceDetail;

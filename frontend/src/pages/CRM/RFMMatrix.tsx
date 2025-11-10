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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Chip,
  Avatar,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Close as CloseIcon,
  TrendingUp as TrendingUpIcon,
  Info as InfoIcon,
} from '@mui/icons-material';
import MainLayout from '../../components/Layout/MainLayout';
import PageHeader from '../../components/Common/PageHeader';
import { crmService } from '../../services/crmService';

interface RFMSegment {
  name: string;
  recency: 'high' | 'medium' | 'low';
  frequency: 'high' | 'medium' | 'low';
  monetary: 'high' | 'medium' | 'low';
  customerCount: number;
  totalRevenue: number;
  avgCLV: number;
  color: string;
  description: string;
  actionRecommendation: string;
}

interface Customer {
  id: string;
  name: string;
  avatar?: string;
  email: string;
  phone: string;
  recencyDays: number;
  frequency: number;
  monetary: number;
  rfmScore: string;
}

const RFM_SEGMENTS: RFMSegment[] = [
  // High Recency (gần đây)
  {
    name: 'Champions',
    recency: 'high',
    frequency: 'high',
    monetary: 'high',
    customerCount: 0,
    totalRevenue: 0,
    avgCLV: 0,
    color: '#2e7d32',
    description: 'Khách hàng tốt nhất - Mua nhiều, gần đây và chi tiêu cao',
    actionRecommendation: 'Chương trình VIP, ưu đãi độc quyền, early access',
  },
  {
    name: 'Loyal Customers',
    recency: 'high',
    frequency: 'high',
    monetary: 'medium',
    customerCount: 0,
    totalRevenue: 0,
    avgCLV: 0,
    color: '#388e3c',
    description: 'Khách hàng trung thành - Mua thường xuyên',
    actionRecommendation: 'Upsell, cross-sell, chương trình loyalty',
  },
  {
    name: 'Potential Loyalists',
    recency: 'high',
    frequency: 'medium',
    monetary: 'high',
    customerCount: 0,
    totalRevenue: 0,
    avgCLV: 0,
    color: '#66bb6a',
    description: 'KH tiềm năng - Mua gần đây, chi tiêu cao nhưng chưa thường xuyên',
    actionRecommendation: 'Tăng tần suất mua, membership program',
  },
  // Medium Recency
  {
    name: 'Recent Customers',
    recency: 'high',
    frequency: 'low',
    monetary: 'medium',
    customerCount: 0,
    totalRevenue: 0,
    avgCLV: 0,
    color: '#81c784',
    description: 'KH mới - Vừa mua gần đây',
    actionRecommendation: 'Onboarding, welcome offers, tăng engagement',
  },
  {
    name: 'Promising',
    recency: 'medium',
    frequency: 'medium',
    monetary: 'medium',
    customerCount: 0,
    totalRevenue: 0,
    avgCLV: 0,
    color: '#ffb74d',
    description: 'KH hứa hẹn - Cân bằng các chỉ số',
    actionRecommendation: 'Offer đặc biệt, tăng giá trị đơn hàng',
  },
  {
    name: 'Needs Attention',
    recency: 'medium',
    frequency: 'high',
    monetary: 'high',
    customerCount: 0,
    totalRevenue: 0,
    avgCLV: 0,
    color: '#ff9800',
    description: 'Cần chú ý - Từng rất tốt nhưng giảm hoạt động',
    actionRecommendation: 'Win-back campaigns, khảo sát feedback',
  },
  // Low Recency (lâu rồi)
  {
    name: 'At Risk',
    recency: 'low',
    frequency: 'high',
    monetary: 'high',
    customerCount: 0,
    totalRevenue: 0,
    avgCLV: 0,
    color: '#f57c00',
    description: 'Có nguy cơ - KH tốt nhưng lâu không mua',
    actionRecommendation: 'Reactivation campaigns, special discounts',
  },
  {
    name: "Can't Lose Them",
    recency: 'low',
    frequency: 'high',
    monetary: 'medium',
    customerCount: 0,
    totalRevenue: 0,
    avgCLV: 0,
    color: '#e64a19',
    description: 'Không thể mất - KH giá trị cao đang mất dần',
    actionRecommendation: 'Urgent retention, personal contact, win-back offers',
  },
  {
    name: 'Hibernating',
    recency: 'low',
    frequency: 'low',
    monetary: 'low',
    customerCount: 0,
    totalRevenue: 0,
    avgCLV: 0,
    color: '#d32f2f',
    description: 'Ngủ đông - Lâu không mua, giá trị thấp',
    actionRecommendation: 'Cost-effective reactivation, email campaigns',
  },
];

const RFMMatrix: React.FC = () => {
  const [segments, setSegments] = useState<RFMSegment[]>(RFM_SEGMENTS);
  const [selectedSegment, setSelectedSegment] = useState<RFMSegment | null>(null);
  const [segmentCustomers, setSegmentCustomers] = useState<Customer[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [infoDialogOpen, setInfoDialogOpen] = useState(false);

  useEffect(() => {
    loadRFMData();
  }, []);

  const loadRFMData = async () => {
    setLoading(true);
    try {
      const rfmData = await crmService.getRFMSegments();
      setSegments(rfmData);
    } catch (error) {
      console.error('Failed to load RFM data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSegmentClick = async (segment: RFMSegment) => {
    setSelectedSegment(segment);
    try {
      const customers = await crmService.getSegmentCustomers(segment.name);
      setSegmentCustomers(customers);
      setDialogOpen(true);
    } catch (error) {
      console.error('Failed to load segment customers:', error);
    }
  };

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
      maximumFractionDigits: 0,
    }).format(value);
  };

  const getSegmentByPosition = (recency: string, frequency: string): RFMSegment | undefined => {
    return segments.find(
      (s) => s.recency === recency && s.frequency === frequency
    );
  };

  const getTotalCustomers = () => segments.reduce((sum, s) => sum + s.customerCount, 0);
  const getTotalRevenue = () => segments.reduce((sum, s) => sum + s.totalRevenue, 0);

  return (
    <MainLayout>
      <PageHeader
        title="Ma trận RFM"
        subtitle="Phân đoạn khách hàng theo Recency, Frequency, Monetary"
        breadcrumbs={[
          { label: 'Trang chủ', path: '/' },
          { label: 'Quản lý Khách hàng', path: '/customers' },
          { label: 'Ma trận RFM' },
        ]}
        action={
          <Button
            variant="outlined"
            startIcon={<InfoIcon />}
            onClick={() => setInfoDialogOpen(true)}
          >
            Hướng dẫn RFM
          </Button>
        }
      />

      {/* Summary Stats */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Tổng khách hàng
              </Typography>
              <Typography variant="h4">{getTotalCustomers().toLocaleString()}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Tổng doanh thu
              </Typography>
              <Typography variant="h4">{formatCurrency(getTotalRevenue())}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                CLV trung bình
              </Typography>
              <Typography variant="h4">
                {formatCurrency(getTotalRevenue() / getTotalCustomers() || 0)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* RFM Matrix */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Ma trận RFM - Phân đoạn 9 nhóm khách hàng
          </Typography>
          <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
            Nhấp vào từng ô để xem danh sách khách hàng trong phân đoạn
          </Typography>

          <Box sx={{ overflowX: 'auto' }}>
            <Box sx={{ minWidth: 900 }}>
              {/* Header */}
              <Box sx={{ display: 'flex', mb: 1 }}>
                <Box sx={{ width: 150 }}></Box>
                <Box sx={{ flex: 1, textAlign: 'center' }}>
                  <Typography variant="subtitle2" fontWeight={600}>
                    FREQUENCY (Tần suất) →
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'flex' }}>
                {/* Y-axis label */}
                <Box
                  sx={{
                    width: 150,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Typography
                    variant="subtitle2"
                    fontWeight={600}
                    sx={{ transform: 'rotate(-90deg)', whiteSpace: 'nowrap' }}
                  >
                    RECENCY (Gần đây) ↓
                  </Typography>
                </Box>

                {/* Matrix Grid */}
                <Box sx={{ flex: 1 }}>
                  {/* High Recency Row */}
                  <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                    <Box sx={{ width: 80, display: 'flex', alignItems: 'center' }}>
                      <Typography variant="caption" fontWeight={600}>
                        Cao (Gần)
                      </Typography>
                    </Box>
                    {['high', 'medium', 'low'].map((freq) => {
                      const segment = getSegmentByPosition('high', freq as any);
                      return segment ? (
                        <Paper
                          key={`high-${freq}`}
                          sx={{
                            flex: 1,
                            p: 2,
                            bgcolor: segment.color,
                            color: 'white',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                            '&:hover': {
                              transform: 'scale(1.05)',
                              boxShadow: 4,
                            },
                          }}
                          onClick={() => handleSegmentClick(segment)}
                        >
                          <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                            {segment.name}
                          </Typography>
                          <Typography variant="h5" sx={{ my: 1 }}>
                            {segment.customerCount}
                          </Typography>
                          <Typography variant="caption">
                            {formatCurrency(segment.totalRevenue)}
                          </Typography>
                          <Typography variant="caption" display="block">
                            CLV: {formatCurrency(segment.avgCLV)}
                          </Typography>
                        </Paper>
                      ) : null;
                    })}
                  </Box>

                  {/* Medium Recency Row */}
                  <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                    <Box sx={{ width: 80, display: 'flex', alignItems: 'center' }}>
                      <Typography variant="caption" fontWeight={600}>
                        Trung bình
                      </Typography>
                    </Box>
                    {['high', 'medium', 'low'].map((freq) => {
                      const segment = getSegmentByPosition('medium', freq as any);
                      return segment ? (
                        <Paper
                          key={`medium-${freq}`}
                          sx={{
                            flex: 1,
                            p: 2,
                            bgcolor: segment.color,
                            color: 'white',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                            '&:hover': {
                              transform: 'scale(1.05)',
                              boxShadow: 4,
                            },
                          }}
                          onClick={() => handleSegmentClick(segment)}
                        >
                          <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                            {segment.name}
                          </Typography>
                          <Typography variant="h5" sx={{ my: 1 }}>
                            {segment.customerCount}
                          </Typography>
                          <Typography variant="caption">
                            {formatCurrency(segment.totalRevenue)}
                          </Typography>
                          <Typography variant="caption" display="block">
                            CLV: {formatCurrency(segment.avgCLV)}
                          </Typography>
                        </Paper>
                      ) : null;
                    })}
                  </Box>

                  {/* Low Recency Row */}
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Box sx={{ width: 80, display: 'flex', alignItems: 'center' }}>
                      <Typography variant="caption" fontWeight={600}>
                        Thấp (Lâu)
                      </Typography>
                    </Box>
                    {['high', 'medium', 'low'].map((freq) => {
                      const segment = getSegmentByPosition('low', freq as any);
                      return segment ? (
                        <Paper
                          key={`low-${freq}`}
                          sx={{
                            flex: 1,
                            p: 2,
                            bgcolor: segment.color,
                            color: 'white',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                            '&:hover': {
                              transform: 'scale(1.05)',
                              boxShadow: 4,
                            },
                          }}
                          onClick={() => handleSegmentClick(segment)}
                        >
                          <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                            {segment.name}
                          </Typography>
                          <Typography variant="h5" sx={{ my: 1 }}>
                            {segment.customerCount}
                          </Typography>
                          <Typography variant="caption">
                            {formatCurrency(segment.totalRevenue)}
                          </Typography>
                          <Typography variant="caption" display="block">
                            CLV: {formatCurrency(segment.avgCLV)}
                          </Typography>
                        </Paper>
                      ) : null;
                    })}
                  </Box>

                  {/* X-axis labels */}
                  <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                    <Box sx={{ width: 80 }}></Box>
                    <Box sx={{ flex: 1, textAlign: 'center' }}>
                      <Typography variant="caption" fontWeight={600}>
                        Cao
                      </Typography>
                    </Box>
                    <Box sx={{ flex: 1, textAlign: 'center' }}>
                      <Typography variant="caption" fontWeight={600}>
                        Trung bình
                      </Typography>
                    </Box>
                    <Box sx={{ flex: 1, textAlign: 'center' }}>
                      <Typography variant="caption" fontWeight={600}>
                        Thấp
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              </Box>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Segment Details Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box>
              <Typography variant="h6">{selectedSegment?.name}</Typography>
              <Typography variant="body2" color="textSecondary">
                {selectedSegment?.description}
              </Typography>
            </Box>
            <IconButton onClick={() => setDialogOpen(false)}>
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent dividers>
          {selectedSegment && (
            <>
              <Paper variant="outlined" sx={{ p: 2, mb: 3, bgcolor: 'info.lighter' }}>
                <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                  💡 Chiến lược hành động
                </Typography>
                <Typography variant="body2">{selectedSegment.actionRecommendation}</Typography>
              </Paper>

              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={4}>
                  <Paper variant="outlined" sx={{ p: 2 }}>
                    <Typography variant="caption" color="textSecondary">
                      Số khách hàng
                    </Typography>
                    <Typography variant="h5">{selectedSegment.customerCount}</Typography>
                  </Paper>
                </Grid>
                <Grid item xs={4}>
                  <Paper variant="outlined" sx={{ p: 2 }}>
                    <Typography variant="caption" color="textSecondary">
                      Tổng doanh thu
                    </Typography>
                    <Typography variant="h6">
                      {formatCurrency(selectedSegment.totalRevenue)}
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={4}>
                  <Paper variant="outlined" sx={{ p: 2 }}>
                    <Typography variant="caption" color="textSecondary">
                      CLV trung bình
                    </Typography>
                    <Typography variant="h6">
                      {formatCurrency(selectedSegment.avgCLV)}
                    </Typography>
                  </Paper>
                </Grid>
              </Grid>

              <TableContainer component={Paper} variant="outlined">
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Khách hàng</TableCell>
                      <TableCell align="right">Recency (ngày)</TableCell>
                      <TableCell align="right">Frequency</TableCell>
                      <TableCell align="right">Monetary</TableCell>
                      <TableCell>RFM Score</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {segmentCustomers.map((customer) => (
                      <TableRow key={customer.id}>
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
                                {customer.email}
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell align="right">{customer.recencyDays} ngày</TableCell>
                        <TableCell align="right">{customer.frequency} lần</TableCell>
                        <TableCell align="right">
                          {formatCurrency(customer.monetary)}
                        </TableCell>
                        <TableCell>
                          <Chip label={customer.rfmScore} size="small" color="primary" />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Đóng</Button>
          <Button variant="contained">Xuất danh sách</Button>
        </DialogActions>
      </Dialog>

      {/* RFM Info Dialog */}
      <Dialog
        open={infoDialogOpen}
        onClose={() => setInfoDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Hướng dẫn Ma trận RFM</DialogTitle>
        <DialogContent dividers>
          <Typography variant="h6" gutterBottom>
            RFM là gì?
          </Typography>
          <Typography variant="body2" paragraph>
            RFM (Recency, Frequency, Monetary) là phương pháp phân đoạn khách hàng dựa trên 3 chỉ số:
          </Typography>

          <Box sx={{ pl: 2, mb: 3 }}>
            <Typography variant="body2" paragraph>
              <strong>Recency (R)</strong> - Gần đây: Bao lâu kể từ lần mua cuối cùng?
              <br />
              • Cao: Mua trong 30 ngày gần đây
              <br />
              • Trung bình: Mua trong 30-90 ngày
              <br />• Thấp: Mua trên 90 ngày trước
            </Typography>

            <Typography variant="body2" paragraph>
              <strong>Frequency (F)</strong> - Tần suất: Mua bao nhiêu lần?
              <br />
              • Cao: ≥10 lần
              <br />
              • Trung bình: 5-9 lần
              <br />• Thấp: 1-4 lần
            </Typography>

            <Typography variant="body2" paragraph>
              <strong>Monetary (M)</strong> - Giá trị: Tổng chi tiêu bao nhiêu?
              <br />
              • Cao: ≥10 triệu VND
              <br />
              • Trung bình: 3-10 triệu VND
              <br />• Thấp: &lt;3 triệu VND
            </Typography>
          </Box>

          <Typography variant="h6" gutterBottom>
            Cách sử dụng Ma trận RFM
          </Typography>
          <Typography variant="body2" paragraph>
            1. <strong>Xác định phân đoạn</strong>: Nhấp vào từng ô để xem chi tiết khách hàng
          </Typography>
          <Typography variant="body2" paragraph>
            2. <strong>Ưu tiên hành động</strong>: Tập trung vào Champions, At Risk, và Can't Lose Them
          </Typography>
          <Typography variant="body2" paragraph>
            3. <strong>Chiến lược marketing</strong>: Áp dụng chiến lược phù hợp cho từng phân đoạn
          </Typography>
          <Typography variant="body2" paragraph>
            4. <strong>Theo dõi định kỳ</strong>: Cập nhật RFM hàng tháng để điều chỉnh chiến lược
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setInfoDialogOpen(false)}>Đóng</Button>
        </DialogActions>
      </Dialog>
    </MainLayout>
  );
};

export default RFMMatrix;

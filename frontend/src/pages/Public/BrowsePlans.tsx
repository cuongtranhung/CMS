import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Tabs,
  Tab,
  TextField,
  Paper,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Divider,
  InputAdornment,
  Alert,
} from '@mui/material';
import {
  CheckCircle,
  ExpandMore,
  Calculate,
  Star,
  LocalOffer,
  TrendingUp,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

interface Plan {
  id: string;
  name: string;
  type: 'hourly' | 'monthly' | 'annual' | 'corporate';
  price: number;
  duration: string;
  discountPercent: number;
  benefits: string[];
  isPopular?: boolean;
  isBestValue?: boolean;
  guestsAllowed: number;
  priorityBooking: boolean;
}

const MOCK_PLANS: Plan[] = [
  {
    id: '1',
    name: 'Gói theo giờ',
    type: 'hourly',
    price: 150000,
    duration: '1 giờ',
    discountPercent: 0,
    benefits: [
      'Sử dụng sân trong 1 giờ',
      'Không cần đặt trước',
      'Linh hoạt thời gian',
    ],
    guestsAllowed: 0,
    priorityBooking: false,
  },
  {
    id: '2',
    name: 'Gói 10 giờ',
    type: 'hourly',
    price: 1350000,
    duration: '10 giờ',
    discountPercent: 10,
    benefits: [
      'Tiết kiệm 10% so với giá lẻ',
      'Sử dụng trong 3 tháng',
      'Không giới hạn số lần chơi',
      'Chuyển nhượng được',
    ],
    guestsAllowed: 0,
    priorityBooking: false,
  },
  {
    id: '3',
    name: 'Gói Tháng Bronze',
    type: 'monthly',
    price: 2500000,
    duration: '1 tháng',
    discountPercent: 15,
    benefits: [
      'Chơi không giới hạn',
      'Ưu tiên đặt sân',
      '1 vé khách mời/tháng',
      'Giảm 10% đồ uống',
      'Thuê vợt miễn phí',
    ],
    isPopular: true,
    guestsAllowed: 1,
    priorityBooking: true,
  },
  {
    id: '4',
    name: 'Gói Tháng Silver',
    type: 'monthly',
    price: 3500000,
    duration: '1 tháng',
    discountPercent: 20,
    benefits: [
      'Chơi không giới hạn',
      'Đặt sân trước 2 tuần',
      '2 vé khách mời/tháng',
      'Giảm 15% đồ uống',
      'Thuê vợt + bóng miễn phí',
      '1 buổi tập với HLV/tháng',
    ],
    guestsAllowed: 2,
    priorityBooking: true,
  },
  {
    id: '5',
    name: 'Gói Năm Gold',
    type: 'annual',
    price: 24000000,
    duration: '12 tháng',
    discountPercent: 30,
    benefits: [
      'Chơi không giới hạn',
      'Đặt sân trước 1 tháng',
      '4 vé khách mời/tháng',
      'Giảm 20% đồ uống & thiết bị',
      'Thuê vợt + bóng miễn phí',
      '2 buổi tập với HLV/tháng',
      'Tham gia giải đấu miễn phí',
      'Đậu xe miễn phí',
    ],
    isBestValue: true,
    guestsAllowed: 4,
    priorityBooking: true,
  },
  {
    id: '6',
    name: 'Gói Năm Platinum',
    type: 'annual',
    price: 36000000,
    duration: '12 tháng',
    discountPercent: 40,
    benefits: [
      'Chọi không giới hạn',
      'Đặt sân VIP trước 2 tháng',
      '6 vé khách mời/tháng',
      'Giảm 30% tất cả dịch vụ',
      'Tặng bộ vợt + bóng cao cấp',
      '4 buổi tập với HLV/tháng',
      'Tham gia mọi giải đấu miễn phí',
      'Phòng thay đồ VIP',
      'Massage thư giãn sau trận',
    ],
    isBestValue: true,
    guestsAllowed: 6,
    priorityBooking: true,
  },
  {
    id: '7',
    name: 'Gói Doanh nghiệp 10',
    type: 'corporate',
    price: 20000000,
    duration: '12 tháng',
    discountPercent: 25,
    benefits: [
      '10 thẻ thành viên',
      'Chơi không giới hạn',
      'Đặt sân trước 1 tháng',
      'Tổ chức giải nội bộ miễn phí',
      'Báo cáo sử dụng hàng tháng',
      'Hỗ trợ quản lý team',
    ],
    guestsAllowed: 2,
    priorityBooking: true,
  },
  {
    id: '8',
    name: 'Gói Doanh nghiệp 20',
    type: 'corporate',
    price: 35000000,
    duration: '12 tháng',
    discountPercent: 35,
    benefits: [
      '20 thẻ thành viên',
      'Chơi không giới hạn',
      'Đặt sân trước 2 tháng',
      'Tổ chức giải nội bộ miễn phí',
      'HLV riêng cho team',
      'Báo cáo chi tiết',
      'Trang phục đồng phục',
    ],
    guestsAllowed: 3,
    priorityBooking: true,
  },
];

const FAQ_ITEMS = [
  {
    question: 'Làm sao để đăng ký gói thành viên?',
    answer: 'Bạn có thể đăng ký trực tuyến qua website hoặc đến trực tiếp quầy lễ tân. Chỉ cần chọn gói phù hợp, thanh toán và nhận thẻ thành viên ngay.',
  },
  {
    question: 'Có thể hủy hoặc đóng băng gói thành viên không?',
    answer: 'Có, bạn có thể yêu cầu đóng băng gói tối đa 30 ngày/năm. Việc hủy gói trước hạn sẽ không được hoàn tiền nhưng có thể chuyển nhượng cho người khác.',
  },
  {
    question: 'Gói thành viên có tự động gia hạn không?',
    answer: 'Mặc định gói sẽ tự động gia hạn. Bạn có thể tắt tính năng này trong tài khoản của mình trước 7 ngày khi hết hạn.',
  },
  {
    question: 'Có thể sử dụng gói tại nhiều chi nhánh không?',
    answer: 'Có, tất cả gói thành viên đều có thể sử dụng tại mọi chi nhánh của chúng tôi trong hệ thống.',
  },
  {
    question: 'Vé khách mời hoạt động như thế nào?',
    answer: 'Vé khách mời cho phép bạn đưa bạn bè đến chơi miễn phí. Số vé sẽ được làm mới mỗi tháng và không cộng dồn.',
  },
];

const BrowsePlans: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<string>('all');
  const [timesPerMonth, setTimesPerMonth] = useState<number>(8);

  const handleTabChange = (_event: React.SyntheticEvent, newValue: string) => {
    setActiveTab(newValue);
  };

  const filteredPlans = MOCK_PLANS.filter((plan) => {
    if (activeTab === 'all') return true;
    return plan.type === activeTab;
  });

  const calculateSavings = () => {
    const payPerUse = timesPerMonth * 150000;
    const membershipCost = 2500000; // Bronze plan
    const savings = payPerUse - membershipCost;
    return {
      payPerUse,
      membershipCost,
      savings,
      savingsPercent: Math.round((savings / payPerUse) * 100),
    };
  };

  const savings = calculateSavings();

  return (
    <Box sx={{ bgcolor: '#f5f5f5', minHeight: '100vh', py: 4 }}>
      <Container maxWidth="xl">
        {/* Header */}
        <Box sx={{ textAlign: 'center', mb: 6 }}>
          <Typography variant="h3" fontWeight="bold" gutterBottom>
            Gói Thành Viên
          </Typography>
          <Typography variant="h6" color="text.secondary">
            Chọn gói phù hợp với nhu cầu của bạn và bắt đầu tiết kiệm ngay hôm nay
          </Typography>
        </Box>

        {/* Filter Tabs */}
        <Box sx={{ mb: 4, display: 'flex', justifyContent: 'center' }}>
          <Paper sx={{ display: 'inline-block' }}>
            <Tabs value={activeTab} onChange={handleTabChange}>
              <Tab label="Tất cả" value="all" />
              <Tab label="Theo giờ" value="hourly" />
              <Tab label="Theo tháng" value="monthly" />
              <Tab label="Theo năm" value="annual" />
              <Tab label="Doanh nghiệp" value="corporate" />
            </Tabs>
          </Paper>
        </Box>

        {/* Savings Calculator */}
        <Paper sx={{ p: 4, mb: 6, bgcolor: '#e3f2fd' }}>
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} md={4}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Calculate sx={{ mr: 1, color: 'primary.main' }} />
                <Typography variant="h6" fontWeight="bold">
                  Tính toán tiết kiệm
                </Typography>
              </Box>
              <TextField
                fullWidth
                type="number"
                label="Số lần chơi mỗi tháng"
                value={timesPerMonth}
                onChange={(e) => setTimesPerMonth(Number(e.target.value))}
                InputProps={{
                  endAdornment: <InputAdornment position="end">lần/tháng</InputAdornment>,
                }}
              />
            </Grid>
            <Grid item xs={12} md={8}>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={4}>
                  <Paper sx={{ p: 2, bgcolor: 'white', textAlign: 'center' }}>
                    <Typography variant="body2" color="text.secondary">
                      Trả theo lượt
                    </Typography>
                    <Typography variant="h5" color="error" fontWeight="bold">
                      {savings.payPerUse.toLocaleString('vi-VN')}đ
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Paper sx={{ p: 2, bgcolor: 'white', textAlign: 'center' }}>
                    <Typography variant="body2" color="text.secondary">
                      Gói thành viên
                    </Typography>
                    <Typography variant="h5" color="success.main" fontWeight="bold">
                      {savings.membershipCost.toLocaleString('vi-VN')}đ
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Paper sx={{ p: 2, bgcolor: 'success.main', textAlign: 'center' }}>
                    <Typography variant="body2" sx={{ color: 'white' }}>
                      Tiết kiệm
                    </Typography>
                    <Typography variant="h5" fontWeight="bold" sx={{ color: 'white' }}>
                      {savings.savings.toLocaleString('vi-VN')}đ
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'white' }}>
                      ({savings.savingsPercent}%)
                    </Typography>
                  </Paper>
                </Grid>
              </Grid>
              {savings.savings > 0 && (
                <Alert severity="success" sx={{ mt: 2 }}>
                  <Typography variant="body2">
                    <strong>Tiết kiệm tới {savings.savings.toLocaleString('vi-VN')}đ/tháng!</strong>{' '}
                    Đó là {(savings.savings * 12).toLocaleString('vi-VN')}đ mỗi năm. Đăng ký ngay để bắt đầu tiết kiệm.
                  </Typography>
                </Alert>
              )}
            </Grid>
          </Grid>
        </Paper>

        {/* Plans Grid */}
        <Grid container spacing={3} sx={{ mb: 6 }}>
          {filteredPlans.map((plan) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={plan.id}>
              <Card
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  position: 'relative',
                  border: plan.isPopular ? '2px solid #1976d2' : '1px solid #e0e0e0',
                  boxShadow: plan.isPopular ? 4 : 1,
                  '&:hover': {
                    boxShadow: 6,
                    transform: 'translateY(-4px)',
                    transition: 'all 0.3s',
                  },
                }}
              >
                {/* Badges */}
                {plan.isPopular && (
                  <Chip
                    icon={<Star />}
                    label="Phổ biến nhất"
                    color="primary"
                    sx={{
                      position: 'absolute',
                      top: 16,
                      right: 16,
                      fontWeight: 'bold',
                    }}
                  />
                )}
                {plan.isBestValue && (
                  <Chip
                    icon={<LocalOffer />}
                    label="Giá tốt nhất"
                    color="success"
                    sx={{
                      position: 'absolute',
                      top: 16,
                      right: 16,
                      fontWeight: 'bold',
                    }}
                  />
                )}

                <CardContent sx={{ flexGrow: 1, pt: plan.isPopular || plan.isBestValue ? 7 : 3 }}>
                  {/* Plan Name */}
                  <Typography variant="h5" fontWeight="bold" gutterBottom>
                    {plan.name}
                  </Typography>

                  {/* Price */}
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="h3" color="primary" fontWeight="bold">
                      {plan.price.toLocaleString('vi-VN')}đ
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {plan.duration}
                    </Typography>
                  </Box>

                  {/* Discount Badge */}
                  {plan.discountPercent > 0 && (
                    <Chip
                      icon={<TrendingUp />}
                      label={`Tiết kiệm ${plan.discountPercent}%`}
                      color="success"
                      size="small"
                      sx={{ mb: 2 }}
                    />
                  )}

                  <Divider sx={{ my: 2 }} />

                  {/* Benefits List */}
                  <List dense>
                    {plan.benefits.map((benefit, index) => (
                      <ListItem key={index} sx={{ px: 0 }}>
                        <ListItemIcon sx={{ minWidth: 36 }}>
                          <CheckCircle color="success" fontSize="small" />
                        </ListItemIcon>
                        <ListItemText
                          primary={benefit}
                          primaryTypographyProps={{ variant: 'body2' }}
                        />
                      </ListItem>
                    ))}
                  </List>
                </CardContent>

                <CardActions sx={{ p: 2, pt: 0 }}>
                  <Button
                    variant={plan.isPopular ? 'contained' : 'outlined'}
                    fullWidth
                    size="large"
                    onClick={() => navigate(`/membership/plans/${plan.id}`)}
                  >
                    Chọn gói
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* FAQ Section */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" fontWeight="bold" gutterBottom textAlign="center">
            Câu hỏi thường gặp
          </Typography>
          <Typography variant="body1" color="text.secondary" textAlign="center" sx={{ mb: 4 }}>
            Những thắc mắc phổ biến về gói thành viên
          </Typography>

          {FAQ_ITEMS.map((faq, index) => (
            <Accordion key={index}>
              <AccordionSummary expandIcon={<ExpandMore />}>
                <Typography fontWeight="medium">{faq.question}</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Typography color="text.secondary">{faq.answer}</Typography>
              </AccordionDetails>
            </Accordion>
          ))}
        </Box>

        {/* CTA Section */}
        <Paper
          sx={{
            p: 4,
            textAlign: 'center',
            bgcolor: 'primary.main',
            color: 'white',
          }}
        >
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            Sẵn sàng bắt đầu?
          </Typography>
          <Typography variant="h6" sx={{ mb: 3 }}>
            Đăng ký ngay hôm nay và nhận ưu đãi đặc biệt cho thành viên mới!
          </Typography>
          <Button
            variant="contained"
            size="large"
            sx={{
              bgcolor: 'white',
              color: 'primary.main',
              '&:hover': { bgcolor: 'grey.100' },
            }}
            onClick={() => navigate('/membership/purchase')}
          >
            Đăng ký ngay
          </Button>
        </Paper>
      </Container>
    </Box>
  );
};

export default BrowsePlans;

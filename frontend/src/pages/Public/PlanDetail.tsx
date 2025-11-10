import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Paper,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Chip,
  Divider,
  TextField,
  InputAdornment,
  Alert,
  Rating,
  Avatar,
  IconButton,
} from '@mui/material';
import {
  CheckCircle,
  Calculate,
  Star,
  ArrowBack,
  Share,
  LocalOffer,
  TrendingUp,
  VerifiedUser,
  Event,
  Group,
  EmojiEvents,
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';

interface PlanDetail {
  id: string;
  name: string;
  type: string;
  price: number;
  duration: string;
  discountPercent: number;
  benefits: { category: string; items: string[] }[];
  terms: string[];
  guestsAllowed: number;
  priorityBookingDays: number;
  coachingSessions: number;
}

interface Review {
  id: string;
  userName: string;
  userAvatar: string;
  rating: number;
  date: string;
  comment: string;
  membershipTier: string;
}

const MOCK_PLAN: PlanDetail = {
  id: '3',
  name: 'Gói Tháng Bronze',
  type: 'monthly',
  price: 2500000,
  duration: '1 tháng',
  discountPercent: 15,
  benefits: [
    {
      category: 'Quyền lợi chơi sân',
      items: [
        'Chơi không giới hạn số lần trong tháng',
        'Sử dụng tất cả sân Pickleball & Tennis',
        'Ưu tiên đặt sân trước khách lẻ',
        'Đặt sân trước tối đa 7 ngày',
        'Hủy đặt sân miễn phí (trước 4h)',
      ],
    },
    {
      category: 'Quyền lợi khách mời',
      items: [
        '1 vé khách mời miễn phí mỗi tháng',
        'Khách mời được dùng đầy đủ tiện ích',
        'Không giới hạn số lượng khách trả phí',
      ],
    },
    {
      category: 'Ưu đãi dịch vụ',
      items: [
        'Giảm 10% đồ uống tại cửa hàng',
        'Thuê vợt miễn phí (theo giờ chơi)',
        'Giữ đồ cá nhân miễn phí',
        'Đậu xe miễn phí',
      ],
    },
    {
      category: 'Đặc quyền khác',
      items: [
        'Tham gia group chat thành viên',
        'Nhận thông báo sự kiện sớm nhất',
        'Tích lũy điểm thưởng mỗi lần chơi',
        'Sinh nhật được tặng 1 giờ chơi miễn phí',
      ],
    },
  ],
  terms: [
    'Gói thành viên có hiệu lực ngay sau khi thanh toán thành công.',
    'Thời hạn sử dụng là 30 ngày kể từ ngày kích hoạt.',
    'Gói sẽ tự động gia hạn trừ khi bạn hủy trước 7 ngày hết hạn.',
    'Có thể đóng băng gói tối đa 15 ngày trong chu kỳ (có phí 100,000đ).',
    'Hủy gói giữa chừng không được hoàn tiền nhưng có thể chuyển nhượng.',
    'Vé khách mời không cộng dồn sang tháng sau.',
    'Ưu đãi không áp dụng đồng thời với các chương trình khuyến mãi khác.',
    'Thành viên có trách nhiệm tuân thủ nội quy sân chơi.',
  ],
  guestsAllowed: 1,
  priorityBookingDays: 7,
  coachingSessions: 0,
};

const MOCK_REVIEWS: Review[] = [
  {
    id: '1',
    userName: 'Nguyễn Văn A',
    userAvatar: '',
    rating: 5,
    date: '2025-01-05',
    comment:
      'Gói thành viên rất hợp lý! Mình chơi 3 lần/tuần nên tiết kiệm được rất nhiều so với trả từng lần. Sân đẹp, nhân viên nhiệt tình.',
    membershipTier: 'Bronze',
  },
  {
    id: '2',
    userName: 'Trần Thị B',
    userAvatar: '',
    rating: 5,
    date: '2025-01-03',
    comment:
      'Đăng ký được 2 tháng rồi, rất hài lòng. Đặt sân dễ dàng, ưu tiên được nên không lo hết chỗ. Vé khách mời cũng rất tiện khi rủ bạn bè.',
    membershipTier: 'Bronze',
  },
  {
    id: '3',
    userName: 'Lê Văn C',
    userAvatar: '',
    rating: 4,
    date: '2024-12-28',
    comment:
      'Gói tốt nhưng giá hơi cao một chút so với các sân khác. Tuy nhiên chất lượng sân và dịch vụ xứng đáng. Nên có thêm ưu đãi cho thành viên cũ.',
    membershipTier: 'Silver',
  },
];

const SIMILAR_PLANS = [
  { id: '2', name: 'Gói 10 giờ', price: 1350000, discount: 10 },
  { id: '4', name: 'Gói Tháng Silver', price: 3500000, discount: 20 },
];

const PlanDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [timesPerMonth, setTimesPerMonth] = useState<number>(8);

  const calculateSavings = () => {
    const payPerUse = timesPerMonth * 150000;
    const membershipCost = MOCK_PLAN.price;
    const savings = payPerUse - membershipCost;
    const monthlySavings = savings;
    const annualSavings = monthlySavings * 12;

    return {
      payPerUse,
      membershipCost,
      savings: monthlySavings,
      annualSavings,
      savingsPercent: payPerUse > 0 ? Math.round((savings / payPerUse) * 100) : 0,
    };
  };

  const savings = calculateSavings();

  return (
    <Box sx={{ bgcolor: '#f5f5f5', minHeight: '100vh', py: 4 }}>
      <Container maxWidth="lg">
        {/* Back Button */}
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate('/membership/plans')}
          sx={{ mb: 3 }}
        >
          Quay lại danh sách gói
        </Button>

        {/* Hero Section */}
        <Paper sx={{ p: 4, mb: 4, position: 'relative' }}>
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} md={8}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Typography variant="h3" fontWeight="bold">
                  {MOCK_PLAN.name}
                </Typography>
                {MOCK_PLAN.discountPercent > 0 && (
                  <Chip
                    icon={<TrendingUp />}
                    label={`Tiết kiệm ${MOCK_PLAN.discountPercent}%`}
                    color="success"
                    sx={{ ml: 2 }}
                  />
                )}
              </Box>
              <Typography variant="h6" color="text.secondary" gutterBottom>
                {MOCK_PLAN.duration} • Phù hợp cho người chơi thường xuyên
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mt: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Group sx={{ mr: 1, color: 'primary.main' }} />
                  <Typography variant="body2">{MOCK_PLAN.guestsAllowed} vé khách mời/tháng</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Event sx={{ mr: 1, color: 'primary.main' }} />
                  <Typography variant="body2">Đặt trước {MOCK_PLAN.priorityBookingDays} ngày</Typography>
                </Box>
                {MOCK_PLAN.coachingSessions > 0 && (
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <EmojiEvents sx={{ mr: 1, color: 'primary.main' }} />
                    <Typography variant="body2">{MOCK_PLAN.coachingSessions} buổi tập HLV</Typography>
                  </Box>
                )}
              </Box>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card sx={{ textAlign: 'center', bgcolor: 'primary.main', color: 'white' }}>
                <CardContent>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Chỉ với
                  </Typography>
                  <Typography variant="h2" fontWeight="bold">
                    {MOCK_PLAN.price.toLocaleString('vi-VN')}đ
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9, mb: 2 }}>
                    /{MOCK_PLAN.duration}
                  </Typography>
                  <Button
                    variant="contained"
                    fullWidth
                    size="large"
                    sx={{
                      bgcolor: 'white',
                      color: 'primary.main',
                      '&:hover': { bgcolor: 'grey.100' },
                    }}
                    onClick={() => navigate('/membership/purchase', { state: { planId: id } })}
                  >
                    Mua ngay
                  </Button>
                </CardContent>
              </Card>
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2, gap: 1 }}>
                <IconButton size="small">
                  <Share />
                </IconButton>
                <Typography variant="body2" color="text.secondary">
                  Chia sẻ với bạn bè
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </Paper>

        {/* Savings Calculator */}
        <Paper sx={{ p: 4, mb: 4, bgcolor: '#e3f2fd' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <Calculate sx={{ mr: 1, fontSize: 32, color: 'primary.main' }} />
            <Typography variant="h5" fontWeight="bold">
              Tính toán tiết kiệm của bạn
            </Typography>
          </Box>
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                type="number"
                label="Bạn chơi bao nhiêu lần mỗi tháng?"
                value={timesPerMonth}
                onChange={(e) => setTimesPerMonth(Number(e.target.value))}
                InputProps={{
                  endAdornment: <InputAdornment position="end">lần/tháng</InputAdornment>,
                }}
              />
            </Grid>
            <Grid item xs={12} md={8}>
              <Grid container spacing={2}>
                <Grid item xs={6} sm={3}>
                  <Paper sx={{ p: 2, bgcolor: 'white', textAlign: 'center' }}>
                    <Typography variant="body2" color="text.secondary">
                      Trả theo lượt
                    </Typography>
                    <Typography variant="h6" color="error" fontWeight="bold">
                      {savings.payPerUse.toLocaleString('vi-VN')}đ
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Paper sx={{ p: 2, bgcolor: 'white', textAlign: 'center' }}>
                    <Typography variant="body2" color="text.secondary">
                      Gói thành viên
                    </Typography>
                    <Typography variant="h6" color="success.main" fontWeight="bold">
                      {savings.membershipCost.toLocaleString('vi-VN')}đ
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Paper sx={{ p: 2, bgcolor: 'success.main', textAlign: 'center' }}>
                    <Typography variant="body2" sx={{ color: 'white' }}>
                      Tiết kiệm/tháng
                    </Typography>
                    <Typography variant="h6" fontWeight="bold" sx={{ color: 'white' }}>
                      {savings.savings > 0 ? savings.savings.toLocaleString('vi-VN') : 0}đ
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Paper sx={{ p: 2, bgcolor: 'success.dark', textAlign: 'center' }}>
                    <Typography variant="body2" sx={{ color: 'white' }}>
                      Tiết kiệm/năm
                    </Typography>
                    <Typography variant="h6" fontWeight="bold" sx={{ color: 'white' }}>
                      {savings.annualSavings > 0 ? savings.annualSavings.toLocaleString('vi-VN') : 0}đ
                    </Typography>
                  </Paper>
                </Grid>
              </Grid>
              {savings.savings > 0 && (
                <Alert severity="success" sx={{ mt: 2 }}>
                  <Typography variant="body2">
                    Với {timesPerMonth} lần chơi/tháng, bạn tiết kiệm được{' '}
                    <strong>{savings.savings.toLocaleString('vi-VN')}đ mỗi tháng</strong> (
                    {savings.savingsPercent}%) khi dùng gói thành viên. Tương đương{' '}
                    <strong>{savings.annualSavings.toLocaleString('vi-VN')}đ mỗi năm!</strong>
                  </Typography>
                </Alert>
              )}
            </Grid>
          </Grid>
        </Paper>

        {/* Benefits Breakdown */}
        <Paper sx={{ p: 4, mb: 4 }}>
          <Typography variant="h5" fontWeight="bold" gutterBottom>
            Quyền lợi chi tiết
          </Typography>
          <Divider sx={{ mb: 3 }} />
          <Grid container spacing={3}>
            {MOCK_PLAN.benefits.map((category, index) => (
              <Grid item xs={12} md={6} key={index}>
                <Card variant="outlined" sx={{ height: '100%' }}>
                  <CardContent>
                    <Typography variant="h6" fontWeight="bold" gutterBottom color="primary">
                      {category.category}
                    </Typography>
                    <List dense>
                      {category.items.map((item, itemIndex) => (
                        <ListItem key={itemIndex} sx={{ px: 0 }}>
                          <ListItemIcon sx={{ minWidth: 36 }}>
                            <CheckCircle color="success" fontSize="small" />
                          </ListItemIcon>
                          <ListItemText primary={item} />
                        </ListItem>
                      ))}
                    </List>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Paper>

        {/* Terms & Conditions */}
        <Paper sx={{ p: 4, mb: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <VerifiedUser sx={{ mr: 1, color: 'primary.main' }} />
            <Typography variant="h5" fontWeight="bold">
              Điều khoản sử dụng
            </Typography>
          </Box>
          <Divider sx={{ mb: 3 }} />
          <List>
            {MOCK_PLAN.terms.map((term, index) => (
              <ListItem key={index}>
                <ListItemText
                  primary={`${index + 1}. ${term}`}
                  primaryTypographyProps={{ variant: 'body2', color: 'text.secondary' }}
                />
              </ListItem>
            ))}
          </List>
        </Paper>

        {/* Testimonials */}
        <Paper sx={{ p: 4, mb: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <Star sx={{ mr: 1, color: 'warning.main', fontSize: 32 }} />
            <Typography variant="h5" fontWeight="bold">
              Đánh giá từ thành viên
            </Typography>
            <Chip label={`${MOCK_REVIEWS.length} đánh giá`} sx={{ ml: 2 }} />
          </Box>
          <Grid container spacing={3}>
            {MOCK_REVIEWS.map((review) => (
              <Grid item xs={12} key={review.id}>
                <Card variant="outlined">
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <Avatar sx={{ mr: 2 }}>{review.userName.charAt(0)}</Avatar>
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography variant="subtitle1" fontWeight="bold">
                          {review.userName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Thành viên {review.membershipTier} • {review.date}
                        </Typography>
                      </Box>
                      <Rating value={review.rating} readOnly />
                    </Box>
                    <Typography variant="body2" color="text.secondary">
                      {review.comment}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Paper>

        {/* Similar Plans */}
        <Paper sx={{ p: 4, mb: 4 }}>
          <Typography variant="h5" fontWeight="bold" gutterBottom>
            Các gói tương tự
          </Typography>
          <Divider sx={{ mb: 3 }} />
          <Grid container spacing={2}>
            {SIMILAR_PLANS.map((plan) => (
              <Grid item xs={12} sm={6} key={plan.id}>
                <Card variant="outlined" sx={{ '&:hover': { boxShadow: 3 } }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Box>
                        <Typography variant="h6" fontWeight="bold">
                          {plan.name}
                        </Typography>
                        <Typography variant="h5" color="primary" fontWeight="bold">
                          {plan.price.toLocaleString('vi-VN')}đ
                        </Typography>
                        <Chip
                          icon={<LocalOffer />}
                          label={`Tiết kiệm ${plan.discount}%`}
                          size="small"
                          color="success"
                          sx={{ mt: 1 }}
                        />
                      </Box>
                      <Button
                        variant="outlined"
                        onClick={() => navigate(`/membership/plans/${plan.id}`)}
                      >
                        Xem chi tiết
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Paper>

        {/* CTA */}
        <Paper
          sx={{
            p: 4,
            textAlign: 'center',
            bgcolor: 'primary.main',
            color: 'white',
          }}
        >
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            Sẵn sàng bắt đầu tiết kiệm?
          </Typography>
          <Typography variant="h6" sx={{ mb: 3 }}>
            Đăng ký {MOCK_PLAN.name} ngay hôm nay!
          </Typography>
          <Button
            variant="contained"
            size="large"
            sx={{
              bgcolor: 'white',
              color: 'primary.main',
              '&:hover': { bgcolor: 'grey.100' },
              minWidth: 200,
            }}
            onClick={() => navigate('/membership/purchase', { state: { planId: id } })}
          >
            Mua ngay
          </Button>
        </Paper>
      </Container>
    </Box>
  );
};

export default PlanDetail;

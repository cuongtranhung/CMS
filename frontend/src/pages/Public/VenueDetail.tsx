import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Button,
  Chip,
  Rating,
  LinearProgress,
  Avatar,
  IconButton,
  Breadcrumbs,
  Link,
  Divider,
  Paper,
  Stack,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  NavigateNext as NavigateNextIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  LocationOn as LocationOnIcon,
  Schedule as ScheduleIcon,
  LocalParking as ParkingIcon,
  Shower as ShowerIcon,
  Wifi as WifiIcon,
  Restaurant as RestaurantIcon,
  ArrowBack as ArrowBackIcon,
  ArrowForward as ArrowForwardIcon,
  Star as StarIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Build as BuildIcon,
} from '@mui/icons-material';

// Mock services - replace with actual API calls
const venueService = {
  getVenueById: async (id: string) => ({
    id,
    name: 'Cụm sân Pickleball Hà Đông',
    rating: 4.8,
    reviewCount: 156,
    address: '123 Đường Quang Trung, Hà Đông, Hà Nội',
    phone: '024 1234 5678',
    email: 'contact@hadongpickleball.vn',
    openingHours: '06:00 - 22:00',
    description: 'Cụm sân Pickleball hiện đại với 8 sân tiêu chuẩn quốc tế, nằm trong khu vực trung tâm Hà Đông. Sân được trang bị đầy đủ tiện nghi, ánh sáng đèn LED chất lượng cao, mặt sân chuyên dụng. Phù hợp cho cả người mới chơi và vận động viên chuyên nghiệp.',
    totalCourts: 8,
    indoorCourts: 4,
    outdoorCourts: 4,
    priceRange: '100,000đ - 200,000đ/giờ',
    images: [
      'https://via.placeholder.com/1200x600?text=Court+1',
      'https://via.placeholder.com/1200x600?text=Court+2',
      'https://via.placeholder.com/1200x600?text=Court+3',
      'https://via.placeholder.com/1200x600?text=Facilities',
    ],
    amenities: [
      { icon: 'parking', label: 'Bãi đỗ xe', available: true },
      { icon: 'shower', label: 'Phòng tắm', available: true },
      { icon: 'wifi', label: 'WiFi miễn phí', available: true },
      { icon: 'canteen', label: 'Căng tin', available: true },
      { icon: 'locker', label: 'Tủ đồ', available: true },
      { icon: 'shop', label: 'Cửa hàng dụng cụ', available: false },
    ],
    location: {
      lat: 20.9721,
      lng: 105.7851,
    },
  }),
};

const courtService = {
  getCourtsByVenue: async (venueId: string) => [
    {
      id: '1',
      name: 'Sân 1',
      type: 'Pickleball',
      surface: 'Indoor',
      status: 'available',
      price: 150000,
      features: ['Đèn LED', 'Điều hòa'],
    },
    {
      id: '2',
      name: 'Sân 2',
      type: 'Pickleball',
      surface: 'Indoor',
      status: 'booked',
      price: 150000,
      features: ['Đèn LED', 'Điều hòa'],
    },
    {
      id: '3',
      name: 'Sân 3',
      type: 'Pickleball',
      surface: 'Outdoor',
      status: 'available',
      price: 100000,
      features: ['Đèn LED'],
    },
    {
      id: '4',
      name: 'Sân 4',
      type: 'Pickleball',
      surface: 'Outdoor',
      status: 'maintenance',
      price: 100000,
      features: ['Đèn LED'],
    },
  ],
};

const reviewService = {
  getReviewsByVenue: async (venueId: string) => ({
    overall: 4.8,
    breakdown: {
      5: 120,
      4: 25,
      3: 8,
      2: 2,
      1: 1,
    },
    reviews: [
      {
        id: '1',
        userName: 'Nguyễn Văn A',
        avatar: 'https://via.placeholder.com/40',
        rating: 5,
        date: '15/11/2025',
        comment: 'Sân đẹp, sạch sẽ, nhân viên nhiệt tình. Giá cả hợp lý. Sẽ quay lại!',
      },
      {
        id: '2',
        userName: 'Trần Thị B',
        avatar: 'https://via.placeholder.com/40',
        rating: 5,
        date: '10/11/2025',
        comment: 'Cơ sở vật chất tốt, mặt sân đẹp. Có cả căng tin tiện lợi.',
      },
      {
        id: '3',
        userName: 'Lê Văn C',
        avatar: 'https://via.placeholder.com/40',
        rating: 4,
        date: '05/11/2025',
        comment: 'Sân khá tốt nhưng đỗ xe hơi chật vào giờ cao điểm.',
      },
    ],
  }),
};

const VenueDetail: React.FC = () => {
  const { venueId } = useParams<{ venueId: string }>();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const [venue, setVenue] = useState<any>(null);
  const [courts, setCourts] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    loadVenueData();
  }, [venueId]);

  const loadVenueData = async () => {
    if (!venueId) return;

    try {
      setLoading(true);
      const [venueData, courtsData, reviewsData] = await Promise.all([
        venueService.getVenueById(venueId),
        courtService.getCourtsByVenue(venueId),
        reviewService.getReviewsByVenue(venueId),
      ]);

      setVenue(venueData);
      setCourts(courtsData);
      setReviews(reviewsData);
    } catch (error) {
      console.error('Error loading venue data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePreviousImage = () => {
    setCurrentImageIndex((prev) =>
      prev === 0 ? venue.images.length - 1 : prev - 1
    );
  };

  const handleNextImage = () => {
    setCurrentImageIndex((prev) =>
      prev === venue.images.length - 1 ? 0 : prev + 1
    );
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'available':
        return <CheckCircleIcon sx={{ color: 'success.main' }} />;
      case 'booked':
        return <CancelIcon sx={{ color: 'error.main' }} />;
      case 'maintenance':
        return <BuildIcon sx={{ color: 'warning.main' }} />;
      default:
        return null;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'available':
        return 'Còn trống';
      case 'booked':
        return 'Đã đặt';
      case 'maintenance':
        return 'Bảo trì';
      default:
        return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available':
        return 'success';
      case 'booked':
        return 'error';
      case 'maintenance':
        return 'warning';
      default:
        return 'default';
    }
  };

  const getAmenityIcon = (iconName: string) => {
    const iconMap: Record<string, React.ReactElement> = {
      parking: <ParkingIcon />,
      shower: <ShowerIcon />,
      wifi: <WifiIcon />,
      canteen: <RestaurantIcon />,
      locker: <CheckCircleIcon />,
      shop: <CheckCircleIcon />,
    };
    return iconMap[iconName] || <CheckCircleIcon />;
  };

  if (loading || !venue) {
    return (
      <Box sx={{ width: '100%', mt: 2 }}>
        <LinearProgress />
      </Box>
    );
  }

  const totalReviews = Object.values(reviews.breakdown).reduce(
    (sum: number, count: any) => sum + count,
    0
  );

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh' }}>
      {/* Breadcrumbs */}
      <Container sx={{ py: 2 }}>
        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />}>
          <Link
            color="inherit"
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            sx={{ cursor: 'pointer' }}
          >
            Trang chủ
          </Link>
          <Link
            color="inherit"
            href="/search"
            onClick={(e) => {
              e.preventDefault();
              navigate('/search');
            }}
            sx={{ cursor: 'pointer' }}
          >
            Tìm kiếm
          </Link>
          <Typography color="text.primary">{venue.name}</Typography>
        </Breadcrumbs>
      </Container>

      {/* Hero Section - Image Gallery */}
      <Box sx={{ position: 'relative', height: { xs: 300, md: 500 } }}>
        <Box
          component="img"
          src={venue.images[currentImageIndex]}
          alt={`${venue.name} - Hình ${currentImageIndex + 1}`}
          sx={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />

        {/* Navigation Arrows */}
        <IconButton
          onClick={handlePreviousImage}
          sx={{
            position: 'absolute',
            left: 16,
            top: '50%',
            transform: 'translateY(-50%)',
            bgcolor: 'rgba(0,0,0,0.5)',
            color: 'white',
            '&:hover': { bgcolor: 'rgba(0,0,0,0.7)' },
          }}
        >
          <ArrowBackIcon />
        </IconButton>

        <IconButton
          onClick={handleNextImage}
          sx={{
            position: 'absolute',
            right: 16,
            top: '50%',
            transform: 'translateY(-50%)',
            bgcolor: 'rgba(0,0,0,0.5)',
            color: 'white',
            '&:hover': { bgcolor: 'rgba(0,0,0,0.7)' },
          }}
        >
          <ArrowForwardIcon />
        </IconButton>

        {/* Image Indicators */}
        <Box
          sx={{
            position: 'absolute',
            bottom: 16,
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            gap: 1,
          }}
        >
          {venue.images.map((_: any, index: number) => (
            <Box
              key={index}
              onClick={() => setCurrentImageIndex(index)}
              sx={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                bgcolor:
                  index === currentImageIndex
                    ? 'primary.main'
                    : 'rgba(255,255,255,0.5)',
                cursor: 'pointer',
              }}
            />
          ))}
        </Box>
      </Box>

      <Container sx={{ py: 4 }}>
        <Grid container spacing={4}>
          {/* Main Content */}
          <Grid item xs={12} md={8}>
            {/* Venue Header */}
            <Box sx={{ mb: 4 }}>
              <Typography variant="h4" gutterBottom fontWeight="bold">
                {venue.name}
              </Typography>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <Rating value={venue.rating} precision={0.1} readOnly />
                <Typography variant="body1" color="text.secondary">
                  {venue.rating}/5.0 ({venue.reviewCount} đánh giá)
                </Typography>
              </Box>

              <Stack spacing={1.5}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <LocationOnIcon color="action" />
                  <Typography variant="body1">{venue.address}</Typography>
                  <Button size="small" variant="outlined">
                    Xem bản đồ
                  </Button>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <PhoneIcon color="action" />
                  <Typography variant="body1">{venue.phone}</Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <EmailIcon color="action" />
                  <Typography variant="body1">{venue.email}</Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <ScheduleIcon color="action" />
                  <Typography variant="body1">
                    Giờ mở cửa: {venue.openingHours}
                  </Typography>
                </Box>
              </Stack>
            </Box>

            <Divider sx={{ my: 3 }} />

            {/* Quick Stats */}
            <Box sx={{ mb: 4 }}>
              <Typography variant="h6" gutterBottom fontWeight="bold">
                Thông tin chi tiết
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={6} sm={3}>
                  <Paper sx={{ p: 2, textAlign: 'center' }}>
                    <Typography variant="h4" color="primary.main" fontWeight="bold">
                      {venue.totalCourts}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Tổng số sân
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Paper sx={{ p: 2, textAlign: 'center' }}>
                    <Typography variant="h4" color="primary.main" fontWeight="bold">
                      {venue.indoorCourts}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Sân trong nhà
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Paper sx={{ p: 2, textAlign: 'center' }}>
                    <Typography variant="h4" color="primary.main" fontWeight="bold">
                      {venue.outdoorCourts}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Sân ngoài trời
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Paper sx={{ p: 2, textAlign: 'center' }}>
                    <Typography
                      variant="body1"
                      color="primary.main"
                      fontWeight="bold"
                      sx={{ fontSize: '0.9rem' }}
                    >
                      {venue.priceRange}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Giá thuê
                    </Typography>
                  </Paper>
                </Grid>
              </Grid>
            </Box>

            <Divider sx={{ my: 3 }} />

            {/* Description */}
            <Box sx={{ mb: 4 }}>
              <Typography variant="h6" gutterBottom fontWeight="bold">
                Giới thiệu
              </Typography>
              <Typography variant="body1" color="text.secondary" paragraph>
                {venue.description}
              </Typography>
            </Box>

            <Divider sx={{ my: 3 }} />

            {/* Amenities */}
            <Box sx={{ mb: 4 }}>
              <Typography variant="h6" gutterBottom fontWeight="bold">
                Tiện nghi
              </Typography>
              <Grid container spacing={2}>
                {venue.amenities.map((amenity: any, index: number) => (
                  <Grid item xs={6} sm={4} key={index}>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        opacity: amenity.available ? 1 : 0.4,
                      }}
                    >
                      {getAmenityIcon(amenity.icon)}
                      <Typography variant="body2">
                        {amenity.label}
                        {!amenity.available && ' (Không có)'}
                      </Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </Box>

            <Divider sx={{ my: 3 }} />

            {/* Courts List */}
            <Box sx={{ mb: 4 }}>
              <Typography variant="h6" gutterBottom fontWeight="bold">
                Danh sách sân ({courts.length})
              </Typography>
              <Grid container spacing={2}>
                {courts.map((court) => (
                  <Grid item xs={12} sm={6} key={court.id}>
                    <Card variant="outlined">
                      <CardContent>
                        <Box
                          sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            mb: 1,
                          }}
                        >
                          <Typography variant="h6" fontWeight="bold">
                            {court.name}
                          </Typography>
                          {getStatusIcon(court.status)}
                        </Box>

                        <Box sx={{ mb: 1 }}>
                          <Chip
                            label={court.type}
                            size="small"
                            color="primary"
                            sx={{ mr: 1 }}
                          />
                          <Chip
                            label={court.surface}
                            size="small"
                            variant="outlined"
                          />
                        </Box>

                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          {court.features.join(' • ')}
                        </Typography>

                        <Box
                          sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            mt: 2,
                          }}
                        >
                          <Typography variant="h6" color="primary.main" fontWeight="bold">
                            {court.price.toLocaleString('vi-VN')}đ/giờ
                          </Typography>
                          <Chip
                            label={getStatusLabel(court.status)}
                            size="small"
                            color={getStatusColor(court.status) as any}
                          />
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Box>

            <Divider sx={{ my: 3 }} />

            {/* Reviews Section */}
            <Box sx={{ mb: 4 }}>
              <Typography variant="h6" gutterBottom fontWeight="bold">
                Đánh giá ({totalReviews})
              </Typography>

              {/* Overall Rating */}
              <Box sx={{ mb: 3 }}>
                <Grid container spacing={3} alignItems="center">
                  <Grid item xs={12} sm={4} sx={{ textAlign: 'center' }}>
                    <Typography variant="h2" fontWeight="bold" color="primary.main">
                      {reviews.overall}
                    </Typography>
                    <Rating value={reviews.overall} precision={0.1} readOnly size="large" />
                    <Typography variant="body2" color="text.secondary">
                      {totalReviews} đánh giá
                    </Typography>
                  </Grid>

                  <Grid item xs={12} sm={8}>
                    {[5, 4, 3, 2, 1].map((star) => (
                      <Box
                        key={star}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1,
                          mb: 0.5,
                        }}
                      >
                        <Typography variant="body2" sx={{ minWidth: 60 }}>
                          {star} <StarIcon sx={{ fontSize: 14, mb: -0.5 }} />
                        </Typography>
                        <LinearProgress
                          variant="determinate"
                          value={(reviews.breakdown[star] / totalReviews) * 100}
                          sx={{ flexGrow: 1, height: 8, borderRadius: 1 }}
                        />
                        <Typography variant="body2" sx={{ minWidth: 40 }}>
                          {reviews.breakdown[star]}
                        </Typography>
                      </Box>
                    ))}
                  </Grid>
                </Grid>
              </Box>

              {/* Review Cards */}
              <Stack spacing={2}>
                {reviews.reviews.map((review: any) => (
                  <Card key={review.id} variant="outlined">
                    <CardContent>
                      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                        <Avatar src={review.avatar} alt={review.userName} />
                        <Box sx={{ flexGrow: 1 }}>
                          <Typography variant="subtitle1" fontWeight="bold">
                            {review.userName}
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Rating value={review.rating} size="small" readOnly />
                            <Typography variant="caption" color="text.secondary">
                              {review.date}
                            </Typography>
                          </Box>
                        </Box>
                      </Box>
                      <Typography variant="body2" color="text.secondary">
                        {review.comment}
                      </Typography>
                    </CardContent>
                  </Card>
                ))}
              </Stack>

              <Box sx={{ textAlign: 'center', mt: 2 }}>
                <Button variant="outlined">Xem thêm đánh giá</Button>
              </Box>
            </Box>

            <Divider sx={{ my: 3 }} />

            {/* Map Section */}
            <Box sx={{ mb: 4 }}>
              <Typography variant="h6" gutterBottom fontWeight="bold">
                Vị trí
              </Typography>
              <Paper sx={{ height: 300, bgcolor: 'grey.200', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                  [Google Maps Embed - Lat: {venue.location.lat}, Lng: {venue.location.lng}]
                </Typography>
              </Paper>
            </Box>
          </Grid>

          {/* Sidebar */}
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 3, position: 'sticky', top: 16 }}>
              <Typography variant="h6" gutterBottom fontWeight="bold">
                Đặt sân ngay
              </Typography>

              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Giá từ
                </Typography>
                <Typography variant="h5" color="primary.main" fontWeight="bold">
                  {venue.priceRange.split(' - ')[0]}
                </Typography>
              </Box>

              <Button
                variant="contained"
                size="large"
                fullWidth
                onClick={() => navigate(`/booking/${venueId}`)}
                sx={{ mb: 2 }}
              >
                Xem lịch trống & Đặt sân
              </Button>

              <Divider sx={{ my: 2 }} />

              <Typography variant="subtitle2" gutterBottom fontWeight="bold">
                Lịch trống 7 ngày tới
              </Typography>

              <Stack spacing={1}>
                {[...Array(7)].map((_, index) => {
                  const date = new Date();
                  date.setDate(date.getDate() + index);
                  const dayName = date.toLocaleDateString('vi-VN', { weekday: 'short' });
                  const dayDate = date.toLocaleDateString('vi-VN', {
                    day: '2-digit',
                    month: '2-digit',
                  });

                  return (
                    <Box
                      key={index}
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        p: 1,
                        bgcolor: 'background.default',
                        borderRadius: 1,
                      }}
                    >
                      <Typography variant="body2">
                        {dayName}, {dayDate}
                      </Typography>
                      <Chip
                        label={`${Math.floor(Math.random() * 5 + 3)} sân trống`}
                        size="small"
                        color="success"
                      />
                    </Box>
                  );
                })}
              </Stack>
            </Paper>
          </Grid>
        </Grid>

        {/* Similar Venues */}
        <Box sx={{ mt: 6 }}>
          <Typography variant="h5" gutterBottom fontWeight="bold">
            Sân tương tự
          </Typography>
          <Grid container spacing={3}>
            {[1, 2, 3, 4].map((item) => (
              <Grid item xs={12} sm={6} md={3} key={item}>
                <Card sx={{ cursor: 'pointer', '&:hover': { boxShadow: 6 } }}>
                  <CardMedia
                    component="img"
                    height="160"
                    image={`https://via.placeholder.com/300x160?text=Venue+${item}`}
                    alt={`Sân ${item}`}
                  />
                  <CardContent>
                    <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                      Cụm sân Pickleball {item}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1 }}>
                      <Rating value={4.5} size="small" readOnly precision={0.1} />
                      <Typography variant="caption" color="text.secondary">
                        4.5 (89)
                      </Typography>
                    </Box>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      <LocationOnIcon sx={{ fontSize: 14, mb: -0.3 }} /> Hà Nội
                    </Typography>
                    <Typography variant="h6" color="primary.main" fontWeight="bold">
                      120,000đ/giờ
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      </Container>
    </Box>
  );
};

export default VenueDetail;

import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  MenuItem,
  Grid,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Chip,
  Stack,
  AppBar,
  Toolbar,
  Link as MuiLink,
  Rating,
  IconButton,
} from '@mui/material';
import {
  Search as SearchIcon,
  LocationOn as LocationIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  Facebook as FacebookIcon,
  Instagram as InstagramIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { venueService } from '../../services/venueService';

interface SearchFormData {
  location: string;
  courtType: string;
  date: string;
  time: string;
}

interface FeaturedVenue {
  id: string;
  name: string;
  photo: string;
  rating: number;
  reviewCount: number;
  location: string;
  distance: string;
  priceRange: string;
  availability: string;
  availabilityStatus: 'available' | 'limited' | 'full';
}

const Homepage: React.FC = () => {
  const navigate = useNavigate();

  const [searchForm, setSearchForm] = useState<SearchFormData>({
    location: 'hanoi',
    courtType: 'all',
    date: new Date().toISOString().split('T')[0],
    time: '18:00',
  });

  const [featuredVenues, setFeaturedVenues] = useState<FeaturedVenue[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadFeaturedVenues();
  }, []);

  const loadFeaturedVenues = async () => {
    try {
      setLoading(true);
      // Mock data for now - replace with actual API call
      const mockVenues: FeaturedVenue[] = [
        {
          id: '1',
          name: 'Sân Pickleball Mỹ Đình',
          photo: 'https://via.placeholder.com/400x250',
          rating: 4.8,
          reviewCount: 124,
          location: 'Mỹ Đình, Nam Từ Liêm, Hà Nội',
          distance: '2.5 km',
          priceRange: '80,000 - 150,000đ/giờ',
          availability: '8 sân trống',
          availabilityStatus: 'available',
        },
        {
          id: '2',
          name: 'Tennis Club Thảo Điền',
          photo: 'https://via.placeholder.com/400x250',
          rating: 4.9,
          reviewCount: 98,
          location: 'Thảo Điền, Quận 2, TP HCM',
          distance: '3.2 km',
          priceRange: '120,000 - 200,000đ/giờ',
          availability: '3 sân trống',
          availabilityStatus: 'limited',
        },
        {
          id: '3',
          name: 'Cụm Sân Royal City',
          photo: 'https://via.placeholder.com/400x250',
          rating: 4.7,
          reviewCount: 156,
          location: 'Royal City, Thanh Xuân, Hà Nội',
          distance: '4.1 km',
          priceRange: '100,000 - 180,000đ/giờ',
          availability: '5 sân trống',
          availabilityStatus: 'available',
        },
        {
          id: '4',
          name: 'Pickleball Landmark 81',
          photo: 'https://via.placeholder.com/400x250',
          rating: 5.0,
          reviewCount: 89,
          location: 'Vinhomes Central Park, Quận Bình Thạnh, TP HCM',
          distance: '5.0 km',
          priceRange: '150,000 - 250,000đ/giờ',
          availability: 'Hết sân',
          availabilityStatus: 'full',
        },
      ];
      setFeaturedVenues(mockVenues);
    } catch (error) {
      console.error('Error loading featured venues:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchFormChange = (field: keyof SearchFormData, value: string) => {
    setSearchForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSearch = () => {
    const queryParams = new URLSearchParams({
      location: searchForm.location,
      courtType: searchForm.courtType,
      date: searchForm.date,
      time: searchForm.time,
    });
    navigate(`/search?${queryParams.toString()}`);
  };

  const handleQuickFilter = (filter: string) => {
    const queryParams = new URLSearchParams({
      quickFilter: filter,
      date: searchForm.date,
      time: searchForm.time,
    });
    navigate(`/search?${queryParams.toString()}`);
  };

  const handleViewVenue = (venueId: string) => {
    navigate(`/venues/${venueId}`);
  };

  const getAvailabilityColor = (status: string) => {
    switch (status) {
      case 'available':
        return 'success';
      case 'limited':
        return 'warning';
      case 'full':
        return 'error';
      default:
        return 'default';
    }
  };

  const timeOptions = Array.from({ length: 33 }, (_, i) => {
    const hour = Math.floor(i / 2) + 6;
    const minute = i % 2 === 0 ? '00' : '30';
    return `${hour.toString().padStart(2, '0')}:${minute}`;
  }).filter((_, i, arr) => arr.indexOf(arr[arr.length - 1]) >= i || i < arr.length - 1);

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Navbar */}
      <AppBar position="static" color="default" elevation={1}>
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 700, color: 'primary.main' }}>
            🎾 CourtBooking
          </Typography>
          <Stack direction="row" spacing={3}>
            <MuiLink href="/" underline="hover" sx={{ color: 'text.primary', fontWeight: 500 }}>
              Tìm sân
            </MuiLink>
            <MuiLink href="/login" underline="hover" sx={{ color: 'text.primary', fontWeight: 500 }}>
              Đăng nhập
            </MuiLink>
            <Button variant="contained" href="/register" size="small">
              Đăng ký
            </Button>
          </Stack>
        </Toolbar>
      </AppBar>

      {/* Hero Section */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          py: 8,
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundImage: 'url(https://via.placeholder.com/1920x600)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            opacity: 0.2,
            zIndex: 0,
          },
        }}
      >
        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
          <Typography
            variant="h2"
            align="center"
            sx={{ fontWeight: 800, mb: 4, textShadow: '2px 2px 4px rgba(0,0,0,0.3)' }}
          >
            TÌM & ĐẶT SÂN PICKLEBALL/TENNIS
            <br />
            CHỈ TRONG 2 PHÚT
          </Typography>

          {/* Search Form */}
          <Card sx={{ maxWidth: 1000, mx: 'auto', p: 3 }}>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={2.5}>
                <TextField
                  select
                  fullWidth
                  label="Khu vực"
                  value={searchForm.location}
                  onChange={(e) => handleSearchFormChange('location', e.target.value)}
                  size="small"
                >
                  <MenuItem value="hanoi">Hà Nội</MenuItem>
                  <MenuItem value="hcm">TP Hồ Chí Minh</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12} md={2.5}>
                <TextField
                  select
                  fullWidth
                  label="Loại sân"
                  value={searchForm.courtType}
                  onChange={(e) => handleSearchFormChange('courtType', e.target.value)}
                  size="small"
                >
                  <MenuItem value="all">Cả hai</MenuItem>
                  <MenuItem value="pickleball">Pickleball</MenuItem>
                  <MenuItem value="tennis">Tennis</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12} md={2.5}>
                <TextField
                  type="date"
                  fullWidth
                  label="Ngày"
                  value={searchForm.date}
                  onChange={(e) => handleSearchFormChange('date', e.target.value)}
                  size="small"
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} md={2.5}>
                <TextField
                  select
                  fullWidth
                  label="Giờ"
                  value={searchForm.time}
                  onChange={(e) => handleSearchFormChange('time', e.target.value)}
                  size="small"
                >
                  {timeOptions.map((time) => (
                    <MenuItem key={time} value={time}>
                      {time}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} md={2}>
                <Button
                  fullWidth
                  variant="contained"
                  size="large"
                  startIcon={<SearchIcon />}
                  onClick={handleSearch}
                  sx={{ height: 40 }}
                >
                  TÌM SÂN
                </Button>
              </Grid>
            </Grid>

            {/* Quick Filters */}
            <Stack direction="row" spacing={1} sx={{ mt: 3 }} flexWrap="wrap" useFlexGap>
              <Chip label="📍 Gần tôi" onClick={() => handleQuickFilter('nearby')} clickable />
              <Chip label="💰 Giá rẻ" onClick={() => handleQuickFilter('cheap')} clickable />
              <Chip label="⭐ Đánh giá cao" onClick={() => handleQuickFilter('topRated')} clickable />
              <Chip label="⚡ Sẵn sàng ngay" onClick={() => handleQuickFilter('available')} clickable />
            </Stack>
          </Card>
        </Container>
      </Box>

      {/* Featured Venues Section */}
      <Container maxWidth="lg" sx={{ py: 6, flex: 1 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 4 }}>
          Cụm sân nổi bật
        </Typography>

        <Grid container spacing={3}>
          {featuredVenues.map((venue) => (
            <Grid item xs={12} sm={6} md={3} key={venue.id}>
              <Card
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 4,
                  },
                }}
              >
                <CardMedia
                  component="img"
                  height="180"
                  image={venue.photo}
                  alt={venue.name}
                  sx={{ objectFit: 'cover' }}
                />
                <CardContent sx={{ flexGrow: 1, pb: 1 }}>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 1, lineHeight: 1.3 }}>
                    {venue.name}
                  </Typography>

                  <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mb: 1 }}>
                    <Rating value={venue.rating} precision={0.1} size="small" readOnly />
                    <Typography variant="body2" color="text.secondary">
                      {venue.rating} ({venue.reviewCount} đánh giá)
                    </Typography>
                  </Stack>

                  <Stack spacing={0.5} sx={{ mb: 1 }}>
                    <Stack direction="row" alignItems="flex-start" spacing={0.5}>
                      <LocationIcon sx={{ fontSize: 16, color: 'text.secondary', mt: 0.2 }} />
                      <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.4 }}>
                        {venue.location}
                      </Typography>
                    </Stack>
                    <Typography variant="body2" color="text.secondary" sx={{ pl: 3 }}>
                      {venue.distance}
                    </Typography>
                  </Stack>

                  <Typography variant="body2" sx={{ fontWeight: 600, color: 'primary.main', mb: 1 }}>
                    {venue.priceRange}
                  </Typography>

                  <Chip
                    label={venue.availability}
                    color={getAvailabilityColor(venue.availabilityStatus)}
                    size="small"
                    sx={{ fontWeight: 500 }}
                  />
                </CardContent>
                <CardActions sx={{ pt: 0, px: 2, pb: 2 }}>
                  <Button
                    fullWidth
                    variant="outlined"
                    onClick={() => handleViewVenue(venue.id)}
                  >
                    Xem chi tiết
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Footer */}
      <Box sx={{ bgcolor: 'grey.900', color: 'white', py: 6, mt: 'auto' }}>
        <Container maxWidth="lg">
          <Grid container spacing={4}>
            <Grid item xs={12} md={4}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                🎾 CourtBooking
              </Typography>
              <Typography variant="body2" sx={{ mb: 2, color: 'grey.400' }}>
                Nền tảng đặt sân Pickleball & Tennis hàng đầu Việt Nam
              </Typography>
              <Stack direction="row" spacing={1}>
                <IconButton size="small" sx={{ color: 'white' }}>
                  <FacebookIcon />
                </IconButton>
                <IconButton size="small" sx={{ color: 'white' }}>
                  <InstagramIcon />
                </IconButton>
              </Stack>
            </Grid>

            <Grid item xs={12} md={4}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                Liên kết nhanh
              </Typography>
              <Stack spacing={1}>
                <MuiLink href="/" underline="hover" sx={{ color: 'grey.400' }}>
                  Trang chủ
                </MuiLink>
                <MuiLink href="/search" underline="hover" sx={{ color: 'grey.400' }}>
                  Tìm sân
                </MuiLink>
                <MuiLink href="/about" underline="hover" sx={{ color: 'grey.400' }}>
                  Về chúng tôi
                </MuiLink>
                <MuiLink href="/contact" underline="hover" sx={{ color: 'grey.400' }}>
                  Liên hệ
                </MuiLink>
              </Stack>
            </Grid>

            <Grid item xs={12} md={4}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                Liên hệ
              </Typography>
              <Stack spacing={1}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <PhoneIcon sx={{ fontSize: 18 }} />
                  <Typography variant="body2" sx={{ color: 'grey.400' }}>
                    +84 123 456 789
                  </Typography>
                </Stack>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <EmailIcon sx={{ fontSize: 18 }} />
                  <Typography variant="body2" sx={{ color: 'grey.400' }}>
                    support@courtbooking.vn
                  </Typography>
                </Stack>
                <Stack direction="row" alignItems="flex-start" spacing={1}>
                  <LocationIcon sx={{ fontSize: 18, mt: 0.2 }} />
                  <Typography variant="body2" sx={{ color: 'grey.400' }}>
                    Hà Nội & TP Hồ Chí Minh
                  </Typography>
                </Stack>
              </Stack>
            </Grid>
          </Grid>

          <Box sx={{ borderTop: '1px solid rgba(255,255,255,0.1)', mt: 4, pt: 3, textAlign: 'center' }}>
            <Typography variant="body2" sx={{ color: 'grey.500' }}>
              © 2024 CourtBooking. All rights reserved.
            </Typography>
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default Homepage;

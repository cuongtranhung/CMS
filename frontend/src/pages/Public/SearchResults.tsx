import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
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
  Drawer,
  FormControl,
  FormLabel,
  FormGroup,
  FormControlLabel,
  Checkbox,
  Slider,
  MenuItem,
  Select,
  InputLabel,
  Paper,
  Pagination,
  IconButton,
  Divider,
} from '@mui/material';
import {
  FilterList as FilterIcon,
  Close as CloseIcon,
  LocationOn as LocationIcon,
  Map as MapIcon,
  List as ListIcon,
} from '@mui/icons-material';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { venueService } from '../../services/venueService';

interface Venue {
  id: string;
  name: string;
  photo: string;
  rating: number;
  reviewCount: number;
  location: string;
  distance: number;
  distanceText: string;
  priceRange: string;
  priceMin: number;
  priceMax: number;
  availability: string;
  availabilityStatus: 'available' | 'limited' | 'full';
  amenities: string[];
  lat: number;
  lng: number;
}

interface Filters {
  priceRange: number[];
  courtTypes: string[];
  rating: number | null;
  amenities: string[];
  distance: number;
}

const SearchResults: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [venues, setVenues] = useState<Venue[]>([]);
  const [filteredVenues, setFilteredVenues] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [sortBy, setSortBy] = useState<string>('distance');
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;

  const [filters, setFilters] = useState<Filters>({
    priceRange: [50000, 500000],
    courtTypes: [],
    rating: null,
    amenities: [],
    distance: 20,
  });

  const availableAmenities = [
    'Bãi đỗ xe',
    'Phòng tắm',
    'WiFi miễn phí',
    'Căng tin',
    'Tủ khóa',
    'Điều hòa',
    'Cho thuê vợt',
    'Bán đồ uống',
  ];

  useEffect(() => {
    loadVenues();
  }, [searchParams]);

  useEffect(() => {
    applyFiltersAndSort();
  }, [venues, filters, sortBy]);

  const loadVenues = async () => {
    try {
      setLoading(true);

      // Mock data - replace with actual API call
      const mockVenues: Venue[] = [
        {
          id: '1',
          name: 'Sân Pickleball Mỹ Đình',
          photo: 'https://via.placeholder.com/400x250',
          rating: 4.8,
          reviewCount: 124,
          location: 'Mỹ Đình, Nam Từ Liêm, Hà Nội',
          distance: 2.5,
          distanceText: '2.5 km',
          priceRange: '80,000 - 150,000đ/giờ',
          priceMin: 80000,
          priceMax: 150000,
          availability: '8 sân trống',
          availabilityStatus: 'available',
          amenities: ['Bãi đỗ xe', 'Phòng tắm', 'WiFi miễn phí', 'Căng tin'],
          lat: 21.0285,
          lng: 105.7842,
        },
        {
          id: '2',
          name: 'Tennis Club Thảo Điền',
          photo: 'https://via.placeholder.com/400x250',
          rating: 4.9,
          reviewCount: 98,
          location: 'Thảo Điền, Quận 2, TP HCM',
          distance: 3.2,
          distanceText: '3.2 km',
          priceRange: '120,000 - 200,000đ/giờ',
          priceMin: 120000,
          priceMax: 200000,
          availability: '3 sân trống',
          availabilityStatus: 'limited',
          amenities: ['Bãi đỗ xe', 'Phòng tắm', 'Tủ khóa', 'Điều hòa'],
          lat: 10.8066,
          lng: 106.7351,
        },
        {
          id: '3',
          name: 'Cụm Sân Royal City',
          photo: 'https://via.placeholder.com/400x250',
          rating: 4.7,
          reviewCount: 156,
          location: 'Royal City, Thanh Xuân, Hà Nội',
          distance: 4.1,
          distanceText: '4.1 km',
          priceRange: '100,000 - 180,000đ/giờ',
          priceMin: 100000,
          priceMax: 180000,
          availability: '5 sân trống',
          availabilityStatus: 'available',
          amenities: ['Bãi đỗ xe', 'WiFi miễn phí', 'Căng tin', 'Cho thuê vợt'],
          lat: 21.0018,
          lng: 105.8045,
        },
        {
          id: '4',
          name: 'Pickleball Landmark 81',
          photo: 'https://via.placeholder.com/400x250',
          rating: 5.0,
          reviewCount: 89,
          location: 'Vinhomes Central Park, Bình Thạnh, TP HCM',
          distance: 5.0,
          distanceText: '5.0 km',
          priceRange: '150,000 - 250,000đ/giờ',
          priceMin: 150000,
          priceMax: 250000,
          availability: 'Hết sân',
          availabilityStatus: 'full',
          amenities: ['Bãi đỗ xe', 'Phòng tắm', 'WiFi miễn phí', 'Điều hòa', 'Bán đồ uống'],
          lat: 10.7946,
          lng: 106.7218,
        },
        {
          id: '5',
          name: 'Sân Tennis Ciputra',
          photo: 'https://via.placeholder.com/400x250',
          rating: 4.6,
          reviewCount: 78,
          location: 'Ciputra, Tây Hồ, Hà Nội',
          distance: 6.2,
          distanceText: '6.2 km',
          priceRange: '90,000 - 160,000đ/giờ',
          priceMin: 90000,
          priceMax: 160000,
          availability: '6 sân trống',
          availabilityStatus: 'available',
          amenities: ['Bãi đỗ xe', 'Phòng tắm', 'Tủ khóa'],
          lat: 21.0535,
          lng: 105.7797,
        },
        {
          id: '6',
          name: 'Pickleball Đông Anh',
          photo: 'https://via.placeholder.com/400x250',
          rating: 4.5,
          reviewCount: 56,
          location: 'Đông Anh, Hà Nội',
          distance: 8.5,
          distanceText: '8.5 km',
          priceRange: '60,000 - 120,000đ/giờ',
          priceMin: 60000,
          priceMax: 120000,
          availability: '10 sân trống',
          availabilityStatus: 'available',
          amenities: ['Bãi đỗ xe', 'Căng tin'],
          lat: 21.1404,
          lng: 105.8466,
        },
        {
          id: '7',
          name: 'Tennis Quận 7',
          photo: 'https://via.placeholder.com/400x250',
          rating: 4.8,
          reviewCount: 112,
          location: 'Phú Mỹ Hưng, Quận 7, TP HCM',
          distance: 7.8,
          distanceText: '7.8 km',
          priceRange: '110,000 - 190,000đ/giờ',
          priceMin: 110000,
          priceMax: 190000,
          availability: '4 sân trống',
          availabilityStatus: 'available',
          amenities: ['Bãi đỗ xe', 'Phòng tắm', 'WiFi miễn phí', 'Điều hòa', 'Cho thuê vợt'],
          lat: 10.7288,
          lng: 106.7205,
        },
        {
          id: '8',
          name: 'Pickleball Times City',
          photo: 'https://via.placeholder.com/400x250',
          rating: 4.7,
          reviewCount: 95,
          location: 'Times City, Hai Bà Trưng, Hà Nội',
          distance: 3.8,
          distanceText: '3.8 km',
          priceRange: '95,000 - 170,000đ/giờ',
          priceMin: 95000,
          priceMax: 170000,
          availability: '7 sân trống',
          availabilityStatus: 'available',
          amenities: ['Bãi đỗ xe', 'Phòng tắm', 'WiFi miễn phí', 'Tủ khóa', 'Bán đồ uống'],
          lat: 20.9959,
          lng: 105.8675,
        },
        {
          id: '9',
          name: 'Tennis Club Sala',
          photo: 'https://via.placeholder.com/400x250',
          rating: 4.9,
          reviewCount: 134,
          location: 'Sala, Quận 2, TP HCM',
          distance: 4.5,
          distanceText: '4.5 km',
          priceRange: '130,000 - 220,000đ/giờ',
          priceMin: 130000,
          priceMax: 220000,
          availability: '2 sân trống',
          availabilityStatus: 'limited',
          amenities: ['Bãi đỗ xe', 'Phòng tắm', 'WiFi miễn phí', 'Điều hòa', 'Tủ khóa', 'Cho thuê vợt'],
          lat: 10.7884,
          lng: 106.7315,
        },
        {
          id: '10',
          name: 'Sân Pickleball Cầu Giấy',
          photo: 'https://via.placeholder.com/400x250',
          rating: 4.4,
          reviewCount: 67,
          location: 'Cầu Giấy, Hà Nội',
          distance: 5.5,
          distanceText: '5.5 km',
          priceRange: '75,000 - 140,000đ/giờ',
          priceMin: 75000,
          priceMax: 140000,
          availability: '9 sân trống',
          availabilityStatus: 'available',
          amenities: ['Bãi đỗ xe', 'Phòng tắm', 'Căng tin'],
          lat: 21.0333,
          lng: 105.7943,
        },
        {
          id: '11',
          name: 'Tennis Thủ Đức',
          photo: 'https://via.placeholder.com/400x250',
          rating: 4.6,
          reviewCount: 88,
          location: 'Thủ Đức, TP HCM',
          distance: 9.2,
          distanceText: '9.2 km',
          priceRange: '85,000 - 155,000đ/giờ',
          priceMin: 85000,
          priceMax: 155000,
          availability: '5 sân trống',
          availabilityStatus: 'available',
          amenities: ['Bãi đỗ xe', 'Phòng tắm', 'WiFi miễn phí'],
          lat: 10.8503,
          lng: 106.7718,
        },
        {
          id: '12',
          name: 'Pickleball Ecopark',
          photo: 'https://via.placeholder.com/400x250',
          rating: 4.8,
          reviewCount: 142,
          location: 'Ecopark, Văn Giang, Hưng Yên',
          distance: 15.5,
          distanceText: '15.5 km',
          priceRange: '70,000 - 130,000đ/giờ',
          priceMin: 70000,
          priceMax: 130000,
          availability: '12 sân trống',
          availabilityStatus: 'available',
          amenities: ['Bãi đỗ xe', 'Phòng tắm', 'WiFi miễn phí', 'Căng tin', 'Cho thuê vợt', 'Bán đồ uống'],
          lat: 20.9392,
          lng: 105.9794,
        },
      ];

      setVenues(mockVenues);
    } catch (error) {
      console.error('Error loading venues:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFiltersAndSort = () => {
    let filtered = [...venues];

    // Price filter
    filtered = filtered.filter(
      (v) => v.priceMin >= filters.priceRange[0] && v.priceMax <= filters.priceRange[1]
    );

    // Rating filter
    if (filters.rating !== null) {
      filtered = filtered.filter((v) => v.rating >= filters.rating!);
    }

    // Distance filter
    filtered = filtered.filter((v) => v.distance <= filters.distance);

    // Amenities filter
    if (filters.amenities.length > 0) {
      filtered = filtered.filter((v) =>
        filters.amenities.every((amenity) => v.amenities.includes(amenity))
      );
    }

    // Sort
    switch (sortBy) {
      case 'distance':
        filtered.sort((a, b) => a.distance - b.distance);
        break;
      case 'price':
        filtered.sort((a, b) => a.priceMin - b.priceMin);
        break;
      case 'rating':
        filtered.sort((a, b) => b.rating - a.rating);
        break;
      case 'availability':
        const statusOrder = { available: 0, limited: 1, full: 2 };
        filtered.sort((a, b) => statusOrder[a.availabilityStatus] - statusOrder[b.availabilityStatus]);
        break;
    }

    setFilteredVenues(filtered);
    setPage(1);
  };

  const handleFilterChange = (key: keyof Filters, value: any) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleAmenityToggle = (amenity: string) => {
    setFilters((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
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

  const formatPrice = (price: number) => {
    return price.toLocaleString('vi-VN') + 'đ';
  };

  const paginatedVenues = filteredVenues.slice((page - 1) * itemsPerPage, page * itemsPerPage);
  const totalPages = Math.ceil(filteredVenues.length / itemsPerPage);

  const FilterPanel = () => (
    <Box sx={{ p: 3 }}>
      <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>
        Bộ lọc
      </Typography>

      {/* Price Range */}
      <Box sx={{ mb: 4 }}>
        <FormLabel sx={{ fontWeight: 600, mb: 2, display: 'block' }}>Khoảng giá</FormLabel>
        <Slider
          value={filters.priceRange}
          onChange={(_, value) => handleFilterChange('priceRange', value)}
          valueLabelDisplay="auto"
          valueLabelFormat={(value) => formatPrice(value)}
          min={50000}
          max={500000}
          step={10000}
          sx={{ mt: 2 }}
        />
        <Stack direction="row" justifyContent="space-between" sx={{ mt: 1 }}>
          <Typography variant="body2">{formatPrice(filters.priceRange[0])}</Typography>
          <Typography variant="body2">{formatPrice(filters.priceRange[1])}</Typography>
        </Stack>
      </Box>

      <Divider sx={{ my: 3 }} />

      {/* Rating Filter */}
      <Box sx={{ mb: 4 }}>
        <FormLabel sx={{ fontWeight: 600, mb: 2, display: 'block' }}>Đánh giá</FormLabel>
        <Stack spacing={1}>
          {[5, 4.5, 4].map((rating) => (
            <FormControlLabel
              key={rating}
              control={
                <Checkbox
                  checked={filters.rating === rating}
                  onChange={(e) => handleFilterChange('rating', e.target.checked ? rating : null)}
                />
              }
              label={
                <Stack direction="row" alignItems="center" spacing={0.5}>
                  <Rating value={rating} precision={0.5} size="small" readOnly />
                  <Typography variant="body2">trở lên</Typography>
                </Stack>
              }
            />
          ))}
        </Stack>
      </Box>

      <Divider sx={{ my: 3 }} />

      {/* Amenities */}
      <Box sx={{ mb: 4 }}>
        <FormLabel sx={{ fontWeight: 600, mb: 2, display: 'block' }}>Tiện nghi</FormLabel>
        <FormGroup>
          {availableAmenities.map((amenity) => (
            <FormControlLabel
              key={amenity}
              control={
                <Checkbox
                  checked={filters.amenities.includes(amenity)}
                  onChange={() => handleAmenityToggle(amenity)}
                />
              }
              label={amenity}
            />
          ))}
        </FormGroup>
      </Box>

      <Divider sx={{ my: 3 }} />

      {/* Distance */}
      <Box sx={{ mb: 2 }}>
        <FormLabel sx={{ fontWeight: 600, mb: 2, display: 'block' }}>
          Khoảng cách (tối đa {filters.distance} km)
        </FormLabel>
        <Slider
          value={filters.distance}
          onChange={(_, value) => handleFilterChange('distance', value)}
          valueLabelDisplay="auto"
          valueLabelFormat={(value) => `${value} km`}
          min={0}
          max={20}
          step={1}
          sx={{ mt: 2 }}
        />
      </Box>
    </Box>
  );

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Navbar */}
      <AppBar position="static" color="default" elevation={1}>
        <Toolbar>
          <Typography
            variant="h6"
            component="div"
            sx={{ flexGrow: 1, fontWeight: 700, color: 'primary.main', cursor: 'pointer' }}
            onClick={() => navigate('/')}
          >
            🎾 CourtBooking
          </Typography>
          <Stack direction="row" spacing={3}>
            <MuiLink href="/" underline="hover" sx={{ color: 'text.primary', fontWeight: 500 }}>
              Trang chủ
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

      {/* Main Content */}
      <Box sx={{ display: 'flex', flex: 1 }}>
        {/* Filters Sidebar - Desktop */}
        <Box
          sx={{
            width: 320,
            borderRight: '1px solid',
            borderColor: 'divider',
            display: { xs: 'none', md: 'block' },
            overflowY: 'auto',
            height: 'calc(100vh - 64px)',
          }}
        >
          <FilterPanel />
        </Box>

        {/* Mobile Filters Drawer */}
        <Drawer
          anchor="left"
          open={mobileFiltersOpen}
          onClose={() => setMobileFiltersOpen(false)}
          sx={{ display: { md: 'none' } }}
        >
          <Box sx={{ width: 300 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ p: 2 }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                Bộ lọc
              </Typography>
              <IconButton onClick={() => setMobileFiltersOpen(false)}>
                <CloseIcon />
              </IconButton>
            </Stack>
            <Divider />
            <FilterPanel />
          </Box>
        </Drawer>

        {/* Results Area */}
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          {/* Results Header */}
          <Paper sx={{ p: 2, borderRadius: 0 }} elevation={1}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
              <Stack direction="row" alignItems="center" spacing={2}>
                <Button
                  variant="outlined"
                  startIcon={<FilterIcon />}
                  onClick={() => setMobileFiltersOpen(true)}
                  sx={{ display: { md: 'none' } }}
                >
                  Lọc
                </Button>
                <Typography variant="body1" sx={{ fontWeight: 600 }}>
                  Tìm thấy {filteredVenues.length} cụm sân
                </Typography>
              </Stack>

              <Stack direction="row" spacing={2} alignItems="center">
                <FormControl size="small" sx={{ minWidth: 150 }}>
                  <InputLabel>Sắp xếp theo</InputLabel>
                  <Select value={sortBy} onChange={(e) => setSortBy(e.target.value)} label="Sắp xếp theo">
                    <MenuItem value="distance">Khoảng cách</MenuItem>
                    <MenuItem value="price">Giá</MenuItem>
                    <MenuItem value="rating">Đánh giá</MenuItem>
                    <MenuItem value="availability">Sẵn sàng</MenuItem>
                  </Select>
                </FormControl>

                <Stack direction="row" spacing={0.5}>
                  <IconButton
                    color={viewMode === 'list' ? 'primary' : 'default'}
                    onClick={() => setViewMode('list')}
                  >
                    <ListIcon />
                  </IconButton>
                  <IconButton
                    color={viewMode === 'map' ? 'primary' : 'default'}
                    onClick={() => setViewMode('map')}
                  >
                    <MapIcon />
                  </IconButton>
                </Stack>
              </Stack>
            </Stack>
          </Paper>

          {/* Results Content */}
          <Box sx={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
            {viewMode === 'map' ? (
              <Grid container sx={{ height: '100%' }}>
                {/* Map View */}
                <Grid item xs={12} md={6} sx={{ height: '100%' }}>
                  <Box
                    sx={{
                      height: '100%',
                      bgcolor: 'grey.100',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative',
                    }}
                  >
                    <Typography variant="h6" color="text.secondary">
                      Google Maps Integration
                      <br />
                      (Placeholder)
                    </Typography>
                    {/* Replace with actual Google Maps component */}
                  </Box>
                </Grid>

                {/* Venue List */}
                <Grid item xs={12} md={6} sx={{ height: '100%', overflowY: 'auto' }}>
                  <Box sx={{ p: 2 }}>
                    <Stack spacing={2}>
                      {paginatedVenues.map((venue) => (
                        <Card key={venue.id} sx={{ display: 'flex' }}>
                          <CardMedia
                            component="img"
                            sx={{ width: 200, objectFit: 'cover' }}
                            image={venue.photo}
                            alt={venue.name}
                          />
                          <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                            <CardContent sx={{ flex: '1 0 auto', pb: 1 }}>
                              <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                                {venue.name}
                              </Typography>

                              <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mb: 1 }}>
                                <Rating value={venue.rating} precision={0.1} size="small" readOnly />
                                <Typography variant="body2" color="text.secondary">
                                  {venue.rating} ({venue.reviewCount})
                                </Typography>
                              </Stack>

                              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                📍 {venue.location} • {venue.distanceText}
                              </Typography>

                              <Typography variant="body2" sx={{ fontWeight: 600, color: 'primary.main', mb: 1 }}>
                                {venue.priceRange}
                              </Typography>

                              <Chip
                                label={venue.availability}
                                color={getAvailabilityColor(venue.availabilityStatus)}
                                size="small"
                              />
                            </CardContent>
                            <CardActions sx={{ pt: 0 }}>
                              <Button size="small" onClick={() => navigate(`/venues/${venue.id}`)}>
                                Xem chi tiết
                              </Button>
                              <Button size="small" variant="contained">
                                Đặt ngay
                              </Button>
                            </CardActions>
                          </Box>
                        </Card>
                      ))}
                    </Stack>

                    {totalPages > 1 && (
                      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                        <Pagination count={totalPages} page={page} onChange={(_, value) => setPage(value)} />
                      </Box>
                    )}
                  </Box>
                </Grid>
              </Grid>
            ) : (
              /* List View */
              <Box sx={{ flex: 1, overflowY: 'auto', p: 3 }}>
                <Grid container spacing={3}>
                  {paginatedVenues.map((venue) => (
                    <Grid item xs={12} sm={6} lg={4} key={venue.id}>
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
                          height="200"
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
                              {venue.rating} ({venue.reviewCount})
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
                              {venue.distanceText}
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

                          {venue.amenities.length > 0 && (
                            <Box sx={{ mt: 1.5 }}>
                              <Stack direction="row" flexWrap="wrap" gap={0.5}>
                                {venue.amenities.slice(0, 3).map((amenity) => (
                                  <Chip key={amenity} label={amenity} size="small" variant="outlined" />
                                ))}
                                {venue.amenities.length > 3 && (
                                  <Chip label={`+${venue.amenities.length - 3}`} size="small" variant="outlined" />
                                )}
                              </Stack>
                            </Box>
                          )}
                        </CardContent>
                        <CardActions sx={{ pt: 0, px: 2, pb: 2 }}>
                          <Button fullWidth variant="outlined" onClick={() => navigate(`/venues/${venue.id}`)}>
                            Xem chi tiết
                          </Button>
                        </CardActions>
                      </Card>
                    </Grid>
                  ))}
                </Grid>

                {totalPages > 1 && (
                  <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                    <Pagination
                      count={totalPages}
                      page={page}
                      onChange={(_, value) => setPage(value)}
                      color="primary"
                      size="large"
                    />
                  </Box>
                )}
              </Box>
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default SearchResults;

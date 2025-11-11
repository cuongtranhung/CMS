import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  IconButton,
  Menu,
  MenuItem,
  Chip,
  Button,
  Avatar,
  Stack,
} from '@mui/material';
import {
  MoreVert as MoreVertIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Star as StarIcon,
  People as PeopleIcon,
  FiberNew as NewIcon,
  Warning as WarningIcon,
  LocalOffer as OfferIcon,
  Email as EmailIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  Groups as GroupsIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import MainLayout from '../../components/layout/MainLayout';
import PageHeader from '../../components/common/PageHeader';
import crmService from '../../services/crmService';

interface Segment {
  id: string;
  name: string;
  description: string;
  type: 'rfm' | 'custom';
  memberCount: number;
  totalRevenue: number;
  growthRate: number;
  icon: React.ReactNode;
  color: string;
  lastUpdated: string;
}

const SegmentsDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [segments, setSegments] = useState<Segment[]>([]);
  const [loading, setLoading] = useState(true);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedSegment, setSelectedSegment] = useState<Segment | null>(null);

  useEffect(() => {
    loadSegments();
  }, []);

  const loadSegments = async () => {
    try {
      setLoading(true);
      // Mock data for RFM segments
      const rfmSegments: Segment[] = [
        {
          id: '1',
          name: 'Champions',
          description: 'Best customers - High value, recent, frequent',
          type: 'rfm',
          memberCount: 389,
          totalRevenue: 125000000,
          growthRate: 15.3,
          icon: <StarIcon />,
          color: '#FFD700',
          lastUpdated: new Date().toISOString(),
        },
        {
          id: '2',
          name: 'Loyal',
          description: 'Consistent customers - Regular visits',
          type: 'rfm',
          memberCount: 234,
          totalRevenue: 78000000,
          growthRate: 8.7,
          icon: <StarIcon />,
          color: '#4CAF50',
          lastUpdated: new Date().toISOString(),
        },
        {
          id: '3',
          name: 'Potential',
          description: 'Recent customers with growth potential',
          type: 'rfm',
          memberCount: 187,
          totalRevenue: 45000000,
          growthRate: 22.5,
          icon: <TrendingUpIcon />,
          color: '#2196F3',
          lastUpdated: new Date().toISOString(),
        },
        {
          id: '4',
          name: 'New',
          description: 'Recently acquired customers',
          type: 'rfm',
          memberCount: 156,
          totalRevenue: 28000000,
          growthRate: 45.8,
          icon: <NewIcon />,
          color: '#00BCD4',
          lastUpdated: new Date().toISOString(),
        },
        {
          id: '5',
          name: 'Promising',
          description: 'Recent customers showing promise',
          type: 'rfm',
          memberCount: 123,
          totalRevenue: 32000000,
          growthRate: 18.2,
          icon: <TrendingUpIcon />,
          color: '#9C27B0',
          lastUpdated: new Date().toISOString(),
        },
        {
          id: '6',
          name: 'Need Attention',
          description: 'Good customers showing decline',
          type: 'rfm',
          memberCount: 98,
          totalRevenue: 22000000,
          growthRate: -5.3,
          icon: <WarningIcon />,
          color: '#FF9800',
          lastUpdated: new Date().toISOString(),
        },
        {
          id: '7',
          name: 'At Risk',
          description: 'Good customers at risk of leaving',
          type: 'rfm',
          memberCount: 67,
          totalRevenue: 18000000,
          growthRate: -12.4,
          icon: <WarningIcon />,
          color: '#FF5722',
          lastUpdated: new Date().toISOString(),
        },
        {
          id: '8',
          name: 'Hibernating',
          description: 'Inactive customers',
          type: 'rfm',
          memberCount: 45,
          totalRevenue: 8000000,
          growthRate: -25.6,
          icon: <TrendingDownIcon />,
          color: '#9E9E9E',
          lastUpdated: new Date().toISOString(),
        },
        {
          id: '9',
          name: 'Lost',
          description: 'Churned customers',
          type: 'rfm',
          memberCount: 23,
          totalRevenue: 3000000,
          growthRate: -45.2,
          icon: <TrendingDownIcon />,
          color: '#757575',
          lastUpdated: new Date().toISOString(),
        },
      ];

      setSegments(rfmSegments);
    } catch (error) {
      console.error('Failed to load segments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, segment: Segment) => {
    setAnchorEl(event.currentTarget);
    setSelectedSegment(segment);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedSegment(null);
  };

  const handleViewMembers = () => {
    if (selectedSegment) {
      navigate(`/customers/segments/${selectedSegment.id}/members`);
    }
    handleMenuClose();
  };

  const handleEditSegment = () => {
    if (selectedSegment) {
      navigate(`/customers/segments/builder?id=${selectedSegment.id}`);
    }
    handleMenuClose();
  };

  const handleEmailCampaign = () => {
    if (selectedSegment) {
      navigate(`/marketing/campaigns/new?segment=${selectedSegment.id}`);
    }
    handleMenuClose();
  };

  const handleDeleteSegment = async () => {
    if (selectedSegment && selectedSegment.type === 'custom') {
      try {
        await crmService.deleteSegment(selectedSegment.id);
        loadSegments();
      } catch (error) {
        console.error('Failed to delete segment:', error);
      }
    }
    handleMenuClose();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('vi-VN').format(num);
  };

  return (
    <MainLayout>
      <PageHeader
        title="Phân khúc khách hàng"
        subtitle="Quản lý và phân tích phân khúc khách hàng theo RFM và tùy chỉnh"
        icon={<GroupsIcon />}
        action={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/customers/segments/builder')}
          >
            Tạo phân khúc mới
          </Button>
        }
      />

      <Box sx={{ p: 3 }}>
        <Grid container spacing={3}>
          {segments.map((segment) => (
            <Grid item xs={12} sm={6} md={4} key={segment.id}>
              <Card
                sx={{
                  height: '100%',
                  position: 'relative',
                  '&:hover': {
                    boxShadow: 6,
                    transform: 'translateY(-2px)',
                    transition: 'all 0.3s ease',
                  },
                }}
              >
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                    <Avatar
                      sx={{
                        bgcolor: segment.color,
                        width: 56,
                        height: 56,
                      }}
                    >
                      {segment.icon}
                    </Avatar>
                    <IconButton
                      size="small"
                      onClick={(e) => handleMenuOpen(e, segment)}
                    >
                      <MoreVertIcon />
                    </IconButton>
                  </Box>

                  <Typography variant="h6" gutterBottom>
                    {segment.name}
                  </Typography>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 2, minHeight: 40 }}
                  >
                    {segment.description}
                  </Typography>

                  <Stack spacing={1.5}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2" color="text.secondary">
                        Số lượng
                      </Typography>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <PeopleIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                        <Typography variant="h6">
                          {formatNumber(segment.memberCount)}
                        </Typography>
                      </Stack>
                    </Box>

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2" color="text.secondary">
                        Doanh thu
                      </Typography>
                      <Typography variant="body1" fontWeight="medium">
                        {formatCurrency(segment.totalRevenue)}
                      </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2" color="text.secondary">
                        Tăng trưởng
                      </Typography>
                      <Chip
                        size="small"
                        icon={
                          segment.growthRate >= 0 ? (
                            <TrendingUpIcon />
                          ) : (
                            <TrendingDownIcon />
                          )
                        }
                        label={`${segment.growthRate > 0 ? '+' : ''}${segment.growthRate.toFixed(1)}%`}
                        color={segment.growthRate >= 0 ? 'success' : 'error'}
                      />
                    </Box>
                  </Stack>

                  <Box sx={{ mt: 2, pt: 2, borderTop: 1, borderColor: 'divider' }}>
                    <Chip
                      size="small"
                      label={segment.type === 'rfm' ? 'RFM Segment' : 'Custom Segment'}
                      variant="outlined"
                      sx={{ mr: 1 }}
                    />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
        >
          <MenuItem onClick={handleViewMembers}>
            <PeopleIcon sx={{ mr: 1 }} fontSize="small" />
            Xem danh sách thành viên
          </MenuItem>
          {selectedSegment?.type === 'custom' && (
            <MenuItem onClick={handleEditSegment}>
              <EditIcon sx={{ mr: 1 }} fontSize="small" />
              Chỉnh sửa quy tắc
            </MenuItem>
          )}
          <MenuItem onClick={handleEmailCampaign}>
            <EmailIcon sx={{ mr: 1 }} fontSize="small" />
            Gửi chiến dịch Email
          </MenuItem>
          {selectedSegment?.type === 'custom' && (
            <MenuItem onClick={handleDeleteSegment} sx={{ color: 'error.main' }}>
              <DeleteIcon sx={{ mr: 1 }} fontSize="small" />
              Xóa phân khúc
            </MenuItem>
          )}
        </Menu>
      </Box>
    </MainLayout>
  );
};

export default SegmentsDashboard;

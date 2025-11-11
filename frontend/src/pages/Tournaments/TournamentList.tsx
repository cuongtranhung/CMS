import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardMedia,
  Grid,
  Typography,
  Chip,
  Button,
  TextField,
  MenuItem,
  InputAdornment,
  IconButton,
  Tabs,
  Tab,
} from '@mui/material';
import {
  Search as SearchIcon,
  Add as AddIcon,
  EmojiEvents as TrophyIcon,
  People as PeopleIcon,
  DateRange as DateIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import tournamentService, { Tournament } from '../../services/tournamentService';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index, ...other }) => {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`tournament-tabpanel-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
};

const TournamentList: React.FC = () => {
  const navigate = useNavigate();
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);
  const [tabValue, setTabValue] = useState(0);
  const [filters, setFilters] = useState({
    search: '',
    sport: 'all',
    status: 'all',
  });

  useEffect(() => {
    loadTournaments();
  }, []);

  const loadTournaments = async () => {
    try {
      setLoading(true);
      const data = await tournamentService.getTournaments();
      setTournaments(data);
    } catch (error) {
      console.error('Error loading tournaments:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: Tournament['status']) => {
    const colors: Record<Tournament['status'], 'default' | 'primary' | 'success' | 'error' | 'warning'> = {
      upcoming: 'default',
      registration: 'primary',
      ongoing: 'warning',
      completed: 'success',
      cancelled: 'error',
    };
    return colors[status];
  };

  const getStatusLabel = (status: Tournament['status']) => {
    const labels: Record<Tournament['status'], string> = {
      upcoming: 'Sắp diễn ra',
      registration: 'Đang đăng ký',
      ongoing: 'Đang thi đấu',
      completed: 'Đã kết thúc',
      cancelled: 'Đã hủy',
    };
    return labels[status];
  };

  const filterTournaments = () => {
    let filtered = tournaments;

    // Filter by tab
    if (tabValue === 0) {
      filtered = filtered.filter(t => t.status === 'upcoming' || t.status === 'registration');
    } else if (tabValue === 1) {
      filtered = filtered.filter(t => t.status === 'ongoing');
    } else if (tabValue === 2) {
      filtered = filtered.filter(t => t.status === 'completed');
    }

    // Filter by search
    if (filters.search) {
      const search = filters.search.toLowerCase();
      filtered = filtered.filter(
        t =>
          t.name.toLowerCase().includes(search) ||
          t.venueName?.toLowerCase().includes(search)
      );
    }

    // Filter by sport
    if (filters.sport !== 'all') {
      filtered = filtered.filter(t => t.sport === filters.sport);
    }

    return filtered;
  };

  const filteredTournaments = filterTournaments();

  const upcomingCount = tournaments.filter(t => t.status === 'upcoming' || t.status === 'registration').length;
  const ongoingCount = tournaments.filter(t => t.status === 'ongoing').length;
  const completedCount = tournaments.filter(t => t.status === 'completed').length;

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">
          <TrophyIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
          Quản lý Giải đấu
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={loadTournaments}
          >
            Làm mới
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/tournaments/create')}
          >
            Tạo giải đấu mới
          </Button>
        </Box>
      </Box>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                placeholder="Tìm kiếm theo tên giải đấu, địa điểm..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                select
                fullWidth
                label="Môn thể thao"
                value={filters.sport}
                onChange={(e) => setFilters({ ...filters, sport: e.target.value })}
              >
                <MenuItem value="all">Tất cả</MenuItem>
                <MenuItem value="pickleball">Pickleball</MenuItem>
                <MenuItem value="tennis">Tennis</MenuItem>
              </TextField>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)}>
          <Tab label={`Sắp diễn ra (${upcomingCount})`} />
          <Tab label={`Đang thi đấu (${ongoingCount})`} />
          <Tab label={`Đã kết thúc (${completedCount})`} />
        </Tabs>
      </Box>

      {/* Tournament Grid */}
      <TabPanel value={tabValue} index={tabValue}>
        {loading ? (
          <Typography>Đang tải...</Typography>
        ) : filteredTournaments.length === 0 ? (
          <Card>
            <CardContent>
              <Typography align="center" color="text.secondary">
                Không có giải đấu nào
              </Typography>
            </CardContent>
          </Card>
        ) : (
          <Grid container spacing={3}>
            {filteredTournaments.map((tournament) => (
              <Grid item xs={12} md={6} lg={4} key={tournament.id}>
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    cursor: 'pointer',
                    '&:hover': {
                      boxShadow: 4,
                    },
                  }}
                  onClick={() => navigate(`/tournaments/${tournament.id}`)}
                >
                  <CardMedia
                    component="img"
                    height="180"
                    image={tournament.posterUrl || '/images/tournament-placeholder.jpg'}
                    alt={tournament.name}
                  />
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Chip
                        label={getStatusLabel(tournament.status)}
                        color={getStatusColor(tournament.status)}
                        size="small"
                      />
                      <Chip
                        label={tournament.sport === 'pickleball' ? 'Pickleball' : 'Tennis'}
                        size="small"
                        variant="outlined"
                      />
                    </Box>
                    <Typography variant="h6" gutterBottom>
                      {tournament.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      {tournament.venueName}
                    </Typography>
                    <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <DateIcon fontSize="small" />
                        <Typography variant="body2">
                          {new Date(tournament.startDate).toLocaleDateString('vi-VN')} -{' '}
                          {new Date(tournament.endDate).toLocaleDateString('vi-VN')}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <PeopleIcon fontSize="small" />
                        <Typography variant="body2">
                          {tournament.currentParticipants}/{tournament.maxParticipants} người tham gia
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <TrophyIcon fontSize="small" />
                        <Typography variant="body2">
                          Giải thưởng: {tournament.prizePool.toLocaleString('vi-VN')}đ
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </TabPanel>
    </Box>
  );
};

export default TournamentList;

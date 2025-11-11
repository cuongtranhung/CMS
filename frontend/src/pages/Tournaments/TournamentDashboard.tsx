import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  LinearProgress,
  Chip,
  Avatar,
  List,
  ListItem,
  ListItemText,
  Divider,
} from '@mui/material';
import {
  People as PeopleIcon,
  AttachMoney as MoneyIcon,
  EmojiEvents as TrophyIcon,
  Schedule as ScheduleIcon,
  TrendingUp as TrendingUpIcon,
  Star as StarIcon,
} from '@mui/icons-material';
import { useParams } from 'react-router-dom';
import tournamentService, { Tournament, TournamentStats } from '../../services/tournamentService';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  color: string;
  progress?: number;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, subtitle, icon, color, progress }) => {
  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box sx={{ flexGrow: 1 }}>
            <Typography color="text.secondary" gutterBottom>
              {title}
            </Typography>
            <Typography variant="h4" sx={{ mb: 1 }}>
              {value}
            </Typography>
            {subtitle && (
              <Typography variant="body2" color="text.secondary">
                {subtitle}
              </Typography>
            )}
            {progress !== undefined && (
              <Box sx={{ mt: 2 }}>
                <LinearProgress
                  variant="determinate"
                  value={progress}
                  sx={{
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: `${color}20`,
                    '& .MuiLinearProgress-bar': {
                      backgroundColor: color,
                    },
                  }}
                />
                <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                  {progress}% hoàn thành
                </Typography>
              </Box>
            )}
          </Box>
          <Avatar
            sx={{
              backgroundColor: `${color}20`,
              color: color,
              width: 56,
              height: 56,
            }}
          >
            {icon}
          </Avatar>
        </Box>
      </CardContent>
    </Card>
  );
};

const TournamentDashboard: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [stats, setStats] = useState<TournamentStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadData();
    }
  }, [id]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [tournamentData, statsData] = await Promise.all([
        tournamentService.getTournamentById(id!),
        tournamentService.getTournamentStats(id!),
      ]);
      setTournament(tournamentData);
      setStats(statsData);
    } catch (error) {
      console.error('Error loading tournament dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !tournament || !stats) {
    return <Typography>Đang tải...</Typography>;
  }

  const participantProgress = (tournament.currentParticipants / tournament.maxParticipants) * 100;
  const matchProgress = stats.matchesTotal > 0 ? (stats.matchesCompleted / stats.matchesTotal) * 100 : 0;
  const revenueProgress = tournament.prizePool > 0 ? (stats.totalRevenue / tournament.prizePool) * 100 : 0;

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Dashboard - {tournament.name}
      </Typography>

      <Grid container spacing={3}>
        {/* Participants */}
        <Grid item xs={12} md={6} lg={3}>
          <StatCard
            title="Người tham gia"
            value={`${tournament.currentParticipants}/${tournament.maxParticipants}`}
            subtitle="người đăng ký"
            icon={<PeopleIcon />}
            color="#2196f3"
            progress={participantProgress}
          />
        </Grid>

        {/* Revenue */}
        <Grid item xs={12} md={6} lg={3}>
          <StatCard
            title="Doanh thu"
            value={`${stats.totalRevenue.toLocaleString('vi-VN')}đ`}
            subtitle={`Mục tiêu: ${tournament.prizePool.toLocaleString('vi-VN')}đ`}
            icon={<MoneyIcon />}
            color="#4caf50"
            progress={revenueProgress}
          />
        </Grid>

        {/* Matches */}
        <Grid item xs={12} md={6} lg={3}>
          <StatCard
            title="Trận đấu"
            value={`${stats.matchesCompleted}/${stats.matchesTotal}`}
            subtitle="trận đã hoàn thành"
            icon={<ScheduleIcon />}
            color="#ff9800"
            progress={matchProgress}
          />
        </Grid>

        {/* Satisfaction */}
        <Grid item xs={12} md={6} lg={3}>
          <StatCard
            title="Đánh giá"
            value={stats.customerSatisfaction ? `${stats.customerSatisfaction}/5.0` : 'N/A'}
            subtitle="điểm trung bình"
            icon={<StarIcon />}
            color="#9c27b0"
          />
        </Grid>

        {/* Status Overview */}
        <Grid item xs={12} lg={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Tổng quan giải đấu
              </Typography>
              <Divider sx={{ my: 2 }} />
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      Trạng thái
                    </Typography>
                    <Chip
                      label={
                        tournament.status === 'upcoming'
                          ? 'Sắp diễn ra'
                          : tournament.status === 'registration'
                          ? 'Đang đăng ký'
                          : tournament.status === 'ongoing'
                          ? 'Đang thi đấu'
                          : tournament.status === 'completed'
                          ? 'Đã kết thúc'
                          : 'Đã hủy'
                      }
                      color={
                        tournament.status === 'ongoing'
                          ? 'warning'
                          : tournament.status === 'completed'
                          ? 'success'
                          : 'default'
                      }
                      sx={{ mt: 1 }}
                    />
                  </Box>
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      Môn thể thao
                    </Typography>
                    <Typography variant="body1">
                      {tournament.sport === 'pickleball' ? 'Pickleball' : 'Tennis'}
                    </Typography>
                  </Box>
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      Loại bracket
                    </Typography>
                    <Typography variant="body1">
                      {tournament.type === 'single-elimination'
                        ? 'Single Elimination'
                        : tournament.type === 'double-elimination'
                        ? 'Double Elimination'
                        : 'Round Robin'}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      Ngày bắt đầu
                    </Typography>
                    <Typography variant="body1">
                      {new Date(tournament.startDate).toLocaleDateString('vi-VN', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </Typography>
                  </Box>
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      Ngày kết thúc
                    </Typography>
                    <Typography variant="body1">
                      {new Date(tournament.endDate).toLocaleDateString('vi-VN', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </Typography>
                  </Box>
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      Hạn đăng ký
                    </Typography>
                    <Typography variant="body1">
                      {new Date(tournament.registrationDeadline).toLocaleDateString('vi-VN')}
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Quick Stats */}
        <Grid item xs={12} lg={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Thống kê nhanh
              </Typography>
              <Divider sx={{ my: 2 }} />
              <List>
                <ListItem>
                  <ListItemText
                    primary="Lệ phí tham gia"
                    secondary={`${tournament.entryFee.toLocaleString('vi-VN')}đ`}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Tổng giải thưởng"
                    secondary={`${tournament.prizePool.toLocaleString('vi-VN')}đ`}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Đã phân phối"
                    secondary={`${tournament.prizesDistributed.toLocaleString('vi-VN')}đ`}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Thời gian TB/trận"
                    secondary={`${stats.averageMatchDuration} phút`}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText primary="Số ảnh" secondary={`${stats.photoCount} ảnh`} />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default TournamentDashboard;

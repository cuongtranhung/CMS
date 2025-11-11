import React, { useState, useEffect } from 'react';
import { Box, Card, CardContent, Typography, Grid } from '@mui/material';
import {
  AttachMoney as MoneyIcon,
  People as PeopleIcon,
  EmojiEvents as TrophyIcon,
  Star as StarIcon,
  Photo as PhotoIcon,
  Schedule as ScheduleIcon,
} from '@mui/icons-material';
import { useParams } from 'react-router-dom';
import tournamentService, { Tournament, TournamentStats } from '../../services/tournamentService';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, color }) => {
  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography color="text.secondary" gutterBottom>
              {title}
            </Typography>
            <Typography variant="h4">{value}</Typography>
          </Box>
          <Box
            sx={{
              width: 60,
              height: 60,
              borderRadius: 2,
              backgroundColor: `${color}20`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: color,
            }}
          >
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

const TournamentAnalytics: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [stats, setStats] = useState<TournamentStats | null>(null);

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      const [tournamentData, statsData] = await Promise.all([
        tournamentService.getTournamentById(id!),
        tournamentService.getTournamentStats(id!),
      ]);
      setTournament(tournamentData);
      setStats(statsData);
    } catch (error) {
      console.error('Error loading analytics:', error);
    }
  };

  if (!tournament || !stats) {
    return <Typography>Đang tải...</Typography>;
  }

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Phân tích giải đấu
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6} lg={4}>
          <StatCard
            title="Tổng doanh thu"
            value={`${stats.totalRevenue.toLocaleString('vi-VN')}đ`}
            icon={<MoneyIcon fontSize="large" />}
            color="#4caf50"
          />
        </Grid>

        <Grid item xs={12} md={6} lg={4}>
          <StatCard
            title="Người tham gia"
            value={`${stats.participantCount}/${tournament.maxParticipants}`}
            icon={<PeopleIcon fontSize="large" />}
            color="#2196f3"
          />
        </Grid>

        <Grid item xs={12} md={6} lg={4}>
          <StatCard
            title="Trận đã hoàn thành"
            value={`${stats.matchesCompleted}/${stats.matchesTotal}`}
            icon={<ScheduleIcon fontSize="large" />}
            color="#ff9800"
          />
        </Grid>

        <Grid item xs={12} md={6} lg={4}>
          <StatCard
            title="Thời gian TB/trận"
            value={`${stats.averageMatchDuration} phút`}
            icon={<TrophyIcon fontSize="large" />}
            color="#9c27b0"
          />
        </Grid>

        <Grid item xs={12} md={6} lg={4}>
          <StatCard
            title="Số ảnh"
            value={stats.photoCount}
            icon={<PhotoIcon fontSize="large" />}
            color="#00bcd4"
          />
        </Grid>

        <Grid item xs={12} md={6} lg={4}>
          <StatCard
            title="Đánh giá"
            value={stats.customerSatisfaction ? `${stats.customerSatisfaction}/5.0` : 'N/A'}
            icon={<StarIcon fontSize="large" />}
            color="#ff5722"
          />
        </Grid>
      </Grid>

      <Grid container spacing={3} sx={{ mt: 1 }}>
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Thống kê chi tiết
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">
                    Lệ phí tham gia
                  </Typography>
                  <Typography variant="body1">
                    {tournament.entryFee.toLocaleString('vi-VN')}đ
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">
                    Tổng giải thưởng
                  </Typography>
                  <Typography variant="body1">
                    {tournament.prizePool.toLocaleString('vi-VN')}đ
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">
                    Đã phân phối
                  </Typography>
                  <Typography variant="body1">
                    {tournament.prizesDistributed.toLocaleString('vi-VN')}đ
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">
                    Tỷ lệ hoàn thành
                  </Typography>
                  <Typography variant="body1">
                    {stats.matchesTotal > 0
                      ? ((stats.matchesCompleted / stats.matchesTotal) * 100).toFixed(1)
                      : 0}
                    %
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default TournamentAnalytics;

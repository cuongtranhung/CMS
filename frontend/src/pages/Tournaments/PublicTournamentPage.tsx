import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardMedia,
  Typography,
  Button,
  Grid,
  Chip,
  Divider,
} from '@mui/material';
import {
  People as PeopleIcon,
  DateRange as DateIcon,
  EmojiEvents as TrophyIcon,
  LocationOn as LocationIcon,
  Phone as PhoneIcon,
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import tournamentService, { Tournament, BracketStructure } from '../../services/tournamentService';

const PublicTournamentPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [bracket, setBracket] = useState<BracketStructure | null>(null);

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      const [tournamentData, bracketData] = await Promise.all([
        tournamentService.getPublicTournament(id!),
        tournamentService.getPublicBracket(id!).catch(() => null),
      ]);
      setTournament(tournamentData);
      setBracket(bracketData);
    } catch (error) {
      console.error('Error loading tournament:', error);
    }
  };

  if (!tournament) {
    return <Typography>Đang tải...</Typography>;
  }

  const canRegister =
    tournament.status === 'registration' &&
    tournament.currentParticipants < tournament.maxParticipants &&
    new Date(tournament.registrationDeadline) > new Date();

  return (
    <Box sx={{ maxWidth: 1200, mx: 'auto', p: 3 }}>
      {/* Header */}
      <Card sx={{ mb: 3 }}>
        <CardMedia
          component="img"
          height="400"
          image={tournament.posterUrl || '/images/tournament-placeholder.jpg'}
          alt={tournament.name}
        />
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
            <Box>
              <Typography variant="h3" gutterBottom>
                {tournament.name}
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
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
                      : 'primary'
                  }
                />
                <Chip
                  label={tournament.sport === 'pickleball' ? 'Pickleball' : 'Tennis'}
                  variant="outlined"
                />
              </Box>
            </Box>
            {canRegister && (
              <Button
                variant="contained"
                size="large"
                onClick={() => navigate(`/tournaments/${id}/register`)}
              >
                Đăng ký tham gia
              </Button>
            )}
          </Box>

          <Typography variant="body1" paragraph>
            {tournament.description}
          </Typography>

          <Divider sx={{ my: 3 }} />

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <LocationIcon color="action" />
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Địa điểm
                  </Typography>
                  <Typography variant="body1">{tournament.venueName}</Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <DateIcon color="action" />
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Thời gian
                  </Typography>
                  <Typography variant="body1">
                    {new Date(tournament.startDate).toLocaleDateString('vi-VN')} -{' '}
                    {new Date(tournament.endDate).toLocaleDateString('vi-VN')}
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <DateIcon color="action" />
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Hạn đăng ký
                  </Typography>
                  <Typography variant="body1">
                    {new Date(tournament.registrationDeadline).toLocaleDateString('vi-VN')}
                  </Typography>
                </Box>
              </Box>
            </Grid>

            <Grid item xs={12} md={6}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <PeopleIcon color="action" />
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Người tham gia
                  </Typography>
                  <Typography variant="body1">
                    {tournament.currentParticipants}/{tournament.maxParticipants} người
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <TrophyIcon color="action" />
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Giải thưởng
                  </Typography>
                  <Typography variant="body1">{tournament.prizePool.toLocaleString('vi-VN')}đ</Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <TrophyIcon color="action" />
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Lệ phí tham gia
                  </Typography>
                  <Typography variant="body1">{tournament.entryFee.toLocaleString('vi-VN')}đ</Typography>
                </Box>
              </Box>

              {tournament.contact && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <PhoneIcon color="action" />
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Liên hệ
                    </Typography>
                    <Typography variant="body1">{tournament.contact}</Typography>
                  </Box>
                </Box>
              )}
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Rules */}
      {tournament.rules && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h5" gutterBottom>
              Thể lệ giải đấu
            </Typography>
            <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
              {tournament.rules}
            </Typography>
          </CardContent>
        </Card>
      )}

      {/* Bracket Preview */}
      {bracket && bracket.matches.length > 0 && (
        <Card>
          <CardContent>
            <Typography variant="h5" gutterBottom>
              Bracket giải đấu
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {bracket.matches.length} trận đấu
            </Typography>
            <Button variant="outlined" sx={{ mt: 2 }}>
              Xem bracket đầy đủ
            </Button>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default PublicTournamentPage;

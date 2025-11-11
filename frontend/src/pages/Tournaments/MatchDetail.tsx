import React, { useState, useEffect } from 'react';
import { Box, Card, CardContent, Typography, Grid, Chip, Button } from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import tournamentService, { Match } from '../../services/tournamentService';

const MatchDetail: React.FC = () => {
  const { id, matchId } = useParams<{ id: string; matchId: string }>();
  const navigate = useNavigate();
  const [match, setMatch] = useState<Match | null>(null);

  useEffect(() => {
    loadMatch();
  }, [id, matchId]);

  const loadMatch = async () => {
    try {
      const data = await tournamentService.getMatchById(id!, matchId!);
      setMatch(data);
    } catch (error) {
      console.error('Error loading match:', error);
    }
  };

  if (!match) return <Typography>Đang tải...</Typography>;

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Chi tiết trận đấu #{match.matchNumber}
      </Typography>
      <Card>
        <CardContent>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Typography variant="h6">{match.participant1Name}</Typography>
              <Typography variant="h3">{match.participant1Score ?? '-'}</Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="h6">{match.participant2Name}</Typography>
              <Typography variant="h3">{match.participant2Score ?? '-'}</Typography>
            </Grid>
            <Grid item xs={12}>
              <Typography variant="body2" color="text.secondary">
                Vòng: {match.roundName}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Thời gian: {match.scheduledTime ? new Date(match.scheduledTime).toLocaleString('vi-VN') : 'Chưa xếp lịch'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Sân: {match.courtName || 'Chưa có'}
              </Typography>
              <Chip label={match.status} sx={{ mt: 1 }} />
            </Grid>
          </Grid>
          <Box sx={{ mt: 3 }}>
            <Button variant="outlined" onClick={() => navigate(`/tournaments/${id}`)}>
              Quay lại
            </Button>
            {match.status === 'scheduled' && (
              <Button variant="contained" sx={{ ml: 2 }} onClick={() => navigate(`/tournaments/${id}/matches/${matchId}/score`)}>
                Ghi điểm
              </Button>
            )}
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default MatchDetail;

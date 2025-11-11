import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  TextField,
  IconButton,
  Paper,
  Chip,
} from '@mui/material';
import {
  Add as AddIcon,
  Remove as RemoveIcon,
  PlayArrow as StartIcon,
  Stop as StopIcon,
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import tournamentService, { Match } from '../../services/tournamentService';

const LiveScoring: React.FC = () => {
  const { id, matchId } = useParams<{ id: string; matchId: string }>();
  const navigate = useNavigate();
  const [match, setMatch] = useState<Match | null>(null);
  const [loading, setLoading] = useState(true);
  const [scores, setScores] = useState({
    participant1Score: 0,
    participant2Score: 0,
  });

  useEffect(() => {
    loadMatch();
  }, [id, matchId]);

  const loadMatch = async () => {
    try {
      setLoading(true);
      const data = await tournamentService.getMatchById(id!, matchId!);
      setMatch(data);
      setScores({
        participant1Score: data.participant1Score || 0,
        participant2Score: data.participant2Score || 0,
      });
    } catch (error) {
      console.error('Error loading match:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStartMatch = async () => {
    try {
      await tournamentService.startMatch(id!, matchId!);
      loadMatch();
    } catch (error) {
      console.error('Error starting match:', error);
    }
  };

  const handleUpdateScore = async () => {
    try {
      const winnerId =
        scores.participant1Score > scores.participant2Score
          ? match?.participant1Id
          : match?.participant2Id;

      await tournamentService.updateMatchScore(id!, matchId!, {
        ...scores,
        winnerId,
      });
      loadMatch();
    } catch (error) {
      console.error('Error updating score:', error);
    }
  };

  const handleCompleteMatch = async () => {
    try {
      const winnerId =
        scores.participant1Score > scores.participant2Score
          ? match?.participant1Id
          : match?.participant2Id;

      await tournamentService.updateMatchScore(id!, matchId!, {
        ...scores,
        winnerId,
        status: 'completed',
      });
      await tournamentService.completeMatch(id!, matchId!);
      navigate(`/tournaments/${id}/matches/${matchId}`);
    } catch (error) {
      console.error('Error completing match:', error);
    }
  };

  if (loading || !match) {
    return <Typography>Đang tải...</Typography>;
  }

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Ghi điểm trận đấu
      </Typography>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12}>
              <Typography variant="body2" color="text.secondary">
                Trận {match.matchNumber} - {match.roundName}
              </Typography>
              {match.status === 'in-progress' && (
                <Chip label="Đang thi đấu" color="warning" size="small" sx={{ ml: 1 }} />
              )}
            </Grid>
            <Grid item xs={12}>
              <Typography variant="body2">
                {new Date(match.scheduledTime!).toLocaleString('vi-VN')}
                {match.courtName && ` - ${match.courtName}`}
              </Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Grid container spacing={3}>
        {/* Participant 1 */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, textAlign: 'center', backgroundColor: '#e3f2fd' }}>
            <Typography variant="h6" gutterBottom>
              {match.participant1Name}
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 2, my: 3 }}>
              <IconButton
                color="primary"
                size="large"
                onClick={() =>
                  setScores({ ...scores, participant1Score: Math.max(0, scores.participant1Score - 1) })
                }
              >
                <RemoveIcon fontSize="large" />
              </IconButton>
              <Typography variant="h1" sx={{ minWidth: 120, textAlign: 'center' }}>
                {scores.participant1Score}
              </Typography>
              <IconButton
                color="primary"
                size="large"
                onClick={() => setScores({ ...scores, participant1Score: scores.participant1Score + 1 })}
              >
                <AddIcon fontSize="large" />
              </IconButton>
            </Box>
            <TextField
              type="number"
              label="Nhập điểm số"
              value={scores.participant1Score}
              onChange={(e) => setScores({ ...scores, participant1Score: Number(e.target.value) })}
              inputProps={{ min: 0 }}
              fullWidth
            />
          </Paper>
        </Grid>

        {/* Participant 2 */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, textAlign: 'center', backgroundColor: '#fff3e0' }}>
            <Typography variant="h6" gutterBottom>
              {match.participant2Name}
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 2, my: 3 }}>
              <IconButton
                color="primary"
                size="large"
                onClick={() =>
                  setScores({ ...scores, participant2Score: Math.max(0, scores.participant2Score - 1) })
                }
              >
                <RemoveIcon fontSize="large" />
              </IconButton>
              <Typography variant="h1" sx={{ minWidth: 120, textAlign: 'center' }}>
                {scores.participant2Score}
              </Typography>
              <IconButton
                color="primary"
                size="large"
                onClick={() => setScores({ ...scores, participant2Score: scores.participant2Score + 1 })}
              >
                <AddIcon fontSize="large" />
              </IconButton>
            </Box>
            <TextField
              type="number"
              label="Nhập điểm số"
              value={scores.participant2Score}
              onChange={(e) => setScores({ ...scores, participant2Score: Number(e.target.value) })}
              inputProps={{ min: 0 }}
              fullWidth
            />
          </Paper>
        </Grid>
      </Grid>

      <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, mt: 4 }}>
        {match.status !== 'in-progress' && (
          <Button variant="contained" startIcon={<StartIcon />} onClick={handleStartMatch}>
            Bắt đầu trận đấu
          </Button>
        )}
        {match.status === 'in-progress' && (
          <>
            <Button variant="outlined" onClick={handleUpdateScore}>
              Cập nhật điểm
            </Button>
            <Button variant="contained" color="success" onClick={handleCompleteMatch}>
              Kết thúc trận đấu
            </Button>
          </>
        )}
        <Button variant="outlined" onClick={() => navigate(`/tournaments/${id}`)}>
          Quay lại
        </Button>
      </Box>
    </Box>
  );
};

export default LiveScoring;

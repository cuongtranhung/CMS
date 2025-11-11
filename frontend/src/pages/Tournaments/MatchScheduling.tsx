import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  TextField,
  MenuItem,
  List,
  ListItem,
  ListItemText,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import { Schedule as ScheduleIcon } from '@mui/icons-material';
import { useParams } from 'react-router-dom';
import tournamentService, { Match } from '../../services/tournamentService';

const MatchScheduling: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [scheduleDialogOpen, setScheduleDialogOpen] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [scheduleData, setScheduleData] = useState({
    courtId: '',
    scheduledTime: '',
  });

  useEffect(() => {
    loadMatches();
  }, [id]);

  const loadMatches = async () => {
    try {
      setLoading(true);
      const data = await tournamentService.getMatches(id!);
      setMatches(data);
    } catch (error) {
      console.error('Error loading matches:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleScheduleMatch = async () => {
    if (!selectedMatch) return;
    try {
      await tournamentService.scheduleMatch(id!, selectedMatch.id, scheduleData);
      setScheduleDialogOpen(false);
      loadMatches();
    } catch (error) {
      console.error('Error scheduling match:', error);
    }
  };

  const unscheduledMatches = matches.filter((m) => !m.scheduledTime && m.participant1Id && m.participant2Id);
  const scheduledMatches = matches.filter((m) => m.scheduledTime);

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        <ScheduleIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
        Lịch thi đấu ({matches.length} trận)
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Chưa xếp lịch ({unscheduledMatches.length})
              </Typography>
              <List>
                {unscheduledMatches.map((match) => (
                  <ListItem
                    key={match.id}
                    secondaryAction={
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => {
                          setSelectedMatch(match);
                          setScheduleDialogOpen(true);
                        }}
                      >
                        Xếp lịch
                      </Button>
                    }
                  >
                    <ListItemText
                      primary={`Trận ${match.matchNumber}: ${match.roundName}`}
                      secondary={`${match.participant1Name} vs ${match.participant2Name}`}
                    />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Đã xếp lịch ({scheduledMatches.length})
              </Typography>
              <List>
                {scheduledMatches.map((match) => (
                  <ListItem key={match.id}>
                    <ListItemText
                      primary={`Trận ${match.matchNumber}: ${match.participant1Name} vs ${match.participant2Name}`}
                      secondary={
                        <>
                          {new Date(match.scheduledTime!).toLocaleString('vi-VN')}
                          {match.courtName && ` - ${match.courtName}`}
                          <br />
                          <Chip
                            label={
                              match.status === 'completed'
                                ? 'Kết thúc'
                                : match.status === 'in-progress'
                                ? 'Đang đấu'
                                : 'Chưa bắt đầu'
                            }
                            size="small"
                            color={
                              match.status === 'completed'
                                ? 'success'
                                : match.status === 'in-progress'
                                ? 'warning'
                                : 'default'
                            }
                            sx={{ mt: 0.5 }}
                          />
                        </>
                      }
                    />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Dialog open={scheduleDialogOpen} onClose={() => setScheduleDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Xếp lịch trận đấu</DialogTitle>
        <DialogContent>
          {selectedMatch && (
            <>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Trận {selectedMatch.matchNumber}: {selectedMatch.participant1Name} vs{' '}
                {selectedMatch.participant2Name}
              </Typography>
              <TextField
                select
                fullWidth
                label="Sân"
                value={scheduleData.courtId}
                onChange={(e) => setScheduleData({ ...scheduleData, courtId: e.target.value })}
                sx={{ mt: 2, mb: 2 }}
              >
                <MenuItem value="court1">Sân 1</MenuItem>
                <MenuItem value="court2">Sân 2</MenuItem>
                <MenuItem value="court3">Sân 3</MenuItem>
              </TextField>
              <TextField
                fullWidth
                type="datetime-local"
                label="Thời gian"
                value={scheduleData.scheduledTime}
                onChange={(e) => setScheduleData({ ...scheduleData, scheduledTime: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setScheduleDialogOpen(false)}>Hủy</Button>
          <Button variant="contained" onClick={handleScheduleMatch}>
            Lưu
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default MatchScheduling;

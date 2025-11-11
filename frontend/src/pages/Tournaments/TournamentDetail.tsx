import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardMedia,
  Typography,
  Button,
  Tabs,
  Tab,
  Chip,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  People as PeopleIcon,
  EmojiEvents as TrophyIcon,
  Schedule as ScheduleIcon,
  Assessment as AssessmentIcon,
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import tournamentService, { Tournament } from '../../services/tournamentService';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index }) => {
  return (
    <div role="tabpanel" hidden={value !== index}>
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
};

const TournamentDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [loading, setLoading] = useState(true);
  const [tabValue, setTabValue] = useState(0);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [newStatus, setNewStatus] = useState<Tournament['status']>('upcoming');

  useEffect(() => {
    if (id) {
      loadTournament();
    }
  }, [id]);

  const loadTournament = async () => {
    try {
      setLoading(true);
      const data = await tournamentService.getTournamentById(id!);
      setTournament(data);
      setNewStatus(data.status);
    } catch (error) {
      console.error('Error loading tournament:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async () => {
    try {
      await tournamentService.updateTournamentStatus(id!, newStatus);
      setStatusDialogOpen(false);
      loadTournament();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Bạn có chắc muốn xóa giải đấu này?')) {
      try {
        await tournamentService.deleteTournament(id!);
        navigate('/tournaments');
      } catch (error) {
        console.error('Error deleting tournament:', error);
      }
    }
  };

  if (loading || !tournament) {
    return <Typography>Đang tải...</Typography>;
  }

  return (
    <Box>
      {/* Header */}
      <Card sx={{ mb: 3 }}>
        <CardMedia
          component="img"
          height="300"
          image={tournament.posterUrl || '/images/tournament-placeholder.jpg'}
          alt={tournament.name}
        />
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
            <Box>
              <Typography variant="h4" gutterBottom>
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
                      : 'default'
                  }
                />
                <Chip
                  label={tournament.sport === 'pickleball' ? 'Pickleball' : 'Tennis'}
                  variant="outlined"
                />
                <Chip
                  label={
                    tournament.type === 'single-elimination'
                      ? 'Single Elimination'
                      : tournament.type === 'double-elimination'
                      ? 'Double Elimination'
                      : 'Round Robin'
                  }
                  variant="outlined"
                />
              </Box>
            </Box>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                variant="outlined"
                startIcon={<EditIcon />}
                onClick={() => setStatusDialogOpen(true)}
              >
                Đổi trạng thái
              </Button>
              <Button variant="outlined" color="error" startIcon={<DeleteIcon />} onClick={handleDelete}>
                Xóa
              </Button>
            </Box>
          </Box>

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Typography variant="body1" paragraph>
                {tournament.description}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                <strong>Địa điểm:</strong> {tournament.venueName}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                <strong>Ngày:</strong> {new Date(tournament.startDate).toLocaleDateString('vi-VN')} -{' '}
                {new Date(tournament.endDate).toLocaleDateString('vi-VN')}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                <strong>Hạn đăng ký:</strong>{' '}
                {new Date(tournament.registrationDeadline).toLocaleDateString('vi-VN')}
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="body2" color="text.secondary">
                <strong>Người tham gia:</strong> {tournament.currentParticipants}/{tournament.maxParticipants}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                <strong>Lệ phí:</strong> {tournament.entryFee.toLocaleString('vi-VN')}đ
              </Typography>
              <Typography variant="body2" color="text.secondary">
                <strong>Giải thưởng:</strong> {tournament.prizePool.toLocaleString('vi-VN')}đ
              </Typography>
              {tournament.contact && (
                <Typography variant="body2" color="text.secondary">
                  <strong>Liên hệ:</strong> {tournament.contact}
                </Typography>
              )}
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)}>
          <Tab icon={<AssessmentIcon />} label="Dashboard" />
          <Tab icon={<TrophyIcon />} label="Bracket" />
          <Tab icon={<PeopleIcon />} label="Người tham gia" />
          <Tab icon={<ScheduleIcon />} label="Lịch thi đấu" />
        </Tabs>
      </Box>

      <TabPanel value={tabValue} index={0}>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button variant="contained" onClick={() => navigate(`/tournaments/${id}/dashboard`)}>
            Xem Dashboard đầy đủ
          </Button>
        </Box>
      </TabPanel>

      <TabPanel value={tabValue} index={1}>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="contained"
            onClick={() =>
              navigate(
                `/tournaments/${id}/bracket/${
                  tournament.type === 'single-elimination'
                    ? 'single'
                    : tournament.type === 'double-elimination'
                    ? 'double'
                    : 'round-robin'
                }`
              )
            }
          >
            Xem Bracket
          </Button>
          <Button variant="outlined" onClick={() => navigate(`/tournaments/${id}/participants`)}>
            Quản lý người tham gia
          </Button>
        </Box>
      </TabPanel>

      <TabPanel value={tabValue} index={2}>
        <Button variant="contained" onClick={() => navigate(`/tournaments/${id}/participants`)}>
          Quản lý người tham gia
        </Button>
      </TabPanel>

      <TabPanel value={tabValue} index={3}>
        <Button variant="contained" onClick={() => navigate(`/tournaments/${id}/scheduling`)}>
          Xem lịch thi đấu
        </Button>
      </TabPanel>

      {/* Status Change Dialog */}
      <Dialog open={statusDialogOpen} onClose={() => setStatusDialogOpen(false)}>
        <DialogTitle>Thay đổi trạng thái giải đấu</DialogTitle>
        <DialogContent>
          <TextField
            select
            fullWidth
            label="Trạng thái"
            value={newStatus}
            onChange={(e) => setNewStatus(e.target.value as Tournament['status'])}
            sx={{ mt: 2 }}
          >
            <MenuItem value="upcoming">Sắp diễn ra</MenuItem>
            <MenuItem value="registration">Đang đăng ký</MenuItem>
            <MenuItem value="ongoing">Đang thi đấu</MenuItem>
            <MenuItem value="completed">Đã kết thúc</MenuItem>
            <MenuItem value="cancelled">Đã hủy</MenuItem>
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setStatusDialogOpen(false)}>Hủy</Button>
          <Button variant="contained" onClick={handleStatusChange}>
            Lưu
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default TournamentDetail;

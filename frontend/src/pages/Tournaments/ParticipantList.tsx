import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Chip,
  IconButton,
  TextField,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Search as SearchIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  Download as DownloadIcon,
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import tournamentService, { Participant } from '../../services/tournamentService';

const ParticipantList: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [filteredParticipants, setFilteredParticipants] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [seedDialogOpen, setSeedDialogOpen] = useState(false);
  const [selectedParticipant, setSelectedParticipant] = useState<Participant | null>(null);
  const [seedNumber, setSeedNumber] = useState(1);

  useEffect(() => {
    loadParticipants();
  }, [id]);

  useEffect(() => {
    if (search) {
      const filtered = participants.filter(
        (p) =>
          p.userName.toLowerCase().includes(search.toLowerCase()) ||
          p.userPhone.includes(search)
      );
      setFilteredParticipants(filtered);
    } else {
      setFilteredParticipants(participants);
    }
  }, [search, participants]);

  const loadParticipants = async () => {
    try {
      setLoading(true);
      const data = await tournamentService.getParticipants(id!);
      setParticipants(data);
      setFilteredParticipants(data);
    } catch (error) {
      console.error('Error loading participants:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAssignSeed = async () => {
    if (!selectedParticipant) return;
    try {
      await tournamentService.updateParticipant(id!, selectedParticipant.id, {
        seedNumber,
      });
      setSeedDialogOpen(false);
      loadParticipants();
    } catch (error) {
      console.error('Error assigning seed:', error);
    }
  };

  const handleWithdraw = async (participantId: string) => {
    if (window.confirm('Bạn có chắc muốn rút người tham gia này?')) {
      try {
        await tournamentService.withdrawParticipant(id!, participantId);
        loadParticipants();
      } catch (error) {
        console.error('Error withdrawing participant:', error);
      }
    }
  };

  const getStatusLabel = (status: Participant['status']) => {
    const labels: Record<Participant['status'], string> = {
      registered: 'Đã đăng ký',
      confirmed: 'Đã xác nhận',
      'checked-in': 'Đã check-in',
      withdrawn: 'Đã rút',
    };
    return labels[status];
  };

  const getStatusColor = (status: Participant['status']) => {
    const colors: Record<Participant['status'], 'default' | 'primary' | 'success' | 'error'> = {
      registered: 'default',
      confirmed: 'primary',
      'checked-in': 'success',
      withdrawn: 'error',
    };
    return colors[status];
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5">
          Danh sách người tham gia ({filteredParticipants.length})
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button variant="outlined" startIcon={<DownloadIcon />}>
            Xuất Excel
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate(`/tournaments/${id}/register`)}
          >
            Thêm người tham gia
          </Button>
        </Box>
      </Box>

      <Card>
        <CardContent>
          <TextField
            fullWidth
            placeholder="Tìm kiếm theo tên, số điện thoại..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
            sx={{ mb: 3 }}
          />

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Seed</TableCell>
                  <TableCell>Tên</TableCell>
                  <TableCell>Số điện thoại</TableCell>
                  <TableCell>Trình độ</TableCell>
                  <TableCell>Trạng thái</TableCell>
                  <TableCell>Thanh toán</TableCell>
                  <TableCell>Ngày đăng ký</TableCell>
                  <TableCell align="right">Thao tác</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center">
                      Đang tải...
                    </TableCell>
                  </TableRow>
                ) : filteredParticipants.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center">
                      Không có người tham gia nào
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredParticipants.map((participant) => (
                    <TableRow key={participant.id}>
                      <TableCell>
                        {participant.seedNumber ? (
                          <Chip label={`#${participant.seedNumber}`} size="small" color="primary" />
                        ) : (
                          <Button
                            size="small"
                            onClick={() => {
                              setSelectedParticipant(participant);
                              setSeedDialogOpen(true);
                            }}
                          >
                            Gán seed
                          </Button>
                        )}
                      </TableCell>
                      <TableCell>{participant.userName}</TableCell>
                      <TableCell>{participant.userPhone}</TableCell>
                      <TableCell>{participant.skillLevel || '-'}</TableCell>
                      <TableCell>
                        <Chip
                          label={getStatusLabel(participant.status)}
                          color={getStatusColor(participant.status)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={
                            participant.paymentStatus === 'paid'
                              ? 'Đã thanh toán'
                              : participant.paymentStatus === 'refunded'
                              ? 'Đã hoàn tiền'
                              : 'Chưa thanh toán'
                          }
                          color={participant.paymentStatus === 'paid' ? 'success' : 'default'}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        {new Date(participant.registeredAt).toLocaleDateString('vi-VN')}
                      </TableCell>
                      <TableCell align="right">
                        <IconButton size="small" color="error" onClick={() => handleWithdraw(participant.id)}>
                          <DeleteIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Seed Assignment Dialog */}
      <Dialog open={seedDialogOpen} onClose={() => setSeedDialogOpen(false)}>
        <DialogTitle>Gán Seed Number</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            type="number"
            label="Seed Number"
            value={seedNumber}
            onChange={(e) => setSeedNumber(Number(e.target.value))}
            inputProps={{ min: 1, max: participants.length }}
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSeedDialogOpen(false)}>Hủy</Button>
          <Button variant="contained" onClick={handleAssignSeed}>
            Lưu
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ParticipantList;

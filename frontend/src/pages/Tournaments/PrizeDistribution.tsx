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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Autocomplete,
} from '@mui/material';
import { useParams } from 'react-router-dom';
import tournamentService, { Prize, Participant } from '../../services/tournamentService';

const PrizeDistribution: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [prizes, setPrizes] = useState<Prize[]>([]);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedPrize, setSelectedPrize] = useState<Prize | null>(null);
  const [selectedRecipient, setSelectedRecipient] = useState<Participant | null>(null);

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      const [prizesData, participantsData] = await Promise.all([
        tournamentService.getPrizes(id!),
        tournamentService.getParticipants(id!),
      ]);
      setPrizes(prizesData);
      setParticipants(participantsData);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const handleDistribute = async () => {
    if (!selectedPrize || !selectedRecipient) return;
    try {
      await tournamentService.distributePrize(id!, selectedPrize.id, {
        recipientId: selectedRecipient.id,
      });
      setDialogOpen(false);
      loadData();
    } catch (error) {
      console.error('Error distributing prize:', error);
    }
  };

  const totalPrizePool = prizes.reduce((sum, p) => sum + p.amount, 0);
  const distributedAmount = prizes.filter((p) => p.status === 'distributed').reduce((sum, p) => sum + p.amount, 0);

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Quản lý giải thưởng
      </Typography>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Box>
              <Typography variant="body2" color="text.secondary">
                Tổng giải thưởng
              </Typography>
              <Typography variant="h5">{totalPrizePool.toLocaleString('vi-VN')}đ</Typography>
            </Box>
            <Box>
              <Typography variant="body2" color="text.secondary">
                Đã phân phối
              </Typography>
              <Typography variant="h5" color="success.main">
                {distributedAmount.toLocaleString('vi-VN')}đ
              </Typography>
            </Box>
            <Box>
              <Typography variant="body2" color="text.secondary">
                Còn lại
              </Typography>
              <Typography variant="h5" color="warning.main">
                {(totalPrizePool - distributedAmount).toLocaleString('vi-VN')}đ
              </Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Hạng</TableCell>
                  <TableCell>Giải thưởng</TableCell>
                  <TableCell>Người nhận</TableCell>
                  <TableCell>Trạng thái</TableCell>
                  <TableCell align="right">Thao tác</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {prizes.map((prize) => (
                  <TableRow key={prize.id}>
                    <TableCell>{prize.positionName}</TableCell>
                    <TableCell>{prize.amount.toLocaleString('vi-VN')}đ</TableCell>
                    <TableCell>{prize.recipientName || '-'}</TableCell>
                    <TableCell>
                      <Chip
                        label={prize.status === 'distributed' ? 'Đã phát' : 'Chưa phát'}
                        color={prize.status === 'distributed' ? 'success' : 'default'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="right">
                      {prize.status === 'pending' && (
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => {
                            setSelectedPrize(prize);
                            setDialogOpen(true);
                          }}
                        >
                          Phân phối
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Phân phối giải thưởng</DialogTitle>
        <DialogContent>
          {selectedPrize && (
            <>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Hạng: {selectedPrize.positionName}
              </Typography>
              <Typography variant="h6" gutterBottom>
                Giải thưởng: {selectedPrize.amount.toLocaleString('vi-VN')}đ
              </Typography>
              <Autocomplete
                options={participants}
                getOptionLabel={(option) => `${option.userName} - ${option.userPhone}`}
                value={selectedRecipient}
                onChange={(e, value) => setSelectedRecipient(value)}
                renderInput={(params) => <TextField {...params} label="Chọn người nhận" sx={{ mt: 2 }} />}
              />
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Hủy</Button>
          <Button variant="contained" onClick={handleDistribute} disabled={!selectedRecipient}>
            Xác nhận
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PrizeDistribution;

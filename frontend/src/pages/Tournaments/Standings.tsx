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
} from '@mui/material';
import { useParams } from 'react-router-dom';
import tournamentService, { Participant } from '../../services/tournamentService';

const Standings: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [standings, setStandings] = useState<Participant[]>([]);

  useEffect(() => {
    loadStandings();
  }, [id]);

  const loadStandings = async () => {
    try {
      const data = await tournamentService.getStandings(id!);
      setStandings(data);
    } catch (error) {
      console.error('Error loading standings:', error);
    }
  };

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Bảng xếp hạng
      </Typography>
      <Card>
        <CardContent>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Hạng</TableCell>
                  <TableCell>Tên</TableCell>
                  <TableCell align="center">Trận đấu</TableCell>
                  <TableCell align="center">Thắng</TableCell>
                  <TableCell align="center">Thua</TableCell>
                  <TableCell align="center">Điểm</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {standings.map((participant, index) => (
                  <TableRow key={participant.id}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{participant.userName}</TableCell>
                    <TableCell align="center">-</TableCell>
                    <TableCell align="center">-</TableCell>
                    <TableCell align="center">-</TableCell>
                    <TableCell align="center">-</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Standings;

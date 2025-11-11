import React from 'react';
import { Box, Card, CardContent, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, Button, IconButton, LinearProgress } from '@mui/material';
import { Add, Visibility, Stop, EmojiEvents } from '@mui/icons-material';

const ABTesting: React.FC = () => {
  const tests = [
    { id: 1, name: 'Email subject test', variants: 2, status: 'running', winner: null, conversions: [45, 38] },
    { id: 2, name: 'Landing page design', variants: 3, status: 'completed', winner: 'B', conversions: [120, 145, 98] },
    { id: 3, name: 'SMS timing test', variants: 2, status: 'draft', winner: null, conversions: [0, 0] },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running': return 'success';
      case 'completed': return 'default';
      case 'draft': return 'info';
      default: return 'default';
    }
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">A/B Testing</Typography>
        <Button variant="contained" startIcon={<Add />}>Tạo Test Mới</Button>
      </Box>

      <Card>
        <CardContent>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Tên Test</TableCell>
                  <TableCell align="center">Số Biến Thể</TableCell>
                  <TableCell>Chuyển Đổi</TableCell>
                  <TableCell align="center">Trạng Thái</TableCell>
                  <TableCell align="center">Chiến Thắng</TableCell>
                  <TableCell align="right">Hành Động</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {tests.map((test) => (
                  <TableRow key={test.id}>
                    <TableCell><strong>{test.name}</strong></TableCell>
                    <TableCell align="center">{test.variants}</TableCell>
                    <TableCell>
                      <Box>
                        {test.conversions.map((conv, idx) => (
                          <Box key={idx} display="flex" alignItems="center" gap={1} mb={0.5}>
                            <Typography variant="body2" sx={{ minWidth: 30 }}>
                              {String.fromCharCode(65 + idx)}:
                            </Typography>
                            <LinearProgress variant="determinate" value={(conv / Math.max(...test.conversions)) * 100} sx={{ flex: 1, height: 8 }} />
                            <Typography variant="body2" sx={{ minWidth: 40 }}>
                              {conv}
                            </Typography>
                          </Box>
                        ))}
                      </Box>
                    </TableCell>
                    <TableCell align="center">
                      <Chip label={test.status} color={getStatusColor(test.status)} size="small" />
                    </TableCell>
                    <TableCell align="center">
                      {test.winner ? (
                        <Chip icon={<EmojiEvents />} label={`Variant ${test.winner}`} color="success" size="small" />
                      ) : (
                        '-'
                      )}
                    </TableCell>
                    <TableCell align="right">
                      <IconButton size="small"><Visibility /></IconButton>
                      {test.status === 'running' && <IconButton size="small" color="error"><Stop /></IconButton>}
                    </TableCell>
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

export default ABTesting;

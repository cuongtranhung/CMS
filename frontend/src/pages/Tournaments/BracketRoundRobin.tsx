import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Tabs,
  Tab,
} from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import tournamentService, { BracketStructure, Match, Participant } from '../../services/tournamentService';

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

interface StandingsRow {
  participantId: string;
  participantName: string;
  played: number;
  won: number;
  lost: number;
  points: number;
}

const BracketRoundRobin: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [bracket, setBracket] = useState<BracketStructure | null>(null);
  const [loading, setLoading] = useState(true);
  const [tabValue, setTabValue] = useState(0);

  useEffect(() => {
    if (id) {
      loadBracket();
    }
  }, [id]);

  const loadBracket = async () => {
    try {
      setLoading(true);
      const data = await tournamentService.getBracket(id!);
      setBracket(data);
    } catch (error) {
      console.error('Error loading bracket:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateBracket = async () => {
    try {
      const data = await tournamentService.generateBracket(id!);
      setBracket(data);
    } catch (error) {
      console.error('Error generating bracket:', error);
    }
  };

  const handleMatchClick = (match: Match) => {
    navigate(`/tournaments/${id}/matches/${match.id}`);
  };

  const calculateStandings = (groupMatches: Match[], participants: Participant[]): StandingsRow[] => {
    const standings: Record<string, StandingsRow> = {};

    // Initialize standings
    participants.forEach((p) => {
      standings[p.id] = {
        participantId: p.id,
        participantName: p.userName,
        played: 0,
        won: 0,
        lost: 0,
        points: 0,
      };
    });

    // Calculate from matches
    groupMatches.forEach((match) => {
      if (match.status === 'completed' && match.winnerId) {
        if (match.participant1Id && standings[match.participant1Id]) {
          standings[match.participant1Id].played++;
          if (match.winnerId === match.participant1Id) {
            standings[match.participant1Id].won++;
            standings[match.participant1Id].points += 3; // 3 points for win
          } else {
            standings[match.participant1Id].lost++;
          }
        }
        if (match.participant2Id && standings[match.participant2Id]) {
          standings[match.participant2Id].played++;
          if (match.winnerId === match.participant2Id) {
            standings[match.participant2Id].won++;
            standings[match.participant2Id].points += 3;
          } else {
            standings[match.participant2Id].lost++;
          }
        }
      }
    });

    return Object.values(standings).sort((a, b) => b.points - a.points || b.won - a.won);
  };

  if (loading) {
    return <Typography>Đang tải...</Typography>;
  }

  if (!bracket || bracket.matches.length === 0) {
    return (
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Bracket Round Robin
          </Typography>
          <Typography color="text.secondary" paragraph>
            Bracket chưa được tạo. Vui lòng tạo bracket để bắt đầu giải đấu.
          </Typography>
          <Button variant="contained" onClick={handleGenerateBracket}>
            Tạo Bracket
          </Button>
        </CardContent>
      </Card>
    );
  }

  // Group participants and matches by group (assuming 4 groups)
  const groups = [
    { name: 'Bảng A', participants: bracket.participants.slice(0, 8) },
    { name: 'Bảng B', participants: bracket.participants.slice(8, 16) },
    { name: 'Bảng C', participants: bracket.participants.slice(16, 24) },
    { name: 'Bảng D', participants: bracket.participants.slice(24, 32) },
  ];

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5">Bracket Round Robin (4 bảng × 8 người)</Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button variant="outlined" onClick={() => navigate(`/tournaments/${id}`)}>
            Quay lại
          </Button>
          <Button
            variant="outlined"
            color="warning"
            onClick={() => {
              if (window.confirm('Bạn có chắc muốn tạo lại bracket?')) {
                tournamentService.regenerateBracket(id!).then(setBracket);
              }
            }}
          >
            Tạo lại
          </Button>
        </Box>
      </Box>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="body1" color="text.secondary">
            <strong>Round Robin:</strong> Mỗi người chơi trong bảng sẽ đấu với tất cả người chơi khác trong
            bảng đó. Top 2 mỗi bảng vào vòng playoff (loại trực tiếp).
          </Typography>
        </CardContent>
      </Card>

      {/* Tabs for each group */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)}>
          {groups.map((group, index) => (
            <Tab key={index} label={group.name} />
          ))}
        </Tabs>
      </Box>

      {/* Group panels */}
      {groups.map((group, groupIndex) => {
        const groupMatches = bracket.matches.filter((m) => {
          const p1InGroup = group.participants.some((p) => p.id === m.participant1Id);
          const p2InGroup = group.participants.some((p) => p.id === m.participant2Id);
          return p1InGroup && p2InGroup;
        });

        const standings = calculateStandings(groupMatches, group.participants);

        return (
          <TabPanel key={groupIndex} value={tabValue} index={groupIndex}>
            <Grid container spacing={3}>
              {/* Standings Table */}
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Bảng xếp hạng {group.name}
                    </Typography>
                    <TableContainer>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>Hạng</TableCell>
                            <TableCell>Tên</TableCell>
                            <TableCell align="center">Trận</TableCell>
                            <TableCell align="center">Thắng</TableCell>
                            <TableCell align="center">Thua</TableCell>
                            <TableCell align="center">Điểm</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {standings.map((row, index) => (
                            <TableRow
                              key={row.participantId}
                              sx={{
                                backgroundColor:
                                  index < 2 ? '#e8f5e9' : 'transparent', // Top 2 highlighted
                              }}
                            >
                              <TableCell>
                                {index + 1}
                                {index < 2 && <Chip label="Playoff" size="small" color="success" sx={{ ml: 1 }} />}
                              </TableCell>
                              <TableCell>{row.participantName}</TableCell>
                              <TableCell align="center">{row.played}</TableCell>
                              <TableCell align="center">{row.won}</TableCell>
                              <TableCell align="center">{row.lost}</TableCell>
                              <TableCell align="center">
                                <strong>{row.points}</strong>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </CardContent>
                </Card>
              </Grid>

              {/* Matches */}
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Các trận đấu {group.name}
                    </Typography>
                    <Box sx={{ maxHeight: 500, overflowY: 'auto' }}>
                      {groupMatches.map((match) => (
                        <Paper
                          key={match.id}
                          sx={{
                            p: 1.5,
                            mb: 1,
                            cursor: 'pointer',
                            '&:hover': { boxShadow: 3 },
                            border: match.status === 'in-progress' ? '2px solid #ff9800' : 'none',
                          }}
                          onClick={() => handleMatchClick(match)}
                        >
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                            <Typography variant="caption" color="text.secondary">
                              Trận {match.matchNumber}
                            </Typography>
                            {match.status === 'completed' && (
                              <Chip label="Kết thúc" color="success" size="small" />
                            )}
                            {match.status === 'in-progress' && (
                              <Chip label="Đang đấu" color="warning" size="small" />
                            )}
                          </Box>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography variant="body2">
                              {match.participant1Name || 'TBD'}
                            </Typography>
                            <Typography variant="body2" fontWeight="bold">
                              {match.participant1Score ?? '-'}
                            </Typography>
                          </Box>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography variant="body2">
                              {match.participant2Name || 'TBD'}
                            </Typography>
                            <Typography variant="body2" fontWeight="bold">
                              {match.participant2Score ?? '-'}
                            </Typography>
                          </Box>
                          {match.scheduledTime && (
                            <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                              {new Date(match.scheduledTime).toLocaleString('vi-VN', {
                                month: 'numeric',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </Typography>
                          )}
                        </Paper>
                      ))}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </TabPanel>
        );
      })}

      {/* Visualization */}
      <Card sx={{ mt: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Cấu trúc Round Robin
          </Typography>
          <Box
            component="pre"
            sx={{
              fontFamily: 'monospace',
              fontSize: '0.75rem',
              overflow: 'auto',
              backgroundColor: '#f5f5f5',
              p: 2,
              borderRadius: 1,
            }}
          >
            {`
VÒNG BẢNG (Round Robin)
════════════════════════

Bảng A (8 người)     Bảng B (8 người)     Bảng C (8 người)     Bảng D (8 người)
┌──────────┐         ┌──────────┐         ┌──────────┐         ┌──────────┐
│ 1. AAA   │         │ 1. EEE   │         │ 1. III   │         │ 1. MMM   │
│ 2. BBB   │         │ 2. FFF   │         │ 2. JJJ   │         │ 2. NNN   │
│ 3. CCC   │         │ 3. GGG   │         │ 3. KKK   │         │ 3. OOO   │
│ 4. DDD   │         │ 4. HHH   │         │ 4. LLL   │         │ 4. PPP   │
│ 5. ...   │         │ 5. ...   │         │ 5. ...   │         │ 5. ...   │
│ 6. ...   │         │ 6. ...   │         │ 6. ...   │         │ 6. ...   │
│ 7. ...   │         │ 7. ...   │         │ 7. ...   │         │ 7. ...   │
│ 8. ...   │         │ 8. ...   │         │ 8. ...   │         │ 8. ...   │
└────┬─────┘         └────┬─────┘         └────┬─────┘         └────┬─────┘
     │                    │                    │                    │
   Top 2                Top 2                Top 2                Top 2
     │                    │                    │                    │
     └────────────────────┴────────────────────┴────────────────────┘
                                    │
                          VÒNG PLAYOFF (8 đội)
                          ════════════════════
                          Loại trực tiếp → Vô địch

Quy tắc:
- Mỗi người đấu với tất cả người trong bảng (7 trận/người)
- Thắng = 3 điểm, Hòa = 1 điểm, Thua = 0 điểm
- Top 2 mỗi bảng vào vòng playoff
- Playoff: Single Elimination (8 → 4 → 2 → 1)
            `}
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default BracketRoundRobin;

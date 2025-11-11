import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Tabs,
  Tab,
  Paper,
  Chip,
  Divider,
} from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import tournamentService, { BracketStructure, Match } from '../../services/tournamentService';

interface MatchCardProps {
  match: Match;
  onMatchClick: (match: Match) => void;
}

const MatchCard: React.FC<MatchCardProps> = ({ match, onMatchClick }) => {
  const isCompleted = match.status === 'completed';
  const winner = match.winnerId;

  return (
    <Paper
      sx={{
        p: 1.5,
        mb: 1,
        cursor: 'pointer',
        '&:hover': { boxShadow: 3 },
        border: match.status === 'in-progress' ? '2px solid #ff9800' : 'none',
      }}
      onClick={() => onMatchClick(match)}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        <Typography variant="caption" color="text.secondary">
          Trận {match.matchNumber}
        </Typography>
        {match.status === 'in-progress' && <Chip label="Đang đấu" color="warning" size="small" />}
        {match.status === 'completed' && <Chip label="Kết thúc" color="success" size="small" />}
      </Box>

      <Box>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 0.5,
            backgroundColor: winner === match.participant1Id ? '#e3f2fd' : 'transparent',
            px: 1,
            py: 0.5,
            borderRadius: 1,
          }}
        >
          <Typography
            variant="body2"
            sx={{
              fontWeight: winner === match.participant1Id ? 'bold' : 'normal',
            }}
          >
            {match.participant1Name || 'TBD'}
          </Typography>
          {isCompleted && (
            <Typography variant="body2" fontWeight="bold">
              {match.participant1Score ?? '-'}
            </Typography>
          )}
        </Box>

        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: winner === match.participant2Id ? '#e3f2fd' : 'transparent',
            px: 1,
            py: 0.5,
            borderRadius: 1,
          }}
        >
          <Typography
            variant="body2"
            sx={{
              fontWeight: winner === match.participant2Id ? 'bold' : 'normal',
            }}
          >
            {match.participant2Name || 'TBD'}
          </Typography>
          {isCompleted && (
            <Typography variant="body2" fontWeight="bold">
              {match.participant2Score ?? '-'}
            </Typography>
          )}
        </Box>
      </Box>

      {match.scheduledTime && (
        <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
          {new Date(match.scheduledTime).toLocaleString('vi-VN', {
            month: 'numeric',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
          {match.courtName && ` - ${match.courtName}`}
        </Typography>
      )}
    </Paper>
  );
};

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

const BracketDoubleElim: React.FC = () => {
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

  if (loading) {
    return <Typography>Đang tải...</Typography>;
  }

  if (!bracket || bracket.matches.length === 0) {
    return (
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Bracket Double Elimination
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

  const winnerBracket = bracket.rounds.filter((r) =>
    bracket.matches.filter(m => m.round === r.roundNumber && m.bracketType === 'winner').length > 0
  );
  const loserBracket = bracket.rounds.filter((r) =>
    bracket.matches.filter(m => m.round === r.roundNumber && m.bracketType === 'loser').length > 0
  );

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5">Bracket Double Elimination</Typography>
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
            <strong>Double Elimination:</strong> Người chơi phải thua 2 lần mới bị loại khỏi giải. Người thua
            ở Winner Bracket sẽ rơi xuống Loser Bracket và vẫn có cơ hội vô địch.
          </Typography>
        </CardContent>
      </Card>

      {/* Tabs for Winner/Loser Bracket */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)}>
          <Tab label="Winner Bracket" />
          <Tab label="Loser Bracket" />
        </Tabs>
      </Box>

      {/* Winner Bracket */}
      <TabPanel value={tabValue} index={0}>
        <Box sx={{ overflowX: 'auto', pb: 2 }}>
          <Box sx={{ display: 'flex', gap: 3, minWidth: 'max-content' }}>
            {winnerBracket.map((round, roundIndex) => (
              <Box key={roundIndex} sx={{ minWidth: 200 }}>
                <Typography variant="h6" gutterBottom align="center">
                  {round.roundName}
                </Typography>
                <Typography variant="caption" color="text.secondary" align="center" display="block" mb={2}>
                  {round.matches.filter(m => m.bracketType === 'winner').length} trận
                </Typography>
                <Divider sx={{ mb: 2 }} />
                {bracket.matches
                  .filter((m) => m.round === round.roundNumber && m.bracketType === 'winner')
                  .map((match) => (
                    <MatchCard key={match.id} match={match} onMatchClick={handleMatchClick} />
                  ))}
              </Box>
            ))}
          </Box>
        </Box>
      </TabPanel>

      {/* Loser Bracket */}
      <TabPanel value={tabValue} index={1}>
        <Box sx={{ overflowX: 'auto', pb: 2 }}>
          <Box sx={{ display: 'flex', gap: 3, minWidth: 'max-content' }}>
            {loserBracket.map((round, roundIndex) => (
              <Box key={roundIndex} sx={{ minWidth: 200 }}>
                <Typography variant="h6" gutterBottom align="center">
                  {round.roundName}
                </Typography>
                <Typography variant="caption" color="text.secondary" align="center" display="block" mb={2}>
                  {round.matches.filter(m => m.bracketType === 'loser').length} trận
                </Typography>
                <Divider sx={{ mb: 2 }} />
                {bracket.matches
                  .filter((m) => m.round === round.roundNumber && m.bracketType === 'loser')
                  .map((match) => (
                    <MatchCard key={match.id} match={match} onMatchClick={handleMatchClick} />
                  ))}
              </Box>
            ))}
          </Box>
        </Box>
      </TabPanel>

      {/* Visualization */}
      <Card sx={{ mt: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Cấu trúc Double Elimination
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
WINNER BRACKET (Nhánh thắng)
═══════════════════════════════
Round 1 → Round 2 → Semifinals → Finals
  (16)     (8)        (4)         (2)

            ┌───────────────┐
            │ GRAND FINALS  │ ← Người thắng Winner Bracket
            │ (Chung kết)   │    vs
            └───────────────┘    Người thắng Loser Bracket
                  ▲
                  │
         ┌────────┴────────┐
         │                 │
    Winner Finals    Loser Finals
         │                 │

LOSER BRACKET (Nhánh thua)
══════════════════════════════
Người thua từ Winner Bracket rơi xuống Loser Bracket
Thua 1 lần nữa → bị loại hoàn toàn

Round 1 → Round 2 → Round 3 → ... → Loser Finals
  (8)      (8)       (4)              (1)

Đặc điểm:
- Người thua ở Winner Bracket vẫn có cơ hội vô địch
- Grand Finals: Nếu người từ Loser Bracket thắng, phải đấu thêm 1 trận nữa
- Tổng số trận nhiều hơn Single Elimination
            `}
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default BracketDoubleElim;

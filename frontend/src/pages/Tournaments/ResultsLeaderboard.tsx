import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
} from '@mui/material';
import { EmojiEvents as TrophyIcon } from '@mui/icons-material';
import { useParams } from 'react-router-dom';
import tournamentService, { Participant } from '../../services/tournamentService';

const ResultsLeaderboard: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [leaderboard, setLeaderboard] = useState<Participant[]>([]);

  useEffect(() => {
    loadLeaderboard();
  }, [id]);

  const loadLeaderboard = async () => {
    try {
      const data = await tournamentService.getLeaderboard(id!);
      setLeaderboard(data);
    } catch (error) {
      console.error('Error loading leaderboard:', error);
    }
  };

  const getMedalEmoji = (position: number) => {
    if (position === 1) return '🥇';
    if (position === 2) return '🥈';
    if (position === 3) return '🥉';
    return '';
  };

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        <TrophyIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
        Kết quả giải đấu
      </Typography>
      <Card>
        <CardContent>
          <List>
            {leaderboard.slice(0, 10).map((participant, index) => (
              <ListItem
                key={participant.id}
                sx={{
                  backgroundColor:
                    index === 0
                      ? '#ffd70020'
                      : index === 1
                      ? '#c0c0c020'
                      : index === 2
                      ? '#cd7f3220'
                      : 'transparent',
                }}
              >
                <ListItemAvatar>
                  <Avatar
                    sx={{
                      backgroundColor: index < 3 ? '#2196f3' : '#9e9e9e',
                      width: 56,
                      height: 56,
                      fontSize: '1.5rem',
                    }}
                  >
                    {getMedalEmoji(index + 1) || index + 1}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={
                    <Typography variant="h6">
                      {participant.userName}
                      {index < 3 && (
                        <Typography component="span" sx={{ ml: 1, fontSize: '2rem' }}>
                          {getMedalEmoji(index + 1)}
                        </Typography>
                      )}
                    </Typography>
                  }
                  secondary={`${participant.userPhone}`}
                />
              </ListItem>
            ))}
          </List>
        </CardContent>
      </Card>
    </Box>
  );
};

export default ResultsLeaderboard;

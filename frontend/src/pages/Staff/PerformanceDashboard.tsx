import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Avatar,
  LinearProgress,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from '@mui/material';
import { TrendingUp as TrendingUpIcon, Star as StarIcon } from '@mui/icons-material';
import { performanceService, staffService } from '../../services/staffService';

const PerformanceDashboard: React.FC = () => {
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const currentPeriod = new Date().toISOString().slice(0, 7);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const data = await performanceService.getLeaderboard(currentPeriod, 'kpiScore');
      setLeaderboard(data);
    } catch (err) {
      console.error('Error loading performance data:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" sx={{ mb: 3 }}>
        Hiệu suất làm việc
      </Typography>

      {/* Top Performers */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {leaderboard.slice(0, 3).map((item, index) => (
          <Grid item xs={12} md={4} key={item.staff.id}>
            <Card
              sx={{
                background: index === 0
                  ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                  : index === 1
                  ? 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
                  : 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                color: 'white',
              }}
            >
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Avatar
                      src={item.staff.avatar}
                      sx={{ width: 60, height: 60, mr: 2 }}
                    >
                      {item.staff.firstName[0]}{item.staff.lastName[0]}
                    </Avatar>
                    <Box>
                      <Typography variant="h6" fontWeight="bold">
                        {item.staff.firstName} {item.staff.lastName}
                      </Typography>
                      <Typography variant="body2">{item.staff.role}</Typography>
                    </Box>
                  </Box>
                  <Chip
                    icon={<StarIcon />}
                    label={`#${item.rank}`}
                    sx={{ backgroundColor: 'rgba(255,255,255,0.2)', color: 'white' }}
                  />
                </Box>
                <Typography variant="h3" fontWeight="bold">
                  {item.value}%
                </Typography>
                <Typography variant="body2">KPI Score</Typography>
                <LinearProgress
                  variant="determinate"
                  value={item.value}
                  sx={{
                    mt: 2,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: 'rgba(255,255,255,0.3)',
                    '& .MuiLinearProgress-bar': { backgroundColor: 'white' },
                  }}
                />
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Full Leaderboard */}
      <Card>
        <CardContent>
          <Typography variant="h6" fontWeight="bold" gutterBottom>
            Bảng xếp hạng
          </Typography>
          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Hạng</TableCell>
                  <TableCell>Nhân viên</TableCell>
                  <TableCell>Vai trò</TableCell>
                  <TableCell align="center">KPI Score</TableCell>
                  <TableCell align="right">Doanh thu</TableCell>
                  <TableCell align="center">Đánh giá</TableCell>
                  <TableCell align="center">Bookings</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {leaderboard.map((item) => (
                  <TableRow key={item.staff.id}>
                    <TableCell>
                      <Chip label={`#${item.rank}`} color={item.rank <= 3 ? 'primary' : 'default'} size="small" />
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Avatar src={item.staff.avatar} sx={{ width: 32, height: 32, mr: 1 }}>
                          {item.staff.firstName[0]}
                        </Avatar>
                        {item.staff.firstName} {item.staff.lastName}
                      </Box>
                    </TableCell>
                    <TableCell>{item.staff.role}</TableCell>
                    <TableCell align="center">
                      <Chip label={`${item.value}%`} color="success" size="small" />
                    </TableCell>
                    <TableCell align="right">{(Math.random() * 50000000).toLocaleString('vi-VN')} đ</TableCell>
                    <TableCell align="center">
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <StarIcon sx={{ color: 'warning.main', fontSize: 16, mr: 0.5 }} />
                        {(4 + Math.random()).toFixed(1)}
                      </Box>
                    </TableCell>
                    <TableCell align="center">{Math.floor(Math.random() * 100 + 50)}</TableCell>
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

export default PerformanceDashboard;

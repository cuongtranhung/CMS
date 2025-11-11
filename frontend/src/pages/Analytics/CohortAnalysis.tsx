import React, { useState, useEffect } from 'react';
import { Box, Card, CardContent, Typography, CircularProgress, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import analyticsService, { CohortData } from '../../services/analyticsService';

const CohortAnalysis: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<CohortData[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const cohorts = await analyticsService.getCohortAnalysis('venue-1', '2024-01', 12);
      setData(cohorts);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Box display="flex" justifyContent="center" p={4}><CircularProgress /></Box>;

  const getColor = (rate: number) => {
    if (rate >= 80) return '#4caf50';
    if (rate >= 60) return '#8bc34a';
    if (rate >= 40) return '#ffc107';
    if (rate >= 20) return '#ff9800';
    return '#f44336';
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Phân Tích Cohort - Giữ Chân Khách Hàng</Typography>
      <Typography variant="body2" color="textSecondary" gutterBottom>
        Ma trận giữ chân khách hàng theo tháng (%)
      </Typography>

      <Card sx={{ mt: 3 }}>
        <CardContent>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Cohort</TableCell>
                  <TableCell align="center">Số KH</TableCell>
                  {Array.from({ length: 12 }, (_, i) => (
                    <TableCell key={i} align="center">Tháng {i + 1}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {data.map((cohort) => (
                  <TableRow key={cohort.cohortMonth}>
                    <TableCell>{cohort.cohortMonth}</TableCell>
                    <TableCell align="center">{cohort.cohortSize}</TableCell>
                    {cohort.retentionByMonth.map((rate, idx) => (
                      <TableCell
                        key={idx}
                        align="center"
                        sx={{ backgroundColor: getColor(rate), color: '#fff', fontWeight: 'bold' }}
                      >
                        {rate > 0 ? `${rate.toFixed(0)}%` : '-'}
                      </TableCell>
                    ))}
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

export default CohortAnalysis;

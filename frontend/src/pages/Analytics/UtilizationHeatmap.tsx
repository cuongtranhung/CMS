import React, { useState, useEffect } from 'react';
import { Box, Card, CardContent, Typography, CircularProgress, Paper } from '@mui/material';
import analyticsService, { UtilizationHeatmap as HeatmapData } from '../../services/analyticsService';

const UtilizationHeatmap: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<HeatmapData[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(endDate.getDate() - 30);
      const heatmap = await analyticsService.getUtilizationHeatmap('venue-1', { start: startDate.toISOString(), end: endDate.toISOString() });
      setData(heatmap);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Box display="flex" justifyContent="center" p={4}><CircularProgress /></Box>;

  const courts = [...new Set(data.map((d) => d.courtName))];
  const hours = Array.from({ length: 24 }, (_, i) => i);
  const days = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

  const getColor = (rate: number) => {
    if (rate >= 80) return '#d32f2f';
    if (rate >= 60) return '#f57c00';
    if (rate >= 40) return '#fbc02d';
    if (rate >= 20) return '#7cb342';
    return '#e0e0e0';
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Bản Đồ Nhiệt Sử Dụng Sân</Typography>

      {courts.map((courtName) => (
        <Card key={courtName} sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>{courtName}</Typography>
            <Box sx={{ overflowX: 'auto' }}>
              <Box sx={{ minWidth: 800 }}>
                <Box display="flex" mb={1}>
                  <Box width={60} />
                  {hours.map((h) => (
                    <Box key={h} width={30} textAlign="center">
                      <Typography variant="caption">{h}</Typography>
                    </Box>
                  ))}
                </Box>
                {days.map((day, dayIdx) => {
                  const dayData = data.filter((d) => d.courtName === courtName && d.dayOfWeek === dayIdx);
                  return (
                    <Box key={day} display="flex" mb={0.5}>
                      <Box width={60} display="flex" alignItems="center">
                        <Typography variant="body2">{day}</Typography>
                      </Box>
                      {hours.map((hour) => {
                        const cell = dayData.find((d) => d.hour === hour);
                        const rate = cell?.utilizationRate || 0;
                        return (
                          <Box
                            key={hour}
                            width={30}
                            height={30}
                            sx={{ backgroundColor: getColor(rate), border: '1px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                            title={`${rate.toFixed(0)}%`}
                          />
                        );
                      })}
                    </Box>
                  );
                })}
              </Box>
            </Box>
            <Box display="flex" gap={2} mt={2} alignItems="center">
              <Typography variant="caption">Chú thích:</Typography>
              {[
                { label: '0-20%', color: '#e0e0e0' },
                { label: '20-40%', color: '#7cb342' },
                { label: '40-60%', color: '#fbc02d' },
                { label: '60-80%', color: '#f57c00' },
                { label: '80-100%', color: '#d32f2f' },
              ].map((item) => (
                <Box key={item.label} display="flex" alignItems="center" gap={0.5}>
                  <Box width={20} height={20} sx={{ backgroundColor: item.color }} />
                  <Typography variant="caption">{item.label}</Typography>
                </Box>
              ))}
            </Box>
          </CardContent>
        </Card>
      ))}
    </Box>
  );
};

export default UtilizationHeatmap;

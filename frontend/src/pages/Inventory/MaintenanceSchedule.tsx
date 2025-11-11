import React from 'react';
import { Box, Card, CardContent, Grid, Typography, Chip } from '@mui/material';
import { CalendarMonth } from '@mui/icons-material';

const MaintenanceSchedule: React.FC = () => {
  const schedule = [
    { date: '12/11/2024', tasks: [{ equipment: 'Vợt Yonex #001', type: 'Thay dây', time: '09:00' }, { equipment: 'Máy phát bóng', type: 'Kiểm tra', time: '14:00' }] },
    { date: '15/11/2024', tasks: [{ equipment: 'Vợt Victor #012', type: 'Bảo trì', time: '10:00' }] },
    { date: '20/11/2024', tasks: [{ equipment: 'Hệ thống ánh sáng', type: 'Kiểm tra', time: '16:00' }] },
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 1 }}>
        <CalendarMonth /> Lịch bảo trì
      </Typography>
      <Grid container spacing={3}>
        {schedule.map((day, index) => (
          <Grid item xs={12} md={6} key={index}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>{day.date}</Typography>
                {day.tasks.map((task, taskIndex) => (
                  <Box key={taskIndex} sx={{ p: 2, mb: 1, bgcolor: 'primary.light', borderRadius: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography fontWeight="bold">{task.equipment}</Typography>
                      <Chip label={task.time} size="small" />
                    </Box>
                    <Typography variant="body2">{task.type}</Typography>
                  </Box>
                ))}
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default MaintenanceSchedule;

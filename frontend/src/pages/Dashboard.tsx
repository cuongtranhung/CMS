import { Grid, Paper, Typography, Box } from '@mui/material'
import {
  TrendingUp,
  People,
  EventNote,
  AttachMoney,
} from '@mui/icons-material'
import { MainLayout } from '@/components/layout/MainLayout'
import { StatCard } from '@/components/common/StatCard'
import { PageHeader } from '@/components/common/PageHeader'

export const Dashboard = () => {
  return (
    <MainLayout>
      <PageHeader
        title="Tổng quan"
        subtitle="Chào mừng bạn quay trở lại!"
      />

      <Grid container spacing={3}>
        {/* Stat Cards */}
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Doanh thu hôm nay"
            value="12.5M đ"
            icon={<AttachMoney />}
            trend="+12.5% so với hôm qua"
            color="#1976d2"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Booking hôm nay"
            value="42"
            icon={<EventNote />}
            trend="+8 booking mới"
            color="#2e7d32"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Khách hàng mới"
            value="15"
            icon={<People />}
            trend="+5 so với hôm qua"
            color="#ed6c02"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Tỷ lệ lấp đầy"
            value="78%"
            icon={<TrendingUp />}
            trend="+3% so với tuần trước"
            color="#9c27b0"
          />
        </Grid>

        {/* Quick Actions */}
        <Grid item xs={12} md={8}>
          <Paper elevation={2} sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" gutterBottom fontWeight={600}>
              Booking hôm nay
            </Typography>
            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Danh sách booking sẽ hiển thị ở đây...
              </Typography>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper elevation={2} sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" gutterBottom fontWeight={600}>
              Trạng thái sân
            </Typography>
            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Real-time court status...
              </Typography>
            </Box>
          </Paper>
        </Grid>

        {/* Recent Activity */}
        <Grid item xs={12}>
          <Paper elevation={2} sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom fontWeight={600}>
              Hoạt động gần đây
            </Typography>
            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Activity timeline sẽ hiển thị ở đây...
              </Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </MainLayout>
  )
}

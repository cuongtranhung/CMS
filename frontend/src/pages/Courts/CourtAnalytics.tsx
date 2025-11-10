import { Paper, Typography, Box, Grid, Card, CardContent } from '@mui/material'
import {
  TrendingUp,
  AttachMoney,
  Schedule,
  Star,
} from '@mui/icons-material'
import { MainLayout } from '@/components/layout/MainLayout'
import { PageHeader, StatCard } from '@/components/common'

export const CourtAnalytics = () => {
  // Mock data for top courts
  const topCourts = [
    { name: 'Sân 2', utilization: 92, revenue: 18500000, bookings: 156 },
    { name: 'Sân 4', utilization: 88, revenue: 17200000, bookings: 142 },
    { name: 'Sân 1', utilization: 85, revenue: 16800000, bookings: 138 },
    { name: 'Sân 6', utilization: 85, revenue: 19500000, bookings: 128 },
    { name: 'Sân 5', utilization: 75, revenue: 16200000, bookings: 98 },
  ]

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount)
  }

  return (
    <MainLayout>
      <PageHeader
        title="Phân Tích Hiệu Suất Sân"
        subtitle="Thống kê và insights về hiệu suất các sân"
        breadcrumbs={[
          { label: 'Trang chủ', path: '/dashboard' },
          { label: 'Quản lý sân', path: '/courts' },
          { label: 'Phân tích' },
        ]}
      />

      {/* Summary Stats */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Công suất TB"
            value="78%"
            icon={<TrendingUp />}
            trend="+5% vs tháng trước"
            color="#2e7d32"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Doanh thu/sân"
            value="17.5M đ"
            icon={<AttachMoney />}
            trend="+12% vs tháng trước"
            color="#1976d2"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Giờ sử dụng TB"
            value="12.5h"
            icon={<Schedule />}
            trend="+1.2h vs tháng trước"
            color="#ed6c02"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Đánh giá TB"
            value="4.8/5.0"
            icon={<Star />}
            trend="+0.2 điểm"
            color="#9c27b0"
          />
        </Grid>
      </Grid>

      {/* Top Performing Courts */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom fontWeight={600}>
          🏆 Top 5 Sân Hiệu Suất Cao
        </Typography>

        <Grid container spacing={2} sx={{ mt: 2 }}>
          {topCourts.map((court, index) => (
            <Grid item xs={12} key={court.name}>
              <Card variant="outlined">
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box
                      sx={{
                        width: 40,
                        height: 40,
                        borderRadius: '50%',
                        bgcolor: index === 0 ? 'gold' : index === 1 ? 'silver' : index === 2 ? '#cd7f32' : 'grey.300',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        color: index < 3 ? 'white' : 'text.secondary',
                      }}
                    >
                      #{index + 1}
                    </Box>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="h6" fontWeight={600}>
                        {court.name}
                      </Typography>
                      <Grid container spacing={2} sx={{ mt: 0.5 }}>
                        <Grid item xs={12} sm={4}>
                          <Typography variant="body2" color="text.secondary">
                            Công suất: <strong>{court.utilization}%</strong>
                          </Typography>
                        </Grid>
                        <Grid item xs={12} sm={4}>
                          <Typography variant="body2" color="text.secondary">
                            Doanh thu: <strong>{formatCurrency(court.revenue)}</strong>
                          </Typography>
                        </Grid>
                        <Grid item xs={12} sm={4}>
                          <Typography variant="body2" color="text.secondary">
                            Bookings: <strong>{court.bookings} lượt</strong>
                          </Typography>
                        </Grid>
                      </Grid>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Paper>

      {/* Utilization Chart Placeholder */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: 300 }}>
            <Typography variant="h6" gutterBottom fontWeight={600}>
              📊 Công suất theo thời gian
            </Typography>
            <Box
              sx={{
                height: 240,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: 'grey.50',
                borderRadius: 1,
              }}
            >
              <Typography color="text.secondary">
                Line chart sẽ hiển thị ở đây (Recharts)
              </Typography>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: 300 }}>
            <Typography variant="h6" gutterBottom fontWeight={600}>
              💰 Doanh thu theo sân
            </Typography>
            <Box
              sx={{
                height: 240,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: 'grey.50',
                borderRadius: 1,
              }}
            >
              <Typography color="text.secondary">
                Bar chart sẽ hiển thị ở đây (Recharts)
              </Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Insights */}
      <Paper sx={{ p: 3, mt: 3 }}>
        <Typography variant="h6" gutterBottom fontWeight={600}>
          💡 Insights & Khuyến nghị
        </Typography>
        <Box sx={{ mt: 2 }}>
          <Box sx={{ mb: 2, p: 2, bgcolor: 'success.lighter', borderRadius: 1 }}>
            <Typography variant="body2" color="success.dark">
              ✅ <strong>Sân 2</strong> có công suất cao nhất (92%). Xem xét tăng giá giờ cao điểm.
            </Typography>
          </Box>
          <Box sx={{ mb: 2, p: 2, bgcolor: 'warning.lighter', borderRadius: 1 }}>
            <Typography variant="body2" color="warning.dark">
              ⚠️ <strong>Sân VIP</strong> chỉ đạt 60% công suất. Cần campaign marketing.
            </Typography>
          </Box>
          <Box sx={{ p: 2, bgcolor: 'info.lighter', borderRadius: 1 }}>
            <Typography variant="body2" color="info.dark">
              💡 Cuối tuần có công suất cao hơn 15% so với ngày thường. Xem xét pricing động.
            </Typography>
          </Box>
        </Box>
      </Paper>
    </MainLayout>
  )
}

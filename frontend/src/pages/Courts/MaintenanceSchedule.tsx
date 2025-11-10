import { useState } from 'react'
import {
  Paper,
  Typography,
  Box,
  Grid,
  Button,
  Card,
  CardContent,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  IconButton,
} from '@mui/material'
import {
  Add,
  Build,
  CheckCircle,
  Schedule,
  Delete,
  Edit,
} from '@mui/icons-material'
import { MainLayout } from '@/components/layout/MainLayout'
import { PageHeader } from '@/components/common'

interface MaintenanceTask {
  id: string
  courtName: string
  date: string
  title: string
  description: string
  duration: string
  status: 'scheduled' | 'in-progress' | 'completed'
  estimatedCost: number
}

export const MaintenanceSchedule = () => {
  const [tasks, setTasks] = useState<MaintenanceTask[]>([
    {
      id: '1',
      courtName: 'Sân 7',
      date: '2025-11-12',
      title: 'Thay lưới, sơn mặt sân',
      description: 'Bảo trì định kỳ 6 tháng',
      duration: '2 ngày',
      status: 'scheduled',
      estimatedCost: 5000000,
    },
    {
      id: '2',
      courtName: 'Sân 3',
      date: '2025-11-15',
      title: 'Kiểm tra định kỳ',
      description: 'Kiểm tra hệ thống đèn và mặt sân',
      duration: '4 giờ',
      status: 'scheduled',
      estimatedCost: 500000,
    },
    {
      id: '3',
      courtName: 'Sân 1',
      date: '2025-11-20',
      title: 'Vệ sinh tổng thể',
      description: 'Vệ sinh sân và khu vực xung quanh',
      duration: '3 giờ',
      status: 'scheduled',
      estimatedCost: 300000,
    },
  ])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled':
        return 'info'
      case 'in-progress':
        return 'warning'
      case 'completed':
        return 'success'
      default:
        return 'default'
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'scheduled':
        return 'Đã lên lịch'
      case 'in-progress':
        return 'Đang thực hiện'
      case 'completed':
        return 'Hoàn thành'
      default:
        return 'Unknown'
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount)
  }

  const upcomingTasks = tasks.filter((t) => t.status === 'scheduled')
  const totalEstimatedCost = upcomingTasks.reduce((sum, t) => sum + t.estimatedCost, 0)

  return (
    <MainLayout>
      <PageHeader
        title="Lịch Bảo Trì"
        subtitle={`${upcomingTasks.length} nhiệm vụ sắp tới`}
        breadcrumbs={[
          { label: 'Trang chủ', path: '/dashboard' },
          { label: 'Quản lý sân', path: '/courts' },
          { label: 'Lịch bảo trì' },
        ]}
        action={
          <Button variant="contained" startIcon={<Add />}>
            Thêm lịch bảo trì
          </Button>
        }
      />

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" variant="body2">
                Nhiệm vụ sắp tới
              </Typography>
              <Typography variant="h4" fontWeight={600} color="info.main">
                {upcomingTasks.length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" variant="body2">
                Chi phí dự kiến
              </Typography>
              <Typography variant="h4" fontWeight={600} color="warning.main">
                {formatCurrency(totalEstimatedCost)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" variant="body2">
                Thời gian bảo trì
              </Typography>
              <Typography variant="h4" fontWeight={600} color="success.main">
                5.3 ngày
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Upcoming Maintenance */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom fontWeight={600}>
          📅 Bảo trì sắp tới
        </Typography>

        <List>
          {tasks.map((task, index) => (
            <Box key={task.id}>
              {index > 0 && <Box sx={{ my: 2 }}><Divider /></Box>}
              <ListItem
                secondaryAction={
                  <Box>
                    <IconButton edge="end" sx={{ mr: 1 }}>
                      <Edit />
                    </IconButton>
                    <IconButton edge="end" color="error">
                      <Delete />
                    </IconButton>
                  </Box>
                }
              >
                <ListItemIcon>
                  <Build color="action" />
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <Typography variant="body1" fontWeight={600}>
                        {task.title}
                      </Typography>
                      <Chip
                        label={getStatusLabel(task.status)}
                        color={getStatusColor(task.status)}
                        size="small"
                      />
                    </Box>
                  }
                  secondary={
                    <Box sx={{ mt: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        📍 {task.courtName} • 📅 {new Date(task.date).toLocaleDateString('vi-VN')} •
                        ⏱️ {task.duration} • 💰 {formatCurrency(task.estimatedCost)}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                        {task.description}
                      </Typography>
                    </Box>
                  }
                />
              </ListItem>
            </Box>
          ))}
        </List>
      </Paper>
    </MainLayout>
  )
}

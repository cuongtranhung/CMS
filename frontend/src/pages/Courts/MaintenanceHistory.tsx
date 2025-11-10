import { useState } from 'react'
import {
  Paper,
  Typography,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  TextField,
  Grid,
  Card,
  CardContent,
  IconButton,
  Tooltip,
} from '@mui/material'
import { Visibility, FileDownload, TrendingUp, Build, AttachMoney } from '@mui/icons-material'
import { MainLayout } from '@/components/layout/MainLayout'
import { PageHeader } from '@/components/common'

interface MaintenanceRecord {
  id: string
  date: string
  courtName: string
  type: string
  description: string
  duration: string
  cost: number
  performedBy: string
  status: string
}

export const MaintenanceHistory = () => {
  const [records] = useState<MaintenanceRecord[]>([
    {
      id: '1',
      date: '2025-11-01',
      courtName: 'Sân 1',
      type: 'Bảo trì định kỳ',
      description: 'Thay lưới, kiểm tra mặt sân',
      duration: '4 giờ',
      cost: 2500000,
      performedBy: 'Nguyễn Văn A',
      status: 'completed',
    },
    {
      id: '2',
      date: '2025-10-28',
      courtName: 'Sân 3',
      type: 'Sửa chữa',
      description: 'Sửa vết nứt mặt sân',
      duration: '6 giờ',
      cost: 3500000,
      performedBy: 'Trần Văn B',
      status: 'completed',
    },
    {
      id: '3',
      date: '2025-10-25',
      courtName: 'Sân VIP',
      type: 'Vệ sinh',
      description: 'Vệ sinh tổng thể',
      duration: '2 giờ',
      cost: 500000,
      performedBy: 'Lê Thị C',
      status: 'completed',
    },
  ])

  const totalCost = records.reduce((sum, r) => sum + r.cost, 0)
  const avgCost = totalCost / records.length

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount)
  }

  return (
    <MainLayout>
      <PageHeader
        title="Lịch Sử Bảo Trì"
        subtitle={`${records.length} bản ghi bảo trì`}
        breadcrumbs={[
          { label: 'Trang chủ', path: '/dashboard' },
          { label: 'Quản lý sân', path: '/courts' },
          { label: 'Lịch sử bảo trì' },
        ]}
        action={
          <Button variant="outlined" startIcon={<FileDownload />}>
            Xuất báo cáo
          </Button>
        }
      />

      {/* Stats */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    Tổng chi phí
                  </Typography>
                  <Typography variant="h5" fontWeight={600} color="error.main">
                    {formatCurrency(totalCost)}
                  </Typography>
                </Box>
                <AttachMoney sx={{ fontSize: 40, color: 'error.light' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    Chi phí TB/lần
                  </Typography>
                  <Typography variant="h5" fontWeight={600} color="warning.main">
                    {formatCurrency(avgCost)}
                  </Typography>
                </Box>
                <TrendingUp sx={{ fontSize: 40, color: 'warning.light' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    Số lần bảo trì
                  </Typography>
                  <Typography variant="h5" fontWeight={600} color="info.main">
                    {records.length}
                  </Typography>
                </Box>
                <Build sx={{ fontSize: 40, color: 'info.light' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} md={3}>
            <TextField
              fullWidth
              size="small"
              type="date"
              label="Từ ngày"
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <TextField
              fullWidth
              size="small"
              type="date"
              label="Đến ngày"
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <TextField
              fullWidth
              size="small"
              placeholder="Tìm kiếm..."
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <Button variant="contained" fullWidth>
              Lọc
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* History Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Ngày</TableCell>
              <TableCell>Sân</TableCell>
              <TableCell>Loại</TableCell>
              <TableCell>Mô tả</TableCell>
              <TableCell>Thời gian</TableCell>
              <TableCell>Chi phí</TableCell>
              <TableCell>Người thực hiện</TableCell>
              <TableCell>Trạng thái</TableCell>
              <TableCell align="right">Chi tiết</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {records.map((record) => (
              <TableRow key={record.id} hover>
                <TableCell>
                  <Typography variant="body2" fontWeight={600}>
                    {new Date(record.date).toLocaleDateString('vi-VN')}
                  </Typography>
                </TableCell>
                <TableCell>{record.courtName}</TableCell>
                <TableCell>
                  <Chip label={record.type} size="small" variant="outlined" />
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{record.description}</Typography>
                </TableCell>
                <TableCell>{record.duration}</TableCell>
                <TableCell>
                  <Typography variant="body2" fontWeight={600} color="error.main">
                    {formatCurrency(record.cost)}
                  </Typography>
                </TableCell>
                <TableCell>{record.performedBy}</TableCell>
                <TableCell>
                  <Chip
                    label={getStatusLabel(record.status)}
                    color={getStatusColor(record.status)}
                    size="small"
                  />
                </TableCell>
                <TableCell align="right">
                  <Tooltip title="Xem chi tiết">
                    <IconButton size="small">
                      <Visibility fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Box sx={{ mt: 2, textAlign: 'right' }}>
        <Typography variant="body2" color="text.secondary">
          Hiển thị {records.length} bản ghi
        </Typography>
      </Box>
    </MainLayout>
  )
}

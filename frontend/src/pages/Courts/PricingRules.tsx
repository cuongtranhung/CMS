import { useState, useEffect } from 'react'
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
  Button,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  InputAdornment,
} from '@mui/material'
import {
  Add,
  Edit,
  Delete,
  AccessTime,
  Weekend,
  TrendingUp,
} from '@mui/icons-material'
import { MainLayout } from '@/components/layout/MainLayout'
import { PageHeader } from '@/components/common'

interface PricingRule {
  id: string
  name: string
  courtType: string
  dayType: string
  timeRange: string
  price: number
  isActive: boolean
}

export const PricingRules = () => {
  const [rules, setRules] = useState<PricingRule[]>([
    {
      id: '1',
      name: 'Pickleball - Giờ cao điểm',
      courtType: 'Pickleball',
      dayType: 'Weekday',
      timeRange: '17:00 - 22:00',
      price: 180000,
      isActive: true,
    },
    {
      id: '2',
      name: 'Pickleball - Giờ thấp điểm',
      courtType: 'Pickleball',
      dayType: 'Weekday',
      timeRange: '06:00 - 17:00',
      price: 120000,
      isActive: true,
    },
    {
      id: '3',
      name: 'Pickleball - Cuối tuần',
      courtType: 'Pickleball',
      dayType: 'Weekend',
      timeRange: '06:00 - 22:00',
      price: 200000,
      isActive: true,
    },
    {
      id: '4',
      name: 'Tennis - Giờ cao điểm',
      courtType: 'Tennis',
      dayType: 'Weekday',
      timeRange: '17:00 - 22:00',
      price: 250000,
      isActive: true,
    },
    {
      id: '5',
      name: 'Tennis - Giờ thấp điểm',
      courtType: 'Tennis',
      dayType: 'Weekday',
      timeRange: '06:00 - 17:00',
      price: 180000,
      isActive: true,
    },
  ])

  const [formOpen, setFormOpen] = useState(false)
  const [selectedRule, setSelectedRule] = useState<PricingRule | null>(null)

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount)
  }

  const getDayTypeIcon = (dayType: string) => {
    return dayType === 'Weekend' ? <Weekend /> : <AccessTime />
  }

  const getDayTypeLabel = (dayType: string) => {
    return dayType === 'Weekend' ? 'Cuối tuần' : 'Ngày thường'
  }

  return (
    <MainLayout>
      <PageHeader
        title="Cấu hình Giá Sân"
        subtitle={`${rules.length} quy tắc giá đang hoạt động`}
        breadcrumbs={[
          { label: 'Trang chủ', path: '/dashboard' },
          { label: 'Quản lý sân', path: '/courts' },
          { label: 'Cấu hình giá' },
        ]}
        action={
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => {
              setSelectedRule(null)
              setFormOpen(true)
            }}
          >
            Thêm quy tắc giá
          </Button>
        }
      />

      {/* Pricing Overview */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="body2" color="text.secondary">
              Pickleball - Cao điểm
            </Typography>
            <Typography variant="h5" fontWeight={600} color="primary">
              180,000đ
            </Typography>
            <Typography variant="caption" color="text.secondary">
              17:00 - 22:00
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="body2" color="text.secondary">
              Pickleball - Thấp điểm
            </Typography>
            <Typography variant="h5" fontWeight={600} color="success.main">
              120,000đ
            </Typography>
            <Typography variant="caption" color="text.secondary">
              06:00 - 17:00
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="body2" color="text.secondary">
              Tennis - Cao điểm
            </Typography>
            <Typography variant="h5" fontWeight={600} color="primary">
              250,000đ
            </Typography>
            <Typography variant="caption" color="text.secondary">
              17:00 - 22:00
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="body2" color="text.secondary">
              Tennis - Thấp điểm
            </Typography>
            <Typography variant="h5" fontWeight={600} color="success.main">
              180,000đ
            </Typography>
            <Typography variant="caption" color="text.secondary">
              06:00 - 17:00
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Pricing Rules Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Tên quy tắc</TableCell>
              <TableCell>Loại sân</TableCell>
              <TableCell>Loại ngày</TableCell>
              <TableCell>Khung giờ</TableCell>
              <TableCell>Giá/giờ</TableCell>
              <TableCell>Trạng thái</TableCell>
              <TableCell align="right">Thao tác</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rules.map((rule) => (
              <TableRow key={rule.id} hover>
                <TableCell>
                  <Typography variant="body2" fontWeight={600}>
                    {rule.name}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {rule.courtType === 'Pickleball' ? '🏸' : '🎾'}
                    {rule.courtType}
                  </Box>
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {getDayTypeIcon(rule.dayType)}
                    <Typography variant="body2">
                      {getDayTypeLabel(rule.dayType)}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>{rule.timeRange}</TableCell>
                <TableCell>
                  <Typography variant="body2" fontWeight={600}>
                    {formatCurrency(rule.price)}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    label={rule.isActive ? 'Đang áp dụng' : 'Tạm dừng'}
                    color={rule.isActive ? 'success' : 'default'}
                    size="small"
                  />
                </TableCell>
                <TableCell align="right">
                  <IconButton
                    size="small"
                    onClick={() => {
                      setSelectedRule(rule)
                      setFormOpen(true)
                    }}
                  >
                    <Edit fontSize="small" />
                  </IconButton>
                  <IconButton size="small" color="error">
                    <Delete fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pricing Form Dialog */}
      <Dialog open={formOpen} onClose={() => setFormOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {selectedRule ? 'Chỉnh sửa quy tắc giá' : 'Thêm quy tắc giá mới'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Tên quy tắc"
                placeholder="VD: Pickleball - Giờ cao điểm"
                defaultValue={selectedRule?.name}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Loại sân</InputLabel>
                <Select defaultValue={selectedRule?.courtType || ''} label="Loại sân">
                  <MenuItem value="Pickleball">🏸 Pickleball</MenuItem>
                  <MenuItem value="Tennis">🎾 Tennis</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Loại ngày</InputLabel>
                <Select defaultValue={selectedRule?.dayType || ''} label="Loại ngày">
                  <MenuItem value="Weekday">Ngày thường</MenuItem>
                  <MenuItem value="Weekend">Cuối tuần</MenuItem>
                  <MenuItem value="Holiday">Lễ/Tết</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                type="time"
                label="Từ giờ"
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                type="time"
                label="Đến giờ"
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                type="number"
                label="Giá/giờ"
                defaultValue={selectedRule?.price}
                InputProps={{
                  endAdornment: <InputAdornment position="end">VND</InputAdornment>,
                }}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setFormOpen(false)}>Hủy</Button>
          <Button variant="contained" onClick={() => setFormOpen(false)}>
            {selectedRule ? 'Cập nhật' : 'Tạo quy tắc'}
          </Button>
        </DialogActions>
      </Dialog>
    </MainLayout>
  )
}

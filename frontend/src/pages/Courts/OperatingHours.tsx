import { useState } from 'react'
import {
  Paper,
  Typography,
  Box,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Button,
  Switch,
  FormControlLabel,
  Divider,
  Chip,
} from '@mui/material'
import { Save, Add, Delete } from '@mui/icons-material'
import { MainLayout } from '@/components/layout/MainLayout'
import { PageHeader } from '@/components/common'

interface DaySchedule {
  day: string
  dayVi: string
  isOpen: boolean
  openTime: string
  closeTime: string
}

interface SpecialDay {
  id: string
  date: string
  name: string
  openTime: string
  closeTime: string
  isClosed: boolean
}

export const OperatingHours = () => {
  const [schedule, setSchedule] = useState<DaySchedule[]>([
    { day: 'monday', dayVi: 'Thứ 2', isOpen: true, openTime: '06:00', closeTime: '22:00' },
    { day: 'tuesday', dayVi: 'Thứ 3', isOpen: true, openTime: '06:00', closeTime: '22:00' },
    { day: 'wednesday', dayVi: 'Thứ 4', isOpen: true, openTime: '06:00', closeTime: '22:00' },
    { day: 'thursday', dayVi: 'Thứ 5', isOpen: true, openTime: '06:00', closeTime: '22:00' },
    { day: 'friday', dayVi: 'Thứ 6', isOpen: true, openTime: '06:00', closeTime: '22:00' },
    { day: 'saturday', dayVi: 'Thứ 7', isOpen: true, openTime: '06:00', closeTime: '23:00' },
    { day: 'sunday', dayVi: 'Chủ nhật', isOpen: true, openTime: '06:00', closeTime: '23:00' },
  ])

  const [specialDays, setSpecialDays] = useState<SpecialDay[]>([
    {
      id: '1',
      date: '2025-01-01',
      name: 'Tết Dương lịch',
      openTime: '08:00',
      closeTime: '20:00',
      isClosed: false,
    },
    {
      id: '2',
      date: '2025-02-10',
      name: 'Tết Nguyên đán (Mùng 1)',
      openTime: '',
      closeTime: '',
      isClosed: true,
    },
  ])

  const handleScheduleChange = (index: number, field: keyof DaySchedule, value: any) => {
    const updated = [...schedule]
    updated[index] = { ...updated[index], [field]: value }
    setSchedule(updated)
  }

  const handleSave = () => {
    console.log('Saving operating hours:', schedule, specialDays)
    // TODO: Call API to save
  }

  return (
    <MainLayout>
      <PageHeader
        title="Giờ Hoạt Động"
        subtitle="Cấu hình giờ mở cửa và ngày nghỉ lễ"
        breadcrumbs={[
          { label: 'Trang chủ', path: '/dashboard' },
          { label: 'Quản lý sân', path: '/courts' },
          { label: 'Giờ hoạt động' },
        ]}
        action={
          <Button variant="contained" startIcon={<Save />} onClick={handleSave}>
            Lưu thay đổi
          </Button>
        }
      />

      {/* Weekly Schedule */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom fontWeight={600}>
          Lịch hoạt động hàng tuần
        </Typography>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          Cấu hình giờ mở cửa cho từng ngày trong tuần
        </Typography>

        <TableContainer sx={{ mt: 3 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell width="20%">Ngày</TableCell>
                <TableCell width="15%">Trạng thái</TableCell>
                <TableCell width="25%">Giờ mở cửa</TableCell>
                <TableCell width="25%">Giờ đóng cửa</TableCell>
                <TableCell width="15%">Tổng giờ</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {schedule.map((day, index) => {
                const totalHours = day.isOpen
                  ? parseInt(day.closeTime.split(':')[0]) - parseInt(day.openTime.split(':')[0])
                  : 0

                return (
                  <TableRow key={day.day}>
                    <TableCell>
                      <Typography fontWeight={600}>{day.dayVi}</Typography>
                    </TableCell>
                    <TableCell>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={day.isOpen}
                            onChange={(e) => handleScheduleChange(index, 'isOpen', e.target.checked)}
                            color="success"
                          />
                        }
                        label={day.isOpen ? 'Mở cửa' : 'Đóng cửa'}
                      />
                    </TableCell>
                    <TableCell>
                      <TextField
                        type="time"
                        size="small"
                        value={day.openTime}
                        onChange={(e) => handleScheduleChange(index, 'openTime', e.target.value)}
                        disabled={!day.isOpen}
                        fullWidth
                      />
                    </TableCell>
                    <TableCell>
                      <TextField
                        type="time"
                        size="small"
                        value={day.closeTime}
                        onChange={(e) => handleScheduleChange(index, 'closeTime', e.target.value)}
                        disabled={!day.isOpen}
                        fullWidth
                      />
                    </TableCell>
                    <TableCell>
                      {day.isOpen && (
                        <Chip
                          label={`${totalHours} giờ`}
                          color="primary"
                          variant="outlined"
                          size="small"
                        />
                      )}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </TableContainer>

        <Box sx={{ mt: 2, p: 2, bgcolor: 'info.lighter', borderRadius: 1 }}>
          <Typography variant="body2" color="info.dark">
            💡 <strong>Mẹo:</strong> Bạn có thể thiết lập giờ khác nhau cho cuối tuần (Thứ 7, Chủ nhật)
          </Typography>
        </Box>
      </Paper>

      {/* Special Days */}
      <Paper sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Box>
            <Typography variant="h6" fontWeight={600}>
              Ngày lễ & Ngày đặc biệt
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Cấu hình giờ hoạt động cho ngày lễ, tết, và sự kiện đặc biệt
            </Typography>
          </Box>
          <Button variant="outlined" startIcon={<Add />}>
            Thêm ngày đặc biệt
          </Button>
        </Box>

        <TableContainer sx={{ mt: 2 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Ngày</TableCell>
                <TableCell>Tên sự kiện</TableCell>
                <TableCell>Giờ mở</TableCell>
                <TableCell>Giờ đóng</TableCell>
                <TableCell>Trạng thái</TableCell>
                <TableCell align="right">Thao tác</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {specialDays.map((special) => (
                <TableRow key={special.id}>
                  <TableCell>
                    <Typography fontWeight={600}>
                      {new Date(special.date).toLocaleDateString('vi-VN')}
                    </Typography>
                  </TableCell>
                  <TableCell>{special.name}</TableCell>
                  <TableCell>
                    {special.isClosed ? '-' : special.openTime}
                  </TableCell>
                  <TableCell>
                    {special.isClosed ? '-' : special.closeTime}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={special.isClosed ? 'Đóng cửa' : 'Mở cửa'}
                      color={special.isClosed ? 'error' : 'success'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Button size="small" color="error" startIcon={<Delete />}>
                      Xóa
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </MainLayout>
  )
}

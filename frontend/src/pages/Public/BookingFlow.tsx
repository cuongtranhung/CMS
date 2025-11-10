import React, { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  Box,
  Container,
  Paper,
  Stepper,
  Step,
  StepLabel,
  Button,
  Typography,
  Grid,
  Card,
  CardContent,
  CardMedia,
  TextField,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  FormLabel,
  Checkbox,
  FormHelperText,
  Chip,
  Alert,
  Divider,
  IconButton,
  CircularProgress,
  Badge,
} from '@mui/material'
import {
  NavigateNext,
  NavigateBefore,
  CheckCircle,
  Schedule,
  People,
  AttachMoney,
  AccountBalanceWallet,
  Payment,
  AccountBalance,
  Phone as PhoneIcon,
  Info,
  WbSunny,
  NightsStay,
  Lightbulb,
  Home,
  DateRange,
  AccessTime,
} from '@mui/icons-material'
import { courtService, CourtDto } from '@/services/courtService'
import { bookingService, CreateBookingDto, BookingDto } from '@/services/bookingService'
import { CourtType } from '@/types'

interface TimeSlot {
  time: string
  available: boolean
  price: number
  isPeakHour: boolean
}

interface BookingFormData {
  courtId: string
  courtName: string
  courtType: CourtType
  date: string
  timeSlot: string
  duration: number
  price: number
  fullName: string
  phone: string
  email: string
  numberOfPlayers: number
  specialRequests: string
  paymentMethod: string
  termsAccepted: boolean
}

const steps = ['Chọn Sân & Giờ', 'Thông Tin Khách Hàng', 'Thanh Toán', 'Xác Nhận']

const PRICE_PER_HOUR = 200000 // 200,000 VND per hour (mock data)
const PEAK_HOUR_MULTIPLIER = 1.5

export default function BookingFlow() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [activeStep, setActiveStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [courts, setCourts] = useState<CourtDto[]>([])
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([])
  const [bookingResult, setBookingResult] = useState<BookingDto | null>(null)

  const [formData, setFormData] = useState<BookingFormData>(() => {
    // Load from localStorage if exists
    const saved = localStorage.getItem('bookingFormData')
    if (saved) {
      return JSON.parse(saved)
    }
    return {
      courtId: '',
      courtName: '',
      courtType: CourtType.Pickleball,
      date: new Date().toISOString().split('T')[0],
      timeSlot: '',
      duration: 1,
      price: 0,
      fullName: '',
      phone: '',
      email: '',
      numberOfPlayers: 2,
      specialRequests: '',
      paymentMethod: 'cash',
      termsAccepted: false,
    }
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  // Load courts on mount
  useEffect(() => {
    loadCourts()
  }, [])

  // Save form data to localStorage
  useEffect(() => {
    if (activeStep < 3) {
      localStorage.setItem('bookingFormData', JSON.stringify(formData))
    }
  }, [formData, activeStep])

  // Generate time slots when date or court changes
  useEffect(() => {
    if (formData.date && formData.courtId) {
      generateTimeSlots()
    }
  }, [formData.date, formData.courtId])

  const loadCourts = async () => {
    try {
      setLoading(true)
      const data = await courtService.getAll()
      setCourts(data)
    } catch (err) {
      setError('Không thể tải danh sách sân')
    } finally {
      setLoading(false)
    }
  }

  const generateTimeSlots = () => {
    const slots: TimeSlot[] = []
    const startHour = 6
    const endHour = 22

    for (let hour = startHour; hour < endHour; hour++) {
      const timeString = `${hour.toString().padStart(2, '0')}:00`
      const isPeakHour = hour >= 17 && hour < 21 // 5 PM - 9 PM
      const price = isPeakHour ? PRICE_PER_HOUR * PEAK_HOUR_MULTIPLIER : PRICE_PER_HOUR

      slots.push({
        time: timeString,
        available: Math.random() > 0.3, // Mock availability
        price,
        isPeakHour,
      })
    }

    setTimeSlots(slots)
  }

  const calculateTotalPrice = () => {
    if (!formData.timeSlot) return 0
    const selectedSlot = timeSlots.find((s) => s.time === formData.timeSlot)
    if (!selectedSlot) return 0
    return selectedSlot.price * formData.duration
  }

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {}

    switch (step) {
      case 0:
        if (!formData.courtId) newErrors.courtId = 'Vui lòng chọn sân'
        if (!formData.timeSlot) newErrors.timeSlot = 'Vui lòng chọn giờ chơi'
        if (!formData.duration) newErrors.duration = 'Vui lòng chọn thời lượng'
        break

      case 1:
        if (!formData.fullName.trim()) newErrors.fullName = 'Vui lòng nhập họ tên'
        if (!formData.phone.trim()) {
          newErrors.phone = 'Vui lòng nhập số điện thoại'
        } else if (!/^[0-9]{10}$/.test(formData.phone.replace(/\s/g, ''))) {
          newErrors.phone = 'Số điện thoại không hợp lệ'
        }
        if (!formData.email.trim()) {
          newErrors.email = 'Vui lòng nhập email'
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
          newErrors.email = 'Email không hợp lệ'
        }
        if (formData.numberOfPlayers < 1) newErrors.numberOfPlayers = 'Số người chơi phải lớn hơn 0'
        if (!formData.termsAccepted) newErrors.termsAccepted = 'Vui lòng đồng ý với điều khoản'
        break

      case 2:
        if (!formData.paymentMethod) newErrors.paymentMethod = 'Vui lòng chọn phương thức thanh toán'
        break
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleNext = async () => {
    if (!validateStep(activeStep)) {
      return
    }

    if (activeStep === 2) {
      // Submit booking
      await handleSubmitBooking()
    } else {
      setActiveStep((prev) => prev + 1)
    }
  }

  const handleBack = () => {
    setActiveStep((prev) => prev - 1)
  }

  const handleSubmitBooking = async () => {
    try {
      setLoading(true)
      setError(null)

      const selectedSlot = timeSlots.find((s) => s.time === formData.timeSlot)
      if (!selectedSlot) {
        throw new Error('Không tìm thấy khung giờ đã chọn')
      }

      // Calculate start and end time
      const [hours, minutes] = formData.timeSlot.split(':').map(Number)
      const startTime = new Date(formData.date)
      startTime.setHours(hours, minutes, 0, 0)

      const endTime = new Date(startTime)
      endTime.setHours(startTime.getHours() + formData.duration)

      const totalAmount = calculateTotalPrice()

      const bookingData: CreateBookingDto = {
        courtId: formData.courtId,
        userId: 'guest', // Guest booking
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        numberOfPlayers: formData.numberOfPlayers,
        notes: formData.specialRequests || undefined,
      }

      const result = await bookingService.create(bookingData)
      setBookingResult(result)
      setActiveStep(3)

      // Clear localStorage
      localStorage.removeItem('bookingFormData')
    } catch (err: any) {
      setError(err.response?.data?.message || 'Đặt sân thất bại. Vui lòng thử lại.')
    } finally {
      setLoading(false)
    }
  }

  const handleCourtSelect = (court: CourtDto) => {
    setFormData({
      ...formData,
      courtId: court.id,
      courtName: court.name,
      courtType: court.type,
      timeSlot: '', // Reset time slot
    })
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount)
  }

  const getCourtTypeLabel = (type: CourtType) => {
    return type === CourtType.Pickleball ? 'Pickleball' : 'Tennis'
  }

  const renderStepContent = (step: number) => {
    switch (step) {
      case 0:
        return renderStep1()
      case 1:
        return renderStep2()
      case 2:
        return renderStep3()
      case 3:
        return renderStep4()
      default:
        return null
    }
  }

  // Step 1: Select Court & Time
  const renderStep1 = () => (
    <Box sx={{ py: 3 }}>
      <Typography variant="h6" gutterBottom>
        Chọn Sân
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={2} sx={{ mb: 4 }}>
        {courts.map((court) => (
          <Grid item xs={12} sm={6} md={4} key={court.id}>
            <Card
              sx={{
                cursor: 'pointer',
                border: formData.courtId === court.id ? 2 : 0,
                borderColor: 'primary.main',
                transition: 'all 0.3s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: 4,
                },
              }}
              onClick={() => handleCourtSelect(court)}
            >
              <CardMedia
                component="img"
                height="140"
                image={`https://picsum.photos/seed/${court.id}/300/140`}
                alt={court.name}
              />
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  {court.name}
                </Typography>
                <Chip label={getCourtTypeLabel(court.type)} size="small" color="primary" sx={{ mb: 1 }} />
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1 }}>
                  {court.isIndoor && (
                    <Chip icon={<Home />} label="Trong nhà" size="small" variant="outlined" />
                  )}
                  {court.hasLighting && (
                    <Chip icon={<Lightbulb />} label="Đèn chiếu sáng" size="small" variant="outlined" />
                  )}
                </Box>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  {court.venueName}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {errors.courtId && (
        <FormHelperText error sx={{ mb: 2 }}>
          {errors.courtId}
        </FormHelperText>
      )}

      {formData.courtId && (
        <>
          <Divider sx={{ my: 3 }} />

          <Typography variant="h6" gutterBottom>
            Chọn Ngày
          </Typography>
          <TextField
            type="date"
            fullWidth
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value, timeSlot: '' })}
            inputProps={{
              min: new Date().toISOString().split('T')[0],
              max: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            }}
            sx={{ mb: 3, maxWidth: 300 }}
            InputProps={{
              startAdornment: <DateRange sx={{ mr: 1, color: 'action.active' }} />,
            }}
          />

          <Typography variant="h6" gutterBottom>
            Chọn Giờ Chơi
          </Typography>

          <Box sx={{ mb: 2 }}>
            <Chip icon={<WbSunny />} label="Giờ thường" size="small" sx={{ mr: 1 }} />
            <Chip icon={<NightsStay />} label="Giờ cao điểm" size="small" color="warning" />
          </Box>

          <Grid container spacing={1} sx={{ mb: 3 }}>
            {timeSlots.map((slot) => (
              <Grid item key={slot.time}>
                <Button
                  variant={formData.timeSlot === slot.time ? 'contained' : 'outlined'}
                  disabled={!slot.available}
                  onClick={() => setFormData({ ...formData, timeSlot: slot.time })}
                  sx={{
                    minWidth: 100,
                    borderColor: slot.isPeakHour ? 'warning.main' : undefined,
                    color: slot.isPeakHour && formData.timeSlot !== slot.time ? 'warning.main' : undefined,
                  }}
                  startIcon={<AccessTime />}
                >
                  {slot.time}
                  <br />
                  <Typography variant="caption">{formatCurrency(slot.price)}</Typography>
                </Button>
              </Grid>
            ))}
          </Grid>

          {errors.timeSlot && (
            <FormHelperText error sx={{ mb: 2 }}>
              {errors.timeSlot}
            </FormHelperText>
          )}

          <Typography variant="h6" gutterBottom>
            Chọn Thời Lượng
          </Typography>
          <RadioGroup
            row
            value={formData.duration}
            onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
          >
            {[1, 2, 3, 4].map((hours) => (
              <FormControlLabel
                key={hours}
                value={hours}
                control={<Radio />}
                label={`${hours} giờ`}
              />
            ))}
          </RadioGroup>

          {formData.timeSlot && (
            <Paper sx={{ p: 2, mt: 3, bgcolor: 'primary.light', color: 'primary.contrastText' }}>
              <Typography variant="h6">
                Tổng tiền: {formatCurrency(calculateTotalPrice())}
              </Typography>
            </Paper>
          )}
        </>
      )}
    </Box>
  )

  // Step 2: Customer Information
  const renderStep2 = () => (
    <Box sx={{ py: 3 }}>
      <Typography variant="h6" gutterBottom>
        Thông Tin Khách Hàng
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12}>
          <TextField
            fullWidth
            label="Họ và Tên *"
            value={formData.fullName}
            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
            error={!!errors.fullName}
            helperText={errors.fullName}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            label="Số Điện Thoại *"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            error={!!errors.phone}
            helperText={errors.phone}
            placeholder="0912345678"
            InputProps={{
              startAdornment: <PhoneIcon sx={{ mr: 1, color: 'action.active' }} />,
            }}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            label="Email *"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            error={!!errors.email}
            helperText={errors.email}
            placeholder="email@example.com"
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            type="number"
            label="Số Người Chơi *"
            value={formData.numberOfPlayers}
            onChange={(e) =>
              setFormData({ ...formData, numberOfPlayers: parseInt(e.target.value) || 1 })
            }
            error={!!errors.numberOfPlayers}
            helperText={errors.numberOfPlayers}
            inputProps={{ min: 1, max: 10 }}
            InputProps={{
              startAdornment: <People sx={{ mr: 1, color: 'action.active' }} />,
            }}
          />
        </Grid>

        <Grid item xs={12}>
          <TextField
            fullWidth
            multiline
            rows={3}
            label="Yêu Cầu Đặc Biệt"
            value={formData.specialRequests}
            onChange={(e) => setFormData({ ...formData, specialRequests: e.target.value })}
            placeholder="Ví dụ: Cần thuê vợt, đặt nước uống..."
          />
        </Grid>

        <Grid item xs={12}>
          <FormControlLabel
            control={
              <Checkbox
                checked={formData.termsAccepted}
                onChange={(e) => setFormData({ ...formData, termsAccepted: e.target.checked })}
              />
            }
            label="Tôi đồng ý với điều khoản và điều kiện"
          />
          {errors.termsAccepted && <FormHelperText error>{errors.termsAccepted}</FormHelperText>}
        </Grid>
      </Grid>

      <Alert severity="info" icon={<Info />} sx={{ mt: 3 }}>
        <Typography variant="body2">
          Không cần tạo tài khoản để đặt sân. Chúng tôi sẽ gửi xác nhận qua SMS và Email.
        </Typography>
      </Alert>
    </Box>
  )

  // Step 3: Payment
  const renderStep3 = () => (
    <Box sx={{ py: 3 }}>
      <Typography variant="h6" gutterBottom>
        Thông Tin Đặt Sân
      </Typography>

      <Paper sx={{ p: 3, mb: 3, bgcolor: 'background.default' }}>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <Typography variant="body2" color="text.secondary">
              Sân
            </Typography>
            <Typography variant="body1" fontWeight="bold">
              {formData.courtName}
            </Typography>
          </Grid>

          <Grid item xs={6}>
            <Typography variant="body2" color="text.secondary">
              Ngày
            </Typography>
            <Typography variant="body1">
              {new Date(formData.date).toLocaleDateString('vi-VN')}
            </Typography>
          </Grid>

          <Grid item xs={6}>
            <Typography variant="body2" color="text.secondary">
              Giờ
            </Typography>
            <Typography variant="body1">{formData.timeSlot}</Typography>
          </Grid>

          <Grid item xs={6}>
            <Typography variant="body2" color="text.secondary">
              Thời lượng
            </Typography>
            <Typography variant="body1">{formData.duration} giờ</Typography>
          </Grid>

          <Grid item xs={6}>
            <Typography variant="body2" color="text.secondary">
              Số người chơi
            </Typography>
            <Typography variant="body1">{formData.numberOfPlayers} người</Typography>
          </Grid>

          <Grid item xs={12}>
            <Divider sx={{ my: 1 }} />
            <Typography variant="h6" color="primary">
              Tổng tiền: {formatCurrency(calculateTotalPrice())}
            </Typography>
          </Grid>
        </Grid>
      </Paper>

      <Typography variant="h6" gutterBottom>
        Phương Thức Thanh Toán
      </Typography>

      <FormControl component="fieldset" fullWidth>
        <RadioGroup
          value={formData.paymentMethod}
          onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
        >
          <Paper sx={{ p: 2, mb: 2, cursor: 'pointer' }}>
            <FormControlLabel
              value="cash"
              control={<Radio />}
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <AttachMoney fontSize="large" />
                  <Box>
                    <Typography variant="body1" fontWeight="bold">
                      Tiền Mặt
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Thanh toán tại quầy khi đến sân
                    </Typography>
                  </Box>
                </Box>
              }
            />
          </Paper>

          <Paper sx={{ p: 2, mb: 2, cursor: 'pointer' }}>
            <FormControlLabel
              value="bank"
              control={<Radio />}
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <AccountBalance fontSize="large" />
                  <Box>
                    <Typography variant="body1" fontWeight="bold">
                      Chuyển Khoản
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Chuyển khoản ngân hàng
                    </Typography>
                  </Box>
                </Box>
              }
            />
          </Paper>

          <Paper sx={{ p: 2, mb: 2, cursor: 'pointer' }}>
            <FormControlLabel
              value="momo"
              control={<Radio />}
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <AccountBalanceWallet fontSize="large" color="error" />
                  <Box>
                    <Typography variant="body1" fontWeight="bold">
                      MoMo
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Thanh toán qua ví MoMo
                    </Typography>
                  </Box>
                </Box>
              }
            />
          </Paper>

          <Paper sx={{ p: 2, mb: 2, cursor: 'pointer' }}>
            <FormControlLabel
              value="vnpay"
              control={<Radio />}
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Payment fontSize="large" color="primary" />
                  <Box>
                    <Typography variant="body1" fontWeight="bold">
                      VNPay
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Thanh toán qua VNPay
                    </Typography>
                  </Box>
                </Box>
              }
            />
          </Paper>

          <Paper sx={{ p: 2, cursor: 'pointer' }}>
            <FormControlLabel
              value="zalopay"
              control={<Radio />}
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <AccountBalanceWallet fontSize="large" color="info" />
                  <Box>
                    <Typography variant="body1" fontWeight="bold">
                      ZaloPay
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Thanh toán qua ZaloPay
                    </Typography>
                  </Box>
                </Box>
              }
            />
          </Paper>
        </RadioGroup>
      </FormControl>

      {formData.paymentMethod === 'bank' && (
        <Alert severity="info" sx={{ mt: 2 }}>
          <Typography variant="body2" fontWeight="bold" gutterBottom>
            Thông tin chuyển khoản:
          </Typography>
          <Typography variant="body2">Ngân hàng: Vietcombank</Typography>
          <Typography variant="body2">Số tài khoản: 1234567890</Typography>
          <Typography variant="body2">Chủ tài khoản: CÔNG TY TNHH PICKLEBALL</Typography>
          <Typography variant="body2">
            Nội dung: DATSAP [SỐ ĐIỆN THOẠI] [NGÀY ĐẶT]
          </Typography>
        </Alert>
      )}

      <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, mt: 3 }}>
        <Chip icon={<CheckCircle />} label="Thanh toán an toàn" color="success" />
        <Chip icon={<CheckCircle />} label="Bảo mật thông tin" color="success" />
      </Box>
    </Box>
  )

  // Step 4: Confirmation
  const renderStep4 = () => (
    <Box sx={{ py: 3, textAlign: 'center' }}>
      <CheckCircle sx={{ fontSize: 80, color: 'success.main', mb: 2 }} />

      <Typography variant="h4" gutterBottom color="success.main">
        Đặt Sân Thành Công!
      </Typography>

      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Cảm ơn bạn đã đặt sân. Chúng tôi đã gửi xác nhận qua SMS và Email.
      </Typography>

      {bookingResult && (
        <Paper sx={{ p: 3, mb: 3, maxWidth: 500, mx: 'auto' }}>
          <Typography variant="h6" gutterBottom>
            Mã đặt sân
          </Typography>
          <Typography variant="h4" color="primary" gutterBottom>
            {bookingResult.id.substring(0, 8).toUpperCase()}
          </Typography>

          <Box
            sx={{
              width: 200,
              height: 200,
              bgcolor: 'background.default',
              mx: 'auto',
              my: 3,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '2px solid',
              borderColor: 'divider',
              borderRadius: 2,
            }}
          >
            <Typography variant="h6" color="text.secondary">
              QR CODE
            </Typography>
          </Box>

          <Divider sx={{ my: 2 }} />

          <Grid container spacing={2} sx={{ textAlign: 'left' }}>
            <Grid item xs={6}>
              <Typography variant="body2" color="text.secondary">
                Sân
              </Typography>
              <Typography variant="body1" fontWeight="bold">
                {formData.courtName}
              </Typography>
            </Grid>

            <Grid item xs={6}>
              <Typography variant="body2" color="text.secondary">
                Ngày
              </Typography>
              <Typography variant="body1">
                {new Date(formData.date).toLocaleDateString('vi-VN')}
              </Typography>
            </Grid>

            <Grid item xs={6}>
              <Typography variant="body2" color="text.secondary">
                Giờ
              </Typography>
              <Typography variant="body1">{formData.timeSlot}</Typography>
            </Grid>

            <Grid item xs={6}>
              <Typography variant="body2" color="text.secondary">
                Thời lượng
              </Typography>
              <Typography variant="body1">{formData.duration} giờ</Typography>
            </Grid>

            <Grid item xs={12}>
              <Typography variant="body2" color="text.secondary">
                Tổng tiền
              </Typography>
              <Typography variant="h6" color="primary">
                {formatCurrency(calculateTotalPrice())}
              </Typography>
            </Grid>
          </Grid>
        </Paper>
      )}

      <Grid container spacing={2} sx={{ maxWidth: 500, mx: 'auto' }}>
        <Grid item xs={12} sm={6}>
          <Button
            fullWidth
            variant="contained"
            onClick={() => navigate('/my-bookings')}
          >
            Xem Đặt Sân Của Tôi
          </Button>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Button
            fullWidth
            variant="outlined"
            onClick={() => {
              setActiveStep(0)
              setFormData({
                courtId: '',
                courtName: '',
                courtType: CourtType.Pickleball,
                date: new Date().toISOString().split('T')[0],
                timeSlot: '',
                duration: 1,
                price: 0,
                fullName: formData.fullName,
                phone: formData.phone,
                email: formData.email,
                numberOfPlayers: 2,
                specialRequests: '',
                paymentMethod: 'cash',
                termsAccepted: false,
              })
              setBookingResult(null)
            }}
          >
            Đặt Sân Khác
          </Button>
        </Grid>
      </Grid>

      <Alert severity="info" sx={{ mt: 3, maxWidth: 500, mx: 'auto' }}>
        <Typography variant="body2">
          Vui lòng đến sân trước giờ đặt 10 phút và xuất trình mã QR này tại quầy lễ tân.
        </Typography>
      </Alert>
    </Box>
  )

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom align="center" sx={{ mb: 4 }}>
          Đặt Sân Trực Tuyến
        </Typography>

        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {renderStepContent(activeStep)}

        {activeStep < 3 && (
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
            <Button
              disabled={activeStep === 0}
              onClick={handleBack}
              startIcon={<NavigateBefore />}
            >
              Quay Lại
            </Button>

            <Button
              variant="contained"
              onClick={handleNext}
              endIcon={activeStep === 2 ? <CheckCircle /> : <NavigateNext />}
              disabled={loading}
            >
              {loading ? (
                <CircularProgress size={24} />
              ) : activeStep === 2 ? (
                'Xác Nhận Đặt Sân'
              ) : (
                'Tiếp Theo'
              )}
            </Button>
          </Box>
        )}
      </Paper>
    </Container>
  )
}

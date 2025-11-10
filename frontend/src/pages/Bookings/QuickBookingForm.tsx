import React, { useState, useEffect } from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stepper,
  Step,
  StepLabel,
  Button,
  TextField,
  MenuItem,
  Grid,
  Box,
  Typography,
  Paper,
  InputAdornment,
  Alert,
  Divider,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  FormLabel,
  CircularProgress,
  Chip,
} from '@mui/material'
import {
  CalendarToday,
  AccessTime,
  Person,
  Phone,
  Email,
  Payment,
  Check,
  Search,
} from '@mui/icons-material'
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers'
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns'
import { format, addHours, setHours, setMinutes, startOfDay } from 'date-fns'
import { vi } from 'date-fns/locale'
import { courtService, CourtDto } from '@/services/courtService'
import { bookingService, CreateBookingDto, BookingType } from '@/services/bookingService'
import { customerService, CustomerDto, CreateCustomerDto } from '@/services/customerService'
import { CourtType, CourtStatus } from '@/types'

interface QuickBookingFormProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
}

interface BookingFormData {
  // Step 1: Court & Time
  courtId: string
  date: Date
  startTime: string
  duration: number

  // Step 2: Customer
  customerId: string
  customerName: string
  customerPhone: string
  customerEmail: string
  numberOfPlayers: number
  isMember: boolean

  // Step 3: Payment
  paymentMethod: string
  notes: string
}

const steps = ['Chọn Sân & Giờ', 'Thông Tin Khách', 'Xác Nhận']

const timeSlots = Array.from({ length: 16 }, (_, i) => {
  const hour = i + 6 // Start from 6:00 AM
  return {
    value: `${hour.toString().padStart(2, '0')}:00`,
    label: `${hour.toString().padStart(2, '0')}:00`,
  }
})

const durations = [1, 2, 3, 4]

const paymentMethods = [
  { value: 'cash', label: 'Tiền mặt', icon: '💵' },
  { value: 'bank_transfer', label: 'Chuyển khoản', icon: '🏦' },
  { value: 'momo', label: 'MoMo', icon: '📱' },
  { value: 'vnpay', label: 'VNPay', icon: '💳' },
]

// Mock pricing - replace with actual API
const COURT_PRICING = {
  [CourtType.Pickleball]: {
    peak: 150000, // VND per hour
    offPeak: 100000,
  },
  [CourtType.Tennis]: {
    peak: 200000,
    offPeak: 150000,
  },
}

const MEMBER_DISCOUNT = 0.1 // 10% discount for members

const QuickBookingForm: React.FC<QuickBookingFormProps> = ({ open, onClose, onSuccess }) => {
  const [activeStep, setActiveStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [courts, setCourts] = useState<CourtDto[]>([])
  const [searchingCustomer, setSearchingCustomer] = useState(false)
  const [customerSearchResults, setCustomerSearchResults] = useState<CustomerDto[]>([])
  const [customerMode, setCustomerMode] = useState<'search' | 'new'>('search')

  const [formData, setFormData] = useState<BookingFormData>({
    courtId: '',
    date: new Date(),
    startTime: '08:00',
    duration: 1,
    customerId: '',
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    numberOfPlayers: 2,
    isMember: false,
    paymentMethod: 'cash',
    notes: '',
  })

  // Load courts on mount
  useEffect(() => {
    if (open) {
      loadCourts()
    }
  }, [open])

  const loadCourts = async () => {
    try {
      const data = await courtService.getAll()
      // Filter available courts
      const availableCourts = data.filter((c) => c.status === CourtStatus.Available)
      setCourts(availableCourts)
    } catch (err) {
      console.error('Failed to load courts:', err)
      setError('Không thể tải danh sách sân')
    }
  }

  const handleInputChange = (field: keyof BookingFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    setError(null)
  }

  const handleSearchCustomer = async () => {
    if (!formData.customerPhone.trim()) {
      setError('Vui lòng nhập số điện thoại')
      return
    }

    setSearchingCustomer(true)
    setError(null)

    try {
      const results = await customerService.search(formData.customerPhone)
      setCustomerSearchResults(results)

      if (results.length === 1) {
        // Auto-select if only one result
        const customer = results[0]
        setFormData((prev) => ({
          ...prev,
          customerId: customer.id,
          customerName: customer.fullName,
          customerPhone: customer.phone,
          customerEmail: customer.email || '',
          isMember: customer.isMember || false,
        }))
      } else if (results.length === 0) {
        setError('Không tìm thấy khách hàng. Vui lòng tạo mới.')
        setCustomerMode('new')
      }
    } catch (err) {
      console.error('Failed to search customer:', err)
      setError('Lỗi tìm kiếm khách hàng')
    } finally {
      setSearchingCustomer(false)
    }
  }

  const handleSelectCustomer = (customer: CustomerDto) => {
    setFormData((prev) => ({
      ...prev,
      customerId: customer.id,
      customerName: customer.fullName,
      customerPhone: customer.phone,
      customerEmail: customer.email || '',
      isMember: customer.isMember || false,
    }))
    setCustomerSearchResults([])
  }

  const calculatePrice = (): number => {
    if (!formData.courtId) return 0

    const court = courts.find((c) => c.id === formData.courtId)
    if (!court) return 0

    const hour = parseInt(formData.startTime.split(':')[0])
    const isPeakHour = hour >= 17 && hour < 22 // 5 PM - 10 PM

    const pricing = COURT_PRICING[court.type]
    const basePrice = isPeakHour ? pricing.peak : pricing.offPeak
    const subtotal = basePrice * formData.duration

    // Apply member discount
    const discount = formData.isMember ? subtotal * MEMBER_DISCOUNT : 0
    return subtotal - discount
  }

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 0:
        if (!formData.courtId) {
          setError('Vui lòng chọn sân')
          return false
        }
        if (!formData.startTime) {
          setError('Vui lòng chọn giờ bắt đầu')
          return false
        }
        return true

      case 1:
        if (!formData.customerName.trim()) {
          setError('Vui lòng nhập tên khách hàng')
          return false
        }
        if (!formData.customerPhone.trim()) {
          setError('Vui lòng nhập số điện thoại')
          return false
        }
        if (formData.numberOfPlayers < 1) {
          setError('Số người chơi phải lớn hơn 0')
          return false
        }
        return true

      case 2:
        if (!formData.paymentMethod) {
          setError('Vui lòng chọn phương thức thanh toán')
          return false
        }
        return true

      default:
        return true
    }
  }

  const handleNext = () => {
    if (validateStep(activeStep)) {
      setActiveStep((prev) => prev + 1)
      setError(null)
    }
  }

  const handleBack = () => {
    setActiveStep((prev) => prev - 1)
    setError(null)
  }

  const handleSubmit = async () => {
    if (!validateStep(activeStep)) return

    setLoading(true)
    setError(null)

    try {
      let customerId = formData.customerId

      // Create customer if new
      if (customerMode === 'new' && !customerId) {
        const newCustomer: CreateCustomerDto = {
          fullName: formData.customerName,
          phone: formData.customerPhone,
          email: formData.customerEmail || undefined,
          isMember: formData.isMember,
        }
        const customer = await customerService.createQuick(newCustomer)
        customerId = customer.id
      }

      // Calculate times
      const [startHour, startMinute] = formData.startTime.split(':').map(Number)
      const startTime = setMinutes(setHours(startOfDay(formData.date), startHour), startMinute)
      const endTime = addHours(startTime, formData.duration)

      // Create booking
      const bookingData: CreateBookingDto = {
        courtId: formData.courtId,
        userId: customerId,
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        type: BookingType.Single,
        numberOfPlayers: formData.numberOfPlayers,
        notes: formData.notes || undefined,
      }

      await bookingService.create(bookingData)

      // Success
      onSuccess()
      handleClose()
    } catch (err: any) {
      console.error('Failed to create booking:', err)
      setError(err.response?.data?.message || 'Không thể tạo đặt sân')
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    setActiveStep(0)
    setFormData({
      courtId: '',
      date: new Date(),
      startTime: '08:00',
      duration: 1,
      customerId: '',
      customerName: '',
      customerPhone: '',
      customerEmail: '',
      numberOfPlayers: 2,
      isMember: false,
      paymentMethod: 'cash',
      notes: '',
    })
    setError(null)
    setCustomerSearchResults([])
    setCustomerMode('search')
    onClose()
  }

  const renderStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                select
                fullWidth
                label="Chọn sân"
                value={formData.courtId}
                onChange={(e) => handleInputChange('courtId', e.target.value)}
                required
              >
                {courts.length === 0 ? (
                  <MenuItem disabled>Không có sân khả dụng</MenuItem>
                ) : (
                  courts.map((court) => (
                    <MenuItem key={court.id} value={court.id}>
                      {court.name} - {court.type === CourtType.Pickleball ? 'Pickleball' : 'Tennis'} (
                      {court.courtNumber})
                    </MenuItem>
                  ))
                )}
              </TextField>
            </Grid>

            <Grid item xs={12} md={6}>
              <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={vi}>
                <DatePicker
                  label="Ngày đặt"
                  value={formData.date}
                  onChange={(newDate) => handleInputChange('date', newDate || new Date())}
                  minDate={new Date()}
                  format="dd/MM/yyyy"
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      required: true,
                      InputProps: {
                        startAdornment: (
                          <InputAdornment position="start">
                            <CalendarToday />
                          </InputAdornment>
                        ),
                      },
                    },
                  }}
                />
              </LocalizationProvider>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                select
                fullWidth
                label="Giờ bắt đầu"
                value={formData.startTime}
                onChange={(e) => handleInputChange('startTime', e.target.value)}
                required
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <AccessTime />
                    </InputAdornment>
                  ),
                }}
              >
                {timeSlots.map((slot) => (
                  <MenuItem key={slot.value} value={slot.value}>
                    {slot.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12}>
              <FormControl component="fieldset">
                <FormLabel component="legend">Thời lượng (giờ)</FormLabel>
                <RadioGroup
                  row
                  value={formData.duration}
                  onChange={(e) => handleInputChange('duration', parseInt(e.target.value))}
                >
                  {durations.map((duration) => (
                    <FormControlLabel
                      key={duration}
                      value={duration}
                      control={<Radio />}
                      label={`${duration} giờ`}
                    />
                  ))}
                </RadioGroup>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <Paper sx={{ p: 2, bgcolor: 'primary.50' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    Thời gian:
                  </Typography>
                  <Typography variant="body2" fontWeight={600}>
                    {formData.startTime} -{' '}
                    {format(
                      addHours(
                        setMinutes(
                          setHours(new Date(), parseInt(formData.startTime.split(':')[0])),
                          parseInt(formData.startTime.split(':')[1])
                        ),
                        formData.duration
                      ),
                      'HH:mm'
                    )}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    Trạng thái:
                  </Typography>
                  <Chip label="Sẵn sàng" color="success" size="small" />
                </Box>
                <Divider sx={{ my: 1 }} />
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="h6">Giá dự kiến:</Typography>
                  <Typography variant="h6" color="primary">
                    {calculatePrice().toLocaleString('vi-VN')} đ
                  </Typography>
                </Box>
              </Paper>
            </Grid>
          </Grid>
        )

      case 1:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                <Button
                  variant={customerMode === 'search' ? 'contained' : 'outlined'}
                  onClick={() => setCustomerMode('search')}
                  size="small"
                >
                  Tìm khách hàng
                </Button>
                <Button
                  variant={customerMode === 'new' ? 'contained' : 'outlined'}
                  onClick={() => {
                    setCustomerMode('new')
                    setCustomerSearchResults([])
                    setFormData((prev) => ({ ...prev, customerId: '' }))
                  }}
                  size="small"
                >
                  Tạo mới
                </Button>
              </Box>
            </Grid>

            {customerMode === 'search' && (
              <>
                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <TextField
                      fullWidth
                      label="Số điện thoại hoặc Email"
                      value={formData.customerPhone}
                      onChange={(e) => handleInputChange('customerPhone', e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSearchCustomer()}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Search />
                          </InputAdornment>
                        ),
                      }}
                    />
                    <Button
                      variant="contained"
                      onClick={handleSearchCustomer}
                      disabled={searchingCustomer}
                      sx={{ minWidth: 100 }}
                    >
                      {searchingCustomer ? <CircularProgress size={24} /> : 'Tìm'}
                    </Button>
                  </Box>
                </Grid>

                {customerSearchResults.length > 0 && (
                  <Grid item xs={12}>
                    <Paper variant="outlined" sx={{ p: 2 }}>
                      <Typography variant="subtitle2" gutterBottom>
                        Kết quả tìm kiếm:
                      </Typography>
                      {customerSearchResults.map((customer) => (
                        <Box
                          key={customer.id}
                          sx={{
                            p: 1.5,
                            mb: 1,
                            border: 1,
                            borderColor: 'divider',
                            borderRadius: 1,
                            cursor: 'pointer',
                            '&:hover': { bgcolor: 'action.hover' },
                          }}
                          onClick={() => handleSelectCustomer(customer)}
                        >
                          <Typography variant="body1" fontWeight={600}>
                            {customer.fullName}
                            {customer.isMember && (
                              <Chip label="Thành viên" color="primary" size="small" sx={{ ml: 1 }} />
                            )}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {customer.phone} {customer.email && `• ${customer.email}`}
                          </Typography>
                        </Box>
                      ))}
                    </Paper>
                  </Grid>
                )}

                {formData.customerId && (
                  <Grid item xs={12}>
                    <Alert severity="success">Đã chọn khách hàng: {formData.customerName}</Alert>
                  </Grid>
                )}
              </>
            )}

            {(customerMode === 'new' || formData.customerId) && (
              <>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Tên khách hàng"
                    value={formData.customerName}
                    onChange={(e) => handleInputChange('customerName', e.target.value)}
                    required
                    disabled={!!formData.customerId}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Person />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Số điện thoại"
                    value={formData.customerPhone}
                    onChange={(e) => handleInputChange('customerPhone', e.target.value)}
                    required
                    disabled={!!formData.customerId}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Phone />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Email (tùy chọn)"
                    type="email"
                    value={formData.customerEmail}
                    onChange={(e) => handleInputChange('customerEmail', e.target.value)}
                    disabled={!!formData.customerId}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Email />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Số người chơi"
                    value={formData.numberOfPlayers}
                    onChange={(e) => handleInputChange('numberOfPlayers', parseInt(e.target.value))}
                    inputProps={{ min: 1, max: 8 }}
                    required
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    select
                    fullWidth
                    label="Loại khách hàng"
                    value={formData.isMember ? 'member' : 'regular'}
                    onChange={(e) => handleInputChange('isMember', e.target.value === 'member')}
                    disabled={!!formData.customerId}
                  >
                    <MenuItem value="regular">Khách lẻ</MenuItem>
                    <MenuItem value="member">Thành viên (Giảm 10%)</MenuItem>
                  </TextField>
                </Grid>
              </>
            )}
          </Grid>
        )

      case 2:
        const selectedCourt = courts.find((c) => c.id === formData.courtId)
        const totalPrice = calculatePrice()

        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Paper variant="outlined" sx={{ p: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Thông tin đặt sân
                </Typography>
                <Divider sx={{ my: 2 }} />

                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Sân:
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" fontWeight={600}>
                      {selectedCourt?.name}
                    </Typography>
                  </Grid>

                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Ngày:
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" fontWeight={600}>
                      {format(formData.date, 'dd/MM/yyyy', { locale: vi })}
                    </Typography>
                  </Grid>

                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Giờ:
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" fontWeight={600}>
                      {formData.startTime} -{' '}
                      {format(
                        addHours(
                          setMinutes(
                            setHours(new Date(), parseInt(formData.startTime.split(':')[0])),
                            parseInt(formData.startTime.split(':')[1])
                          ),
                          formData.duration
                        ),
                        'HH:mm'
                      )}{' '}
                      ({formData.duration} giờ)
                    </Typography>
                  </Grid>

                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Khách hàng:
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" fontWeight={600}>
                      {formData.customerName}
                      {formData.isMember && (
                        <Chip label="Thành viên" color="primary" size="small" sx={{ ml: 1 }} />
                      )}
                    </Typography>
                  </Grid>

                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Liên hệ:
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" fontWeight={600}>
                      {formData.customerPhone}
                    </Typography>
                  </Grid>

                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Số người:
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" fontWeight={600}>
                      {formData.numberOfPlayers} người
                    </Typography>
                  </Grid>
                </Grid>

                <Divider sx={{ my: 2 }} />

                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="h6">Tổng tiền:</Typography>
                  <Typography variant="h6" color="primary">
                    {totalPrice.toLocaleString('vi-VN')} đ
                  </Typography>
                </Box>
                {formData.isMember && (
                  <Typography variant="caption" color="success.main">
                    Đã áp dụng giảm giá 10% cho thành viên
                  </Typography>
                )}
              </Paper>
            </Grid>

            <Grid item xs={12}>
              <FormControl component="fieldset" fullWidth>
                <FormLabel component="legend">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Payment />
                    Phương thức thanh toán
                  </Box>
                </FormLabel>
                <RadioGroup
                  value={formData.paymentMethod}
                  onChange={(e) => handleInputChange('paymentMethod', e.target.value)}
                  sx={{ mt: 1 }}
                >
                  {paymentMethods.map((method) => (
                    <FormControlLabel
                      key={method.value}
                      value={method.value}
                      control={<Radio />}
                      label={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <span>{method.icon}</span>
                          {method.label}
                        </Box>
                      }
                    />
                  ))}
                </RadioGroup>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Ghi chú (tùy chọn)"
                value={formData.notes}
                onChange={(e) => handleInputChange('notes', e.target.value)}
                placeholder="Thêm ghi chú nếu cần..."
              />
            </Grid>
          </Grid>
        )

      default:
        return null
    }
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Check />
          Đặt Sân Nhanh (Walk-in)
        </Box>
      </DialogTitle>

      <DialogContent dividers>
        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {renderStepContent(activeStep)}
      </DialogContent>

      <DialogActions sx={{ p: 2 }}>
        <Button onClick={handleClose} disabled={loading}>
          Hủy
        </Button>
        <Box sx={{ flex: 1 }} />
        {activeStep > 0 && (
          <Button onClick={handleBack} disabled={loading}>
            Quay lại
          </Button>
        )}
        {activeStep < steps.length - 1 ? (
          <Button variant="contained" onClick={handleNext} disabled={loading}>
            Tiếp tục
          </Button>
        ) : (
          <Button
            variant="contained"
            color="primary"
            onClick={handleSubmit}
            disabled={loading}
            startIcon={loading ? <CircularProgress size={20} /> : <Check />}
          >
            {loading ? 'Đang xử lý...' : 'Xác nhận & Tạo'}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  )
}

export default QuickBookingForm

import { useState } from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Stepper,
  Step,
  StepLabel,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Switch,
  Grid,
  Box,
  Typography,
} from '@mui/material'
import { CourtType } from '@/types'

interface CourtFormProps {
  open: boolean
  onClose: () => void
  courtId?: string
}

const steps = ['Thông tin cơ bản', 'Đặc điểm sân', 'Xác nhận']

export const CourtForm: React.FC<CourtFormProps> = ({ open, onClose, courtId }) => {
  const [activeStep, setActiveStep] = useState(0)
  const [formData, setFormData] = useState({
    venueId: '',
    name: '',
    courtNumber: '',
    type: CourtType.Pickleball,
    surface: 1,
    hasLighting: true,
    isIndoor: false,
    maxPlayers: 4,
    features: '',
  })

  const handleNext = () => {
    setActiveStep((prev) => prev + 1)
  }

  const handleBack = () => {
    setActiveStep((prev) => prev - 1)
  }

  const handleSubmit = async () => {
    try {
      // TODO: Call API to create/update court
      console.log('Creating court:', formData)
      onClose()
    } catch (error) {
      console.error('Error creating court:', error)
    }
  }

  const renderStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <FormControl fullWidth required>
                <InputLabel>Cụm sân</InputLabel>
                <Select
                  value={formData.venueId}
                  label="Cụm sân"
                  onChange={(e) => setFormData({ ...formData, venueId: e.target.value })}
                >
                  <MenuItem value="">-- Chọn cụm sân --</MenuItem>
                  <MenuItem value="venue1">Sân Pickleball Hà Nội Central</MenuItem>
                  <MenuItem value="venue2">Sân Tennis Thảo Điền</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                label="Tên sân"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="VD: Sân số 1"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                label="Số hiệu sân"
                value={formData.courtNumber}
                onChange={(e) => setFormData({ ...formData, courtNumber: e.target.value })}
                placeholder="VD: 01"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth required>
                <InputLabel>Loại sân</InputLabel>
                <Select
                  value={formData.type}
                  label="Loại sân"
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as CourtType })}
                >
                  <MenuItem value={CourtType.Pickleball}>🏸 Pickleball</MenuItem>
                  <MenuItem value={CourtType.Tennis}>🎾 Tennis</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth required>
                <InputLabel>Mặt sân</InputLabel>
                <Select
                  value={formData.surface}
                  label="Mặt sân"
                  onChange={(e) => setFormData({ ...formData, surface: Number(e.target.value) })}
                >
                  <MenuItem value={1}>Indoor</MenuItem>
                  <MenuItem value={2}>Outdoor</MenuItem>
                  <MenuItem value={3}>Covered</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        )

      case 1:
        return (
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.hasLighting}
                    onChange={(e) => setFormData({ ...formData, hasLighting: e.target.checked })}
                  />
                }
                label="Có đèn chiếu sáng"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.isIndoor}
                    onChange={(e) => setFormData({ ...formData, isIndoor: e.target.checked })}
                  />
                }
                label="Sân trong nhà"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                type="number"
                label="Số người chơi tối đa"
                value={formData.maxPlayers}
                onChange={(e) => setFormData({ ...formData, maxPlayers: Number(e.target.value) })}
                InputProps={{ inputProps: { min: 2, max: 8 } }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Đặc điểm & Tiện nghi"
                value={formData.features}
                onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                placeholder="VD: Có tủ đựng đồ, nước uống miễn phí, wifi, điều hòa..."
              />
            </Grid>
          </Grid>
        )

      case 2:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Xác nhận thông tin
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  Tên sân:
                </Typography>
                <Typography variant="body1" fontWeight={600}>
                  {formData.name}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  Số hiệu:
                </Typography>
                <Typography variant="body1" fontWeight={600}>
                  {formData.courtNumber}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  Loại sân:
                </Typography>
                <Typography variant="body1" fontWeight={600}>
                  {formData.type === CourtType.Pickleball ? 'Pickleball' : 'Tennis'}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  Mặt sân:
                </Typography>
                <Typography variant="body1" fontWeight={600}>
                  {formData.surface === 1 ? 'Indoor' : formData.surface === 2 ? 'Outdoor' : 'Covered'}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  Đèn chiếu sáng:
                </Typography>
                <Typography variant="body1" fontWeight={600}>
                  {formData.hasLighting ? 'Có' : 'Không'}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  Sân trong nhà:
                </Typography>
                <Typography variant="body1" fontWeight={600}>
                  {formData.isIndoor ? 'Có' : 'Không'}
                </Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="body2" color="text.secondary">
                  Số người chơi tối đa:
                </Typography>
                <Typography variant="body1" fontWeight={600}>
                  {formData.maxPlayers} người
                </Typography>
              </Grid>
            </Grid>
          </Box>
        )

      default:
        return null
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{courtId ? 'Chỉnh sửa sân' : 'Thêm sân mới'}</DialogTitle>
      <DialogContent>
        <Box sx={{ mt: 2 }}>
          <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          {renderStepContent(activeStep)}
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Hủy</Button>
        {activeStep > 0 && (
          <Button onClick={handleBack}>Quay lại</Button>
        )}
        {activeStep < steps.length - 1 ? (
          <Button variant="contained" onClick={handleNext}>
            Tiếp theo
          </Button>
        ) : (
          <Button variant="contained" onClick={handleSubmit}>
            {courtId ? 'Cập nhật' : 'Tạo sân'}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  )
}

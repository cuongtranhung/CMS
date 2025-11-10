import { useState } from 'react'
import {
  Paper,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  FormControlLabel,
  Checkbox,
  Button,
  Chip,
  Divider,
} from '@mui/material'
import {
  Save,
  CheckCircle,
  WbSunny,
  AcUnit,
  Wifi,
  LocalParking,
  Restaurant,
  WaterDrop,
  Shower,
  Lock,
  Camera,
  Accessible,
} from '@mui/icons-material'
import { MainLayout } from '@/components/layout/MainLayout'
import { PageHeader } from '@/components/common'

interface Feature {
  id: string
  name: string
  nameVi: string
  icon: React.ReactElement
  category: string
  enabled: boolean
}

export const CourtFeatures = () => {
  const [features, setFeatures] = useState<Feature[]>([
    // Court Equipment
    { id: '1', name: 'lighting', nameVi: 'Đèn chiếu sáng', icon: <WbSunny />, category: 'equipment', enabled: true },
    { id: '2', name: 'ac', nameVi: 'Điều hòa', icon: <AcUnit />, category: 'equipment', enabled: true },
    { id: '3', name: 'wifi', nameVi: 'WiFi miễn phí', icon: <Wifi />, category: 'equipment', enabled: true },
    { id: '4', name: 'water', nameVi: 'Nước uống miễn phí', icon: <WaterDrop />, category: 'equipment', enabled: true },

    // Facilities
    { id: '5', name: 'parking', nameVi: 'Bãi đậu xe', icon: <LocalParking />, category: 'facility', enabled: true },
    { id: '6', name: 'locker', nameVi: 'Tủ đựng đồ', icon: <Lock />, category: 'facility', enabled: true },
    { id: '7', name: 'shower', nameVi: 'Phòng tắm', icon: <Shower />, category: 'facility', enabled: true },
    { id: '8', name: 'canteen', nameVi: 'Căn tin', icon: <Restaurant />, category: 'facility', enabled: false },

    // Security & Safety
    { id: '9', name: 'cctv', nameVi: 'Camera an ninh', icon: <Camera />, category: 'security', enabled: true },
    { id: '10', name: 'accessible', nameVi: 'Tiếp cận người khuyết tật', icon: <Accessible />, category: 'security', enabled: true },
  ])

  const handleToggle = (id: string) => {
    setFeatures((prev) =>
      prev.map((f) => (f.id === id ? { ...f, enabled: !f.enabled } : f))
    )
  }

  const handleSave = () => {
    console.log('Saving features:', features)
    // TODO: Call API
  }

  const getFeaturesByCategory = (category: string) => {
    return features.filter((f) => f.category === category)
  }

  const enabledCount = features.filter((f) => f.enabled).length

  return (
    <MainLayout>
      <PageHeader
        title="Đặc Điểm & Tiện Nghi"
        subtitle={`${enabledCount} / ${features.length} tiện nghi đang được kích hoạt`}
        breadcrumbs={[
          { label: 'Trang chủ', path: '/dashboard' },
          { label: 'Quản lý sân', path: '/courts' },
          { label: 'Đặc điểm & tiện nghi' },
        ]}
        action={
          <Button variant="contained" startIcon={<Save />} onClick={handleSave}>
            Lưu thay đổi
          </Button>
        }
      />

      {/* Summary */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={4}>
            <Box textAlign="center">
              <Typography variant="h3" color="primary" fontWeight={600}>
                {getFeaturesByCategory('equipment').filter((f) => f.enabled).length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Thiết bị sân
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Box textAlign="center">
              <Typography variant="h3" color="success.main" fontWeight={600}>
                {getFeaturesByCategory('facility').filter((f) => f.enabled).length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Tiện ích
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Box textAlign="center">
              <Typography variant="h3" color="info.main" fontWeight={600}>
                {getFeaturesByCategory('security').filter((f) => f.enabled).length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                An ninh & An toàn
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      <Grid container spacing={3}>
        {/* Equipment Features */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom fontWeight={600}>
                ⚙️ Thiết bị sân
              </Typography>
              <Divider sx={{ my: 2 }} />
              {getFeaturesByCategory('equipment').map((feature) => (
                <Box key={feature.id} sx={{ mb: 1 }}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={feature.enabled}
                        onChange={() => handleToggle(feature.id)}
                        color="primary"
                      />
                    }
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {feature.icon}
                        <Typography variant="body2">{feature.nameVi}</Typography>
                      </Box>
                    }
                  />
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>

        {/* Facility Features */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom fontWeight={600}>
                🏢 Tiện ích
              </Typography>
              <Divider sx={{ my: 2 }} />
              {getFeaturesByCategory('facility').map((feature) => (
                <Box key={feature.id} sx={{ mb: 1 }}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={feature.enabled}
                        onChange={() => handleToggle(feature.id)}
                        color="success"
                      />
                    }
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {feature.icon}
                        <Typography variant="body2">{feature.nameVi}</Typography>
                      </Box>
                    }
                  />
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>

        {/* Security Features */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom fontWeight={600}>
                🔒 An ninh & An toàn
              </Typography>
              <Divider sx={{ my: 2 }} />
              {getFeaturesByCategory('security').map((feature) => (
                <Box key={feature.id} sx={{ mb: 1 }}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={feature.enabled}
                        onChange={() => handleToggle(feature.id)}
                        color="info"
                      />
                    }
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {feature.icon}
                        <Typography variant="body2">{feature.nameVi}</Typography>
                      </Box>
                    }
                  />
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Enabled Features Summary */}
      <Paper sx={{ p: 3, mt: 3 }}>
        <Typography variant="h6" gutterBottom fontWeight={600}>
          ✅ Tiện nghi đang kích hoạt ({enabledCount})
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 2 }}>
          {features
            .filter((f) => f.enabled)
            .map((feature) => (
              <Chip
                key={feature.id}
                icon={feature.icon}
                label={feature.nameVi}
                onDelete={() => handleToggle(feature.id)}
                color="primary"
                variant="outlined"
              />
            ))}
        </Box>
      </Paper>
    </MainLayout>
  )
}

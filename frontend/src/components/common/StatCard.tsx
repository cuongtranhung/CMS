import { Card, CardContent, Typography, Box } from '@mui/material'

interface StatCardProps {
  title: string
  value: string | number
  icon: React.ReactElement
  trend?: string
  trendDirection?: 'up' | 'down'
  color?: string
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon,
  trend,
  trendDirection = 'up',
  color = 'primary.main',
}) => {
  return (
    <Card elevation={2}>
      <CardContent>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
          }}
        >
          <Box sx={{ flex: 1 }}>
            <Typography color="text.secondary" variant="body2" gutterBottom>
              {title}
            </Typography>
            <Typography variant="h4" component="div" fontWeight={600}>
              {value}
            </Typography>
            {trend && (
              <Typography
                variant="body2"
                color={trendDirection === 'up' ? 'success.main' : 'error.main'}
                sx={{ mt: 1 }}
              >
                {trend}
              </Typography>
            )}
          </Box>
          <Box
            sx={{
              backgroundColor: color,
              color: 'white',
              p: 1.5,
              borderRadius: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  )
}
export default StatCard

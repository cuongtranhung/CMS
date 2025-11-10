import { Box, Container, Typography, Button } from '@mui/material'
import { useNavigate } from 'react-router-dom'

export const NotFound = () => {
  const navigate = useNavigate()

  return (
    <Container maxWidth="sm">
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
        }}
      >
        <Typography variant="h1" component="h1" sx={{ fontSize: '6rem', fontWeight: 'bold' }}>
          404
        </Typography>
        <Typography variant="h4" component="h2" gutterBottom>
          Không tìm thấy trang
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
          Trang bạn đang tìm kiếm không tồn tại hoặc đã được di chuyển.
        </Typography>
        <Button variant="contained" size="large" onClick={() => navigate('/dashboard')}>
          Về trang chủ
        </Button>
      </Box>
    </Container>
  )
}

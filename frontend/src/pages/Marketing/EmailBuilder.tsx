import React, { useState } from 'react';
import { Box, Card, CardContent, Typography, TextField, Button, Grid } from '@mui/material';
import { Send, Preview } from '@mui/icons-material';

const EmailBuilder: React.FC = () => {
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Soạn Email</Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <TextField label="Tiêu Đề Email" fullWidth value={subject} onChange={(e) => setSubject(e.target.value)} margin="normal" />
              <TextField label="Nội Dung" fullWidth multiline rows={15} value={body} onChange={(e) => setBody(e.target.value)} margin="normal" placeholder="Xin chào {{name}},&#10;&#10;Chúng tôi có chương trình khuyến mãi đặc biệt dành cho bạn..." />
              <Box display="flex" gap={2} mt={2}>
                <Button variant="outlined" startIcon={<Preview />}>Xem Trước</Button>
                <Button variant="outlined" startIcon={<Send />}>Gửi Thử</Button>
                <Button variant="contained" startIcon={<Send />}>Gửi Email</Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Template</Typography>
              <Button fullWidth variant="outlined" sx={{ mb: 1 }}>Khuyến Mãi</Button>
              <Button fullWidth variant="outlined" sx={{ mb: 1 }}>Chào Mừng</Button>
              <Button fullWidth variant="outlined" sx={{ mb: 1 }}>Nhắc Nhở</Button>
              <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>Biến</Typography>
              <Typography variant="body2" gutterBottom>• {'{{name}}'} - Tên khách hàng</Typography>
              <Typography variant="body2" gutterBottom>• {'{{email}}'} - Email</Typography>
              <Typography variant="body2" gutterBottom>• {'{{phone}}'} - Số điện thoại</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default EmailBuilder;

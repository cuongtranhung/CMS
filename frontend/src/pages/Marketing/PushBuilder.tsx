import React, { useState } from 'react';
import { Box, Card, CardContent, Typography, TextField, Button, Paper } from '@mui/material';
import { Send, PhoneIphone } from '@mui/icons-material';

const PushBuilder: React.FC = () => {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [link, setLink] = useState('');

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Soạn Push Notification</Typography>
      <Box display="flex" gap={3}>
        <Box flex={1}>
          <Card>
            <CardContent>
              <TextField label="Tiêu Đề" fullWidth value={title} onChange={(e) => setTitle(e.target.value)} margin="normal" helperText="Tối đa 50 ký tự" />
              <TextField label="Nội Dung" fullWidth multiline rows={4} value={body} onChange={(e) => setBody(e.target.value)} margin="normal" helperText="Tối đa 120 ký tự" />
              <TextField label="Deep Link (tùy chọn)" fullWidth value={link} onChange={(e) => setLink(e.target.value)} margin="normal" placeholder="myapp://bookings" />
              <Box display="flex" gap={2} mt={3}>
                <Button variant="outlined" startIcon={<Send />}>Gửi Thử</Button>
                <Button variant="contained" startIcon={<Send />}>Gửi Push</Button>
              </Box>
            </CardContent>
          </Card>
        </Box>
        <Box width={300}>
          <Typography variant="h6" gutterBottom>Xem Trước</Typography>
          <Paper sx={{ p: 2, backgroundColor: '#f5f5f5', borderRadius: 2 }}>
            <Box display="flex" alignItems="center" gap={1} mb={2}>
              <PhoneIphone />
              <Typography variant="caption" color="textSecondary">12:30 PM</Typography>
            </Box>
            <Typography variant="subtitle2" gutterBottom>{title || 'Tiêu đề thông báo'}</Typography>
            <Typography variant="body2">{body || 'Nội dung thông báo sẽ hiển thị ở đây'}</Typography>
          </Paper>
        </Box>
      </Box>
    </Box>
  );
};

export default PushBuilder;

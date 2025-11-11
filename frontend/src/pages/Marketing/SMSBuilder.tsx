import React, { useState } from 'react';
import { Box, Card, CardContent, Typography, TextField, Button, Alert, LinearProgress } from '@mui/material';
import { Send } from '@mui/icons-material';

const SMSBuilder: React.FC = () => {
  const [message, setMessage] = useState('');
  const maxLength = 160;
  const remaining = maxLength - message.length;

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Soạn SMS</Typography>
      <Card>
        <CardContent>
          <Alert severity="info" sx={{ mb: 2 }}>Số dư SMS: 5,420 tin nhắn</Alert>
          <TextField label="Nội Dung SMS" fullWidth multiline rows={5} value={message} onChange={(e) => setMessage(e.target.value)} helperText={`${message.length}/${maxLength} ký tự • ${remaining} ký tự còn lại`} error={message.length > maxLength} />
          <LinearProgress variant="determinate" value={(message.length / maxLength) * 100} sx={{ mt: 2 }} />
          <Typography variant="caption" color="textSecondary" sx={{ mt: 1, display: 'block' }}>
            Biến: {'{{name}}'}, {'{{phone}}'}, {'{{link}}'}
          </Typography>
          <Box display="flex" gap={2} mt={3}>
            <Button variant="outlined" startIcon={<Send />}>Gửi Thử</Button>
            <Button variant="contained" startIcon={<Send />}>Gửi SMS</Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default SMSBuilder;

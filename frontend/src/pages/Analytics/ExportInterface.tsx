import React, { useState } from 'react';
import { Box, Card, CardContent, Typography, Button, RadioGroup, FormControlLabel, Radio, FormControl, FormLabel, Select, MenuItem, InputLabel, Grid } from '@mui/material';
import { Download } from '@mui/icons-material';

const ExportInterface: React.FC = () => {
  const [format, setFormat] = useState('excel');
  const [reportType, setReportType] = useState('revenue');

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Xuất Báo Cáo</Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <FormControl fullWidth margin="normal">
                <InputLabel>Loại Báo Cáo</InputLabel>
                <Select value={reportType} onChange={(e) => setReportType(e.target.value)} label="Loại Báo Cáo">
                  <MenuItem value="revenue">Doanh Thu</MenuItem>
                  <MenuItem value="utilization">Sử Dụng Sân</MenuItem>
                  <MenuItem value="profit-loss">Lãi/Lỗ</MenuItem>
                  <MenuItem value="cash-flow">Lưu Chuyển Tiền</MenuItem>
                  <MenuItem value="aging">Công Nợ</MenuItem>
                </Select>
              </FormControl>

              <FormControl component="fieldset" margin="normal">
                <FormLabel component="legend">Định Dạng Xuất</FormLabel>
                <RadioGroup value={format} onChange={(e) => setFormat(e.target.value)}>
                  <FormControlLabel value="excel" control={<Radio />} label="Excel (.xlsx)" />
                  <FormControlLabel value="pdf" control={<Radio />} label="PDF (.pdf)" />
                  <FormControlLabel value="csv" control={<Radio />} label="CSV (.csv)" />
                </RadioGroup>
              </FormControl>

              <Box mt={3}>
                <Button variant="contained" startIcon={<Download />} fullWidth>Xuất Báo Cáo</Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Lịch Sử Xuất</Typography>
              <Typography variant="body2" gutterBottom>10/01/2025 14:30 - Doanh Thu (Excel)</Typography>
              <Typography variant="body2" gutterBottom>08/01/2025 09:15 - Sử Dụng Sân (PDF)</Typography>
              <Typography variant="body2" gutterBottom>05/01/2025 16:45 - Lãi/Lỗ (Excel)</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ExportInterface;

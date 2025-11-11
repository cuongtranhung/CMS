import React, { useState } from 'react';
import { Box, Card, CardContent, Typography, Button, Checkbox, FormGroup, FormControlLabel, TextField, Grid } from '@mui/material';
import { Add, Save } from '@mui/icons-material';

const CustomReportBuilder: React.FC = () => {
  const [selectedFields, setSelectedFields] = useState<string[]>([]);
  const fields = ['Doanh thu', 'Số lượt đặt', 'Khách hàng', 'Tỷ lệ sử dụng', 'Giá trị TB', 'Lợi nhuận'];

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Tạo Báo Cáo Tùy Chỉnh</Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Chọn Trường Dữ Liệu</Typography>
              <FormGroup>
                {fields.map((field) => (
                  <FormControlLabel key={field} control={<Checkbox checked={selectedFields.includes(field)} onChange={(e) => { if (e.target.checked) setSelectedFields([...selectedFields, field]); else setSelectedFields(selectedFields.filter(f => f !== field)); }} />} label={field} />
                ))}
              </FormGroup>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Cấu Hình Báo Cáo</Typography>
              <TextField label="Tên Báo Cáo" fullWidth margin="normal" />
              <TextField label="Mô Tả" fullWidth margin="normal" multiline rows={3} />
              <Box mt={2}>
                <Typography variant="body2" gutterBottom>Trường đã chọn: {selectedFields.length}</Typography>
                {selectedFields.map((field) => <Typography key={field} variant="caption" display="block">• {field}</Typography>)}
              </Box>
              <Box mt={3} display="flex" gap={2}>
                <Button variant="contained" startIcon={<Save />}>Lưu Báo Cáo</Button>
                <Button variant="outlined" startIcon={<Add />}>Chạy Ngay</Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default CustomReportBuilder;

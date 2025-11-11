import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Stepper,
  Step,
  StepLabel,
  Button,
  TextField,
  MenuItem,
  Grid,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  FormControlLabel,
  InputAdornment,
  Alert,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import tournamentService, { Tournament } from '../../services/tournamentService';

const steps = ['Thông tin cơ bản', 'Cấu hình bracket', 'Giải thưởng'];

interface TournamentFormData {
  name: string;
  description: string;
  sport: 'pickleball' | 'tennis';
  type: 'single-elimination' | 'double-elimination' | 'round-robin';
  venueId: string;
  startDate: string;
  endDate: string;
  registrationDeadline: string;
  maxParticipants: number;
  entryFee: number;
  prizePool: number;
  rules: string;
  contact: string;
  prizes: { position: number; positionName: string; amount: number }[];
}

const CreateTournament: React.FC = () => {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState<TournamentFormData>({
    name: '',
    description: '',
    sport: 'pickleball',
    type: 'single-elimination',
    venueId: '',
    startDate: '',
    endDate: '',
    registrationDeadline: '',
    maxParticipants: 32,
    entryFee: 500000,
    prizePool: 19000000,
    rules: '',
    contact: '',
    prizes: [
      { position: 1, positionName: 'Vô địch', amount: 10000000 },
      { position: 2, positionName: 'Á quân', amount: 5000000 },
      { position: 3, positionName: 'Hạng 3', amount: 3000000 },
      { position: 4, positionName: 'Hạng 4', amount: 1000000 },
    ],
  });

  const handleNext = () => {
    setActiveStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const handleChange = (field: keyof TournamentFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      setError('');

      const tournament = await tournamentService.createTournament(formData);

      // Configure prizes
      if (formData.prizes.length > 0) {
        await tournamentService.configurePrizes(tournament.id, formData.prizes);
      }

      navigate(`/tournaments/${tournament.id}`);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Có lỗi xảy ra khi tạo giải đấu');
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                required
                label="Tên giải đấu"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="VD: Giải Pickleball Mở rộng Hà Nội 2024"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Mô tả"
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                select
                fullWidth
                required
                label="Môn thể thao"
                value={formData.sport}
                onChange={(e) => handleChange('sport', e.target.value)}
              >
                <MenuItem value="pickleball">Pickleball</MenuItem>
                <MenuItem value="tennis">Tennis</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                select
                fullWidth
                required
                label="Địa điểm"
                value={formData.venueId}
                onChange={(e) => handleChange('venueId', e.target.value)}
              >
                <MenuItem value="venue1">Cụm sân Pickleball Hà Nội</MenuItem>
                <MenuItem value="venue2">Sân Tennis Mỹ Đình</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                type="date"
                label="Ngày bắt đầu"
                value={formData.startDate}
                onChange={(e) => handleChange('startDate', e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                type="date"
                label="Ngày kết thúc"
                value={formData.endDate}
                onChange={(e) => handleChange('endDate', e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                type="date"
                label="Hạn đăng ký"
                value={formData.registrationDeadline}
                onChange={(e) => handleChange('registrationDeadline', e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Liên hệ"
                value={formData.contact}
                onChange={(e) => handleChange('contact', e.target.value)}
                placeholder="Email hoặc số điện thoại"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Thể lệ giải đấu"
                value={formData.rules}
                onChange={(e) => handleChange('rules', e.target.value)}
              />
            </Grid>
          </Grid>
        );

      case 1:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <FormControl component="fieldset">
                <FormLabel component="legend">Loại bracket</FormLabel>
                <RadioGroup
                  value={formData.type}
                  onChange={(e) => handleChange('type', e.target.value)}
                >
                  <FormControlLabel
                    value="single-elimination"
                    control={<Radio />}
                    label="Single Elimination - Loại trực tiếp (31 trận)"
                  />
                  <FormControlLabel
                    value="double-elimination"
                    control={<Radio />}
                    label="Double Elimination - Thua 2 lần mới bị loại"
                  />
                  <FormControlLabel
                    value="round-robin"
                    control={<Radio />}
                    label="Round Robin - Vòng tròn (4 bảng)"
                  />
                </RadioGroup>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                select
                fullWidth
                required
                label="Số lượng người tham gia"
                value={formData.maxParticipants}
                onChange={(e) => handleChange('maxParticipants', Number(e.target.value))}
              >
                <MenuItem value={8}>8 người</MenuItem>
                <MenuItem value={16}>16 người</MenuItem>
                <MenuItem value={32}>32 người</MenuItem>
                <MenuItem value={64}>64 người</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                type="number"
                label="Lệ phí tham gia"
                value={formData.entryFee}
                onChange={(e) => handleChange('entryFee', Number(e.target.value))}
                InputProps={{
                  endAdornment: <InputAdornment position="end">đ</InputAdornment>,
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <Alert severity="info">
                <Typography variant="body2">
                  <strong>Single Elimination:</strong> 32 người → 31 trận (Vòng 32 → 16 → 8 → 4 → 2 → Chung kết)
                </Typography>
                <Typography variant="body2">
                  <strong>Double Elimination:</strong> Có bracket thua (Loser Bracket), người thua 1 lần vẫn có cơ hội
                </Typography>
                <Typography variant="body2">
                  <strong>Round Robin:</strong> 4 bảng × 8 người, mỗi người đấu với tất cả trong bảng
                </Typography>
              </Alert>
            </Grid>
          </Grid>
        );

      case 2:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                required
                type="number"
                label="Tổng giải thưởng"
                value={formData.prizePool}
                onChange={(e) => handleChange('prizePool', Number(e.target.value))}
                InputProps={{
                  endAdornment: <InputAdornment position="end">đ</InputAdornment>,
                }}
              />
            </Grid>
            {formData.prizes.map((prize, index) => (
              <Grid item xs={12} key={index}>
                <Card variant="outlined">
                  <CardContent>
                    <Grid container spacing={2} alignItems="center">
                      <Grid item xs={12} md={4}>
                        <TextField
                          fullWidth
                          label="Hạng"
                          value={prize.positionName}
                          onChange={(e) => {
                            const newPrizes = [...formData.prizes];
                            newPrizes[index].positionName = e.target.value;
                            handleChange('prizes', newPrizes);
                          }}
                        />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth
                          type="number"
                          label="Số tiền"
                          value={prize.amount}
                          onChange={(e) => {
                            const newPrizes = [...formData.prizes];
                            newPrizes[index].amount = Number(e.target.value);
                            handleChange('prizes', newPrizes);
                          }}
                          InputProps={{
                            endAdornment: <InputAdornment position="end">đ</InputAdornment>,
                          }}
                        />
                      </Grid>
                      <Grid item xs={12} md={2}>
                        <Button
                          color="error"
                          onClick={() => {
                            const newPrizes = formData.prizes.filter((_, i) => i !== index);
                            handleChange('prizes', newPrizes);
                          }}
                        >
                          Xóa
                        </Button>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>
            ))}
            <Grid item xs={12}>
              <Button
                variant="outlined"
                onClick={() => {
                  const newPrizes = [
                    ...formData.prizes,
                    {
                      position: formData.prizes.length + 1,
                      positionName: `Hạng ${formData.prizes.length + 1}`,
                      amount: 0,
                    },
                  ];
                  handleChange('prizes', newPrizes);
                }}
              >
                Thêm giải thưởng
              </Button>
            </Grid>
            <Grid item xs={12}>
              <Alert severity="success">
                Tổng giải thưởng đã phân phối:{' '}
                {formData.prizes.reduce((sum, p) => sum + p.amount, 0).toLocaleString('vi-VN')}đ
              </Alert>
            </Grid>
          </Grid>
        );

      default:
        return null;
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Tạo giải đấu mới
      </Typography>

      <Card>
        <CardContent>
          <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          <Box sx={{ minHeight: 400 }}>{renderStepContent(activeStep)}</Box>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
            <Button disabled={activeStep === 0} onClick={handleBack}>
              Quay lại
            </Button>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button variant="outlined" onClick={() => navigate('/tournaments')}>
                Hủy
              </Button>
              {activeStep === steps.length - 1 ? (
                <Button variant="contained" onClick={handleSubmit} disabled={loading}>
                  {loading ? 'Đang tạo...' : 'Tạo giải đấu'}
                </Button>
              ) : (
                <Button variant="contained" onClick={handleNext}>
                  Tiếp theo
                </Button>
              )}
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default CreateTournament;

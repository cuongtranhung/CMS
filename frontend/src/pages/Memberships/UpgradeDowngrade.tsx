import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  FormLabel,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Alert,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  TextField,
  MenuItem,
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Info as InfoIcon,
  CalendarToday as CalendarIcon,
} from '@mui/icons-material';
import MainLayout from '../../components/layout/MainLayout';
import PageHeader from '../../components/Common/PageHeader';
import { membershipService } from '../../services/membershipService';

interface Plan {
  id: string;
  name: string;
  price: number;
  allowedBookings: number;
  benefits: string[];
  popular?: boolean;
}

interface Member {
  id: string;
  name: string;
  currentPlan: Plan;
  startDate: string;
  endDate: string;
  daysRemaining: number;
  proratedAmount: number;
}

const UpgradeDowngrade: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const memberId = searchParams.get('memberId');

  const [open, setOpen] = useState(true);
  const [member, setMember] = useState<Member | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<string>('');
  const [effectiveDate, setEffectiveDate] = useState<'immediate' | 'next_billing'>('immediate');
  const [loading, setLoading] = useState(true);
  const [priceCalculation, setPriceCalculation] = useState<any>(null);

  useEffect(() => {
    if (memberId) {
      loadData();
    }
  }, [memberId]);

  useEffect(() => {
    if (selectedPlan && member) {
      calculatePriceChange();
    }
  }, [selectedPlan, effectiveDate, member]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [memberData, plansData] = await Promise.all([
        membershipService.getMemberProfile(memberId),
        membershipService.getPlans(),
      ]);
      setMember(memberData);
      setPlans(plansData.filter((p: Plan) => p.id !== memberData.currentPlan.id));
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculatePriceChange = async () => {
    if (!selectedPlan || !member) return;

    try {
      const calculation = await membershipService.calculatePlanChange(
        memberId!,
        selectedPlan,
        effectiveDate
      );
      setPriceCalculation(calculation);
    } catch (error) {
      console.error('Error calculating price change:', error);
    }
  };

  const handleConfirm = async () => {
    if (!selectedPlan) return;

    try {
      await membershipService.changePlan(memberId!, selectedPlan, effectiveDate);
      setOpen(false);
      navigate(`/memberships/${memberId}`);
    } catch (error) {
      console.error('Error changing plan:', error);
    }
  };

  const handleClose = () => {
    setOpen(false);
    navigate(-1);
  };

  const isUpgrade = selectedPlan && member
    ? plans.find(p => p.id === selectedPlan)!.price > member.currentPlan.price
    : false;

  if (loading || !member) {
    return (
      <MainLayout>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
          <Typography>Đang tải...</Typography>
        </Box>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <Dialog open={open} onClose={handleClose} maxWidth="lg" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {isUpgrade ? (
              <TrendingUpIcon color="success" sx={{ mr: 1 }} />
            ) : (
              <TrendingDownIcon color="warning" sx={{ mr: 1 }} />
            )}
            {isUpgrade ? 'Nâng cấp gói thành viên' : 'Hạ cấp gói thành viên'}
          </Box>
        </DialogTitle>

        <DialogContent>
          {/* Current Plan Info */}
          <Alert severity="info" icon={<InfoIcon />} sx={{ mb: 3 }}>
            <Typography variant="body2" gutterBottom>
              <strong>Thành viên:</strong> {member.name}
            </Typography>
            <Typography variant="body2">
              <strong>Gói hiện tại:</strong> {member.currentPlan.name} ({member.currentPlan.price.toLocaleString('vi-VN')}đ/tháng)
            </Typography>
            <Typography variant="body2">
              <strong>Còn lại:</strong> {member.daysRemaining} ngày
            </Typography>
          </Alert>

          {/* Available Plans */}
          <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
            Chọn gói mới
          </Typography>
          <Grid container spacing={3} sx={{ mb: 3 }}>
            {plans.map((plan) => {
              const isSelected = selectedPlan === plan.id;
              const isUpgradeOption = plan.price > member.currentPlan.price;

              return (
                <Grid item xs={12} md={4} key={plan.id}>
                  <Card
                    sx={{
                      position: 'relative',
                      cursor: 'pointer',
                      border: isSelected ? 2 : 1,
                      borderColor: isSelected ? 'primary.main' : 'divider',
                      '&:hover': {
                        borderColor: 'primary.main',
                        boxShadow: 3,
                      },
                    }}
                    onClick={() => setSelectedPlan(plan.id)}
                  >
                    {plan.popular && (
                      <Chip
                        label="Phổ biến"
                        color="primary"
                        size="small"
                        sx={{ position: 'absolute', top: 16, right: 16 }}
                      />
                    )}
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <Radio
                          checked={isSelected}
                          value={plan.id}
                          sx={{ mr: 1 }}
                        />
                        <Box>
                          <Typography variant="h6">{plan.name}</Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                            <Typography variant="h4" color="primary">
                              {plan.price.toLocaleString('vi-VN')}đ
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                              /tháng
                            </Typography>
                          </Box>
                        </Box>
                      </Box>

                      <Divider sx={{ my: 2 }} />

                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        {plan.allowedBookings} lượt đặt/tháng
                      </Typography>

                      <List dense sx={{ mt: 2 }}>
                        {plan.benefits.map((benefit, index) => (
                          <ListItem key={index} disableGutters>
                            <ListItemIcon sx={{ minWidth: 32 }}>
                              <CheckCircleIcon color="success" fontSize="small" />
                            </ListItemIcon>
                            <ListItemText
                              primary={benefit}
                              primaryTypographyProps={{ variant: 'body2' }}
                            />
                          </ListItem>
                        ))}
                      </List>

                      <Box sx={{ mt: 2 }}>
                        <Chip
                          label={isUpgradeOption ? 'Nâng cấp' : 'Hạ cấp'}
                          color={isUpgradeOption ? 'success' : 'warning'}
                          size="small"
                          icon={isUpgradeOption ? <TrendingUpIcon /> : <TrendingDownIcon />}
                        />
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>

          {/* Effective Date Selection */}
          {selectedPlan && (
            <>
              <Divider sx={{ my: 3 }} />
              <FormControl component="fieldset" sx={{ mb: 3 }}>
                <FormLabel component="legend">
                  <Typography variant="h6" gutterBottom>
                    Thời điểm áp dụng
                  </Typography>
                </FormLabel>
                <RadioGroup
                  value={effectiveDate}
                  onChange={(e) => setEffectiveDate(e.target.value as 'immediate' | 'next_billing')}
                >
                  <FormControlLabel
                    value="immediate"
                    control={<Radio />}
                    label={
                      <Box>
                        <Typography variant="body1">Áp dụng ngay</Typography>
                        <Typography variant="body2" color="text.secondary">
                          Gói mới sẽ có hiệu lực ngay lập tức
                        </Typography>
                      </Box>
                    }
                  />
                  <FormControlLabel
                    value="next_billing"
                    control={<Radio />}
                    label={
                      <Box>
                        <Typography variant="body1">Chu kỳ thanh toán tiếp theo</Typography>
                        <Typography variant="body2" color="text.secondary">
                          Gói mới sẽ có hiệu lực vào ngày {new Date(member.endDate).toLocaleDateString('vi-VN')}
                        </Typography>
                      </Box>
                    }
                  />
                </RadioGroup>
              </FormControl>

              {/* Price Calculation Preview */}
              {priceCalculation && effectiveDate === 'immediate' && (
                <>
                  <Divider sx={{ my: 3 }} />
                  <Typography variant="h6" gutterBottom>
                    Tính toán chi phí
                  </Typography>
                  <TableContainer component={Paper} variant="outlined">
                    <Table>
                      <TableHead>
                        <TableRow>
                          <TableCell>Hạng mục</TableCell>
                          <TableCell align="right">Số tiền</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        <TableRow>
                          <TableCell>
                            <Typography variant="body2">
                              Gói hiện tại ({member.currentPlan.name})
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Còn {member.daysRemaining} ngày
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            {priceCalculation.currentPlanRemaining.toLocaleString('vi-VN')}đ
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>
                            <Typography variant="body2">
                              Gói mới ({plans.find(p => p.id === selectedPlan)?.name})
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Tính theo tỷ lệ ({member.daysRemaining} ngày)
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            {priceCalculation.newPlanProrated.toLocaleString('vi-VN')}đ
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell colSpan={2}>
                            <Divider />
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>
                            <Typography variant="body1" fontWeight="bold">
                              {isUpgrade ? 'Số tiền cần thanh toán' : 'Số tiền hoàn lại'}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            <Typography
                              variant="h6"
                              color={isUpgrade ? 'error.main' : 'success.main'}
                              fontWeight="bold"
                            >
                              {isUpgrade ? '+' : '-'}
                              {Math.abs(priceCalculation.difference).toLocaleString('vi-VN')}đ
                            </Typography>
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </TableContainer>

                  <Alert severity={isUpgrade ? 'warning' : 'success'} sx={{ mt: 2 }}>
                    <Typography variant="body2">
                      {isUpgrade ? (
                        <>
                          <strong>Công thức tính:</strong> Bạn sẽ được hoàn lại số tiền của gói hiện tại tính theo tỷ lệ
                          ({member.daysRemaining} ngày) và thanh toán cho gói mới cũng tính theo tỷ lệ thời gian còn lại.
                        </>
                      ) : (
                        <>
                          <strong>Công thức tính:</strong> Số tiền chênh lệch sẽ được tính vào chu kỳ thanh toán tiếp theo
                          của bạn vào ngày {new Date(member.endDate).toLocaleDateString('vi-VN')}.
                        </>
                      )}
                    </Typography>
                  </Alert>
                </>
              )}

              {/* Side-by-side Comparison */}
              <Divider sx={{ my: 3 }} />
              <Typography variant="h6" gutterBottom>
                So sánh gói
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                        GÓI HIỆN TẠI
                      </Typography>
                      <Typography variant="h6" gutterBottom>
                        {member.currentPlan.name}
                      </Typography>
                      <Typography variant="h5" color="primary" gutterBottom>
                        {member.currentPlan.price.toLocaleString('vi-VN')}đ/tháng
                      </Typography>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        {member.currentPlan.allowedBookings} lượt đặt/tháng
                      </Typography>
                      <List dense>
                        {member.currentPlan.benefits.map((benefit, index) => (
                          <ListItem key={index} disableGutters>
                            <ListItemIcon sx={{ minWidth: 32 }}>
                              <CheckCircleIcon color="action" fontSize="small" />
                            </ListItemIcon>
                            <ListItemText
                              primary={benefit}
                              primaryTypographyProps={{ variant: 'body2' }}
                            />
                          </ListItem>
                        ))}
                      </List>
                    </CardContent>
                  </Card>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Card variant="outlined" sx={{ borderColor: 'primary.main', borderWidth: 2 }}>
                    <CardContent>
                      <Typography variant="subtitle2" color="primary" gutterBottom>
                        GÓI MỚI
                      </Typography>
                      <Typography variant="h6" gutterBottom>
                        {plans.find(p => p.id === selectedPlan)?.name}
                      </Typography>
                      <Typography variant="h5" color="primary" gutterBottom>
                        {plans.find(p => p.id === selectedPlan)?.price.toLocaleString('vi-VN')}đ/tháng
                      </Typography>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        {plans.find(p => p.id === selectedPlan)?.allowedBookings} lượt đặt/tháng
                      </Typography>
                      <List dense>
                        {plans.find(p => p.id === selectedPlan)?.benefits.map((benefit, index) => (
                          <ListItem key={index} disableGutters>
                            <ListItemIcon sx={{ minWidth: 32 }}>
                              <CheckCircleIcon color="success" fontSize="small" />
                            </ListItemIcon>
                            <ListItemText
                              primary={benefit}
                              primaryTypographyProps={{ variant: 'body2' }}
                            />
                          </ListItem>
                        ))}
                      </List>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </>
          )}
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={handleClose} size="large">
            Hủy
          </Button>
          <Button
            onClick={handleConfirm}
            variant="contained"
            color={isUpgrade ? 'success' : 'warning'}
            size="large"
            disabled={!selectedPlan}
            startIcon={isUpgrade ? <TrendingUpIcon /> : <TrendingDownIcon />}
          >
            Xác nhận {isUpgrade ? 'nâng cấp' : 'hạ cấp'}
          </Button>
        </DialogActions>
      </Dialog>
    </MainLayout>
  );
};

export default UpgradeDowngrade;

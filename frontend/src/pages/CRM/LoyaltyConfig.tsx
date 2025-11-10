import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  TextField,
  Button,
  Stack,
  Divider,
  FormControlLabel,
  Checkbox,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Alert,
} from '@mui/material';
import {
  Save as SaveIcon,
  Edit as EditIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  EmojiEvents as TrophyIcon,
  CardGiftcard as GiftIcon,
  Settings as SettingsIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import MainLayout from '../../components/Layout/MainLayout';
import PageHeader from '../../components/common/PageHeader';
import crmService from '../../services/crmService';

interface Tier {
  id: string;
  name: string;
  color: string;
  minSpent: number;
  minVisits: number;
  pointsMultiplier: number;
  benefits: {
    basicPoints: boolean;
    birthdayBonus: boolean;
    priorityBooking: boolean;
    freeBeverages: boolean;
    specialVouchers: boolean;
    exclusiveEvents: boolean;
  };
}

interface PointsRule {
  earningRate: number;
  membershipBonus: number;
  birthdayBonus: number;
  referralBonus: number;
}

interface RedemptionRule {
  pointsToVnd: number;
  minRedemption: number;
  maxPerTransaction: number;
}

const LoyaltyConfig: React.FC = () => {
  const navigate = useNavigate();
  const [tiers, setTiers] = useState<Tier[]>([]);
  const [pointsRules, setPointsRules] = useState<PointsRule>({
    earningRate: 10000,
    membershipBonus: 500,
    birthdayBonus: 1000,
    referralBonus: 2000,
  });
  const [redemptionRules, setRedemptionRules] = useState<RedemptionRule>({
    pointsToVnd: 100,
    minRedemption: 500,
    maxPerTransaction: 5000,
  });
  const [expiryMonths, setExpiryMonths] = useState(12);
  const [loading, setLoading] = useState(false);
  const [editingTier, setEditingTier] = useState<string | null>(null);

  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = async () => {
    try {
      setLoading(true);

      // Mock data
      const mockTiers: Tier[] = [
        {
          id: '1',
          name: 'Đồng',
          color: '#CD7F32',
          minSpent: 0,
          minVisits: 0,
          pointsMultiplier: 1,
          benefits: {
            basicPoints: true,
            birthdayBonus: true,
            priorityBooking: false,
            freeBeverages: false,
            specialVouchers: false,
            exclusiveEvents: false,
          },
        },
        {
          id: '2',
          name: 'Bạc',
          color: '#C0C0C0',
          minSpent: 5000000,
          minVisits: 10,
          pointsMultiplier: 1.5,
          benefits: {
            basicPoints: true,
            birthdayBonus: true,
            priorityBooking: true,
            freeBeverages: false,
            specialVouchers: false,
            exclusiveEvents: false,
          },
        },
        {
          id: '3',
          name: 'Vàng',
          color: '#FFD700',
          minSpent: 15000000,
          minVisits: 30,
          pointsMultiplier: 2,
          benefits: {
            basicPoints: true,
            birthdayBonus: true,
            priorityBooking: true,
            freeBeverages: true,
            specialVouchers: false,
            exclusiveEvents: false,
          },
        },
        {
          id: '4',
          name: 'Bạch kim',
          color: '#E5E4E2',
          minSpent: 50000000,
          minVisits: 100,
          pointsMultiplier: 3,
          benefits: {
            basicPoints: true,
            birthdayBonus: true,
            priorityBooking: true,
            freeBeverages: true,
            specialVouchers: true,
            exclusiveEvents: true,
          },
        },
      ];

      setTiers(mockTiers);
    } catch (error) {
      console.error('Failed to load loyalty config:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setLoading(true);

      const config = {
        tiers,
        pointsRules,
        redemptionRules,
        expiryMonths,
      };

      await crmService.updateLoyaltyConfig(config);
      alert('Đã lưu cấu hình thành công!');
    } catch (error) {
      console.error('Failed to save loyalty config:', error);
      alert('Lưu cấu hình thất bại!');
    } finally {
      setLoading(false);
    }
  };

  const updateTier = (tierId: string, updates: Partial<Tier>) => {
    setTiers(
      tiers.map((tier) =>
        tier.id === tierId ? { ...tier, ...updates } : tier
      )
    );
  };

  const updateTierBenefit = (tierId: string, benefit: keyof Tier['benefits'], value: boolean) => {
    setTiers(
      tiers.map((tier) =>
        tier.id === tierId
          ? {
              ...tier,
              benefits: {
                ...tier.benefits,
                [benefit]: value,
              },
            }
          : tier
      )
    );
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('vi-VN').format(num);
  };

  const benefitLabels = {
    basicPoints: 'Tích điểm cơ bản',
    birthdayBonus: 'Ưu đãi sinh nhật',
    priorityBooking: 'Ưu tiên đặt sân',
    freeBeverages: 'Miễn phí đồ uống',
    specialVouchers: 'Tặng voucher đặc biệt',
    exclusiveEvents: 'Sự kiện độc quyền',
  };

  return (
    <MainLayout>
      <PageHeader
        title="Cấu hình chương trình khách hàng thân thiết"
        subtitle="Thiết lập điều kiện hạng thành viên và quy tắc tích điểm"
        icon={<SettingsIcon />}
        action={
          <Button
            variant="contained"
            startIcon={<SaveIcon />}
            onClick={handleSave}
            disabled={loading}
          >
            Lưu cấu hình
          </Button>
        }
      />

      <Box sx={{ p: 3 }}>
        <Grid container spacing={3}>
          {/* Tier Configuration */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                  <Box>
                    <Typography variant="h6">Cấu hình hạng thành viên</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Thiết lập điều kiện và quyền lợi cho từng hạng
                    </Typography>
                  </Box>
                  <TrophyIcon sx={{ fontSize: 40, color: 'primary.main' }} />
                </Box>

                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Hạng</TableCell>
                        <TableCell align="right">Chi tiêu tối thiểu</TableCell>
                        <TableCell align="right">Số lần đặt</TableCell>
                        <TableCell align="center">Hệ số điểm</TableCell>
                        <TableCell>Quyền lợi</TableCell>
                        <TableCell align="center">Thao tác</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {tiers.map((tier) => (
                        <TableRow key={tier.id}>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Box
                                sx={{
                                  width: 16,
                                  height: 16,
                                  borderRadius: '50%',
                                  bgcolor: tier.color,
                                }}
                              />
                              <Typography fontWeight="medium">{tier.name}</Typography>
                            </Box>
                          </TableCell>
                          <TableCell align="right">
                            {editingTier === tier.id ? (
                              <TextField
                                type="number"
                                size="small"
                                value={tier.minSpent}
                                onChange={(e) =>
                                  updateTier(tier.id, { minSpent: Number(e.target.value) })
                                }
                                sx={{ width: 150 }}
                              />
                            ) : (
                              formatCurrency(tier.minSpent)
                            )}
                          </TableCell>
                          <TableCell align="right">
                            {editingTier === tier.id ? (
                              <TextField
                                type="number"
                                size="small"
                                value={tier.minVisits}
                                onChange={(e) =>
                                  updateTier(tier.id, { minVisits: Number(e.target.value) })
                                }
                                sx={{ width: 100 }}
                              />
                            ) : (
                              formatNumber(tier.minVisits)
                            )}
                          </TableCell>
                          <TableCell align="center">
                            {editingTier === tier.id ? (
                              <TextField
                                type="number"
                                size="small"
                                value={tier.pointsMultiplier}
                                onChange={(e) =>
                                  updateTier(tier.id, { pointsMultiplier: Number(e.target.value) })
                                }
                                inputProps={{ step: 0.1 }}
                                sx={{ width: 80 }}
                              />
                            ) : (
                              <Chip label={`x${tier.pointsMultiplier}`} color="primary" size="small" />
                            )}
                          </TableCell>
                          <TableCell>
                            {editingTier === tier.id ? (
                              <Stack spacing={0.5}>
                                {Object.entries(tier.benefits).map(([key, value]) => (
                                  <FormControlLabel
                                    key={key}
                                    control={
                                      <Checkbox
                                        size="small"
                                        checked={value}
                                        onChange={(e) =>
                                          updateTierBenefit(
                                            tier.id,
                                            key as keyof Tier['benefits'],
                                            e.target.checked
                                          )
                                        }
                                      />
                                    }
                                    label={
                                      <Typography variant="caption">
                                        {benefitLabels[key as keyof typeof benefitLabels]}
                                      </Typography>
                                    }
                                  />
                                ))}
                              </Stack>
                            ) : (
                              <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                                {Object.entries(tier.benefits)
                                  .filter(([_, value]) => value)
                                  .map(([key]) => (
                                    <Chip
                                      key={key}
                                      label={benefitLabels[key as keyof typeof benefitLabels]}
                                      size="small"
                                      variant="outlined"
                                    />
                                  ))}
                              </Stack>
                            )}
                          </TableCell>
                          <TableCell align="center">
                            <IconButton
                              size="small"
                              onClick={() =>
                                setEditingTier(editingTier === tier.id ? null : tier.id)
                              }
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>

          {/* Points Earning Rules */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                  <GiftIcon color="primary" />
                  <Box>
                    <Typography variant="h6">Quy tắc tích điểm</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Cấu hình cách thức khách hàng nhận điểm
                    </Typography>
                  </Box>
                </Box>

                <Stack spacing={3}>
                  <Box>
                    <Typography variant="subtitle2" gutterBottom>
                      Tỷ lệ tích điểm cơ bản
                    </Typography>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Typography>1 điểm cho mỗi</Typography>
                      <TextField
                        type="number"
                        size="small"
                        value={pointsRules.earningRate}
                        onChange={(e) =>
                          setPointsRules({
                            ...pointsRules,
                            earningRate: Number(e.target.value),
                          })
                        }
                        sx={{ width: 120 }}
                      />
                      <Typography>đồng chi tiêu</Typography>
                    </Stack>
                  </Box>

                  <Divider />

                  <Box>
                    <Typography variant="subtitle2" gutterBottom>
                      Điểm thưởng thành viên mới
                    </Typography>
                    <TextField
                      type="number"
                      size="small"
                      value={pointsRules.membershipBonus}
                      onChange={(e) =>
                        setPointsRules({
                          ...pointsRules,
                          membershipBonus: Number(e.target.value),
                        })
                      }
                      fullWidth
                      helperText="Điểm thưởng khi đăng ký thành viên mới"
                    />
                  </Box>

                  <Box>
                    <Typography variant="subtitle2" gutterBottom>
                      Điểm thưởng sinh nhật
                    </Typography>
                    <TextField
                      type="number"
                      size="small"
                      value={pointsRules.birthdayBonus}
                      onChange={(e) =>
                        setPointsRules({
                          ...pointsRules,
                          birthdayBonus: Number(e.target.value),
                        })
                      }
                      fullWidth
                      helperText="Điểm thưởng trong tháng sinh nhật"
                    />
                  </Box>

                  <Box>
                    <Typography variant="subtitle2" gutterBottom>
                      Điểm thưởng giới thiệu
                    </Typography>
                    <TextField
                      type="number"
                      size="small"
                      value={pointsRules.referralBonus}
                      onChange={(e) =>
                        setPointsRules({
                          ...pointsRules,
                          referralBonus: Number(e.target.value),
                        })
                      }
                      fullWidth
                      helperText="Điểm thưởng khi giới thiệu thành công"
                    />
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          {/* Redemption Rules */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                  <GiftIcon color="secondary" />
                  <Box>
                    <Typography variant="h6">Quy tắc đổi điểm</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Cấu hình cách thức đổi điểm lấy ưu đãi
                    </Typography>
                  </Box>
                </Box>

                <Stack spacing={3}>
                  <Box>
                    <Typography variant="subtitle2" gutterBottom>
                      Tỷ lệ quy đổi
                    </Typography>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <TextField
                        type="number"
                        size="small"
                        value={redemptionRules.pointsToVnd}
                        onChange={(e) =>
                          setRedemptionRules({
                            ...redemptionRules,
                            pointsToVnd: Number(e.target.value),
                          })
                        }
                        sx={{ width: 100 }}
                      />
                      <Typography>điểm = 10,000đ giảm giá</Typography>
                    </Stack>
                    <Alert severity="info" sx={{ mt: 1 }}>
                      {redemptionRules.pointsToVnd} điểm ={' '}
                      {formatCurrency((redemptionRules.pointsToVnd / 100) * 10000)}
                    </Alert>
                  </Box>

                  <Divider />

                  <Box>
                    <Typography variant="subtitle2" gutterBottom>
                      Số điểm đổi tối thiểu
                    </Typography>
                    <TextField
                      type="number"
                      size="small"
                      value={redemptionRules.minRedemption}
                      onChange={(e) =>
                        setRedemptionRules({
                          ...redemptionRules,
                          minRedemption: Number(e.target.value),
                        })
                      }
                      fullWidth
                      helperText="Số điểm tối thiểu để đổi"
                    />
                  </Box>

                  <Box>
                    <Typography variant="subtitle2" gutterBottom>
                      Số điểm đổi tối đa mỗi giao dịch
                    </Typography>
                    <TextField
                      type="number"
                      size="small"
                      value={redemptionRules.maxPerTransaction}
                      onChange={(e) =>
                        setRedemptionRules({
                          ...redemptionRules,
                          maxPerTransaction: Number(e.target.value),
                        })
                      }
                      fullWidth
                      helperText="Giới hạn điểm có thể đổi trong một lần"
                    />
                  </Box>

                  <Divider />

                  <Box>
                    <Typography variant="subtitle2" gutterBottom>
                      Thời hạn điểm
                    </Typography>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <TextField
                        type="number"
                        size="small"
                        value={expiryMonths}
                        onChange={(e) => setExpiryMonths(Number(e.target.value))}
                        sx={{ width: 100 }}
                      />
                      <Typography>tháng từ ngày tích</Typography>
                    </Stack>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                      Điểm sẽ tự động hết hạn sau {expiryMonths} tháng kể từ ngày được tích
                    </Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          {/* Save Button */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Alert severity="warning" sx={{ flex: 1, mr: 2 }}>
                    Thay đổi cấu hình sẽ ảnh hưởng đến tất cả khách hàng. Vui lòng kiểm tra kỹ trước khi lưu.
                  </Alert>
                  <Button
                    variant="contained"
                    size="large"
                    startIcon={<SaveIcon />}
                    onClick={handleSave}
                    disabled={loading}
                  >
                    Lưu tất cả cấu hình
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </MainLayout>
  );
};

export default LoyaltyConfig;

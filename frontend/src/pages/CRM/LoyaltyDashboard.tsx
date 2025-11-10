import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Button,
  Stack,
  Avatar,
  LinearProgress,
} from '@mui/material';
import {
  Settings as SettingsIcon,
  TrendingUp as TrendingUpIcon,
  CardGiftcard as GiftIcon,
  Timer as TimerIcon,
  AccountBalance as BalanceIcon,
  EmojiEvents as TrophyIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import MainLayout from '../../components/Layout/MainLayout';
import PageHeader from '../../components/common/PageHeader';
import crmService from '../../services/crmService';

interface TierStat {
  tier: string;
  name: string;
  color: string;
  memberCount: number;
  minSpent: number;
  minVisits: number;
  benefits: string[];
}

interface PointsStat {
  totalIssued: number;
  totalRedeemed: number;
  totalExpired: number;
  activeBalance: number;
}

interface Transaction {
  id: string;
  customerId: string;
  customerName: string;
  action: 'earned' | 'redeemed' | 'expired';
  points: number;
  balance: number;
  date: string;
  description: string;
}

const LoyaltyDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [tierStats, setTierStats] = useState<TierStat[]>([]);
  const [pointsStats, setPointsStats] = useState<PointsStat>({
    totalIssued: 0,
    totalRedeemed: 0,
    totalExpired: 0,
    activeBalance: 0,
  });
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLoyaltyData();
  }, []);

  const loadLoyaltyData = async () => {
    try {
      setLoading(true);

      // Mock data
      const mockTiers: TierStat[] = [
        {
          tier: 'bronze',
          name: 'Đồng',
          color: '#CD7F32',
          memberCount: 584,
          minSpent: 0,
          minVisits: 0,
          benefits: ['Tích điểm cơ bản', 'Ưu đãi sinh nhật'],
        },
        {
          tier: 'silver',
          name: 'Bạc',
          color: '#C0C0C0',
          memberCount: 312,
          minSpent: 5000000,
          minVisits: 10,
          benefits: ['Tích điểm x1.5', 'Ưu đãi sinh nhật', 'Ưu tiên đặt sân'],
        },
        {
          tier: 'gold',
          name: 'Vàng',
          color: '#FFD700',
          memberCount: 156,
          minSpent: 15000000,
          minVisits: 30,
          benefits: ['Tích điểm x2', 'Ưu đãi sinh nhật', 'Ưu tiên đặt sân', 'Miễn phí đồ uống'],
        },
        {
          tier: 'platinum',
          name: 'Bạch kim',
          color: '#E5E4E2',
          memberCount: 78,
          minSpent: 50000000,
          minVisits: 100,
          benefits: ['Tích điểm x3', 'Ưu đãi sinh nhật', 'Ưu tiên đặt sân', 'Miễn phí đồ uống', 'Tặng voucher đặc biệt'],
        },
      ];

      const mockPoints: PointsStat = {
        totalIssued: 1200000,
        totalRedeemed: 480000,
        totalExpired: 120000,
        activeBalance: 600000,
      };

      const mockTransactions: Transaction[] = [
        {
          id: '1',
          customerId: 'C001',
          customerName: 'Nguyễn Văn A',
          action: 'earned',
          points: 1500,
          balance: 12500,
          date: new Date().toISOString(),
          description: 'Thanh toán đơn hàng #BK12345',
        },
        {
          id: '2',
          customerId: 'C002',
          customerName: 'Trần Thị B',
          action: 'redeemed',
          points: -5000,
          balance: 8000,
          date: new Date(Date.now() - 3600000).toISOString(),
          description: 'Đổi voucher giảm giá 50,000đ',
        },
        {
          id: '3',
          customerId: 'C003',
          customerName: 'Lê Văn C',
          action: 'earned',
          points: 2000,
          balance: 15000,
          date: new Date(Date.now() - 7200000).toISOString(),
          description: 'Khuyến mãi sinh nhật',
        },
        {
          id: '4',
          customerId: 'C004',
          customerName: 'Phạm Thị D',
          action: 'expired',
          points: -1000,
          balance: 5000,
          date: new Date(Date.now() - 10800000).toISOString(),
          description: 'Điểm hết hạn sau 12 tháng',
        },
        {
          id: '5',
          customerId: 'C005',
          customerName: 'Hoàng Văn E',
          action: 'earned',
          points: 3500,
          balance: 25000,
          date: new Date(Date.now() - 14400000).toISOString(),
          description: 'Thanh toán đơn hàng #BK12346',
        },
      ];

      setTierStats(mockTiers);
      setPointsStats(mockPoints);
      setTransactions(mockTransactions);
    } catch (error) {
      console.error('Failed to load loyalty data:', error);
    } finally {
      setLoading(false);
    }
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

  const formatDateTime = (dateString: string) => {
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(dateString));
  };

  const getActionChip = (action: string) => {
    switch (action) {
      case 'earned':
        return <Chip label="Tích điểm" color="success" size="small" />;
      case 'redeemed':
        return <Chip label="Đổi điểm" color="primary" size="small" />;
      case 'expired':
        return <Chip label="Hết hạn" color="error" size="small" />;
      default:
        return <Chip label={action} size="small" />;
    }
  };

  const pieData = tierStats.map((tier) => ({
    name: tier.name,
    value: tier.memberCount,
    color: tier.color,
  }));

  return (
    <MainLayout>
      <PageHeader
        title="Chương trình khách hàng thân thiết"
        subtitle="Quản lý hệ thống tích điểm và hạng thành viên"
        icon={<TrophyIcon />}
        action={
          <Button
            variant="contained"
            startIcon={<SettingsIcon />}
            onClick={() => navigate('/customers/loyalty/config')}
          >
            Cấu hình
          </Button>
        }
      />

      <Box sx={{ p: 3 }}>
        <Grid container spacing={3}>
          {/* Tier Cards */}
          {tierStats.map((tier) => (
            <Grid item xs={12} sm={6} md={3} key={tier.tier}>
              <Card
                sx={{
                  background: `linear-gradient(135deg, ${tier.color}22 0%, ${tier.color}44 100%)`,
                  border: `2px solid ${tier.color}`,
                }}
              >
                <CardContent>
                  <Stack spacing={2}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Typography variant="h6">{tier.name}</Typography>
                      <TrophyIcon sx={{ color: tier.color, fontSize: 32 }} />
                    </Box>
                    <Typography variant="h4" fontWeight="bold">
                      {formatNumber(tier.memberCount)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      thành viên
                    </Typography>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}

          {/* Points Statistics */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Thống kê điểm thưởng
                </Typography>
                <Grid container spacing={3} sx={{ mt: 1 }}>
                  <Grid item xs={12} sm={6} md={3}>
                    <Stack spacing={1}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <GiftIcon color="primary" />
                        <Typography variant="body2" color="text.secondary">
                          Tổng điểm đã phát hành
                        </Typography>
                      </Box>
                      <Typography variant="h5" fontWeight="bold">
                        {formatNumber(pointsStats.totalIssued)}
                      </Typography>
                    </Stack>
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <Stack spacing={1}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <TrendingUpIcon color="success" />
                        <Typography variant="body2" color="text.secondary">
                          Điểm đã đổi
                        </Typography>
                      </Box>
                      <Typography variant="h5" fontWeight="bold">
                        {formatNumber(pointsStats.totalRedeemed)}
                      </Typography>
                    </Stack>
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <Stack spacing={1}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <TimerIcon color="error" />
                        <Typography variant="body2" color="text.secondary">
                          Điểm đã hết hạn
                        </Typography>
                      </Box>
                      <Typography variant="h5" fontWeight="bold">
                        {formatNumber(pointsStats.totalExpired)}
                      </Typography>
                    </Stack>
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <Stack spacing={1}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <BalanceIcon color="info" />
                        <Typography variant="body2" color="text.secondary">
                          Số dư điểm hiện tại
                        </Typography>
                      </Box>
                      <Typography variant="h5" fontWeight="bold">
                        {formatNumber(pointsStats.activeBalance)}
                      </Typography>
                    </Stack>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Tier Requirements Table */}
          <Grid item xs={12} md={8}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Điều kiện hạng thành viên
                </Typography>
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Hạng</TableCell>
                        <TableCell align="right">Chi tiêu tối thiểu</TableCell>
                        <TableCell align="right">Số lần đặt</TableCell>
                        <TableCell>Quyền lợi</TableCell>
                        <TableCell align="right">Số thành viên</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {tierStats.map((tier) => (
                        <TableRow key={tier.tier}>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Avatar
                                sx={{
                                  width: 32,
                                  height: 32,
                                  bgcolor: tier.color,
                                }}
                              >
                                <TrophyIcon sx={{ fontSize: 20 }} />
                              </Avatar>
                              <Typography fontWeight="medium">{tier.name}</Typography>
                            </Box>
                          </TableCell>
                          <TableCell align="right">
                            {tier.minSpent > 0 ? formatCurrency(tier.minSpent) : '-'}
                          </TableCell>
                          <TableCell align="right">
                            {tier.minVisits > 0 ? formatNumber(tier.minVisits) : '-'}
                          </TableCell>
                          <TableCell>
                            <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                              {tier.benefits.map((benefit, index) => (
                                <Chip
                                  key={index}
                                  label={benefit}
                                  size="small"
                                  variant="outlined"
                                />
                              ))}
                            </Stack>
                          </TableCell>
                          <TableCell align="right">
                            <Typography fontWeight="bold">
                              {formatNumber(tier.memberCount)}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>

          {/* Tier Distribution Chart */}
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Phân bố hạng thành viên
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) =>
                        `${name} ${(percent * 100).toFixed(0)}%`
                      }
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>

          {/* Recent Transactions */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Giao dịch điểm gần đây
                </Typography>
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Khách hàng</TableCell>
                        <TableCell>Loại giao dịch</TableCell>
                        <TableCell align="right">Điểm</TableCell>
                        <TableCell align="right">Số dư</TableCell>
                        <TableCell>Mô tả</TableCell>
                        <TableCell>Thời gian</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {transactions.map((transaction) => (
                        <TableRow key={transaction.id}>
                          <TableCell>
                            <Typography fontWeight="medium">
                              {transaction.customerName}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {transaction.customerId}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            {getActionChip(transaction.action)}
                          </TableCell>
                          <TableCell align="right">
                            <Typography
                              fontWeight="bold"
                              color={
                                transaction.points > 0
                                  ? 'success.main'
                                  : 'error.main'
                              }
                            >
                              {transaction.points > 0 ? '+' : ''}
                              {formatNumber(transaction.points)}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            <Typography fontWeight="medium">
                              {formatNumber(transaction.balance)}
                            </Typography>
                          </TableCell>
                          <TableCell>{transaction.description}</TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              {formatDateTime(transaction.date)}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </MainLayout>
  );
};

export default LoyaltyDashboard;

import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import { Download as DownloadIcon, CheckCircle as CheckCircleIcon } from '@mui/icons-material';
import { payrollService } from '../../services/staffService';

const PayrollSummary: React.FC = () => {
  const [period, setPeriod] = useState(new Date().toISOString().slice(0, 7));
  const [payrolls, setPayrolls] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>(null);

  useEffect(() => {
    loadData();
  }, [period]);

  const loadData = async () => {
    try {
      const [payrollData, summaryData] = await Promise.all([
        payrollService.getPayrolls({ period }),
        payrollService.getSummary(period),
      ]);
      setPayrolls(payrollData);
      setSummary(summaryData);
    } catch (err) {
      console.error('Error loading payroll:', err);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, 'warning' | 'success' | 'default'> = {
      draft: 'warning',
      approved: 'success',
      paid: 'default',
    };
    return colors[status] || 'default';
  };

  return (
    <Box>
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4" fontWeight="bold">
          Tổng hợp lương
        </Typography>
        <Button variant="outlined" startIcon={<DownloadIcon />}>
          Xuất Excel
        </Button>
      </Box>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6}>
          <FormControl fullWidth>
            <InputLabel>Tháng</InputLabel>
            <Select value={period} label="Tháng" onChange={(e) => setPeriod(e.target.value)}>
              {Array.from({ length: 6 }, (_, i) => {
                const d = new Date();
                d.setMonth(d.getMonth() - i);
                return d.toISOString().slice(0, 7);
              }).map((p) => (
                <MenuItem key={p} value={p}>{p}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
      </Grid>

      {summary && (
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={6} sm={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary">Tổng nhân viên</Typography>
                <Typography variant="h4" fontWeight="bold">{summary.totalStaff}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={6} sm={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary">Lương cơ bản</Typography>
                <Typography variant="h5" fontWeight="bold">
                  {summary.totalBaseSalary.toLocaleString('vi-VN')}đ
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={6} sm={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary">Hoa hồng</Typography>
                <Typography variant="h5" fontWeight="bold" color="success.main">
                  {summary.totalCommission.toLocaleString('vi-VN')}đ
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={6} sm={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary">Thực lĩnh</Typography>
                <Typography variant="h5" fontWeight="bold" color="primary.main">
                  {summary.totalNetSalary.toLocaleString('vi-VN')}đ
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      <Card>
        <CardContent>
          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Nhân viên</TableCell>
                  <TableCell align="right">Lương CB</TableCell>
                  <TableCell align="right">Hoa hồng</TableCell>
                  <TableCell align="right">Thưởng</TableCell>
                  <TableCell align="right">Khấu trừ</TableCell>
                  <TableCell align="right">Thực lĩnh</TableCell>
                  <TableCell align="center">Trạng thái</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {payrolls.map((payroll) => (
                  <TableRow key={payroll.id}>
                    <TableCell>{payroll.staffId}</TableCell>
                    <TableCell align="right">{payroll.baseSalary.toLocaleString('vi-VN')}đ</TableCell>
                    <TableCell align="right">{payroll.commission.toLocaleString('vi-VN')}đ</TableCell>
                    <TableCell align="right">{payroll.bonus.toLocaleString('vi-VN')}đ</TableCell>
                    <TableCell align="right">
                      {Object.values(payroll.deductions).reduce((a: any, b: any) => a + b, 0).toLocaleString('vi-VN')}đ
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                      {payroll.netSalary.toLocaleString('vi-VN')}đ
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={payroll.status}
                        color={getStatusColor(payroll.status)}
                        size="small"
                        icon={payroll.status === 'paid' ? <CheckCircleIcon /> : undefined}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  );
};

export default PayrollSummary;

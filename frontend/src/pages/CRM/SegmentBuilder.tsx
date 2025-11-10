import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  IconButton,
  Stack,
  Chip,
  Alert,
  Divider,
  Card,
  CardContent,
  Grid,
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Save as SaveIcon,
  Close as CloseIcon,
  People as PeopleIcon,
  Preview as PreviewIcon,
} from '@mui/icons-material';
import { useNavigate, useSearchParams } from 'react-router-dom';
import MainLayout from '../../components/Layout/MainLayout';
import PageHeader from '../../components/common/PageHeader';
import crmService from '../../services/crmService';

interface Condition {
  id: string;
  field: string;
  operator: string;
  value: string;
  valueType?: string;
}

interface SegmentRule {
  logic: 'AND' | 'OR';
  conditions: Condition[];
}

const SegmentBuilder: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const segmentId = searchParams.get('id');

  const [segmentName, setSegmentName] = useState('');
  const [segmentDescription, setSegmentDescription] = useState('');
  const [rule, setRule] = useState<SegmentRule>({
    logic: 'AND',
    conditions: [],
  });
  const [previewCount, setPreviewCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  const fieldOptions = [
    { value: 'total_spent', label: 'Tổng chi tiêu', type: 'number' },
    { value: 'last_visit_days', label: 'Ngày từ lần đặt cuối', type: 'number' },
    { value: 'booking_count', label: 'Số lần đặt sân', type: 'number' },
    { value: 'loyalty_tier', label: 'Hạng thành viên', type: 'select' },
    { value: 'rfm_score', label: 'Điểm RFM', type: 'number' },
    { value: 'avg_booking_value', label: 'Giá trị TB/đơn', type: 'number' },
    { value: 'membership_status', label: 'Trạng thái thành viên', type: 'select' },
    { value: 'registration_days', label: 'Số ngày đã đăng ký', type: 'number' },
  ];

  const operatorOptions = {
    number: [
      { value: 'gt', label: '>' },
      { value: 'gte', label: '>=' },
      { value: 'lt', label: '<' },
      { value: 'lte', label: '<=' },
      { value: 'eq', label: '=' },
      { value: 'between', label: 'Giữa' },
    ],
    select: [
      { value: 'eq', label: 'Bằng' },
      { value: 'neq', label: 'Khác' },
      { value: 'in', label: 'Trong danh sách' },
    ],
  };

  const loyaltyTierOptions = [
    { value: 'bronze', label: 'Đồng' },
    { value: 'silver', label: 'Bạc' },
    { value: 'gold', label: 'Vàng' },
    { value: 'platinum', label: 'Bạch kim' },
  ];

  const membershipStatusOptions = [
    { value: 'active', label: 'Đang hoạt động' },
    { value: 'expired', label: 'Hết hạn' },
    { value: 'none', label: 'Chưa có' },
  ];

  useEffect(() => {
    if (segmentId) {
      loadSegment(segmentId);
    } else {
      // Add initial condition
      addCondition();
    }
  }, [segmentId]);

  const loadSegment = async (id: string) => {
    try {
      setLoading(true);
      const segment = await crmService.getSegment(id);
      setSegmentName(segment.name);
      setSegmentDescription(segment.description);
      setRule(segment.rule);
    } catch (error) {
      console.error('Failed to load segment:', error);
    } finally {
      setLoading(false);
    }
  };

  const addCondition = () => {
    const newCondition: Condition = {
      id: Date.now().toString(),
      field: 'total_spent',
      operator: 'gt',
      value: '',
      valueType: 'number',
    };
    setRule({
      ...rule,
      conditions: [...rule.conditions, newCondition],
    });
  };

  const removeCondition = (id: string) => {
    setRule({
      ...rule,
      conditions: rule.conditions.filter((c) => c.id !== id),
    });
  };

  const updateCondition = (id: string, updates: Partial<Condition>) => {
    setRule({
      ...rule,
      conditions: rule.conditions.map((c) =>
        c.id === id ? { ...c, ...updates } : c
      ),
    });
  };

  const handleFieldChange = (id: string, field: string) => {
    const fieldOption = fieldOptions.find((f) => f.value === field);
    updateCondition(id, {
      field,
      valueType: fieldOption?.type,
      operator: fieldOption?.type === 'number' ? 'gt' : 'eq',
      value: '',
    });
  };

  const handlePreview = async () => {
    try {
      setLoading(true);
      const result = await crmService.previewSegment(rule);
      setPreviewCount(result.count);
    } catch (error) {
      console.error('Failed to preview segment:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!segmentName.trim()) {
      alert('Vui lòng nhập tên phân khúc');
      return;
    }

    if (rule.conditions.length === 0) {
      alert('Vui lòng thêm ít nhất một điều kiện');
      return;
    }

    try {
      setLoading(true);
      const segmentData = {
        name: segmentName,
        description: segmentDescription,
        type: 'custom',
        rule,
      };

      if (segmentId) {
        await crmService.updateSegment(segmentId, segmentData);
      } else {
        await crmService.createSegment(segmentData);
      }

      navigate('/customers/segments');
    } catch (error) {
      console.error('Failed to save segment:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderValueInput = (condition: Condition) => {
    const field = fieldOptions.find((f) => f.value === condition.field);

    if (field?.type === 'select') {
      let options: any[] = [];
      if (condition.field === 'loyalty_tier') {
        options = loyaltyTierOptions;
      } else if (condition.field === 'membership_status') {
        options = membershipStatusOptions;
      }

      return (
        <FormControl fullWidth size="small">
          <Select
            value={condition.value}
            onChange={(e) => updateCondition(condition.id, { value: e.target.value })}
            displayEmpty
          >
            <MenuItem value="">Chọn giá trị</MenuItem>
            {options.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      );
    }

    if (condition.operator === 'between') {
      return (
        <Stack direction="row" spacing={1} alignItems="center">
          <TextField
            size="small"
            type="number"
            placeholder="Từ"
            value={condition.value.split(',')[0] || ''}
            onChange={(e) => {
              const values = condition.value.split(',');
              values[0] = e.target.value;
              updateCondition(condition.id, { value: values.join(',') });
            }}
            sx={{ width: 120 }}
          />
          <Typography>đến</Typography>
          <TextField
            size="small"
            type="number"
            placeholder="Đến"
            value={condition.value.split(',')[1] || ''}
            onChange={(e) => {
              const values = condition.value.split(',');
              values[1] = e.target.value;
              updateCondition(condition.id, { value: values.join(',') });
            }}
            sx={{ width: 120 }}
          />
        </Stack>
      );
    }

    return (
      <TextField
        size="small"
        type="number"
        placeholder="Nhập giá trị"
        value={condition.value}
        onChange={(e) => updateCondition(condition.id, { value: e.target.value })}
        fullWidth
      />
    );
  };

  return (
    <MainLayout>
      <PageHeader
        title={segmentId ? 'Chỉnh sửa phân khúc' : 'Tạo phân khúc mới'}
        subtitle="Xây dựng phân khúc khách hàng với quy tắc tùy chỉnh"
        icon={<PeopleIcon />}
        action={
          <Button
            variant="outlined"
            startIcon={<CloseIcon />}
            onClick={() => navigate('/customers/segments')}
          >
            Hủy
          </Button>
        }
      />

      <Box sx={{ p: 3 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Paper sx={{ p: 3 }}>
              <Stack spacing={3}>
                <TextField
                  label="Tên phân khúc"
                  placeholder="Ví dụ: Khách hàng VIP Q1"
                  value={segmentName}
                  onChange={(e) => setSegmentName(e.target.value)}
                  fullWidth
                  required
                />

                <TextField
                  label="Mô tả"
                  placeholder="Mô tả ngắn gọn về phân khúc này"
                  value={segmentDescription}
                  onChange={(e) => setSegmentDescription(e.target.value)}
                  fullWidth
                  multiline
                  rows={2}
                />

                <Divider />

                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="h6">Quy tắc phân khúc</Typography>
                    <FormControl size="small" sx={{ minWidth: 120 }}>
                      <Select
                        value={rule.logic}
                        onChange={(e) => setRule({ ...rule, logic: e.target.value as 'AND' | 'OR' })}
                      >
                        <MenuItem value="AND">Tất cả (AND)</MenuItem>
                        <MenuItem value="OR">Bất kỳ (OR)</MenuItem>
                      </Select>
                    </FormControl>
                  </Box>

                  <Alert severity="info" sx={{ mb: 2 }}>
                    Khách hàng phải thỏa mãn <strong>{rule.logic === 'AND' ? 'tất cả' : 'ít nhất một'}</strong> điều kiện dưới đây
                  </Alert>

                  <Stack spacing={2}>
                    {rule.conditions.map((condition, index) => (
                      <Card key={condition.id} variant="outlined">
                        <CardContent>
                          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                            <Chip
                              label={`IF ${index > 0 ? rule.logic : ''}`}
                              size="small"
                              color="primary"
                              sx={{ mt: 1 }}
                            />

                            <Grid container spacing={2} sx={{ flex: 1 }}>
                              <Grid item xs={12} sm={4}>
                                <FormControl fullWidth size="small">
                                  <InputLabel>Trường dữ liệu</InputLabel>
                                  <Select
                                    value={condition.field}
                                    onChange={(e) => handleFieldChange(condition.id, e.target.value)}
                                    label="Trường dữ liệu"
                                  >
                                    {fieldOptions.map((field) => (
                                      <MenuItem key={field.value} value={field.value}>
                                        {field.label}
                                      </MenuItem>
                                    ))}
                                  </Select>
                                </FormControl>
                              </Grid>

                              <Grid item xs={12} sm={3}>
                                <FormControl fullWidth size="small">
                                  <InputLabel>Toán tử</InputLabel>
                                  <Select
                                    value={condition.operator}
                                    onChange={(e) => updateCondition(condition.id, { operator: e.target.value })}
                                    label="Toán tử"
                                  >
                                    {(condition.valueType === 'number'
                                      ? operatorOptions.number
                                      : operatorOptions.select
                                    ).map((op) => (
                                      <MenuItem key={op.value} value={op.value}>
                                        {op.label}
                                      </MenuItem>
                                    ))}
                                  </Select>
                                </FormControl>
                              </Grid>

                              <Grid item xs={12} sm={5}>
                                {renderValueInput(condition)}
                              </Grid>
                            </Grid>

                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => removeCondition(condition.id)}
                              sx={{ mt: 0.5 }}
                            >
                              <DeleteIcon />
                            </IconButton>
                          </Box>
                        </CardContent>
                      </Card>
                    ))}

                    <Button
                      variant="outlined"
                      startIcon={<AddIcon />}
                      onClick={addCondition}
                      fullWidth
                    >
                      Thêm điều kiện
                    </Button>
                  </Stack>
                </Box>

                <Divider />

                <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                  <Button
                    variant="outlined"
                    startIcon={<PreviewIcon />}
                    onClick={handlePreview}
                    disabled={loading || rule.conditions.length === 0}
                  >
                    Xem trước
                  </Button>
                  <Button
                    variant="contained"
                    startIcon={<SaveIcon />}
                    onClick={handleSave}
                    disabled={loading || !segmentName.trim() || rule.conditions.length === 0}
                  >
                    Lưu phân khúc
                  </Button>
                </Box>
              </Stack>
            </Paper>
          </Grid>

          <Grid item xs={12} md={4}>
            <Stack spacing={3}>
              {previewCount !== null && (
                <Card>
                  <CardContent>
                    <Stack spacing={2} alignItems="center">
                      <PeopleIcon sx={{ fontSize: 48, color: 'primary.main' }} />
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography variant="h3" color="primary">
                          {previewCount.toLocaleString('vi-VN')}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Khách hàng khớp với quy tắc
                        </Typography>
                      </Box>
                    </Stack>
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardContent>
                  <Typography variant="subtitle2" gutterBottom>
                    Ví dụ quy tắc:
                  </Typography>
                  <Stack spacing={1.5} sx={{ mt: 2 }}>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Khách VIP:
                      </Typography>
                      <Typography variant="body2">
                        Tổng chi tiêu {'>'} 50,000,000đ<br />
                        AND Số lần đặt {'>'} 20
                      </Typography>
                    </Box>
                    <Divider />
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Khách có nguy cơ rời bỏ:
                      </Typography>
                      <Typography variant="body2">
                        Ngày từ lần đặt cuối {'>'} 90<br />
                        AND Tổng chi tiêu {'>'} 10,000,000đ
                      </Typography>
                    </Box>
                    <Divider />
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Thành viên mới tiềm năng:
                      </Typography>
                      <Typography variant="body2">
                        Số ngày đã đăng ký {'<'} 30<br />
                        AND Số lần đặt {'>='} 3
                      </Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Stack>
          </Grid>
        </Grid>
      </Box>
    </MainLayout>
  );
};

export default SegmentBuilder;

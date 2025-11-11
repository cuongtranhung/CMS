import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Grid,
  TextField,
  Button,
  Typography,
  Stepper,
  Step,
  StepLabel,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  InputAdornment,
  Paper,
  IconButton,
  Chip,
  Avatar,
} from '@mui/material';
import {
  Save as SaveIcon,
  ArrowBack as BackIcon,
  CloudUpload as UploadIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import { createEquipment, updateEquipment, getEquipmentById, Equipment } from '../../services/inventoryService';

const EquipmentForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;

  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<Partial<Equipment>>({
    name: '',
    category: 'racket',
    brand: '',
    model: '',
    sku: '',
    barcode: '',
    description: '',
    specifications: {},
    rentalPrice: 0,
    retailPrice: 0,
    purchasePrice: 0,
    quantity: 0,
    minStock: 5,
    maxStock: 100,
    reorderPoint: 10,
    unit: 'cái',
    location: '',
    condition: 'new',
    isRentable: true,
    isRetailable: true,
    photos: [],
    status: 'active',
  });

  const steps = ['Thông tin cơ bản', 'Giá & Tồn kho', 'Mã QR & Hình ảnh'];

  const categories = [
    { value: 'racket', label: 'Vợt' },
    { value: 'ball', label: 'Bóng' },
    { value: 'shoe', label: 'Giày' },
    { value: 'shirt', label: 'Áo' },
    { value: 'accessory', label: 'Phụ kiện' },
    { value: 'other', label: 'Khác' },
  ];

  const conditions = [
    { value: 'new', label: 'Mới' },
    { value: 'good', label: 'Tốt' },
    { value: 'fair', label: 'Khá' },
    { value: 'poor', label: 'Kém' },
    { value: 'damaged', label: 'Hư hỏng' },
  ];

  useEffect(() => {
    if (isEdit && id) {
      fetchEquipment();
    }
  }, [id]);

  const fetchEquipment = async () => {
    try {
      setLoading(true);
      const response = await getEquipmentById(id!);
      setFormData(response.data);
    } catch (error) {
      console.error('Error fetching equipment:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSpecificationChange = (key: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      specifications: {
        ...prev.specifications,
        [key]: value,
      },
    }));
  };

  const handleNext = () => {
    setActiveStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      if (isEdit) {
        await updateEquipment(id!, formData);
      } else {
        await createEquipment(formData);
      }
      navigate('/inventory/equipment');
    } catch (error) {
      console.error('Error saving equipment:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                label="Tên thiết bị"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>Danh mục</InputLabel>
                <Select value={formData.category} onChange={(e) => handleChange('category', e.target.value)} label="Danh mục">
                  {categories.map((cat) => (
                    <MenuItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Thương hiệu"
                value={formData.brand}
                onChange={(e) => handleChange('brand', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Mẫu mã"
                value={formData.model}
                onChange={(e) => handleChange('model', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                label="Mã SKU"
                value={formData.sku}
                onChange={(e) => handleChange('sku', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Mã vạch"
                value={formData.barcode}
                onChange={(e) => handleChange('barcode', e.target.value)}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Mô tả"
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Tình trạng</InputLabel>
                <Select value={formData.condition} onChange={(e) => handleChange('condition', e.target.value)} label="Tình trạng">
                  {conditions.map((cond) => (
                    <MenuItem key={cond.value} value={cond.value}>
                      {cond.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Vị trí lưu kho"
                value={formData.location}
                onChange={(e) => handleChange('location', e.target.value)}
              />
            </Grid>
            <Grid item xs={12}>
              <Typography variant="subtitle1" gutterBottom>
                Thông số kỹ thuật
              </Typography>
              <Paper sx={{ p: 2 }}>
                <Grid container spacing={2}>
                  {formData.category === 'racket' && (
                    <>
                      <Grid item xs={12} md={4}>
                        <TextField
                          fullWidth
                          label="Trọng lượng (g)"
                          value={formData.specifications?.weight || ''}
                          onChange={(e) => handleSpecificationChange('weight', e.target.value)}
                        />
                      </Grid>
                      <Grid item xs={12} md={4}>
                        <TextField
                          fullWidth
                          label="Độ căng (lbs)"
                          value={formData.specifications?.tension || ''}
                          onChange={(e) => handleSpecificationChange('tension', e.target.value)}
                        />
                      </Grid>
                      <Grid item xs={12} md={4}>
                        <TextField
                          fullWidth
                          label="Chất liệu"
                          value={formData.specifications?.material || ''}
                          onChange={(e) => handleSpecificationChange('material', e.target.value)}
                        />
                      </Grid>
                    </>
                  )}
                  {formData.category === 'shoe' && (
                    <>
                      <Grid item xs={12} md={4}>
                        <TextField
                          fullWidth
                          label="Size"
                          value={formData.specifications?.size || ''}
                          onChange={(e) => handleSpecificationChange('size', e.target.value)}
                        />
                      </Grid>
                      <Grid item xs={12} md={4}>
                        <TextField
                          fullWidth
                          label="Màu sắc"
                          value={formData.specifications?.color || ''}
                          onChange={(e) => handleSpecificationChange('color', e.target.value)}
                        />
                      </Grid>
                      <Grid item xs={12} md={4}>
                        <TextField
                          fullWidth
                          label="Chất liệu"
                          value={formData.specifications?.material || ''}
                          onChange={(e) => handleSpecificationChange('material', e.target.value)}
                        />
                      </Grid>
                    </>
                  )}
                </Grid>
              </Paper>
            </Grid>
          </Grid>
        );

      case 1:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Giá cả
              </Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                type="number"
                label="Giá nhập"
                value={formData.purchasePrice}
                onChange={(e) => handleChange('purchasePrice', parseFloat(e.target.value))}
                InputProps={{
                  endAdornment: <InputAdornment position="end">đ</InputAdornment>,
                }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                type="number"
                label="Giá thuê"
                value={formData.rentalPrice}
                onChange={(e) => handleChange('rentalPrice', parseFloat(e.target.value))}
                InputProps={{
                  endAdornment: <InputAdornment position="end">đ/giờ</InputAdornment>,
                }}
                disabled={!formData.isRentable}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                type="number"
                label="Giá bán"
                value={formData.retailPrice}
                onChange={(e) => handleChange('retailPrice', parseFloat(e.target.value))}
                InputProps={{
                  endAdornment: <InputAdornment position="end">đ</InputAdornment>,
                }}
                disabled={!formData.isRetailable}
              />
            </Grid>

            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Tồn kho
              </Typography>
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                type="number"
                required
                label="Số lượng hiện tại"
                value={formData.quantity}
                onChange={(e) => handleChange('quantity', parseInt(e.target.value))}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                type="number"
                required
                label="Tồn kho tối thiểu"
                value={formData.minStock}
                onChange={(e) => handleChange('minStock', parseInt(e.target.value))}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                type="number"
                required
                label="Tồn kho tối đa"
                value={formData.maxStock}
                onChange={(e) => handleChange('maxStock', parseInt(e.target.value))}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                type="number"
                required
                label="Điểm đặt hàng lại"
                value={formData.reorderPoint}
                onChange={(e) => handleChange('reorderPoint', parseInt(e.target.value))}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                label="Đơn vị tính"
                value={formData.unit}
                onChange={(e) => handleChange('unit', e.target.value)}
                placeholder="cái, chiếc, hộp, v.v."
              />
            </Grid>

            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Tùy chọn
              </Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.isRentable}
                    onChange={(e) => handleChange('isRentable', e.target.checked)}
                  />
                }
                label="Cho phép cho thuê"
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.isRetailable}
                    onChange={(e) => handleChange('isRetailable', e.target.checked)}
                  />
                }
                label="Cho phép bán lẻ"
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>Trạng thái</InputLabel>
                <Select value={formData.status} onChange={(e) => handleChange('status', e.target.value)} label="Trạng thái">
                  <MenuItem value="active">Hoạt động</MenuItem>
                  <MenuItem value="inactive">Ngừng hoạt động</MenuItem>
                  <MenuItem value="maintenance">Đang bảo trì</MenuItem>
                  <MenuItem value="retired">Đã loại bỏ</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        );

      case 2:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Mã QR
                  </Typography>
                  <Box
                    sx={{
                      height: 200,
                      bgcolor: 'grey.200',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mb: 2,
                    }}
                  >
                    {formData.qrCode ? (
                      <img src={formData.qrCode} alt="QR Code" style={{ width: '100%', height: '100%' }} />
                    ) : (
                      <Typography color="textSecondary">Mã QR sẽ được tạo sau khi lưu</Typography>
                    )}
                  </Box>
                  <Button fullWidth variant="outlined" startIcon={<UploadIcon />} disabled={!isEdit}>
                    Tạo mã QR
                  </Button>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Mã vạch
                  </Typography>
                  <Box
                    sx={{
                      height: 200,
                      bgcolor: 'grey.200',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mb: 2,
                    }}
                  >
                    {formData.barcode ? (
                      <Typography variant="h4">{formData.barcode}</Typography>
                    ) : (
                      <Typography color="textSecondary">Nhập mã vạch ở bước 1</Typography>
                    )}
                  </Box>
                  <Button fullWidth variant="outlined" startIcon={<UploadIcon />} disabled={!isEdit}>
                    Tạo mã vạch
                  </Button>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Hình ảnh
              </Typography>
              <Paper sx={{ p: 2 }}>
                <Grid container spacing={2}>
                  {formData.photos?.map((photo, index) => (
                    <Grid item xs={6} md={3} key={index}>
                      <Box sx={{ position: 'relative' }}>
                        <img
                          src={photo}
                          alt={`Photo ${index + 1}`}
                          style={{ width: '100%', height: 150, objectFit: 'cover', borderRadius: 8 }}
                        />
                        <IconButton
                          size="small"
                          sx={{ position: 'absolute', top: 4, right: 4, bgcolor: 'white' }}
                          onClick={() => {
                            const newPhotos = [...(formData.photos || [])];
                            newPhotos.splice(index, 1);
                            handleChange('photos', newPhotos);
                          }}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Box>
                    </Grid>
                  ))}
                  <Grid item xs={6} md={3}>
                    <Button
                      fullWidth
                      variant="outlined"
                      startIcon={<AddIcon />}
                      sx={{ height: 150 }}
                      component="label"
                    >
                      Thêm ảnh
                      <input type="file" hidden accept="image/*" multiple />
                    </Button>
                  </Grid>
                </Grid>
              </Paper>
            </Grid>
          </Grid>
        );

      default:
        return null;
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <IconButton onClick={() => navigate('/inventory/equipment')} sx={{ mr: 2 }}>
          <BackIcon />
        </IconButton>
        <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
          {isEdit ? 'Chỉnh sửa thiết bị' : 'Thêm thiết bị mới'}
        </Typography>
      </Box>

      <Card>
        <CardContent>
          <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          {renderStepContent(activeStep)}

          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
            <Button disabled={activeStep === 0} onClick={handleBack}>
              Quay lại
            </Button>
            <Box>
              {activeStep === steps.length - 1 ? (
                <Button variant="contained" color="primary" startIcon={<SaveIcon />} onClick={handleSubmit} disabled={loading}>
                  {isEdit ? 'Cập nhật' : 'Tạo mới'}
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

export default EquipmentForm;

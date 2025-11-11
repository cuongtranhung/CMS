import React, { useState } from 'react';
import { Box, Card, CardContent, Typography, TextField, Button, Table, TableBody, TableCell, TableRow, InputAdornment } from '@mui/material';
import { QrCodeScanner, Search } from '@mui/icons-material';

const BarcodeScanner: React.FC = () => {
  const [barcode, setBarcode] = useState('');
  const [result, setResult] = useState<any>(null);

  const handleScan = () => {
    setResult({
      name: 'Vợt Yonex Astrox 99',
      sku: 'YNX-AST99-BK',
      price: 3500000,
      stock: 12,
      location: 'Kho A - Giá 3',
      lastUpdated: '10/11/2024'
    });
  };

  return (
    <Box sx={{ p: 3, maxWidth: 600, mx: 'auto' }}>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 'bold', textAlign: 'center' }}>Quét mã vạch</Typography>
      <Card>
        <CardContent>
          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <QrCodeScanner sx={{ fontSize: 100, color: 'primary.main' }} />
          </Box>
          <TextField
            fullWidth
            label="Mã vạch / QR Code"
            value={barcode}
            onChange={(e) => setBarcode(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleScan()}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <Button onClick={handleScan}><Search /></Button>
                </InputAdornment>
              ),
            }}
            sx={{ mb: 2 }}
          />
          <Button fullWidth variant="contained" size="large" onClick={handleScan}>Quét mã</Button>

          {result && (
            <Box sx={{ mt: 3, p: 2, bgcolor: 'success.light', borderRadius: 1 }}>
              <Typography variant="h6" gutterBottom>Kết quả tra cứu</Typography>
              <Table>
                <TableBody>
                  <TableRow><TableCell>Tên:</TableCell><TableCell><strong>{result.name}</strong></TableCell></TableRow>
                  <TableRow><TableCell>SKU:</TableCell><TableCell>{result.sku}</TableCell></TableRow>
                  <TableRow><TableCell>Giá:</TableCell><TableCell>{result.price.toLocaleString()}đ</TableCell></TableRow>
                  <TableRow><TableCell>Tồn kho:</TableCell><TableCell><strong>{result.stock}</strong></TableCell></TableRow>
                  <TableRow><TableCell>Vị trí:</TableCell><TableCell>{result.location}</TableCell></TableRow>
                </TableBody>
              </Table>
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default BarcodeScanner;

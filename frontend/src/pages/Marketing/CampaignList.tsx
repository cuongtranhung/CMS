import React, { useState, useEffect } from 'react';
import { Box, Card, CardContent, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, Button, IconButton } from '@mui/material';
import { Add, Edit, Delete, PlayArrow, Pause, Visibility } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import marketingService, { Campaign } from '../../services/marketingService';

const CampaignList: React.FC = () => {
  const navigate = useNavigate();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    marketingService.getCampaigns('venue-1').then(setCampaigns).finally(() => setLoading(false));
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running': return 'success';
      case 'scheduled': return 'info';
      case 'paused': return 'warning';
      case 'completed': return 'default';
      default: return 'default';
    }
  };

  const fmt = (val: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Chiến Dịch Marketing</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/marketing/campaigns/create')}>
          Tạo Chiến Dịch
        </Button>
      </Box>

      <Card>
        <CardContent>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Tên Chiến Dịch</TableCell>
                  <TableCell>Kênh</TableCell>
                  <TableCell>Trạng Thái</TableCell>
                  <TableCell align="right">Ngân Sách</TableCell>
                  <TableCell align="right">Đã Chi</TableCell>
                  <TableCell align="right">ROAS</TableCell>
                  <TableCell align="right">Chuyển Đổi</TableCell>
                  <TableCell align="right">Hành Động</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {campaigns.map((campaign) => (
                  <TableRow key={campaign.id}>
                    <TableCell>{campaign.name}</TableCell>
                    <TableCell>
                      {campaign.channel.map((ch) => (
                        <Chip key={ch} label={ch} size="small" sx={{ mr: 0.5 }} />
                      ))}
                    </TableCell>
                    <TableCell>
                      <Chip label={campaign.status} color={getStatusColor(campaign.status)} size="small" />
                    </TableCell>
                    <TableCell align="right">{fmt(campaign.budget)}</TableCell>
                    <TableCell align="right">{fmt(campaign.spent)}</TableCell>
                    <TableCell align="right">
                      <Chip label={`${campaign.metrics.roas.toFixed(1)}x`} color={campaign.metrics.roas >= 3 ? 'success' : 'default'} size="small" />
                    </TableCell>
                    <TableCell align="right">{campaign.metrics.converted}</TableCell>
                    <TableCell align="right">
                      <IconButton size="small"><Visibility /></IconButton>
                      <IconButton size="small">{campaign.status === 'running' ? <Pause /> : <PlayArrow />}</IconButton>
                      <IconButton size="small"><Edit /></IconButton>
                      <IconButton size="small" color="error"><Delete /></IconButton>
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

export default CampaignList;

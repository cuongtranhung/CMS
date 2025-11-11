import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardMedia,
  CardContent,
  Typography,
  Button,
  Grid,
  IconButton,
  Dialog,
  DialogContent,
  TextField,
} from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon, Close as CloseIcon } from '@mui/icons-material';
import { useParams } from 'react-router-dom';
import tournamentService, { Photo } from '../../services/tournamentService';

const PhotoGallery: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);

  useEffect(() => {
    loadPhotos();
  }, [id]);

  const loadPhotos = async () => {
    try {
      const data = await tournamentService.getPhotos(id!);
      setPhotos(data);
    } catch (error) {
      console.error('Error loading photos:', error);
    }
  };

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('photo', file);

    try {
      await tournamentService.uploadPhoto(id!, formData);
      setUploadDialogOpen(false);
      loadPhotos();
    } catch (error) {
      console.error('Error uploading photo:', error);
    }
  };

  const handleDelete = async (photoId: string) => {
    if (window.confirm('Bạn có chắc muốn xóa ảnh này?')) {
      try {
        await tournamentService.deletePhoto(id!, photoId);
        loadPhotos();
      } catch (error) {
        console.error('Error deleting photo:', error);
      }
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5">Thư viện ảnh ({photos.length} ảnh)</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setUploadDialogOpen(true)}>
          Tải ảnh lên
        </Button>
      </Box>

      <Grid container spacing={2}>
        {photos.map((photo) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={photo.id}>
            <Card>
              <CardMedia
                component="img"
                height="200"
                image={photo.thumbnailUrl || photo.url}
                alt={photo.caption}
                sx={{ cursor: 'pointer' }}
                onClick={() => setSelectedPhoto(photo)}
              />
              <CardContent>
                <Typography variant="body2" noWrap>
                  {photo.caption || 'Không có chú thích'}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {new Date(photo.uploadedAt).toLocaleDateString('vi-VN')}
                </Typography>
                <IconButton
                  size="small"
                  color="error"
                  onClick={() => handleDelete(photo.id)}
                  sx={{ float: 'right' }}
                >
                  <DeleteIcon />
                </IconButton>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Photo viewer dialog */}
      <Dialog
        open={!!selectedPhoto}
        onClose={() => setSelectedPhoto(null)}
        maxWidth="lg"
        fullWidth
      >
        <DialogContent>
          {selectedPhoto && (
            <>
              <IconButton
                sx={{ position: 'absolute', right: 8, top: 8 }}
                onClick={() => setSelectedPhoto(null)}
              >
                <CloseIcon />
              </IconButton>
              <img
                src={selectedPhoto.url}
                alt={selectedPhoto.caption}
                style={{ width: '100%', height: 'auto' }}
              />
              <Typography variant="body1" sx={{ mt: 2 }}>
                {selectedPhoto.caption}
              </Typography>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Upload dialog */}
      <Dialog open={uploadDialogOpen} onClose={() => setUploadDialogOpen(false)}>
        <DialogContent>
          <Typography variant="h6" gutterBottom>
            Tải ảnh lên
          </Typography>
          <input
            type="file"
            accept="image/*"
            onChange={handleUpload}
            style={{ display: 'block', marginTop: 16 }}
          />
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default PhotoGallery;

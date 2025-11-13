import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardMedia,
  CardContent,
  Dialog,
  IconButton,
  ToggleButton,
  ToggleButtonGroup,
  Stack,
  Chip,
  CircularProgress,
  Alert,
  TextField,
  MenuItem,
  FormControl,
  InputLabel,
  Select
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';
import ShareIcon from '@mui/icons-material/Share';
import ImageIcon from '@mui/icons-material/Image';
import { format } from 'date-fns';
import { getMediaFiles, deleteMediaFile, MediaFile } from '@/services/staff-api.service';

interface PhotoGalleryProps {
  contactId?: string;
  contactName?: string;
  onPhotoDeleted?: () => void;
}

type FilterType = 'all' | 'before' | 'after';
type SortOrder = 'newest' | 'oldest';

const PhotoGallery: React.FC<PhotoGalleryProps> = ({
  contactId,
  contactName,
  onPhotoDeleted
}) => {
  const [photos, setPhotos] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<MediaFile | null>(null);
  const [filter, setFilter] = useState<FilterType>('all');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');
  const [dateFilter, setDateFilter] = useState<string>('');
  const [deleting, setDeleting] = useState<string | null>(null);

  const loadPhotos = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await getMediaFiles({
        sortBy: 'createdAt',
        sortOrder: sortOrder === 'newest' ? 'desc' : 'asc',
        limit: 100 // Load more photos
      });

      // Filter photos by contact name if provided (using query or name matching)
      let filteredPhotos = response.files;
      
      if (contactName) {
        // Filter photos that contain contact name in filename
        filteredPhotos = filteredPhotos.filter((photo) =>
          photo.name?.toLowerCase().includes(contactName.toLowerCase().replace(/[^a-zA-Z0-9]/g, '_'))
        );
      }

      // Filter by Before/After based on filename
      if (filter !== 'all') {
        filteredPhotos = filteredPhotos.filter((photo) => {
          const name = photo.name?.toLowerCase() || '';
          if (filter === 'before') {
            return name.includes('before');
          } else if (filter === 'after') {
            return name.includes('after');
          }
          return true;
        });
      }

      // Filter by date if provided
      if (dateFilter) {
        const filterDate = new Date(dateFilter);
        filteredPhotos = filteredPhotos.filter((photo) => {
          if (!photo.createdAt) return false;
          const photoDate = new Date(photo.createdAt);
          return (
            photoDate.getFullYear() === filterDate.getFullYear() &&
            photoDate.getMonth() === filterDate.getMonth() &&
            photoDate.getDate() === filterDate.getDate()
          );
        });
      }

      setPhotos(filteredPhotos);
    } catch (err: any) {
      console.error('Error loading photos:', err);
      setError(err.message || 'Failed to load photos');
    } finally {
      setLoading(false);
    }
  }, [contactName, filter, sortOrder, dateFilter]);

  useEffect(() => {
    loadPhotos();
  }, [loadPhotos]);

  const handlePhotoClick = useCallback((photo: MediaFile) => {
    setSelectedPhoto(photo);
  }, []);

  const handleCloseLightbox = useCallback(() => {
    setSelectedPhoto(null);
  }, []);

  const handleDelete = useCallback(
    async (photo: MediaFile) => {
      if (!photo.id && !photo._id) {
        setError('Photo ID not found');
        return;
      }

      const photoId = photo.id || photo._id || '';
      if (!window.confirm('Are you sure you want to delete this photo?')) {
        return;
      }

      setDeleting(photoId);
      try {
        await deleteMediaFile(photoId);
        setPhotos((prev) => prev.filter((p) => (p.id || p._id) !== photoId));
        if (onPhotoDeleted) {
          onPhotoDeleted();
        }
        if (selectedPhoto && (selectedPhoto.id || selectedPhoto._id) === photoId) {
          setSelectedPhoto(null);
        }
      } catch (err: any) {
        console.error('Error deleting photo:', err);
        setError(err.message || 'Failed to delete photo');
      } finally {
        setDeleting(null);
      }
    },
    [selectedPhoto, onPhotoDeleted]
  );

  const handleShare = useCallback((photo: MediaFile) => {
    if (photo.url) {
      // Copy URL to clipboard
      navigator.clipboard.writeText(photo.url).then(() => {
        alert('Photo URL copied to clipboard!');
      });
    } else {
      alert('Photo URL not available');
    }
  }, []);

  const getPhotoType = (photo: MediaFile): 'before' | 'after' | 'unknown' => {
    const name = photo.name?.toLowerCase() || '';
    if (name.includes('before')) return 'before';
    if (name.includes('after')) return 'after';
    return 'unknown';
  };

  const formatDate = (dateString?: string): string => {
    if (!dateString) return 'Unknown date';
    try {
      return format(new Date(dateString), 'MMM d, yyyy');
    } catch {
      return 'Unknown date';
    }
  };

  if (loading && photos.length === 0) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      {/* Filters */}
      <Stack spacing={2} sx={{ mb: 3 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ xs: 'stretch', sm: 'center' }}>
          <ToggleButtonGroup
            value={filter}
            exclusive
            onChange={(_, value) => {
              if (value !== null) {
                setFilter(value);
              }
            }}
            size="small"
          >
            <ToggleButton value="all">All</ToggleButton>
            <ToggleButton value="before">Before</ToggleButton>
            <ToggleButton value="after">After</ToggleButton>
          </ToggleButtonGroup>

          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Sort</InputLabel>
            <Select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as SortOrder)}
              label="Sort"
            >
              <MenuItem value="newest">Newest First</MenuItem>
              <MenuItem value="oldest">Oldest First</MenuItem>
            </Select>
          </FormControl>

          <TextField
            type="date"
            label="Filter by Date"
            size="small"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            InputLabelProps={{ shrink: true }}
            sx={{ minWidth: 180 }}
          />
        </Stack>

        {contactName && (
          <Typography variant="body2" color="text.secondary">
            Showing photos for: <strong>{contactName}</strong>
          </Typography>
        )}
      </Stack>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Photo Grid */}
      {photos.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 6 }}>
          <ImageIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
          <Typography variant="h6" color="text.secondary">
            No photos found
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {filter !== 'all' || dateFilter
              ? 'Try adjusting your filters'
              : 'Upload photos to get started'}
          </Typography>
        </Box>
      ) : (
        <Grid container spacing={2}>
          {photos.map((photo) => {
            const photoId = photo.id || photo._id || '';
            const photoType = getPhotoType(photo);
            const isDeleting = deleting === photoId;

            return (
              <Grid item xs={6} sm={4} md={3} key={photoId}>
                <Card
                  sx={{
                    position: 'relative',
                    cursor: 'pointer',
                    '&:hover': {
                      boxShadow: 4
                    },
                    transition: 'box-shadow 0.2s'
                  }}
                  onClick={() => handlePhotoClick(photo)}
                >
                  <CardMedia
                    component="img"
                    image={photo.url || ''}
                    alt={photo.name || 'Photo'}
                    sx={{
                      height: 200,
                      objectFit: 'cover'
                    }}
                  />
                  <CardContent sx={{ p: 1.5 }}>
                    <Stack spacing={1}>
                      {photoType !== 'unknown' && (
                        <Chip
                          label={photoType === 'before' ? 'Before' : 'After'}
                          size="small"
                          color={photoType === 'before' ? 'warning' : 'success'}
                          sx={{ width: 'fit-content' }}
                        />
                      )}
                      <Typography variant="caption" color="text.secondary" noWrap>
                        {formatDate(photo.createdAt)}
                      </Typography>
                      {photo.name && (
                        <Typography variant="caption" color="text.secondary" noWrap title={photo.name}>
                          {photo.name.length > 30 ? photo.name.substring(0, 30) + '...' : photo.name}
                        </Typography>
                      )}
                    </Stack>
                  </CardContent>
                  <Box
                    sx={{
                      position: 'absolute',
                      top: 8,
                      right: 8,
                      display: 'flex',
                      gap: 0.5
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <IconButton
                      size="small"
                      onClick={() => handleShare(photo)}
                      sx={{
                        bgcolor: 'background.paper',
                        '&:hover': { bgcolor: 'background.paper' }
                      }}
                    >
                      <ShareIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => handleDelete(photo)}
                      disabled={isDeleting}
                      sx={{
                        bgcolor: 'background.paper',
                        '&:hover': { bgcolor: 'error.light', color: 'error.contrastText' }
                      }}
                    >
                      {isDeleting ? (
                        <CircularProgress size={16} />
                      ) : (
                        <DeleteIcon fontSize="small" />
                      )}
                    </IconButton>
                  </Box>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      {/* Lightbox Dialog */}
      <Dialog
        open={Boolean(selectedPhoto)}
        onClose={handleCloseLightbox}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: 'rgba(0, 0, 0, 0.95)',
            maxHeight: '90vh'
          }
        }}
      >
        {selectedPhoto && (
          <>
            <Box sx={{ position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center', p: 2 }}>
              <IconButton
                onClick={handleCloseLightbox}
                sx={{
                  position: 'absolute',
                  top: 8,
                  right: 8,
                  color: 'common.white',
                  bgcolor: 'rgba(0, 0, 0, 0.5)',
                  '&:hover': { bgcolor: 'rgba(0, 0, 0, 0.7)' }
                }}
              >
                <CloseIcon />
              </IconButton>
              <Box
                component="img"
                src={selectedPhoto.url || ''}
                alt={selectedPhoto.name || 'Photo'}
                sx={{
                  maxWidth: '100%',
                  maxHeight: '80vh',
                  objectFit: 'contain'
                }}
              />
            </Box>
            <Box sx={{ p: 2, bgcolor: 'background.paper' }}>
              <Stack direction="row" spacing={2} justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography variant="h6">{selectedPhoto.name || 'Untitled'}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {formatDate(selectedPhoto.createdAt)}
                  </Typography>
                  {getPhotoType(selectedPhoto) !== 'unknown' && (
                    <Chip
                      label={getPhotoType(selectedPhoto) === 'before' ? 'Before' : 'After'}
                      size="small"
                      color={getPhotoType(selectedPhoto) === 'before' ? 'warning' : 'success'}
                      sx={{ mt: 1 }}
                    />
                  )}
                </Box>
                <Stack direction="row" spacing={1}>
                  <IconButton onClick={() => handleShare(selectedPhoto)} color="primary">
                    <ShareIcon />
                  </IconButton>
                  <IconButton
                    onClick={() => handleDelete(selectedPhoto)}
                    disabled={deleting === (selectedPhoto.id || selectedPhoto._id)}
                    color="error"
                  >
                    {deleting === (selectedPhoto.id || selectedPhoto._id) ? (
                      <CircularProgress size={24} />
                    ) : (
                      <DeleteIcon />
                    )}
                  </IconButton>
                </Stack>
              </Stack>
            </Box>
          </>
        )}
      </Dialog>
    </Box>
  );
};

export default PhotoGallery;





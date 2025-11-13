import React, { useState, useCallback, useRef } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Alert,
  CircularProgress,
  LinearProgress,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Stack,
  Paper,
  IconButton,
  Chip
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DeleteIcon from '@mui/icons-material/Delete';
import ImageIcon from '@mui/icons-material/Image';
import { uploadMediaFile, UploadMediaFileResponse } from '@/services/staff-api.service';

interface PendingFile {
  id: string;
  file: File;
  preview: string;
  isBefore: boolean;
  caption: string;
  uploading: boolean;
  progress: number;
  error?: string;
  uploadedFile?: UploadMediaFileResponse;
}

interface PhotoUploadModalProps {
  open: boolean;
  onClose: () => void;
  onUploadComplete?: () => void;
  contactId?: string;
  contactName?: string;
  appointmentId?: string;
}

const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25 MB
const ACCEPTED_FILE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];

const PhotoUploadModal: React.FC<PhotoUploadModalProps> = ({
  open,
  onClose,
  onUploadComplete,
  contactId,
  contactName,
  appointmentId
}) => {
  const [pendingFiles, setPendingFiles] = useState<PendingFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = (file: File): string | null => {
    if (file.size > MAX_FILE_SIZE) {
      return `File size exceeds 25 MB limit. File size: ${(file.size / 1024 / 1024).toFixed(2)} MB`;
    }
    if (!ACCEPTED_FILE_TYPES.includes(file.type)) {
      return `Invalid file type. Only image files (JPEG, PNG, GIF, WebP) are allowed.`;
    }
    return null;
  };

  const createPreview = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const addFiles = useCallback(async (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    const newFiles: PendingFile[] = [];

    for (const file of fileArray) {
      const validationError = validateFile(file);
      if (validationError) {
        setError(validationError);
        continue;
      }

      try {
        const preview = await createPreview(file);
        newFiles.push({
          id: `${Date.now()}-${Math.random()}`,
          file,
          preview,
          isBefore: false,
          caption: '',
          uploading: false,
          progress: 0
        });
      } catch (err) {
        console.error('Error creating preview:', err);
        setError('Failed to create preview for file: ' + file.name);
      }
    }

    if (newFiles.length > 0) {
      setPendingFiles((prev) => [...prev, ...newFiles]);
      setError(null);
    }
  }, []);

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      const files = e.dataTransfer.files;
      if (files.length > 0) {
        addFiles(files);
      }
    },
    [addFiles]
  );

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files && files.length > 0) {
        addFiles(files);
      }
      // Reset input so same file can be selected again
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    },
    [addFiles]
  );

  const removeFile = useCallback((id: string) => {
    setPendingFiles((prev) => prev.filter((f) => f.id !== id));
  }, []);

  const updateFileProperty = useCallback((id: string, updates: Partial<PendingFile>) => {
    setPendingFiles((prev) =>
      prev.map((f) => (f.id === id ? { ...f, ...updates } : f))
    );
  }, []);

  const uploadFile = useCallback(async (pendingFile: PendingFile): Promise<void> => {
    updateFileProperty(pendingFile.id, { uploading: true, progress: 0, error: undefined });

    try {
      // Generate a meaningful file name
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const contactPrefix = contactName ? `${contactName.replace(/[^a-zA-Z0-9]/g, '_')}_` : '';
      const beforeAfterPrefix = pendingFile.isBefore ? 'before_' : 'after_';
      const fileName = `${contactPrefix}${beforeAfterPrefix}${timestamp}_${pendingFile.file.name}`;

      const result = await uploadMediaFile(pendingFile.file, {
        name: fileName,
        // Optionally associate with contact/pet using parentId if folders are used
      });

      updateFileProperty(pendingFile.id, {
        uploading: false,
        progress: 100,
        uploadedFile: result
      });
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to upload file';
      updateFileProperty(pendingFile.id, {
        uploading: false,
        error: errorMessage
      });
      throw err;
    }
  }, [contactName, updateFileProperty]);

  const handleUpload = useCallback(async () => {
    if (pendingFiles.length === 0) {
      setError('Please select at least one file to upload');
      return;
    }

    setUploading(true);
    setError(null);
    setSuccess(false);

    try {
      // Upload files sequentially to avoid overwhelming the server
      for (const pendingFile of pendingFiles) {
        if (!pendingFile.uploadedFile) {
          await uploadFile(pendingFile);
        }
      }

      setSuccess(true);
      
      // Call callback to refresh gallery or update UI
      if (onUploadComplete) {
        onUploadComplete();
      }

      // Auto-close after 2 seconds
      setTimeout(() => {
        handleClose();
      }, 2000);
    } catch (err: any) {
      console.error('Error uploading files:', err);
      setError(err.message || 'Failed to upload one or more files. Please try again.');
    } finally {
      setUploading(false);
    }
  }, [pendingFiles, uploadFile, onUploadComplete]);

  const handleClose = useCallback(() => {
    // Don't close if uploading
    if (uploading) {
      return;
    }

    // Reset state
    setPendingFiles([]);
    setIsDragging(false);
    setError(null);
    setSuccess(false);
    setUploading(false);
    onClose();
  }, [uploading, onClose]);

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  const allUploaded = pendingFiles.length > 0 && pendingFiles.every((f) => f.uploadedFile);
  const hasUploadErrors = pendingFiles.some((f) => f.error);

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="md"
      aria-labelledby="photo-upload-title"
    >
      <DialogTitle
        id="photo-upload-title"
        sx={{
          bgcolor: (theme) => theme.palette.primary.main,
          color: (theme) => theme.palette.primary.contrastText
        }}
      >
        <Typography variant="h6">Upload Photos</Typography>
        {contactName && (
          <Typography variant="body2" sx={{ opacity: 0.9, mt: 0.5 }}>
            {contactName}
          </Typography>
        )}
      </DialogTitle>

      <DialogContent sx={{ pt: 3 }}>
        {error && !hasUploadErrors && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            Photos uploaded successfully!
          </Alert>
        )}

        {/* Drag and Drop Zone */}
        <Paper
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          sx={{
            p: 4,
            border: (theme) =>
              `2px dashed ${isDragging ? theme.palette.primary.main : theme.palette.divider}`,
            borderRadius: 2,
            bgcolor: isDragging ? 'action.hover' : 'background.paper',
            textAlign: 'center',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            mb: 3
          }}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED_FILE_TYPES.join(',')}
            multiple
            style={{ display: 'none' }}
            onChange={handleFileSelect}
          />
          <CloudUploadIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" gutterBottom>
            {isDragging ? 'Drop files here' : 'Drag and drop photos here'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            or click to browse
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
            Supported formats: JPEG, PNG, GIF, WebP (max 25 MB per file)
          </Typography>
        </Paper>

        {/* File List */}
        {pendingFiles.length > 0 && (
          <Stack spacing={2}>
            <Typography variant="subtitle1" fontWeight={600}>
              Selected Photos ({pendingFiles.length})
            </Typography>
            {pendingFiles.map((pendingFile) => (
              <Paper key={pendingFile.id} sx={{ p: 2, border: '1px solid', borderColor: 'divider' }}>
                <Stack spacing={2}>
                  <Stack direction="row" spacing={2}>
                    {/* Preview */}
                    <Box
                      sx={{
                        width: 120,
                        height: 120,
                        borderRadius: 1,
                        overflow: 'hidden',
                        bgcolor: 'grey.100',
                        flexShrink: 0
                      }}
                    >
                      <img
                        src={pendingFile.preview}
                        alt={pendingFile.file.name}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover'
                        }}
                      />
                    </Box>

                    {/* File Info and Controls */}
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Stack spacing={1.5}>
                        <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between">
                          <Typography variant="body2" fontWeight={500} noWrap>
                            {pendingFile.file.name}
                          </Typography>
                          <IconButton
                            size="small"
                            onClick={() => removeFile(pendingFile.id)}
                            disabled={pendingFile.uploading || uploading}
                            color="error"
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Stack>

                        <Typography variant="caption" color="text.secondary">
                          {formatFileSize(pendingFile.file.size)}
                        </Typography>

                        {/* Before/After Toggle */}
                        <ToggleButtonGroup
                          value={pendingFile.isBefore ? 'before' : 'after'}
                          exclusive
                          onChange={(_, value) => {
                            if (value !== null) {
                              updateFileProperty(pendingFile.id, {
                                isBefore: value === 'before'
                              });
                            }
                          }}
                          size="small"
                          disabled={pendingFile.uploading || uploading}
                        >
                          <ToggleButton value="before">Before</ToggleButton>
                          <ToggleButton value="after">After</ToggleButton>
                        </ToggleButtonGroup>

                        {/* Caption */}
                        <TextField
                          fullWidth
                          size="small"
                          label="Caption (optional)"
                          value={pendingFile.caption}
                          onChange={(e) =>
                            updateFileProperty(pendingFile.id, { caption: e.target.value })
                          }
                          disabled={pendingFile.uploading || uploading}
                          placeholder="Add a caption or notes..."
                        />

                        {/* Upload Progress */}
                        {pendingFile.uploading && (
                          <Box>
                            <LinearProgress
                              variant={pendingFile.progress > 0 ? 'determinate' : 'indeterminate'}
                              value={pendingFile.progress}
                              sx={{ mb: 0.5 }}
                            />
                            <Typography variant="caption" color="text.secondary">
                              Uploading...
                            </Typography>
                          </Box>
                        )}

                        {/* Upload Status */}
                        {pendingFile.uploadedFile && (
                          <Chip
                            icon={<ImageIcon />}
                            label="Uploaded"
                            color="success"
                            size="small"
                          />
                        )}

                        {/* Error */}
                        {pendingFile.error && (
                          <Alert severity="error" sx={{ py: 0.5 }}>
                            {pendingFile.error}
                          </Alert>
                        )}
                      </Stack>
                    </Box>
                  </Stack>
                </Stack>
              </Paper>
            ))}
          </Stack>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={handleClose} color="inherit" disabled={uploading}>
          {allUploaded ? 'Close' : 'Cancel'}
        </Button>
        {pendingFiles.length > 0 && !allUploaded && (
          <Button
            onClick={handleUpload}
            variant="contained"
            color="primary"
            disabled={uploading || pendingFiles.some((f) => f.uploading)}
            startIcon={uploading ? <CircularProgress size={20} /> : <CloudUploadIcon />}
          >
            {uploading ? 'Uploading...' : `Upload ${pendingFiles.length} Photo${pendingFiles.length > 1 ? 's' : ''}`}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default PhotoUploadModal;





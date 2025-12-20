import React, { useEffect, useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  Box,
  CircularProgress,
  Alert
} from '@mui/material';
import { createContactNote } from '@/services/staff-api.service';

interface AddNoteModalProps {
  open: boolean;
  onClose: () => void;
  contactId?: string;
  contactName?: string;
  onNoteAdded?: () => void;
  initialText?: string;
}

const AddNoteModal: React.FC<AddNoteModalProps> = ({
  open,
  onClose,
  contactId,
  contactName,
  onNoteAdded,
  initialText
}) => {
  const [noteText, setNoteText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (open) {
      setNoteText(initialText ?? '');
    }
    // Only re-seed when opening changes or initial text changes.
  }, [open, initialText]);

  const handleNoteChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setNoteText(event.target.value);
  };

  const handleSubmit = async () => {
    if (!contactId || !noteText.trim()) {
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      await createContactNote(contactId, noteText.trim());
      setSuccess(true);
      setNoteText('');
      
      // Call the onNoteAdded callback to refresh notes list
      if (onNoteAdded) {
        onNoteAdded();
      }
      
      // Auto-close after successful submission
      setTimeout(() => {
        onClose();
        setSuccess(false);
      }, 1500);
    } catch (err: any) {
      console.error('Error adding note:', err);
      let message = 'Failed to add note';
      
      if (err.response && err.response.data && err.response.data.message) {
        message = err.response.data.message;
      } else if (err.message) {
        message = err.message;
      }
      
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    // Reset state when modal closes
    setNoteText('');
    setError(null);
    setSuccess(false);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="sm"
      aria-labelledby="add-note-title"
    >
      <DialogTitle
        id="add-note-title"
        sx={{
          bgcolor: (theme) => theme.palette.primary.main,
          color: (theme) => theme.palette.primary.contrastText
        }}
      >
        <Typography variant="h6">
          {contactName ? `Add Note for ${contactName}` : 'Add Contact Note'}
        </Typography>
      </DialogTitle>

      <DialogContent sx={{ bgcolor: 'white', pt: 2 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        
        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            Note added successfully!
          </Alert>
        )}

        <TextField
          autoFocus
          margin="dense"
          id="note"
          label="Note"
          type="text"
          fullWidth
          multiline
          rows={4}
          value={noteText}
          onChange={handleNoteChange}
          disabled={loading}
          sx={{ mt: 1 }}
        />
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button 
          onClick={handleClose} 
          color="inherit" 
          disabled={loading}
        >
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          color="primary"
          disabled={loading || !noteText.trim()}
          startIcon={loading ? <CircularProgress size={20} /> : null}
        >
          {loading ? 'Adding...' : 'Add Note'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddNoteModal; 

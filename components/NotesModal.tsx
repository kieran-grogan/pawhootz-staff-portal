import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  CircularProgress,
  Divider,
  Paper,
  IconButton
} from '@mui/material';
import { useTheme, alpha, darken } from '@mui/material/styles';
import { getContactNotes } from '@/services/staff-api.service';
import { format } from 'date-fns';
import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import AddNoteModal from './AddNoteModal';

interface Note {
  id: string;
  body: string;
  userId: string;
  dateAdded: string;
  contactId: string;
}

interface NotesModalProps {
  open: boolean;
  onClose: () => void;
  contactId?: string;
  contactName?: string;
}

const NotesModal: React.FC<NotesModalProps> = ({ 
  open, 
  onClose, 
  contactId,
  contactName
}) => {
  const theme = useTheme();
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [addNoteModalOpen, setAddNoteModalOpen] = useState<boolean>(false);

  // Function to fetch notes
  const fetchNotes = async () => {
    if (!contactId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const data = await getContactNotes(contactId);
      if (data && data.notes) {
        setNotes(data.notes);
      } else {
        setNotes([]);
      }
    } catch (err: any) {
      console.error('Error fetching notes:', err);
      let message = 'Failed to load notes';
      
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

  useEffect(() => {
    // Reset state when modal opens
    if (open && contactId) {
      fetchNotes();
    }
  }, [open, contactId]);

  const handleAddNote = () => {
    setAddNoteModalOpen(true);
  };

  const handleNoteAdded = () => {
    // Refresh notes after a new note is added
    fetchNotes();
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      
      // Check if date is valid
      if (isNaN(date.getTime())) {
        return dateString;
      }
      
      return format(date, 'MMM d, yyyy h:mm a');
    } catch (error) {
      console.error('Error formatting date:', error);
      return dateString;
    }
  };

  return (
    <>
      <Dialog 
        open={open} 
        onClose={onClose} 
        fullWidth 
        maxWidth="sm"
        scroll="paper"
        aria-labelledby="notes-modal-title"
      >
        <DialogTitle id="notes-modal-title" sx={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          background: theme.customGradients.primary || theme.palette.primary.main,
          color: theme.palette.primary.contrastText
        }}>
          <Typography variant="h6">
            {contactName ? `Notes for ${contactName}` : 'Contact Notes'}
          </Typography>
          <Box>
            <IconButton
              onClick={() => fetchNotes()}
              disabled={loading}
              title="Refresh notes"
              sx={{ color: theme.palette.primary.contrastText }}
            >
              <RefreshIcon />
            </IconButton>
            <IconButton
              onClick={handleAddNote}
              disabled={!contactId}
              title="Add note"
              sx={{ color: theme.palette.primary.contrastText }}
            >
              <AddIcon />
            </IconButton>
          </Box>
        </DialogTitle>
        
        <DialogContent dividers>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
              <CircularProgress />
            </Box>
          ) : error ? (
            <Typography color="error" sx={{ my: 2 }}>
              {error}
            </Typography>
          ) : notes.length === 0 ? (
            <Typography sx={{ textAlign: 'center', my: 2, color: 'text.secondary' }}>
              No notes found for this contact.
            </Typography>
          ) : (
            <Box sx={{ maxHeight: '400px', overflow: 'auto' }}>
              {notes.map((note, index) => (
                <Paper 
                  key={note.id || index} 
                  elevation={1} 
                  sx={{ 
                    mb: 2, 
                    p: 2,
                    backgroundColor: theme.palette.background.paper,
                    borderLeft: `4px solid ${theme.palette.primary.main}`
                  }}
                >
                  <Typography variant="body1" sx={{ mb: 1 }}>
                    {note.body}
                  </Typography>
                  <Divider sx={{ my: 1 }} />
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'right' }}>
                    {formatDate(note.dateAdded)}
                  </Typography>
                </Paper>
              ))}
            </Box>
          )}
        </DialogContent>
        
        <DialogActions>
          <Button
            onClick={onClose}
            variant="contained"
            sx={{
              background: theme.customGradients.primary || theme.palette.primary.main,
              '&:hover': {
                background: theme.customGradients.primary
                  ? theme.customGradients.primary
                  : darken(theme.palette.primary.main, 0.15)
              }
            }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add Note Modal */}
      <AddNoteModal
        open={addNoteModalOpen}
        onClose={() => setAddNoteModalOpen(false)}
        contactId={contactId}
        contactName={contactName}
        onNoteAdded={handleNoteAdded}
      />
    </>
  );
};

export default NotesModal; 

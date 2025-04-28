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
import { getContactNotes } from '../services/staff-api.service';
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
          bgcolor: '#003087',
          color: 'white'
        }}>
          <Typography variant="h6">
            {contactName ? `Notes for ${contactName}` : 'Contact Notes'}
          </Typography>
          <Box>
            <IconButton onClick={() => fetchNotes()} disabled={loading} title="Refresh notes" sx={{ color: 'white' }}>
              <RefreshIcon />
            </IconButton>
            <IconButton onClick={handleAddNote} disabled={!contactId} title="Add note" sx={{ color: 'white' }}>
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
                    backgroundColor: 'white',
                    borderLeft: '4px solid #003087'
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
          <Button onClick={onClose} variant="contained" sx={{ bgcolor: '#003087', '&:hover': { bgcolor: '#002266' } }}>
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
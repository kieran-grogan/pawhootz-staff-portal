import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Stack,
  Typography,
  Alert,
  CircularProgress,
  Box,
  Divider
} from '@mui/material';
import { sendEmailToContact, sendSmsToContact } from '@/services/staff-api.service';
import { getLocationId } from '@/services/oauth.service';
import { Z_INDEX } from '@/utils/zIndex';
import { type Stay } from '@/services/staff-api.service';

interface ReportCardModalProps {
  open: boolean;
  onClose: () => void;
  stay: Stay | null;
  contactId?: string;
  contactName?: string;
  petName?: string;
  onReportCardSent?: () => void;
}

const ReportCardModal: React.FC<ReportCardModalProps> = ({
  open,
  onClose,
  stay,
  contactId,
  contactName,
  petName,
  onReportCardSent
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [activities, setActivities] = useState('');
  const [behavior, setBehavior] = useState('');
  const [eating, setEating] = useState('');
  const [notes, setNotes] = useState('');

  const locationId = getLocationId();

  useEffect(() => {
    if (open) {
      setActivities('');
      setBehavior('');
      setEating('');
      setNotes('');
      setError(null);
      setSuccess(false);
    }
  }, [open]);

  const handleClose = () => {
    setError(null);
    setSuccess(false);
    onClose();
  };

  const handleSubmit = async () => {
    if (!locationId || !contactId) {
      setError('Location ID or Contact ID not found.');
      return;
    }

    if (!activities.trim() && !behavior.trim() && !eating.trim() && !notes.trim()) {
      setError('Please fill in at least one field.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const reportCardText = `Report Card for ${petName || 'Pet'}\n\n` +
        `Activities/Play: ${activities || 'N/A'}\n` +
        `Behavior: ${behavior || 'N/A'}\n` +
        `Eating/Drinking: ${eating || 'N/A'}\n` +
        (notes ? `\nSpecial Notes: ${notes}` : '');

      // Send via email (preferred) or SMS
      try {
        await sendEmailToContact(contactId, 'Pet Report Card', reportCardText);
      } catch (emailErr) {
        console.warn('Failed to send email, trying SMS:', emailErr);
        await sendSmsToContact(contactId, reportCardText);
      }

      setSuccess(true);
      if (onReportCardSent) {
        onReportCardSent();
      }

      setTimeout(() => {
        handleClose();
      }, 2000);
    } catch (err: any) {
      console.error('Error sending report card:', err);
      setError(err.message || 'Failed to send report card. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="md"
      aria-labelledby="report-card-modal-title"
      disableEnforceFocus
      disableAutoFocus
      disableRestoreFocus
      sx={{
        zIndex: Z_INDEX.NESTED_MODAL,
        '& .MuiDialog-paper': {
          zIndex: Z_INDEX.NESTED_MODAL
        }
      }}
      slotProps={{
        backdrop: {
          sx: {
            zIndex: Z_INDEX.NESTED_MODAL_BACKDROP,
            pointerEvents: 'auto'
          },
          onClick: handleClose
        }
      }}
    >
      <DialogTitle
        id="report-card-modal-title"
        sx={{
          bgcolor: (theme) => theme.palette.primary.main,
          color: (theme) => theme.palette.primary.contrastText
        }}
      >
        <Typography variant="h6">Create Report Card</Typography>
        {petName && contactName && (
          <Typography variant="body2" sx={{ opacity: 0.9, mt: 0.5 }}>
            {petName} • {contactName}
          </Typography>
        )}
      </DialogTitle>

      <DialogContent sx={{ pt: 3 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            Report card sent successfully!
          </Alert>
        )}

        <Stack spacing={3}>
          <TextField
            label="Activities / Play Summary"
            value={activities}
            onChange={(e) => setActivities(e.target.value)}
            disabled={loading || success}
            multiline
            rows={3}
            fullWidth
            placeholder="Describe the pet's activities and play time..."
          />

          <TextField
            label="Behavior Notes"
            value={behavior}
            onChange={(e) => setBehavior(e.target.value)}
            disabled={loading || success}
            multiline
            rows={3}
            fullWidth
            placeholder="Note any behavioral observations..."
          />

          <TextField
            label="Eating / Drinking Status"
            value={eating}
            onChange={(e) => setEating(e.target.value)}
            disabled={loading || success}
            multiline
            rows={2}
            fullWidth
            placeholder="Note eating and drinking patterns..."
          />

          <Divider />

          <TextField
            label="Special Notes (Optional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            disabled={loading || success}
            multiline
            rows={3}
            fullWidth
            placeholder="Any additional notes or observations..."
          />
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={handleClose} color="inherit" disabled={loading || success}>
          {success ? 'Close' : 'Cancel'}
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          color="primary"
          disabled={loading || success}
          startIcon={loading ? <CircularProgress size={20} /> : null}
        >
          {loading ? 'Sending...' : success ? 'Sent!' : 'Send Report Card'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ReportCardModal;


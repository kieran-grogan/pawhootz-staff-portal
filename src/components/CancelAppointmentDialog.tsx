import React, { useState } from 'react';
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
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  Checkbox,
  FormControlLabel,
  Paper
} from '@mui/material';
import WarningIcon from '@mui/icons-material/Warning';
import { format } from 'date-fns';
import { cancelAppointment, CancelAppointmentOptions } from '@/services/staff-api.service';

interface CancelAppointmentDialogProps {
  open: boolean;
  onClose: () => void;
  appointmentId: string;
  appointmentTitle?: string;
  customerName?: string;
  appointmentDate?: Date | number | string;
  onAppointmentCancelled?: () => void;
  isRecurring?: boolean;
}

const CANCEL_REASONS = [
  'Customer Request',
  'Personal Conflict',
  'Illness',
  'Weather',
  'Staff Conflict',
  'Double Booking',
  'Other'
];

const CancelAppointmentDialog: React.FC<CancelAppointmentDialogProps> = ({
  open,
  onClose,
  appointmentId,
  appointmentTitle,
  customerName,
  appointmentDate,
  onAppointmentCancelled,
  isRecurring = false
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reason, setReason] = useState<string>('');
  const [customReason, setCustomReason] = useState<string>('');
  const [sendNotification, setSendNotification] = useState(true);
  const [recurringOption, setRecurringOption] = useState<'this' | 'all' | 'following'>('this');

  const formatDate = (date?: Date | number | string): string => {
    if (!date) return 'Unknown date';
    try {
      const dateObj = date instanceof Date ? date : typeof date === 'number' ? new Date(date) : new Date(date);
      return format(dateObj, 'EEEE, MMMM d, yyyy h:mm a');
    } catch {
      return 'Unknown date';
    }
  };

  const isWithin24Hours = (date?: Date | number | string): boolean => {
    if (!date) return false;
    try {
      const dateObj = date instanceof Date ? date : typeof date === 'number' ? new Date(date) : new Date(date);
      const now = new Date();
      const diffMs = dateObj.getTime() - now.getTime();
      const diffHours = diffMs / (1000 * 60 * 60);
      return diffHours > 0 && diffHours <= 24;
    } catch {
      return false;
    }
  };

  const handleCancel = async () => {
    if (!reason && !customReason.trim()) {
      setError('Please provide a cancellation reason');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const options: CancelAppointmentOptions = {
        eventId: appointmentId
      };

      // Handle recurring appointment options
      if (isRecurring) {
        if (recurringOption === 'all') {
          options.all = true;
        } else if (recurringOption === 'following') {
          options.following = true;
        }
      }

      await cancelAppointment(options);

      // Call callback to refresh appointments list
      if (onAppointmentCancelled) {
        onAppointmentCancelled();
      }

      // Close dialog
      handleClose();
    } catch (err: any) {
      console.error('Error canceling appointment:', err);
      setError(err.message || 'Failed to cancel appointment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    // Reset form state
    setReason('');
    setCustomReason('');
    setSendNotification(true);
    setRecurringOption('this');
    setError(null);
    onClose();
  };

  const selectedReason = reason === 'Other' ? customReason.trim() : reason;
  const within24Hours = isWithin24Hours(appointmentDate);

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      aria-labelledby="cancel-appointment-title"
    >
      <DialogTitle
        id="cancel-appointment-title"
        sx={{
          bgcolor: (theme) => theme.palette.error.main,
          color: (theme) => theme.palette.error.contrastText
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <WarningIcon />
          <Typography variant="h6">Cancel Appointment</Typography>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ pt: 3 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {within24Hours && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            This appointment is within 24 hours. Cancellation may be subject to fees per your policy.
          </Alert>
        )}

        <Paper sx={{ p: 2, mb: 3, bgcolor: 'action.selected' }}>
          <Typography variant="subtitle2" color="text.secondary" gutterBottom>
            APPOINTMENT DETAILS
          </Typography>
          {customerName && (
            <Typography variant="body1" fontWeight={500} gutterBottom>
              Customer: {customerName}
            </Typography>
          )}
          {appointmentTitle && (
            <Typography variant="body1" fontWeight={500} gutterBottom>
              Title: {appointmentTitle}
            </Typography>
          )}
          <Typography variant="body2" color="text.secondary">
            Date & Time: {formatDate(appointmentDate)}
          </Typography>
        </Paper>

        <FormControl fullWidth required sx={{ mb: 2 }}>
          <InputLabel>Cancellation Reason</InputLabel>
          <Select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            label="Cancellation Reason"
            disabled={loading}
          >
            {CANCEL_REASONS.map((r) => (
              <MenuItem key={r} value={r}>
                {r}
              </MenuItem>
            ))}
          </Select>
          {!reason && (
            <FormHelperText>Please select a reason for cancellation</FormHelperText>
          )}
        </FormControl>

        {reason === 'Other' && (
          <TextField
            fullWidth
            label="Custom Reason"
            value={customReason}
            onChange={(e) => setCustomReason(e.target.value)}
            multiline
            rows={2}
            disabled={loading}
            sx={{ mb: 2 }}
            required
          />
        )}

        {isRecurring && (
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Recurring Appointment</InputLabel>
            <Select
              value={recurringOption}
              onChange={(e) => setRecurringOption(e.target.value as 'this' | 'all' | 'following')}
              label="Recurring Appointment"
              disabled={loading}
            >
              <MenuItem value="this">Cancel this appointment only</MenuItem>
              <MenuItem value="following">Cancel this and all following</MenuItem>
              <MenuItem value="all">Cancel all appointments in series</MenuItem>
            </Select>
            <FormHelperText>
              Choose how to handle this recurring appointment
            </FormHelperText>
          </FormControl>
        )}

        <FormControlLabel
          control={
            <Checkbox
              checked={sendNotification}
              onChange={(e) => setSendNotification(e.target.checked)}
              disabled={loading}
            />
          }
          label="Send cancellation notification to customer"
          sx={{ mb: 1 }}
        />

        <Typography variant="body2" color="text.secondary">
          This action cannot be undone. The appointment will be permanently removed from the calendar.
        </Typography>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={handleClose} color="inherit" disabled={loading}>
          Keep Appointment
        </Button>
        <Button
          onClick={handleCancel}
          variant="contained"
          color="error"
          disabled={loading || !selectedReason}
          startIcon={loading ? <CircularProgress size={20} /> : <WarningIcon />}
        >
          {loading ? 'Canceling...' : 'Cancel Appointment'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CancelAppointmentDialog;





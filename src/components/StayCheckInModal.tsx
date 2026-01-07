import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Stack,
  Typography,
  Alert,
  CircularProgress,
  Box
} from '@mui/material';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { createStay, checkInStay, type CreateStayData } from '@/services/staff-api.service';
import { getLocationId } from '@/services/oauth.service';
import { Z_INDEX } from '@/utils/zIndex';

interface StayCheckInModalProps {
  open: boolean;
  onClose: () => void;
  appointmentId?: string;
  contactId: string;
  petId: string;
  petName?: string;
  contactName?: string;
  onStayCreated?: () => void;
}

const StayCheckInModal: React.FC<StayCheckInModalProps> = ({
  open,
  onClose,
  appointmentId,
  contactId,
  petId,
  petName,
  contactName,
  onStayCreated
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stayType, setStayType] = useState<'Boarding' | 'Daycare'>('Boarding');
  const [checkInTime, setCheckInTime] = useState<Date>(new Date());
  const [checkOutTime, setCheckOutTime] = useState<Date | null>(null);
  const [notes, setNotes] = useState('');

  const locationId = getLocationId();

  useEffect(() => {
    if (open) {
      setStayType('Boarding');
      setCheckInTime(new Date());
      setCheckOutTime(null);
      setNotes('');
      setError(null);
    }
  }, [open]);

  const handleClose = () => {
    setError(null);
    onClose();
  };

  const handleSubmit = async () => {
    if (!locationId) {
      setError('Location ID not found. Please log in again.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const stayData: CreateStayData = {
        type: stayType,
        contactId,
        petId,
        appointmentId,
        checkInDateTime: checkInTime.getTime(),
        checkOutDateTime: checkOutTime ? checkOutTime.getTime() : undefined,
        notes: notes.trim() || undefined
      };

      const response = await createStay(stayData, locationId);
      const stayId = response.record.id;

      // Check in the stay immediately
      await checkInStay(stayId, checkInTime, locationId);

      if (onStayCreated) {
        onStayCreated();
      }

      handleClose();
    } catch (err: any) {
      console.error('Error creating/checking in stay:', err);
      setError(err.message || 'Failed to create and check in stay. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="sm"
      aria-labelledby="stay-checkin-modal-title"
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
        id="stay-checkin-modal-title"
        sx={{
          bgcolor: (theme) => theme.palette.primary.main,
          color: (theme) => theme.palette.primary.contrastText
        }}
      >
        <Typography variant="h6">Check In Stay</Typography>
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

        <Stack spacing={3}>
          <FormControl fullWidth>
            <InputLabel id="stay-type-label">Stay Type</InputLabel>
            <Select
              labelId="stay-type-label"
              value={stayType}
              onChange={(e) => setStayType(e.target.value as 'Boarding' | 'Daycare')}
              label="Stay Type"
              disabled={loading}
              MenuProps={{
                PaperProps: {
                  sx: {
                    zIndex: Z_INDEX.NESTED_MODAL + 100
                  }
                }
              }}
            >
              <MenuItem value="Boarding">Boarding</MenuItem>
              <MenuItem value="Daycare">Daycare</MenuItem>
            </Select>
          </FormControl>

          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <DateTimePicker
              label="Check-In Time"
              value={checkInTime}
              onChange={(newValue) => {
                if (newValue) {
                  setCheckInTime(newValue);
                }
              }}
              disabled={loading}
              slotProps={{
                textField: {
                  fullWidth: true
                }
              }}
            />

            <DateTimePicker
              label="Expected Check-Out Time (Optional)"
              value={checkOutTime}
              onChange={(newValue) => {
                setCheckOutTime(newValue);
              }}
              disabled={loading}
              slotProps={{
                textField: {
                  fullWidth: true
                }
              }}
            />
          </LocalizationProvider>

          <TextField
            label="Notes (Optional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            disabled={loading}
            multiline
            rows={3}
            fullWidth
          />
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={handleClose} color="inherit" disabled={loading}>
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          color="primary"
          disabled={loading}
          startIcon={loading ? <CircularProgress size={20} /> : null}
        >
          {loading ? 'Checking In...' : 'Check In'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default StayCheckInModal;


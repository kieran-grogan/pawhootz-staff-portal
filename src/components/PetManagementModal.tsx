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
  FormControlLabel,
  Switch,
  Stack,
  Typography,
  Alert,
  CircularProgress,
  Box
} from '@mui/material';
import { updatePetRecord, type Pet } from '@/services/staff-api.service';
import { getLocationId } from '@/services/oauth.service';
import { Z_INDEX } from '@/utils/zIndex';

interface PetManagementModalProps {
  open: boolean;
  onClose: () => void;
  pet: Pet;
  onPetUpdated?: () => void;
}

const PetManagementModal: React.FC<PetManagementModalProps> = ({
  open,
  onClose,
  pet,
  onPetUpdated
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Form state
  const [roomTier, setRoomTier] = useState<'Standard' | 'Suite' | 'Deluxe Suite' | 'KK' | ''>('');
  const [privatePlay, setPrivatePlay] = useState(false);
  const [trainingTier, setTrainingTier] = useState<'Unassigned' | 'Beginner' | 'Intermediate' | 'Advanced' | ''>('');

  const locationId = getLocationId();

  // Initialize form from pet data
  useEffect(() => {
    if (open && pet) {
      setRoomTier(pet.roomTierAssigned || '');
      setPrivatePlay(pet.privatePlayRequired || false);
      setTrainingTier(pet.trainingTier || '');
      setError(null);
      setSuccess(false);
    }
  }, [open, pet]);

  const canAssignTrainingTier = pet.orientationCompleted || pet.consultationCompleted;

  const handleClose = () => {
    setError(null);
    setSuccess(false);
    onClose();
  };

  const handleSubmit = async () => {
    if (!locationId) {
      setError('Location ID not found. Please log in again.');
      return;
    }

    if (trainingTier && !canAssignTrainingTier) {
      setError('Training tier can only be assigned after orientation or consultation is completed.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Build update data - map internal names to API field names
      const updateData: Record<string, unknown> = {};

      if (roomTier) {
        // Map to API field name (may need adjustment based on actual schema)
        updateData.roomTierAssigned = roomTier;
        updateData.room_tier_assigned = roomTier;
      }

      if (privatePlay !== pet.privatePlayRequired) {
        updateData.privatePlayRequired = privatePlay;
        updateData.private_play_required = privatePlay ? 'yes' : 'no';
      }

      if (trainingTier && canAssignTrainingTier) {
        updateData.trainingTier = trainingTier;
        updateData.training_tier = trainingTier;
      }

      await updatePetRecord(pet.id, updateData, locationId);

      setSuccess(true);
      if (onPetUpdated) {
        onPetUpdated();
      }

      // Auto-close after 1.5 seconds
      setTimeout(() => {
        handleClose();
      }, 1500);
    } catch (err: any) {
      console.error('Error updating pet management fields:', err);
      setError(err.message || 'Failed to update pet. Please try again.');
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
      aria-labelledby="pet-management-modal-title"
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
        id="pet-management-modal-title"
        sx={{
          bgcolor: (theme) => theme.palette.primary.main,
          color: (theme) => theme.palette.primary.contrastText
        }}
      >
        <Typography variant="h6">Manage Pet Settings</Typography>
        {pet.name && (
          <Typography variant="body2" sx={{ opacity: 0.9, mt: 0.5 }}>
            {pet.name}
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
            Pet settings updated successfully!
          </Alert>
        )}

        <Stack spacing={3}>
          <FormControl fullWidth>
            <InputLabel id="room-tier-label">Room Tier Assigned</InputLabel>
            <Select
              labelId="room-tier-label"
              value={roomTier}
              onChange={(e) => setRoomTier(e.target.value as typeof roomTier)}
              label="Room Tier Assigned"
              disabled={loading}
              MenuProps={{
                PaperProps: {
                  sx: {
                    zIndex: Z_INDEX.NESTED_MODAL + 100
                  }
                }
              }}
            >
              <MenuItem value="">
                <em>Not assigned</em>
              </MenuItem>
              <MenuItem value="Standard">Standard</MenuItem>
              <MenuItem value="Suite">Suite</MenuItem>
              <MenuItem value="Deluxe Suite">Deluxe Suite</MenuItem>
              <MenuItem value="KK">KK (Luxury)</MenuItem>
            </Select>
          </FormControl>

          <FormControlLabel
            control={
              <Switch
                checked={privatePlay}
                onChange={(e) => setPrivatePlay(e.target.checked)}
                disabled={loading}
              />
            }
            label="Private Play Required"
          />

          <FormControl fullWidth>
            <InputLabel id="training-tier-label">Training Tier</InputLabel>
            <Select
              labelId="training-tier-label"
              value={trainingTier}
              onChange={(e) => setTrainingTier(e.target.value as typeof trainingTier)}
              label="Training Tier"
              disabled={loading || !canAssignTrainingTier}
              MenuProps={{
                PaperProps: {
                  sx: {
                    zIndex: Z_INDEX.NESTED_MODAL + 100
                  }
                }
              }}
            >
              <MenuItem value="">
                <em>Unassigned</em>
              </MenuItem>
              <MenuItem value="Beginner">Beginner</MenuItem>
              <MenuItem value="Intermediate">Intermediate</MenuItem>
              <MenuItem value="Advanced">Advanced</MenuItem>
            </Select>
            {!canAssignTrainingTier && (
              <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
                Training tier can only be assigned after orientation or consultation is completed.
              </Typography>
            )}
          </FormControl>

          {!pet.orientationCompleted && !pet.consultationCompleted && (
            <Alert severity="info">
              <Typography variant="body2">
                <strong>Orientation/Consultation Required:</strong> This pet must complete an orientation or consultation before a training tier can be assigned.
              </Typography>
            </Alert>
          )}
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
          disabled={loading || success}
          startIcon={loading ? <CircularProgress size={20} /> : null}
        >
          {loading ? 'Saving...' : success ? 'Saved!' : 'Update Pet'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default PetManagementModal;


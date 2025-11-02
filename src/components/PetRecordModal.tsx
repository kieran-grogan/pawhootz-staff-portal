import React, { useState, useEffect } from 'react';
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
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  FormHelperText,
  Stack
} from '@mui/material';
import {
  createPetRecord,
  updatePetRecord,
  createPetAssociation,
  PetRecordData,
  CreatePetRecordResponse
} from '@/services/staff-api.service';
import { getLocationId } from '@/services/oauth.service';
import config from '@/config';
import { Z_INDEX } from '@/utils/zIndex';

interface PetRecordModalProps {
  open: boolean;
  onClose: () => void;
  contactId?: string; // Required for create mode
  contactName?: string;
  petRecordId?: string; // If provided, edit mode; otherwise, create mode
  initialData?: PetRecordData; // Pre-fill data for edit mode
  onPetSaved?: () => void; // Callback after successful save
}

const PetRecordModal: React.FC<PetRecordModalProps> = ({
  open,
  onClose,
  contactId,
  contactName,
  petRecordId,
  initialData,
  onPetSaved
}) => {
  const isEditMode = Boolean(petRecordId);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Form fields
  const [name, setName] = useState('');
  const [breed, setBreed] = useState('');
  const [size, setSize] = useState<PetRecordData['size'] | ''>('');
  const [hairLength, setHairLength] = useState<PetRecordData['hairLength'] | ''>('');
  const [hairThickness, setHairThickness] = useState<PetRecordData['hairThickness'] | ''>('');
  const [notes, setNotes] = useState('');
  const [boardedPreviously, setBoardedPreviously] = useState<'yes' | 'no' | ''>('');
  const [profilePicture, setProfilePicture] = useState('');

  const locationId = getLocationId();

  // Initialize form data when modal opens or initialData changes
  useEffect(() => {
    if (open) {
      if (isEditMode && initialData) {
        // Edit mode: pre-fill with existing data
        // Map 'pet' (API field) to 'name' (internal field) for display
        // The API returns 'pet' property but we use 'name' internally
        const nameValue = (initialData as any).pet || initialData.name || '';
        setName(nameValue);
        setBreed(initialData.breed || '');
        setSize(initialData.size || '');
        setHairLength(initialData.hairLength || '');
        setHairThickness(initialData.hairThickness || '');
        setNotes(initialData.notes || '');
        setBoardedPreviously(initialData.boardedPreviously || '');
        setProfilePicture(initialData.profilePicture || '');
      } else {
        // Create mode: reset form
        setName('');
        setBreed('');
        setSize('');
        setHairLength('');
        setHairThickness('');
        setNotes('');
        setBoardedPreviously('');
        setProfilePicture('');
      }
      setError(null);
      setSuccess(false);
    }
  }, [open, isEditMode, initialData]);

  const handleClose = () => {
    // Reset form state
    setName('');
    setBreed('');
    setSize('');
    setHairLength('');
    setHairThickness('');
    setNotes('');
    setBoardedPreviously('');
    setProfilePicture('');
    setError(null);
    setSuccess(false);
    onClose();
  };

  const validateForm = (): boolean => {
    if (!name.trim()) {
      setError('Pet name is required');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    if (isEditMode && !petRecordId) {
      setError('Pet record ID is missing');
      return;
    }

    if (!isEditMode && !contactId) {
      setError('Contact ID is required to create a pet');
      return;
    }

    if (!locationId) {
      setError('Location ID not found. Please log in again.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const petData: PetRecordData = {
        name: name.trim(),
        breed: breed.trim() || undefined,
        size: size || undefined,
        hairLength: hairLength || undefined,
        hairThickness: hairThickness || undefined,
        notes: notes.trim() || undefined,
        boardedPreviously: boardedPreviously || undefined,
        profilePicture: profilePicture.trim() || undefined
      };

      if (isEditMode && petRecordId) {
        // Update existing pet record
        await updatePetRecord(petRecordId, petData, locationId);
        setSuccess(true);
        
        // Call callback and auto-close after 1.5 seconds
        if (onPetSaved) {
          onPetSaved();
        }
        setTimeout(() => {
          handleClose();
        }, 1500);
      } else if (!isEditMode && contactId) {
        // Create new pet record and association
        const response: CreatePetRecordResponse = await createPetRecord(petData, locationId);
        const newPetRecordId = response.record.id;

        // Create association linking contact to pet
        await createPetAssociation(
          contactId,
          newPetRecordId,
          config.contactPetAssociationId,
          locationId
        );

        setSuccess(true);
        
        // Call callback and auto-close after 1.5 seconds
        if (onPetSaved) {
          onPetSaved();
        }
        setTimeout(() => {
          handleClose();
        }, 1500);
      }
    } catch (err: any) {
      console.error('Error saving pet record:', err);
      setError(err.message || 'Failed to save pet record. Please try again.');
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
      aria-labelledby="pet-record-modal-title"
      disableEnforceFocus
      disableAutoFocus
      disableRestoreFocus
      sx={{
        zIndex: Z_INDEX.NESTED_MODAL, // Higher than ContactProfileCard (1400) and PetProfileModal (1600) when opened from PetProfileModal
        '& .MuiDialog-paper': {
          zIndex: Z_INDEX.NESTED_MODAL
        }
      }}
      slotProps={{
        backdrop: {
          sx: {
            zIndex: Z_INDEX.NESTED_MODAL_BACKDROP, // Backdrop should be just below the dialog
            pointerEvents: 'auto'
          },
          onClick: handleClose // Explicitly handle backdrop click
        }
      }}
    >
      <DialogTitle
        id="pet-record-modal-title"
        sx={{
          bgcolor: (theme) => theme.palette.primary.main,
          color: (theme) => theme.palette.primary.contrastText
        }}
      >
        <Typography variant="h6">
          {isEditMode ? 'Edit Pet' : 'Add New Pet'}
        </Typography>
        {contactName && (
          <Typography variant="body2" sx={{ opacity: 0.9, mt: 0.5 }}>
            {contactName}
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
            {isEditMode ? 'Pet updated successfully!' : 'Pet created successfully!'}
          </Alert>
        )}

        <Stack spacing={3}>
          <TextField
            fullWidth
            label="Pet Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            disabled={loading}
            error={!name.trim() && name !== ''}
            helperText={!name.trim() && name !== '' ? 'Pet name is required' : ''}
            autoFocus
          />

          <TextField
            fullWidth
            label="Breed"
            value={breed}
            onChange={(e) => setBreed(e.target.value)}
            disabled={loading}
            helperText="e.g., Golden Retriever, Poodle, Mixed"
          />

          <FormControl fullWidth>
            <InputLabel id="size-label">Size</InputLabel>
            <Select
              labelId="size-label"
              value={size}
              onChange={(e) => setSize(e.target.value as PetRecordData['size'])}
              label="Size"
              disabled={loading}
              renderValue={(selected) => {
                if (!selected) {
                  return (
                    <Box component="em" sx={{ color: 'text.secondary', fontStyle: 'normal' }}>
                      Not specified
                    </Box>
                  );
                }
                return selected;
              }}
              MenuProps={{
                PaperProps: {
                  sx: {
                    zIndex: Z_INDEX.NESTED_MODAL + 100 // Ensure dropdown appears above dialog
                  }
                }
              }}
            >
              <MenuItem value="">
                <em>Not specified</em>
              </MenuItem>
              <MenuItem value="Small (Under 25 LBS)">Small (Under 25 LBS)</MenuItem>
              <MenuItem value="Medium (26-50 LBS)">Medium (26-50 LBS)</MenuItem>
              <MenuItem value="Large (51-100 LBS)">Large (51-100 LBS)</MenuItem>
              <MenuItem value="Extra Large (Over 100 LBS)">Extra Large (Over 100 LBS)</MenuItem>
            </Select>
          </FormControl>

          <FormControl fullWidth>
            <InputLabel id="hair-length-label">Hair Length</InputLabel>
            <Select
              labelId="hair-length-label"
              value={hairLength}
              onChange={(e) => setHairLength(e.target.value as PetRecordData['hairLength'])}
              label="Hair Length"
              disabled={loading}
              renderValue={(selected) => {
                if (!selected) {
                  return (
                    <Box component="em" sx={{ color: 'text.secondary', fontStyle: 'normal' }}>
                      Not specified
                    </Box>
                  );
                }
                return selected;
              }}
              MenuProps={{
                PaperProps: {
                  sx: {
                    zIndex: Z_INDEX.NESTED_MODAL + 100 // Ensure dropdown appears above dialog
                  }
                }
              }}
            >
              <MenuItem value="">
                <em>Not specified</em>
              </MenuItem>
              <MenuItem value="short">Short</MenuItem>
              <MenuItem value="medium">Medium</MenuItem>
              <MenuItem value="long">Long</MenuItem>
            </Select>
          </FormControl>

          <FormControl fullWidth>
            <InputLabel id="hair-thickness-label">Hair Thickness</InputLabel>
            <Select
              labelId="hair-thickness-label"
              value={hairThickness}
              onChange={(e) => setHairThickness(e.target.value as PetRecordData['hairThickness'])}
              label="Hair Thickness"
              disabled={loading}
              renderValue={(selected) => {
                if (!selected) {
                  return (
                    <Box component="em" sx={{ color: 'text.secondary', fontStyle: 'normal' }}>
                      Not specified
                    </Box>
                  );
                }
                return selected;
              }}
              MenuProps={{
                PaperProps: {
                  sx: {
                    zIndex: Z_INDEX.NESTED_MODAL + 100 // Ensure dropdown appears above dialog
                  }
                }
              }}
            >
              <MenuItem value="">
                <em>Not specified</em>
              </MenuItem>
              <MenuItem value="light">Light</MenuItem>
              <MenuItem value="medium">Medium</MenuItem>
              <MenuItem value="heavy">Heavy</MenuItem>
            </Select>
          </FormControl>

          <FormControl fullWidth>
            <InputLabel id="boarded-previously-label">Boarded Previously</InputLabel>
            <Select
              labelId="boarded-previously-label"
              value={boardedPreviously}
              onChange={(e) => setBoardedPreviously(e.target.value as 'yes' | 'no' | '')}
              label="Boarded Previously"
              disabled={loading}
              renderValue={(selected) => {
                if (!selected) {
                  return (
                    <Box component="em" sx={{ color: 'text.secondary', fontStyle: 'normal' }}>
                      Not specified
                    </Box>
                  );
                }
                return selected;
              }}
              MenuProps={{
                PaperProps: {
                  sx: {
                    zIndex: Z_INDEX.NESTED_MODAL + 100 // Ensure dropdown appears above dialog
                  }
                }
              }}
            >
              <MenuItem value="">
                <em>Not specified</em>
              </MenuItem>
              <MenuItem value="yes">Yes</MenuItem>
              <MenuItem value="no">No</MenuItem>
            </Select>
          </FormControl>

          <TextField
            fullWidth
            label="Notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            multiline
            rows={3}
            disabled={loading}
            helperText="Additional notes or special instructions about this pet"
          />

          <TextField
            fullWidth
            label="Profile Picture (File ID)"
            value={profilePicture}
            onChange={(e) => setProfilePicture(e.target.value)}
            disabled={loading}
            helperText="File ID from media upload (optional)"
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
          disabled={loading || success}
          startIcon={loading ? <CircularProgress size={20} /> : null}
        >
          {loading ? 'Saving...' : success ? 'Saved!' : isEditMode ? 'Update Pet' : 'Create Pet'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default PetRecordModal;


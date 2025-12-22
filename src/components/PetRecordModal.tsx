import React, { useState, useEffect, useRef } from 'react';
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
  Stack,
  Divider,
  Chip,
  FormControlLabel,
  Switch
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DeleteIcon from '@mui/icons-material/Delete';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import DescriptionIcon from '@mui/icons-material/Description';
import {
  createPetRecord,
  updatePetRecord,
  createPetAssociation,
  createVaccineRecord,
  createPetVaccineAssociation,
  uploadMediaFile,
  PetRecordData,
  CreatePetRecordResponse,
  CreateVaccineRecordData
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
  const [expectedTime, setExpectedTime] = useState<string>('');
  const [mostRecentYardAssignment, setMostRecentYardAssignment] = useState<string>('');
  const [mostRecentRunAssignment, setMostRecentRunAssignment] = useState<string>('');
  const [trainingSessionBalance, setTrainingSessionBalance] = useState<string>('');
  const [trainingActive, setTrainingActive] = useState<boolean>(false);
  const [trainingActiveKnown, setTrainingActiveKnown] = useState<boolean>(false);
  const [notes, setNotes] = useState('');
  const [boardedPreviously, setBoardedPreviously] = useState<'yes' | 'no' | ''>('');
  const [profilePicture, setProfilePicture] = useState('');
  const [profilePictureFile, setProfilePictureFile] = useState<File | null>(null);
  const [profilePicturePreview, setProfilePicturePreview] = useState<string | null>(null);
  const [profilePictureUploading, setProfilePictureUploading] = useState(false);

  // Vaccine record fields
  const [vaccineType, setVaccineType] = useState('');
  const [vaccineDate, setVaccineDate] = useState('');
  const [vaccineExpirationDate, setVaccineExpirationDate] = useState('');
  const [vaccineNotes, setVaccineNotes] = useState('');
  const [vaccineDocumentFile, setVaccineDocumentFile] = useState<File | null>(null);
  const [vaccineDocumentUploading, setVaccineDocumentUploading] = useState(false);
  const [addVaccineRecord, setAddVaccineRecord] = useState(false);

  const profilePictureInputRef = useRef<HTMLInputElement>(null);
  const vaccineDocumentInputRef = useRef<HTMLInputElement>(null);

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
        setSize(initialData.size || ((initialData as any).animal_size as string) || '');
        setHairLength(initialData.hairLength || ((initialData as any).hair_length as string) || '');
        setHairThickness(initialData.hairThickness || ((initialData as any).hair_thickness as string) || '');
        setExpectedTime((initialData.time as string) || (initialData as any).expected_grooming_time || '');
        setMostRecentYardAssignment((initialData as any).most_recent_yard_assignment || '');
        setMostRecentRunAssignment((initialData as any).most_recent_run_assignment || '');
        setTrainingSessionBalance((initialData as any).training_session_balance || '');
        if (typeof (initialData as any).trainingActive === 'boolean') {
          setTrainingActive((initialData as any).trainingActive);
          setTrainingActiveKnown(true);
        } else if (typeof (initialData as any).training_active === 'string') {
          setTrainingActive(['yes', 'true', '1'].includes(((initialData as any).training_active as string).toLowerCase()));
          setTrainingActiveKnown(true);
        } else if (typeof (initialData as any).icon_training_client === 'string') {
          setTrainingActive(['yes', 'true', '1'].includes(((initialData as any).icon_training_client as string).toLowerCase()));
          setTrainingActiveKnown(true);
        } else {
          setTrainingActive(false);
          setTrainingActiveKnown(false);
        }
        setNotes(initialData.notes || ((initialData as any).special_notes_for_pet as string) || '');
        setBoardedPreviously(initialData.boardedPreviously || ((initialData as any).boarded_previously as string) || '');
        setProfilePicture(initialData.profilePicture || ((initialData as any).profile_picture as string) || '');
      } else {
        // Create mode: reset form
        setName('');
        setBreed('');
        setSize('');
        setHairLength('');
        setHairThickness('');
        setExpectedTime('');
        setMostRecentYardAssignment('');
        setMostRecentRunAssignment('');
        setTrainingSessionBalance('');
        setTrainingActive(false);
        setTrainingActiveKnown(false);
        setNotes('');
        setBoardedPreviously('');
        setProfilePicture('');
        setProfilePictureFile(null);
        setProfilePicturePreview(null);
      }
      // Reset vaccine fields
      setVaccineType('');
      setVaccineDate('');
      setVaccineExpirationDate('');
      setVaccineNotes('');
      setVaccineDocumentFile(null);
      setAddVaccineRecord(false);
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
    setExpectedTime('');
    setMostRecentYardAssignment('');
    setMostRecentRunAssignment('');
    setTrainingSessionBalance('');
    setTrainingActive(false);
    setTrainingActiveKnown(false);
    setNotes('');
    setBoardedPreviously('');
    setProfilePicture('');
    setProfilePictureFile(null);
    setProfilePicturePreview(null);
    setVaccineType('');
    setVaccineDate('');
    setVaccineExpirationDate('');
    setVaccineNotes('');
    setVaccineDocumentFile(null);
    setAddVaccineRecord(false);
    setError(null);
    setSuccess(false);
    onClose();
  };

  const handleProfilePictureSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate image type
      if (!file.type.startsWith('image/')) {
        setError('Please select an image file');
        return;
      }
      setProfilePictureFile(file);
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePicturePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleVaccineDocumentSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setVaccineDocumentFile(file);
    }
  };

  const uploadProfilePicture = async (): Promise<string | undefined> => {
    if (!profilePictureFile) {
      return profilePicture || undefined;
    }

    setProfilePictureUploading(true);
    try {
      const result = await uploadMediaFile(profilePictureFile, {
        name: `${name || 'pet'}_profile_${Date.now()}.${profilePictureFile.name.split('.').pop()}`,
        allowDocuments: false // Only images for profile pictures
      });
      return result.url;
    } catch (err: any) {
      console.error('Error uploading profile picture:', err);
      throw new Error(`Failed to upload profile picture: ${err.message}`);
    } finally {
      setProfilePictureUploading(false);
    }
  };

  const uploadVaccineDocument = async (): Promise<string | undefined> => {
    if (!vaccineDocumentFile) {
      return undefined;
    }

    setVaccineDocumentUploading(true);
    try {
      const result = await uploadMediaFile(vaccineDocumentFile, {
        name: `${name || 'pet'}_vaccine_${vaccineType || 'record'}_${Date.now()}.${vaccineDocumentFile.name.split('.').pop()}`,
        allowDocuments: true // Allow PDFs and documents
      });
      return result.url;
    } catch (err: any) {
      console.error('Error uploading vaccine document:', err);
      throw new Error(`Failed to upload vaccine document: ${err.message}`);
    } finally {
      setVaccineDocumentUploading(false);
    }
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

    // Validate vaccine record if adding one
    if (addVaccineRecord && !vaccineType.trim()) {
      setError('Vaccine type is required when adding a vaccine record');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Upload profile picture if selected
      let profilePictureUrl = profilePicture;
      if (profilePictureFile) {
        profilePictureUrl = await uploadProfilePicture() || profilePicture;
      }

      const petData: PetRecordData = {
        name: name.trim(),
        breed: breed.trim() || undefined,
        size: size || undefined,
        hairLength: hairLength || undefined,
        hairThickness: hairThickness || undefined,
        ...(expectedTime ? { time: expectedTime, expected_grooming_time: expectedTime } : {}),
        notes: notes.trim() || undefined,
        boardedPreviously: boardedPreviously || undefined,
        profilePicture: profilePictureUrl || undefined,
        ...(mostRecentYardAssignment.trim() ? { most_recent_yard_assignment: mostRecentYardAssignment.trim() } : {}),
        ...(mostRecentRunAssignment.trim() ? { most_recent_run_assignment: mostRecentRunAssignment.trim() } : {}),
        ...(trainingSessionBalance.trim() ? { training_session_balance: trainingSessionBalance.trim() } : {}),
        ...(trainingActiveKnown
          ? {
              trainingActive,
              training_active: trainingActive ? 'yes' : 'no',
              icon_training_client: trainingActive ? 'yes' : 'no'
            }
          : {})
      };

      let newPetRecordId = petRecordId;

      if (isEditMode && petRecordId) {
        // Update existing pet record
        await updatePetRecord(petRecordId, petData, locationId);
      } else if (!isEditMode && contactId) {
        // Create new pet record and association
        const response: CreatePetRecordResponse = await createPetRecord(petData, locationId);
        newPetRecordId = response.record.id;

        // Create association linking contact to pet
        await createPetAssociation(
          contactId,
          newPetRecordId,
          config.contactPetAssociationId,
          locationId
        );
      }

      // Create vaccine record if requested
      if (addVaccineRecord && newPetRecordId && vaccineType.trim()) {
        // Upload vaccine document if selected
        let vaccineDocumentUrl: string | undefined;
        if (vaccineDocumentFile) {
          vaccineDocumentUrl = await uploadVaccineDocument();
        }

        const vaccineData: CreateVaccineRecordData = {
          type: vaccineType.trim(),
          status: 'Pending', // Default to pending for staff-uploaded vaccines
          ...(vaccineDate && { vaccine_date: vaccineDate }),
          ...(vaccineExpirationDate && { expiration_date: vaccineExpirationDate }),
          ...(vaccineDocumentUrl && { document: vaccineDocumentUrl }),
          ...(vaccineNotes.trim() && { notes: vaccineNotes.trim() })
        };

        const vaccineResponse = await createVaccineRecord(vaccineData, locationId);
        const vaccineRecordId = vaccineResponse.record.id;

        // Associate vaccine record with pet
        const primaryVaccineAssociationId =
          (Array.isArray(config.petVaccineAssociationIds) && config.petVaccineAssociationIds.length > 0
            ? config.petVaccineAssociationIds[0]
            : config.petVaccineAssociationId) || '';

        if (primaryVaccineAssociationId) {
          await createPetVaccineAssociation(
            newPetRecordId,
            vaccineRecordId,
            primaryVaccineAssociationId,
            locationId
          );
        } else {
          console.warn('petVaccineAssociationId not configured, skipping vaccine association');
        }
      }

      setSuccess(true);
      
      // Call callback and auto-close after 1.5 seconds
      if (onPetSaved) {
        onPetSaved();
      }
      setTimeout(() => {
        handleClose();
      }, 1500);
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
            <InputLabel id="expected-time-label">Expected Time</InputLabel>
            <Select
              labelId="expected-time-label"
              value={expectedTime}
              onChange={(e) => setExpectedTime(e.target.value)}
              label="Expected Time"
              disabled={loading}
              renderValue={(selected) => {
                if (!selected) {
                  return (
                    <Box component="em" sx={{ color: 'text.secondary', fontStyle: 'normal' }}>
                      Not specified
                    </Box>
                  );
                }
                return selected === '1' ? '1 Hour' : selected === '2' ? '2 Hours' : selected === '3' ? '3 Hours' : selected;
              }}
              MenuProps={{
                PaperProps: {
                  sx: {
                    zIndex: Z_INDEX.NESTED_MODAL + 100
                  }
                }
              }}
            >
              <MenuItem value="">
                <em>Not specified</em>
              </MenuItem>
              <MenuItem value="1">1 Hour</MenuItem>
              <MenuItem value="2">2 Hours</MenuItem>
              <MenuItem value="3">3 Hours</MenuItem>
            </Select>
            <FormHelperText>Used for grooming/scheduling estimates</FormHelperText>
          </FormControl>

          <TextField
            fullWidth
            label="Group Placement (Yard Assignment)"
            value={mostRecentYardAssignment}
            onChange={(e) => setMostRecentYardAssignment(e.target.value)}
            disabled={loading}
            helperText="Optional"
          />

          <TextField
            fullWidth
            label="Group Placement (Run Assignment)"
            value={mostRecentRunAssignment}
            onChange={(e) => setMostRecentRunAssignment(e.target.value)}
            disabled={loading}
            helperText="Optional"
          />

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ xs: 'stretch', sm: 'center' }}>
            <TextField
              fullWidth
              label="Training Session Balance"
              value={trainingSessionBalance}
              onChange={(e) => setTrainingSessionBalance(e.target.value)}
              disabled={loading}
              helperText="Optional"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={trainingActiveKnown ? trainingActive : false}
                  onChange={(e) => {
                    setTrainingActiveKnown(true);
                    setTrainingActive(e.target.checked);
                  }}
                  disabled={loading}
                />
              }
              label={trainingActiveKnown ? (trainingActive ? 'Training Active' : 'Training Not Active') : 'Training Active (Unknown)'}
            />
          </Stack>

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

          {/* Profile Picture Upload */}
          <Box>
            <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
              Profile Picture
            </Typography>
            <input
              ref={profilePictureInputRef}
              type="file"
              accept="image/*"
              onChange={handleProfilePictureSelect}
              style={{ display: 'none' }}
              disabled={loading || profilePictureUploading}
            />
            {profilePicturePreview || profilePicture ? (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                <Box
                  component="img"
                  src={profilePicturePreview || profilePicture}
                  alt="Profile preview"
                  sx={{
                    width: 80,
                    height: 80,
                    objectFit: 'cover',
                    borderRadius: 1,
                    border: '1px solid',
                    borderColor: 'divider'
                  }}
                />
                <Stack spacing={1} flex={1}>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<PhotoCameraIcon />}
                    onClick={() => profilePictureInputRef.current?.click()}
                    disabled={loading || profilePictureUploading}
                  >
                    Change Photo
                  </Button>
                  <Button
                    variant="text"
                    size="small"
                    color="error"
                    startIcon={<DeleteIcon />}
                    onClick={() => {
                      setProfilePictureFile(null);
                      setProfilePicturePreview(null);
                      setProfilePicture('');
                      if (profilePictureInputRef.current) {
                        profilePictureInputRef.current.value = '';
                      }
                    }}
                    disabled={loading || profilePictureUploading}
                  >
                    Remove
                  </Button>
                </Stack>
              </Box>
            ) : (
              <Button
                variant="outlined"
                fullWidth
                startIcon={<CloudUploadIcon />}
                onClick={() => profilePictureInputRef.current?.click()}
                disabled={loading || profilePictureUploading}
                sx={{ py: 1.5 }}
              >
                {profilePictureUploading ? 'Uploading...' : 'Upload Profile Picture'}
              </Button>
            )}
            {profilePictureUploading && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                <CircularProgress size={16} />
                <Typography variant="caption" color="text.secondary">
                  Uploading profile picture...
                </Typography>
              </Box>
            )}
            <FormHelperText>Upload an image for the pet's profile (optional)</FormHelperText>
          </Box>

          <Divider />

          {/* Vaccine Record Section */}
          {!isEditMode && (
            <Box>
              <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                  Vaccine Record
                </Typography>
                <Button
                  size="small"
                  variant={addVaccineRecord ? 'outlined' : 'text'}
                  onClick={() => setAddVaccineRecord(!addVaccineRecord)}
                  disabled={loading}
                >
                  {addVaccineRecord ? 'Remove Vaccine' : 'Add Vaccine Record'}
                </Button>
              </Stack>

              {addVaccineRecord && (
                <Stack spacing={2}>
                  <TextField
                    fullWidth
                    label="Vaccine Type"
                    value={vaccineType}
                    onChange={(e) => setVaccineType(e.target.value)}
                    required
                    disabled={loading}
                    helperText="e.g., Rabies, DHPP, Bordatella, Fecal Test"
                    placeholder="Enter vaccine type"
                  />

                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <TextField
                      fullWidth
                      label="Vaccine Date"
                      type="date"
                      value={vaccineDate}
                      onChange={(e) => setVaccineDate(e.target.value)}
                      InputLabelProps={{ shrink: true }}
                      disabled={loading}
                    />
                    <TextField
                      fullWidth
                      label="Expiration Date"
                      type="date"
                      value={vaccineExpirationDate}
                      onChange={(e) => setVaccineExpirationDate(e.target.value)}
                      InputLabelProps={{ shrink: true }}
                      disabled={loading}
                    />
                  </Stack>

                  <Box>
                    <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                      Vaccine Document (Optional)
                    </Typography>
                    <input
                      ref={vaccineDocumentInputRef}
                      type="file"
                      accept=".pdf,.doc,.docx,image/*"
                      onChange={handleVaccineDocumentSelect}
                      style={{ display: 'none' }}
                      disabled={loading || vaccineDocumentUploading}
                    />
                    {vaccineDocumentFile ? (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Chip
                          icon={<DescriptionIcon />}
                          label={vaccineDocumentFile.name}
                          onDelete={() => {
                            setVaccineDocumentFile(null);
                            if (vaccineDocumentInputRef.current) {
                              vaccineDocumentInputRef.current.value = '';
                            }
                          }}
                          disabled={loading || vaccineDocumentUploading}
                        />
                      </Box>
                    ) : (
                      <Button
                        variant="outlined"
                        size="small"
                        startIcon={<CloudUploadIcon />}
                        onClick={() => vaccineDocumentInputRef.current?.click()}
                        disabled={loading || vaccineDocumentUploading}
                      >
                        {vaccineDocumentUploading ? 'Uploading...' : 'Upload Document'}
                      </Button>
                    )}
                    {vaccineDocumentUploading && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                        <CircularProgress size={16} />
                        <Typography variant="caption" color="text.secondary">
                          Uploading document...
                        </Typography>
                      </Box>
                    )}
                    <FormHelperText>Upload PDF, DOC, or image of vaccine certificate (optional)</FormHelperText>
                  </Box>

                  <TextField
                    fullWidth
                    label="Vaccine Notes"
                    value={vaccineNotes}
                    onChange={(e) => setVaccineNotes(e.target.value)}
                    multiline
                    rows={2}
                    disabled={loading}
                    helperText="Additional notes about this vaccine"
                  />
                </Stack>
              )}
            </Box>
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
          {loading ? 'Saving...' : success ? 'Saved!' : isEditMode ? 'Update Pet' : 'Create Pet'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default PetRecordModal;


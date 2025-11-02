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
  Tabs,
  Tab,
  Avatar,
  Chip,
  Alert,
  Grid,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Dialog as ConfirmDialog,
  DialogTitle as ConfirmDialogTitle,
  DialogContent as ConfirmDialogContent,
  DialogActions as ConfirmDialogActions
} from '@mui/material';
import { useTheme, alpha, lighten, darken } from '@mui/material/styles';
import PetsIcon from '@mui/icons-material/Pets';
import StraightenIcon from '@mui/icons-material/Straighten';
import ContentCutIcon from '@mui/icons-material/ContentCut';
import DescriptionIcon from '@mui/icons-material/Description';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import MedicationIcon from '@mui/icons-material/Medication';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { 
  getPetsForContact,
  getPetRecordById,
  deletePetRecord,
  deletePetAssociation,
  getAssociatedPets,
  PetRecordData
} from '@/services/staff-api.service';
import PetRecordModal from '@/components/PetRecordModal';
import { getLocationId } from '@/services/oauth.service';
import config from '@/config';
import { Z_INDEX } from '@/utils/zIndex';

// Helper function to format snake_case keys into readable labels
const formatKey = (key: string): string => {
  if (!key) return '';
  
  // Special handling for icon fields - remove 'icon_' prefix and format nicely
  if (key.startsWith('icon_')) {
    const cleanKey = key.replace('icon_', '');
    return cleanKey
      .split('_')
      .map(word => {
        // Handle special cases for better readability
        if (word.toLowerCase() === 'gi') return 'GI';
        if (word.toLowerCase() === 'dnr') return 'DNR';
        if (word.toLowerCase() === 'ootw') return 'OOTW';
        return word.charAt(0).toUpperCase() + word.slice(1);
      })
      .join(' ');
  }
  
  // Regular field formatting
  return key
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

// Pet interface reflects the structure returned by getPetRecord
interface PetRecord {
  id: string;
  properties: { [key: string]: any };
  // Add other top-level fields if needed, e.g., createdAt, updatedAt
  [key: string]: any; 
}

interface PetProfileModalProps {
  open: boolean;
  onClose: () => void;
  contactId?: string;
  contactName?: string;
  eventId?: string; 
}

const PetProfileModal: React.FC<PetProfileModalProps> = ({
  open,
  onClose,
  contactId,
  contactName,
  eventId
}) => {
  const theme = useTheme();
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [pets, setPets] = useState<PetRecord[]>([]); // Use PetRecord type
  const [selectedTab, setSelectedTab] = useState<number>(0);
  const [editModalOpen, setEditModalOpen] = useState<boolean>(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState<boolean>(false);
  const [deleting, setDeleting] = useState<boolean>(false);
  const [petRelations, setPetRelations] = useState<Array<{ petId: string; relationId: string }>>([]);

  useEffect(() => {
    if (open && contactId) {
      setLoading(true);
      setError(null);
      setPets([]); // Clear previous pets
      setSelectedTab(0); // Reset tab
      
      const fetchPetDetails = async () => {
        try {
          // Use the correct function
          const fetchedPets = await getPetsForContact(contactId);
          setPets(fetchedPets);
          
          // Also fetch relations to get relation IDs for deletion
          if (fetchedPets.length > 0 && locationId) {
            try {
              const associationId = config.contactPetAssociationId;
              const relationsResponse = await getAssociatedPets(contactId, associationId, locationId);
              const petRelationMap = fetchedPets.map((pet) => {
                const relation = relationsResponse.relations.find(
                  r => r.secondRecordId === pet.id
                );
                return {
                  petId: pet.id,
                  relationId: relation?.id || ''
                };
              });
              setPetRelations(petRelationMap);
            } catch (relationErr) {
              console.warn('Failed to fetch pet relations:', relationErr);
            }
          }
          
          if (fetchedPets.length === 0) {
            // Optional: Set an info message instead of error if needed
            // setError("No pets found for this contact."); // Use Alert severity="info" instead
          }
        } catch (err: any) {
          console.error('Error fetching pet details in modal:', err);
          let message = 'Failed to load pet details';
          // Keep existing error message extraction logic
          if (err.response && err.response.data && err.response.data.message) {
            message = err.response.data.message;
          } else if (err.message && typeof err.message === 'string') {
             // Check if message is a string before assigning
             message = err.message;
          }
          setError(message);
        } finally {
          setLoading(false);
        }
      };
      
      fetchPetDetails();
    } else if (!open) {
       // Reset state when modal closes
       setLoading(false);
       setError(null);
       setPets([]);
       setSelectedTab(0);
    }
  // Removed eventId from dependency array if not used
  }, [open, contactId]);

  const locationId = getLocationId();

  const handleEdit = async () => {
    const pet = pets[selectedTab];
    if (!pet) return;
    
    setEditModalOpen(true);
  };

  const handleDelete = () => {
    setDeleteConfirmOpen(true);
  };

  const handleDeleteConfirm = async () => {
    const pet = pets[selectedTab];
    if (!pet || !contactId) return;

    setDeleting(true);
    setError(null);

    try {
      const locationId = getLocationId();
      if (!locationId) {
        throw new Error('Location ID not found');
      }

      // Find the relation ID for this pet
      const relation = petRelations.find(r => r.petId === pet.id);
      
      // Delete association first (if exists)
      if (relation?.relationId) {
        try {
          await deletePetAssociation(relation.relationId, locationId);
        } catch (assocErr) {
          console.warn('Failed to delete association:', assocErr);
          // Continue with pet deletion even if association deletion fails
        }
      }

      // Delete pet record
      await deletePetRecord(pet.id, locationId);

      // Remove pet from local state
      const newPets = pets.filter((_, index) => index !== selectedTab);
      setPets(newPets);
      
      // Adjust selected tab if needed
      if (selectedTab >= newPets.length && newPets.length > 0) {
        setSelectedTab(newPets.length - 1);
      } else if (newPets.length === 0) {
        setSelectedTab(0);
      }

      setDeleteConfirmOpen(false);
    } catch (err: any) {
      console.error('Error deleting pet:', err);
      setError(err.message || 'Failed to delete pet. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  const handlePetSaved = () => {
    // Refresh pet list
    if (contactId) {
      const fetchPetDetails = async () => {
        try {
          const fetchedPets = await getPetsForContact(contactId);
          setPets(fetchedPets);
        } catch (err) {
          console.error('Error refreshing pets:', err);
        }
      };
      fetchPetDetails();
    }
  }; 

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setSelectedTab(newValue);
  };

  // Helper to safely get a property
  const getProperty = (pet: PetRecord | undefined, key: string): any => {
    // Map 'name' key to check both 'pet' (API field) and 'name' (internal field)
    if (key === 'name') {
      return pet?.properties?.pet || pet?.properties?.name;
    }
    return pet?.properties?.[key];
  }

  // Get background color based on pet size - use correct key and check existence
  const getPetSizeColor = (size?: string) => {
    const neutral = theme.palette.background.default;
    if (!size || typeof size !== 'string') return neutral;
    const lowerSize = size.toLowerCase();
    if (lowerSize.includes('small')) return alpha(theme.palette.info.main, 0.12);
    if (lowerSize.includes('medium')) return alpha(theme.palette.success.main, 0.12);
    if (lowerSize.includes('large')) return alpha(theme.palette.warning.main, 0.12);
    if (lowerSize.includes('extra large')) return alpha(theme.palette.error.main, 0.12);
    return neutral;
  };

  // Get grooming time text - use correct key
  const getGroomingTimeText = (time?: string) => {
    if (!time) return 'Not specified';
    // Keep existing logic
    if (time === '1') return '1 hour (Quick grooming)';
    if (time === '2') return '2 hours (Standard grooming)';
    if (time === '3') return '3 hours (Extensive grooming)';
    return `${time} hour(s)`;
  };

  // Render content for the selected pet
  const renderPetContent = () => {
    const pet = pets[selectedTab];
    if (!pet) return null;

    const properties = pet.properties || {}; 
    const name = getProperty(pet, 'name') || 'Unnamed Pet';
    const breed = getProperty(pet, 'breed') || 'Unknown Breed';

    // Filter properties for dynamic display 
    const displayableProperties = Object.entries(properties).filter(([key, value]) => {
      // Exclude fields handled in the header
      if (['name', 'breed'].includes(key)) {
        return false;
      }
      
      // For icon fields (those starting with 'icon_'), only show if value is 'yes'
      if (key.startsWith('icon_')) {
        return value === 'yes' || value === true || value === 'true';
      }
      
      // Show all other non-icon fields
      return true;
    });

    // Function to render different value types (excluding profile_picture image rendering)
    const renderValue = (key: string, value: any) => {
      if (value === null || value === undefined || value === '') {
        return 'N/A';
      }
      
      // Special handling for icon fields that have "yes" values
      if (key.startsWith('icon_') && (value === 'yes' || value === true || value === 'true')) {
        return (
          <Chip 
             label="Active" 
             size="small" 
             sx={{ 
               bgcolor: alpha(theme.palette.success.main, 0.15), 
               color: theme.palette.success.main,
               fontWeight: 600,
               fontSize: '0.75rem'
             }} 
          />
        );
      }
      
      // Handle arrays (e.g., multi-select)
      if (Array.isArray(value)) {
        return value.join(', ') || 'N/A';
      }
      // Handle simple objects (e.g., maybe a single select stored as object?)
      if (typeof value === 'object') {
         // Basic string representation, adjust if needed for specific object types
         return JSON.stringify(value);
      }
      // Default: render primitive values directly
      return String(value);
    };

    return (
      <Box sx={{ mt: 3 }}> {/* Increased top margin */}
        {/* Pet header */}
        <Paper 
           elevation={1} 
           sx={{
             p: 2,
             mb: 3,
             borderLeft: `4px solid ${theme.palette.primary.main}`,
             backgroundColor: theme.palette.background.paper,
             borderRadius: 2
           }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            <Avatar
              sx={{
                bgcolor: theme.palette.primary.main,
                color: theme.palette.primary.contrastText,
                mr: 2
              }}
            >
              <PetsIcon />
            </Avatar>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>{name}</Typography>
              <Typography variant="body2" color="text.secondary">{breed}</Typography>
            </Box>
            {/* Add logic here if you need to display 'isCurrentlyBooked' or similar */}
          </Box>
        </Paper>

        {/* Generic Pet details grid - Stacked Layout */}
        {(() => {
          // Separate icon fields from regular fields for better organization
          const iconFields = displayableProperties.filter(([key]) => key.startsWith('icon_'));
          const regularFields = displayableProperties.filter(([key]) => !key.startsWith('icon_'));
          
          return (
            <>
              {/* Regular Fields */}
              {regularFields.length > 0 && (
                <Grid container spacing={2.5} sx={{ mb: 3 }}>
                  {regularFields.map(([key, value]) => {
            // Special handling for profile picture - render label then image
            if (key === 'profile_picture') {
              const fileUrl = Array.isArray(value) && value.length > 0 ? value[0]?.url : (typeof value === 'object' ? value.url : null);
              return (
                <Grid item xs={12} sm={6} key={key} sx={{ mb: 1 }}>
                  <Typography variant="caption" sx={{ fontWeight: 500, color: 'text.secondary', display: 'block' }}>
                    {formatKey(key)}:
                  </Typography>
                  {fileUrl ? (
                    <Box sx={{ mt: 0.5, maxWidth: '150px', border: `1px solid ${alpha(theme.palette.divider, 0.4)}`, p: 0.5, borderRadius: 1 }}> 
                      <a href={fileUrl} target="_blank" rel="noopener noreferrer">
                        <img src={fileUrl} alt="Profile" style={{ width: '100%', height: 'auto', display: 'block', borderRadius: '4px' }} />
                      </a>
                    </Box>
                  ) : (
                    <Typography variant="body2" sx={{ mt: 0.5 }}>No picture</Typography>
                  )}
                </Grid>
              );
            }

            // Render other key-value pairs for regular fields
            return (
              <Grid item xs={12} sm={6} key={key} sx={{ mb: 1 }}>
                <Paper 
                  elevation={0} 
                  sx={{ 
                    p: 1.5, 
                    border: `1px solid ${alpha(theme.palette.divider, 0.4)}`,
                    borderRadius: 2,
                    bgcolor: theme.palette.background.paper,
                    transition: 'all 0.2s ease'
                  }}
                >
                  <Typography 
                    variant="caption" 
                    sx={{ 
                      fontWeight: 600, 
                      color: 'text.secondary', 
                      display: 'block',
                      mb: 0.5
                    }}
                  >
                    {formatKey(key)}
                  </Typography>
                  <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                    {renderValue(key, value)}
                  </Typography>
                </Paper>
              </Grid>
            );
                  })}
                </Grid>
              )}
              
              {/* Special Status Icons */}
              {iconFields.length > 0 && (
                <>
                  <Divider sx={{ my: 3 }}>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, px: 2 }}>
                      Special Care & Status
                    </Typography>
                  </Divider>
                  <Grid container spacing={2}>
                    {iconFields.map(([key, value]) => (
                      <Grid item xs={12} sm={6} md={4} key={key}>
                        <Paper 
                          elevation={1} 
                          sx={{ 
                            p: 2, 
                            border: `1px solid ${alpha(theme.palette.success.main, 0.15)}`,
                            borderRadius: 2,
                            bgcolor: alpha(theme.palette.success.main, 0.05),
                            transition: 'all 0.2s ease',
                            '&:hover': {
                              boxShadow: 2
                            }
                          }}
                        >
                          <Typography 
                            variant="body2" 
                            sx={{ 
                              fontWeight: 600, 
                              color: theme.palette.success.main, 
                              display: 'block',
                              mb: 1
                            }}
                          >
                            {formatKey(key)}
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            {renderValue(key, value)}
                          </Box>
                        </Paper>
                      </Grid>
                    ))}
                  </Grid>
                </>
              )}
            </>
          );
        })()}
      </Box>
    );
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="md"
      scroll="paper"
      aria-labelledby="pet-profile-title"
      disableEnforceFocus
      disableAutoFocus
      sx={{
        zIndex: Z_INDEX.PET_PROFILE_MODAL,
        '& .MuiDialog-paper': {
          zIndex: Z_INDEX.PET_PROFILE_MODAL
        }
      }}
      slotProps={{
        backdrop: {
          sx: {
            zIndex: Z_INDEX.PET_PROFILE_MODAL_BACKDROP,
            pointerEvents: 'auto' // Ensure backdrop can receive clicks for closing
          },
          onClick: onClose // Explicitly handle backdrop click
        }
      }}
    >
      <DialogTitle
        id="pet-profile-title"
        sx={{
          background: theme.customGradients.primary || theme.palette.primary.main,
          color: theme.palette.primary.contrastText,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}
      >
        <Typography variant="h6">
          {contactName ? `${contactName}'s Pets` : 'Pet Profiles'}
        </Typography>
      </DialogTitle>

      <DialogContent dividers sx={{ pt: 2 }}>
        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
            <CircularProgress sx={{ color: theme.palette.primary.main }} />
          </Box>
        )}
        {error && (
          <Alert severity="error" sx={{ my: 2 }}>
            {error}
          </Alert>
        )}
        {!loading && !error && (
          <Box>
            {pets.length > 0 ? (
              <>
                <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                  <Tabs
                    value={selectedTab}
                    onChange={handleTabChange}
                    aria-label="pet tabs"
                    variant="scrollable"
                    scrollButtons="auto"
                    allowScrollButtonsMobile
                    sx={{ 
                      '& .MuiTab-root': { minWidth: 120, fontWeight: 600, textTransform: 'none' },
                      '& .Mui-selected': { color: theme.palette.primary.main },
                      '& .MuiTabs-indicator': { backgroundColor: theme.palette.primary.main }
                    }}
                  >
                    {pets.map((pet, index) => (
                      <Tab
                        key={pet.id || index}
                        label={
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <PetsIcon sx={{ mr: 0.5, fontSize: '1rem' }} />
                            {/* Use safe property access */}
                            {getProperty(pet, 'name') || `Pet ${index + 1}`}
                          </Box>
                        }
                      />
                    ))}
                  </Tabs>
                </Box>
                {renderPetContent()}
              </>
            ) : (
              // Display the info message when pets array is empty after loading
              <Alert severity="info" sx={{ my: 2 }}>
                No pets found for this contact.
              </Alert>
            )}
          </Box>
        )}
      </DialogContent>

      <DialogActions>
        {pets.length > 0 && pets[selectedTab] && (
          <>
            <Button
              onClick={handleEdit}
              variant="outlined"
              startIcon={<EditIcon />}
              sx={{ mr: 1 }}
            >
              Edit
            </Button>
            <Button
              onClick={handleDelete}
              variant="outlined"
              color="error"
              startIcon={<DeleteIcon />}
              sx={{ mr: 1 }}
            >
              Delete
            </Button>
          </>
        )}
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

      {/* Edit Pet Modal */}
      {pets[selectedTab] && (
        <PetRecordModal
          open={editModalOpen}
          onClose={() => setEditModalOpen(false)}
          contactId={contactId}
          contactName={contactName}
          petRecordId={pets[selectedTab].id}
          initialData={pets[selectedTab].properties as PetRecordData}
          onPetSaved={handlePetSaved}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={deleteConfirmOpen}
        onClose={() => !deleting && setDeleteConfirmOpen(false)}
        aria-labelledby="delete-pet-dialog-title"
        sx={{
          zIndex: Z_INDEX.NESTED_MODAL
        }}
        slotProps={{
          backdrop: {
            sx: {
              zIndex: Z_INDEX.NESTED_MODAL_BACKDROP
            }
          }
        }}
      >
        <ConfirmDialogTitle id="delete-pet-dialog-title">
          Delete Pet?
        </ConfirmDialogTitle>
        <ConfirmDialogContent>
          <Typography>
            Are you sure you want to delete{' '}
            <strong>{getProperty(pets[selectedTab], 'name') || 'this pet'}</strong>?
            This action cannot be undone.
          </Typography>
          {error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {error}
            </Alert>
          )}
        </ConfirmDialogContent>
        <ConfirmDialogActions>
          <Button onClick={() => setDeleteConfirmOpen(false)} disabled={deleting}>
            Cancel
          </Button>
          <Button
            onClick={handleDeleteConfirm}
            color="error"
            variant="contained"
            disabled={deleting}
            startIcon={deleting ? <CircularProgress size={20} /> : <DeleteIcon />}
          >
            {deleting ? 'Deleting...' : 'Delete'}
          </Button>
        </ConfirmDialogActions>
      </ConfirmDialog>
    </Dialog>
  );
};

export default PetProfileModal; 

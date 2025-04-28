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
  ListItemIcon
} from '@mui/material';
import PetsIcon from '@mui/icons-material/Pets';
import StraightenIcon from '@mui/icons-material/Straighten';
import ContentCutIcon from '@mui/icons-material/ContentCut';
import DescriptionIcon from '@mui/icons-material/Description';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import MedicationIcon from '@mui/icons-material/Medication';
import { getPetDetailsFromContact } from '../services/staff-api.service';

interface Pet {
  name: string;
  breed: string;
  size: string;
  hairLength: string;
  hairThickness: string;
  immunizations: string;
  time: string;
  notes: string;
  bookingNotes?: string;
  eventNotes?: string;
  isCurrentlyBooked?: boolean;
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
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [pets, setPets] = useState<Pet[]>([]);
  const [selectedTab, setSelectedTab] = useState<number>(0);

  useEffect(() => {
    if (open && contactId) {
      setLoading(true);
      setError(null);
      
      const fetchPetDetails = async () => {
        try {
          const data = await getPetDetailsFromContact(contactId, eventId);
          if (data && data.pets) {
            setPets(data.pets);
          } else {
            setPets([]);
          }
        } catch (err: any) {
          console.error('Error fetching pet details:', err);
          let message = 'Failed to load pet details';
          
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
      
      fetchPetDetails();
    }
  }, [open, contactId, eventId]);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setSelectedTab(newValue);
  };

  // Get background color based on pet size
  const getPetSizeColor = (size: string) => {
    if (size.toLowerCase().includes('small')) return '#e3f2fd'; // Light blue
    if (size.toLowerCase().includes('medium')) return '#e8f5e9'; // Light green
    if (size.toLowerCase().includes('large')) return '#fff8e1'; // Light yellow
    if (size.toLowerCase().includes('extra large')) return '#ffebee'; // Light red
    return '#f5f5f5'; // Default light gray
  };

  // Get grooming time text
  const getGroomingTimeText = (time: string) => {
    if (!time) return 'Not specified';
    if (time === '1') return '1 hour (Quick grooming)';
    if (time === '2') return '2 hours (Standard grooming)';
    if (time === '3') return '3 hours (Extensive grooming)';
    return `${time} hour(s)`;
  };

  // Render content for the selected pet
  const renderPetContent = () => {
    if (pets.length === 0) {
      return (
        <Alert severity="info" sx={{ mt: 2 }}>
          No pets found for this contact.
        </Alert>
      );
    }

    const pet = pets[selectedTab];
    if (!pet) return null;

    const hasAppointmentNotes = pet.isCurrentlyBooked && (pet.bookingNotes || pet.eventNotes);

    return (
      <Box sx={{ mt: 2 }}>
        {/* Pet header */}
        <Paper 
          elevation={1} 
          sx={{ 
            p: 2, 
            mb: 3, 
            borderLeft: '4px solid #003087',
            backgroundColor: 'white',
            borderRadius: 2
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            <Avatar sx={{ bgcolor: '#003087', mr: 2 }}>
              <PetsIcon />
            </Avatar>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                {pet.name}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {pet.breed}
              </Typography>
            </Box>
            
            {pet.isCurrentlyBooked && (
              <Chip 
                label="Current Appointment" 
                color="primary" 
                size="small" 
                sx={{ ml: 'auto' }}
              />
            )}
          </Box>
        </Paper>

        {/* Appointment-specific notes (only show if there are any and this is the booked pet) */}
        {hasAppointmentNotes && (
          <Paper 
            elevation={1} 
            sx={{ 
              p: 2, 
              mb: 3,
              borderLeft: '4px solid #ff9800', // Orange for appointment notes
              backgroundColor: '#fff8e1', // Light orange background
              borderRadius: 2
            }}
          >
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2, color: '#e65100' }}>
              Appointment-Specific Notes
            </Typography>
            
            {pet.eventNotes && (
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" sx={{ fontWeight: 600, color: '#e65100' }}>
                  Event Notes:
                </Typography>
                <Typography 
                  variant="body2" 
                  sx={{ 
                    whiteSpace: 'pre-wrap',
                    p: 1.5,
                    borderRadius: 1,
                    bgcolor: 'rgba(255, 255, 255, 0.5)',
                    border: '1px solid rgba(255, 152, 0, 0.3)'
                  }}
                >
                  {pet.eventNotes}
                </Typography>
              </Box>
            )}
            
            {pet.bookingNotes && (
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600, color: '#e65100' }}>
                  Booking Notes:
                </Typography>
                <Typography 
                  variant="body2" 
                  sx={{ 
                    whiteSpace: 'pre-wrap',
                    p: 1.5,
                    borderRadius: 1,
                    bgcolor: 'rgba(255, 255, 255, 0.5)',
                    border: '1px solid rgba(255, 152, 0, 0.3)'
                  }}
                >
                  {pet.bookingNotes}
                </Typography>
              </Box>
            )}
          </Paper>
        )}

        {/* Pet details grid */}
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <Paper 
              elevation={1} 
              sx={{ 
                p: 2, 
                height: '100%',
                borderRadius: 2
              }}
            >
              <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2, color: '#003087' }}>
                Physical Characteristics
              </Typography>
              <List dense>
                <ListItem>
                  <ListItemIcon>
                    <StraightenIcon />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Size" 
                    secondary={
                      <Chip 
                        label={pet.size || 'Not specified'} 
                        size="small" 
                        sx={{ 
                          bgcolor: getPetSizeColor(pet.size),
                          fontWeight: 500,
                          mt: 0.5
                        }} 
                      />
                    }
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <ContentCutIcon />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Hair Length" 
                    secondary={pet.hairLength || 'Not specified'}
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <ContentCutIcon />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Hair Thickness" 
                    secondary={pet.hairThickness || 'Not specified'}
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <MedicationIcon />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Immunizations" 
                    secondary={pet.immunizations || 'Not specified'}
                  />
                </ListItem>
              </List>
            </Paper>
          </Grid>
          
          <Grid item xs={12} md={6}>
            <Paper 
              elevation={1} 
              sx={{ 
                p: 2, 
                height: '100%',
                borderRadius: 2
              }}
            >
              <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2, color: '#003087' }}>
                Grooming Information
              </Typography>
              <List dense>
                <ListItem>
                  <ListItemIcon>
                    <AccessTimeIcon />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Grooming Time" 
                    secondary={getGroomingTimeText(pet.time)}
                  />
                </ListItem>
                <ListItem sx={{ alignItems: 'flex-start' }}>
                  <ListItemIcon sx={{ mt: 0.5 }}>
                    <DescriptionIcon />
                  </ListItemIcon>
                  <ListItemText 
                    primary="General Notes" 
                    secondary={
                      <Typography 
                        variant="body2" 
                        color="text.secondary" 
                        sx={{ 
                          whiteSpace: 'pre-wrap',
                          mt: 0.5,
                          p: 1,
                          borderLeft: '2px solid #e0e0e0',
                          bgcolor: '#f5f5f5',
                          borderRadius: 1
                        }}
                      >
                        {pet.notes || 'No notes available'}
                      </Typography>
                    }
                  />
                </ListItem>
              </List>
            </Paper>
          </Grid>
        </Grid>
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
    >
      <DialogTitle
        id="pet-profile-title"
        sx={{
          bgcolor: '#003087',
          color: 'white',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}
      >
        <Typography variant="h6">
          {contactName ? `${contactName}'s Pets` : 'Pet Profiles'}
        </Typography>
      </DialogTitle>

      <DialogContent dividers>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
            <CircularProgress sx={{ color: '#003087' }} />
          </Box>
        ) : error ? (
          <Alert severity="error" sx={{ my: 2 }}>
            {error}
          </Alert>
        ) : (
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
                      '& .MuiTab-root': {
                        minWidth: 120,
                        fontWeight: 600
                      },
                      '& .Mui-selected': {
                        color: '#003087',
                      },
                      '& .MuiTabs-indicator': {
                        backgroundColor: '#003087',
                      }
                    }}
                  >
                    {pets.map((pet, index) => (
                      <Tab
                        key={index}
                        label={
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <PetsIcon sx={{ mr: 1, fontSize: '1rem' }} />
                            {pet.name}
                            {pet.isCurrentlyBooked && (
                              <Box
                                sx={{
                                  width: 8,
                                  height: 8,
                                  bgcolor: '#4caf50',
                                  borderRadius: '50%',
                                  ml: 1
                                }}
                              />
                            )}
                          </Box>
                        }
                      />
                    ))}
                  </Tabs>
                </Box>
                {renderPetContent()}
              </>
            ) : (
              <Alert severity="info" sx={{ my: 2 }}>
                No pets found for this contact.
              </Alert>
            )}
          </Box>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} variant="contained" sx={{ bgcolor: '#003087', '&:hover': { bgcolor: '#002266' } }}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default PetProfileModal; 
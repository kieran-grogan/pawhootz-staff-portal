import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  Typography,
  Box,
  Stack,
  Chip,
  Button,
  Avatar,
  Divider,
  CircularProgress,
  Alert,
  IconButton,
  Grid,
  Paper
} from '@mui/material';
import { useTheme, alpha } from '@mui/material/styles';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import PetsIcon from '@mui/icons-material/Pets';
import CloseIcon from '@mui/icons-material/Close';
import VaccinesIcon from '@mui/icons-material/Vaccines';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import WarningIcon from '@mui/icons-material/Warning';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import { 
  getContact,
  getPetsForContact,
  getPetVaccineRecords,
  updateVaccineApproval,
  ContactSearchResult,
  Pet,
  VaccineRecord
} from '@/services/staff-api.service';
import PetRecordModal from './PetRecordModal';
import PetProfileModal from '../../components/PetProfileModal';
import AppointmentBookingModal from './AppointmentBookingModal';
import config from '@/config';
import { getLocationId } from '@/services/oauth.service';
import { Z_INDEX } from '@/utils/zIndex';
import { formatPhoneNumber } from '@/utils/phoneUtils';

interface ContactProfileCardProps {
  contact: ContactSearchResult;
  onClose: () => void;
  onContactUpdated?: () => void;
}

const ContactProfileCard: React.FC<ContactProfileCardProps> = ({
  contact,
  onClose,
  onContactUpdated
}) => {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [contactDetails, setContactDetails] = useState<any>(null);
  const [pets, setPets] = useState<Pet[]>([]);
  const [petVaccines, setPetVaccines] = useState<Record<string, VaccineRecord[]>>({});
  const [addPetModalOpen, setAddPetModalOpen] = useState(false);
  const [viewPetModalOpen, setViewPetModalOpen] = useState(false);
  const [selectedPetId, setSelectedPetId] = useState<string | null>(null);
  const [updatingVaccine, setUpdatingVaccine] = useState<string | null>(null);
  const [appointmentBookingModal, setAppointmentBookingModal] = useState<{ petId: string } | null>(null);

  useEffect(() => {
    loadContactDetails();
  }, [contact.id]);

  const loadContactDetails = async () => {
    setLoading(true);
    setError(null);

    try {
      // Load full contact details
      const contactResponse = await getContact(contact.id);
      const contactData = contactResponse?.contact || contactResponse;
      setContactDetails(contactData);

      // Load associated pets
      try {
        const fetchedPets = await getPetsForContact(contact.id);
        setPets(fetchedPets);

        // Load vaccines for each pet
        const vaccineAssociationIds = Array.isArray(config.petVaccineAssociationIds) && config.petVaccineAssociationIds.length > 0
          ? config.petVaccineAssociationIds
          : config.petVaccineAssociationId
            ? [config.petVaccineAssociationId]
            : [];

        if (fetchedPets.length > 0 && vaccineAssociationIds.length > 0) {
          const locationId = getLocationId();
          const vaccinesMap: Record<string, VaccineRecord[]> = {};
          
          await Promise.all(
            fetchedPets.map(async (pet) => {
              try {
                const vaccineResponse = await getPetVaccineRecords(
                  pet.id,
                  vaccineAssociationIds,
                  locationId
                );
                vaccinesMap[pet.id] = vaccineResponse.records;
              } catch (vaccineError) {
                console.warn(`Failed to load vaccines for pet ${pet.id}:`, vaccineError);
                vaccinesMap[pet.id] = [];
              }
            })
          );
          
          setPetVaccines(vaccinesMap);
        }
      } catch (petError) {
        console.warn('Failed to load pets:', petError);
        setPets([]);
      }
    } catch (err: any) {
      console.error('Error loading contact details:', err);
      setError(err.message || 'Failed to load contact details');
    } finally {
      setLoading(false);
    }
  };

  const handleAddPet = () => {
    setAddPetModalOpen(true);
  };

  const handlePetSaved = () => {
    loadContactDetails();
    if (onContactUpdated) {
      onContactUpdated();
    }
  };

  const handleVaccineApproval = async (vaccineId: string, approved: boolean) => {
    setUpdatingVaccine(vaccineId);
    try {
      await updateVaccineApproval(vaccineId, approved);
      // Reload contact details to refresh vaccines
      await loadContactDetails();
    } catch (error) {
      console.error('Error updating vaccine approval:', error);
      // You could add error state/display here
    } finally {
      setUpdatingVaccine(null);
    }
  };

  const formatDate = (dateString?: string): string => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString();
    } catch {
      return dateString;
    }
  };

  const isVaccineExpired = (expirationDate?: string): boolean => {
    if (!expirationDate) return false;
    try {
      return new Date(expirationDate) < new Date();
    } catch {
      return false;
    }
  };

  const isVaccineApproved = (vaccine: VaccineRecord): boolean => {
    const approved = vaccine.properties?.approved;
    return approved === true || approved === 'true' || approved === 'yes';
  };

  // Helper function to get pet name from either Pet or PetRecord structure
  const getPetName = (pet: Pet | any): string => {
    // If it's a Pet type with name property
    if (pet.name && typeof pet.name === 'string') {
      return pet.name;
    }
    // If it's a PetRecord with properties.pet (API field)
    if (pet.properties?.pet && typeof pet.properties.pet === 'string') {
      return pet.properties.pet;
    }
    // Fallback to properties.name if exists
    if (pet.properties?.name && typeof pet.properties.name === 'string') {
      return pet.properties.name;
    }
    return 'Unnamed Pet';
  };

  // Helper function to get pet breed from either Pet or PetRecord structure
  const getPetBreed = (pet: Pet | any): string | undefined => {
    if (pet.breed && typeof pet.breed === 'string') {
      return pet.breed;
    }
    if (pet.properties?.breed && typeof pet.properties.breed === 'string') {
      return pet.properties.breed;
    }
    return undefined;
  };

  const handleViewPet = (petId: string) => {
    setSelectedPetId(petId);
    setViewPetModalOpen(true);
  };

  const displayName = contactDetails?.name || 
    contact.name || 
    [contactDetails?.firstName || contact.firstName, contactDetails?.lastName || contact.lastName]
      .filter(Boolean).join(' ') ||
    'Unknown';

  const contactPhone = contactDetails?.phone || contact.phone;
  const contactEmail = contactDetails?.email || contact.email;
  const contactAddress = contactDetails?.address1 
    ? `${contactDetails.address1}${contactDetails.city ? `, ${contactDetails.city}` : ''}${contactDetails.state ? `, ${contactDetails.state}` : ''} ${contactDetails.postalCode || ''}`.trim()
    : null;

  return (
    <>
      {/* Backdrop */}
      <Box
        onClick={onClose}
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          bgcolor: alpha(theme.palette.common.black, 0.5),
          zIndex: Z_INDEX.CONTACT_PROFILE_BACKDROP,
          backdropFilter: 'blur(4px)'
        }}
      />

      <Card
        elevation={8}
        sx={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: { xs: '95%', sm: '90%', md: '800px' },
          maxWidth: '800px',
          maxHeight: '90vh',
          zIndex: Z_INDEX.CONTACT_PROFILE_CARD,
          display: 'flex',
          flexDirection: 'column',
          borderRadius: 3,
          border: `2px solid ${theme.palette.primary.main}`
        }}
      >
        <CardHeader
          avatar={
            <Avatar
              sx={{
                bgcolor: theme.palette.primary.main,
                width: 56,
                height: 56,
                fontSize: '1.5rem',
                fontWeight: 600
              }}
            >
              {displayName
                .split(' ')
                .map(n => n[0])
                .slice(0, 2)
                .join('')
                .toUpperCase()}
            </Avatar>
          }
          title={
            <Typography variant="h5" fontWeight={700}>
              {displayName}
            </Typography>
          }
          subheader={
            <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ mt: 1 }}>
              {contactPhone && (
                <Chip
                  icon={<PhoneIcon />}
                  label={formatPhoneNumber(contactPhone)}
                  size="small"
                  variant="outlined"
                />
              )}
              {contactEmail && (
                <Chip
                  icon={<EmailIcon />}
                  label={contactEmail}
                  size="small"
                  variant="outlined"
                />
              )}
            </Stack>
          }
          action={
            <Stack direction="row" spacing={1}>
              <Button
                variant="outlined"
                size="small"
                startIcon={<EditIcon />}
                onClick={() => {
                  // TODO: Add edit contact modal
                  console.log('Edit contact:', contact.id);
                }}
              >
                Edit
              </Button>
              <IconButton onClick={onClose} size="small">
                <CloseIcon />
              </IconButton>
            </Stack>
          }
          sx={{
            bgcolor: alpha(theme.palette.primary.main, 0.08),
            borderBottom: `1px solid ${theme.palette.divider}`
          }}
        />

        <CardContent sx={{ flex: 1, overflow: 'auto', p: 3 }}>
          {loading && (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          )}

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          {!loading && !error && (
            <Stack spacing={3}>
              {/* Contact Information */}
              <Box>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
                  Contact Information
                </Typography>
                <Grid container spacing={2}>
                  {contactPhone && (
                    <Grid item xs={12} sm={6}>
                      <Paper sx={{ p: 2, bgcolor: alpha(theme.palette.primary.main, 0.04) }}>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <PhoneIcon color="primary" />
                          <Box>
                            <Typography variant="caption" color="text.secondary">
                              Phone
                            </Typography>
                            <Typography variant="body1" fontWeight={500}>
                              {formatPhoneNumber(contactPhone)}
                            </Typography>
                          </Box>
                        </Stack>
                      </Paper>
                    </Grid>
                  )}
                  {contactEmail && (
                    <Grid item xs={12} sm={6}>
                      <Paper sx={{ p: 2, bgcolor: alpha(theme.palette.primary.main, 0.04) }}>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <EmailIcon color="primary" />
                          <Box>
                            <Typography variant="caption" color="text.secondary">
                              Email
                            </Typography>
                            <Typography variant="body1" fontWeight={500}>
                              {contactEmail}
                            </Typography>
                          </Box>
                        </Stack>
                      </Paper>
                    </Grid>
                  )}
                  {contactAddress && (
                    <Grid item xs={12}>
                      <Paper sx={{ p: 2, bgcolor: alpha(theme.palette.primary.main, 0.04) }}>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <LocationOnIcon color="primary" />
                          <Box>
                            <Typography variant="caption" color="text.secondary">
                              Address
                            </Typography>
                            <Typography variant="body1" fontWeight={500}>
                              {contactAddress}
                            </Typography>
                          </Box>
                        </Stack>
                      </Paper>
                    </Grid>
                  )}
                </Grid>
              </Box>

              <Divider />

              {/* Pets Section */}
              <Box>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    Pets ({pets.length})
                  </Typography>
                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={handleAddPet}
                    size="small"
                  >
                    Add Pet
                  </Button>
                </Stack>

                {pets.length === 0 ? (
                  <Paper
                    sx={{
                      p: 4,
                      textAlign: 'center',
                      bgcolor: alpha(theme.palette.grey[500], 0.08)
                    }}
                  >
                    <PetsIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
                    <Typography variant="body1" color="text.secondary">
                      No pets associated with this contact
                    </Typography>
                    <Button
                      variant="outlined"
                      startIcon={<AddIcon />}
                      onClick={handleAddPet}
                      sx={{ mt: 2 }}
                    >
                      Add First Pet
                    </Button>
                  </Paper>
                ) : (
                  <Grid container spacing={2}>
                    {pets.map((pet) => {
                      const vaccines = petVaccines[pet.id] || [];
                      const approvedVaccines = vaccines.filter(v => isVaccineApproved(v));
                      const expiredVaccines = vaccines.filter(v => isVaccineExpired(v.properties?.expirationDate));
                      
                      return (
                        <Grid item xs={12} sm={6} md={4} key={pet.id}>
                          <Card
                            sx={{
                              cursor: 'pointer',
                              transition: 'all 0.2s',
                              border: expiredVaccines.length > 0 
                                ? `2px solid ${theme.palette.error.main}`
                                : approvedVaccines.length === vaccines.length && vaccines.length > 0
                                  ? `2px solid ${theme.palette.success.main}`
                                  : '1px solid transparent',
                              '&:hover': {
                                transform: 'translateY(-4px)',
                                boxShadow: 4
                              }
                            }}
                            onClick={() => handleViewPet(pet.id)}
                          >
                            <CardContent>
                              <Stack spacing={1.5}>
                                <Stack direction="row" spacing={2} alignItems="center">
                                  <Avatar
                                    sx={{
                                      bgcolor: theme.palette.secondary.main,
                                      width: 48,
                                      height: 48
                                    }}
                                  >
                                    <PetsIcon />
                                  </Avatar>
                                  <Box sx={{ flex: 1, minWidth: 0 }}>
                                    <Typography variant="subtitle1" fontWeight={600} noWrap>
                                      {getPetName(pet)}
                                    </Typography>
                                    {getPetBreed(pet) && (
                                      <Typography variant="caption" color="text.secondary" noWrap>
                                        {getPetBreed(pet)}
                                      </Typography>
                                    )}
                                  </Box>
                                  <IconButton
                                    size="small"
                                    color="primary"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setAppointmentBookingModal({ petId: pet.id });
                                    }}
                                    sx={{
                                      bgcolor: alpha(theme.palette.primary.main, 0.1),
                                      '&:hover': {
                                        bgcolor: alpha(theme.palette.primary.main, 0.2)
                                      }
                                    }}
                                    title="Book Appointment"
                                  >
                                    <CalendarTodayIcon fontSize="small" />
                                  </IconButton>
                                </Stack>

                                {/* Vaccine Status */}
                                {vaccines.length > 0 && (
                                  <Box>
                                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                                      <VaccinesIcon fontSize="small" color="action" />
                                      <Typography variant="caption" fontWeight={600}>
                                        Vaccines ({approvedVaccines.length}/{vaccines.length})
                                      </Typography>
                                    </Stack>
                                    {expiredVaccines.length > 0 && (
                                      <Chip
                                        icon={<WarningIcon />}
                                        label={`${expiredVaccines.length} Expired`}
                                        size="small"
                                        color="error"
                                        sx={{ fontSize: '0.7rem' }}
                                      />
                                    )}
                                    {vaccines.slice(0, 2).map((vaccine) => {
                                      const approved = isVaccineApproved(vaccine);
                                      const expired = isVaccineExpired(vaccine.properties?.expirationDate);
                                      return (
                                        <Chip
                                          key={vaccine.id}
                                          icon={approved ? <CheckCircleIcon /> : <CancelIcon />}
                                          label={`${vaccine.properties?.vaccineType || 'Vaccine'} ${expired ? '(Expired)' : ''}`}
                                          size="small"
                                          color={approved && !expired ? 'success' : expired ? 'error' : 'default'}
                                          sx={{ 
                                            fontSize: '0.7rem',
                                            mr: 0.5,
                                            mb: 0.5
                                          }}
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            handleVaccineApproval(vaccine.id, !approved);
                                          }}
                                          disabled={updatingVaccine === vaccine.id}
                                        />
                                      );
                                    })}
                                    {vaccines.length > 2 && (
                                      <Typography variant="caption" color="text.secondary">
                                        +{vaccines.length - 2} more
                                      </Typography>
                                    )}
                                  </Box>
                                )}
                              </Stack>
                            </CardContent>
                          </Card>
                        </Grid>
                      );
                    })}
                  </Grid>
                )}
              </Box>
            </Stack>
          )}
        </CardContent>
      </Card>

      {/* Add Pet Modal */}
      <PetRecordModal
        open={addPetModalOpen}
        onClose={() => setAddPetModalOpen(false)}
        contactId={contact.id}
        contactName={displayName}
        onPetSaved={handlePetSaved}
      />

      {/* View Pet Modal */}
      {selectedPetId && (
        <PetProfileModal
          open={viewPetModalOpen}
          onClose={() => {
            setViewPetModalOpen(false);
            setSelectedPetId(null);
          }}
          contactId={contact.id}
          contactName={displayName}
        />
      )}

      {/* Appointment Booking Modal */}
      {appointmentBookingModal && (
        <AppointmentBookingModal
          open={Boolean(appointmentBookingModal)}
          onClose={() => setAppointmentBookingModal(null)}
          initialContactId={contact.id}
          initialContactName={displayName}
          initialPetIds={[appointmentBookingModal.petId]}
          onAppointmentCreated={() => {
            if (onContactUpdated) {
              onContactUpdated();
            }
          }}
        />
      )}
    </>
  );
};

export default ContactProfileCard;


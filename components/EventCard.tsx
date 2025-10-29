import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Avatar,
  Chip,
  Divider,
  IconButton,
  Tooltip,
  Badge,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Link,
  TextField,
  CircularProgress,
  Stack,
  useTheme
} from '@mui/material';
import { format } from 'date-fns';
import { alpha, darken } from '@mui/material/styles';
import PersonIcon from '@mui/icons-material/Person';
import PlaceIcon from '@mui/icons-material/Place';
import NoteIcon from '@mui/icons-material/Note';
import AddIcon from '@mui/icons-material/Add';
import PhoneIcon from '@mui/icons-material/Phone';
import PetsIcon from '@mui/icons-material/Pets';
import SmsIcon from '@mui/icons-material/Sms';
import EmailIcon from '@mui/icons-material/Email';
import NotesModal from './NotesModal';
import AddNoteModal from './AddNoteModal';
import PetProfileModal from './PetProfileModal';
import PetIcons from './PetIcons';
import { getContact, sendSmsToContact, sendEmailToContact } from '@/services/staff-api.service';
import { findMatchingPetForAppointment, petHasActiveIcons, PetForAppointment } from '@/services/pet-icons.service';

// Add new PhoneModal component within the same file
interface PhoneModalProps {
  open: boolean;
  onClose: () => void;
  contactName?: string;
  phoneNumber?: string;
}

const PhoneModal: React.FC<PhoneModalProps> = ({ 
  open, 
  onClose, 
  contactName,
  phoneNumber
}) => {
  const theme = useTheme();
  // Format phone number for display and link
  const formattedPhoneNumber = phoneNumber?.replace(/\D/g, '');
  const displayPhoneNumber = phoneNumber || 'No phone number available';
  
  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      maxWidth="xs" 
      fullWidth
    >
      <DialogTitle
        sx={{
          background: theme.customGradients.primary || theme.palette.primary.main,
          color: theme.palette.primary.contrastText
        }}
      >
        <Typography variant="h6">
          {contactName ? `Call ${contactName}` : 'Call Client'}
        </Typography>
      </DialogTitle>
      <DialogContent sx={{ pt: 3, pb: 2 }}>
        <Box sx={{ 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center',
          py: 2
        }}>
          <Avatar
            sx={{
              bgcolor: theme.palette.primary.main,
              color: theme.palette.primary.contrastText,
              width: 56,
              height: 56,
              mb: 2
            }}
          >
            <PhoneIcon fontSize="large" />
          </Avatar>
          
          <Typography variant="h6" sx={{ mb: 1 }}>
            {displayPhoneNumber}
          </Typography>
          
          {formattedPhoneNumber ? (
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Click the button below to call
            </Typography>
          ) : (
            <Typography variant="body2" color="error">
              No phone number available for this client
            </Typography>
          )}
          
          {formattedPhoneNumber && (
            <Button
              variant="contained"
              color="primary"
              component="a"
              href={`tel:${formattedPhoneNumber}`}
              startIcon={<PhoneIcon />}
              sx={{
                mt: 2,
                background: theme.customGradients.primary || theme.palette.primary.main,
                '&:hover': {
                  background: theme.customGradients.primary
                    ? theme.customGradients.primary
                    : theme.palette.primary.dark
                }
              }}
            >
              Call Now
            </Button>
          )}
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="inherit">
          Cancel
        </Button>
      </DialogActions>
    </Dialog>
  );
};

// SMS Modal Component
interface SmsModalProps {
  open: boolean;
  onClose: () => void;
  contactId?: string;
  contactName?: string;
  contactPhone?: string;
}

const SmsModal: React.FC<SmsModalProps> = ({ 
  open, 
  onClose, 
  contactId,
  contactName,
  contactPhone
}) => {
  const theme = useTheme();
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSendSms = async () => {
    if (!contactId) {
      setError('Contact ID is required');
      return;
    }

    if (!message.trim()) {
      setError('Please enter a message');
      return;
    }

    setSending(true);
    setError('');
    
    try {
      await sendSmsToContact(contactId, message);
      setSuccess(true);
      // Reset form after successful send
      setMessage('');
    } catch (err) {
      console.error('Error sending SMS:', err);
      setError('Failed to send SMS. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const handleClose = () => {
    // Reset state on close
    setMessage('');
    setError('');
    setSuccess(false);
    onClose();
  };

  return (
    <Dialog 
      open={open} 
      onClose={handleClose} 
      maxWidth="sm" 
      fullWidth
    >
      <DialogTitle
        sx={{
          background: theme.customGradients.primary || theme.palette.primary.main,
          color: theme.palette.primary.contrastText
        }}
      >
        <Typography variant="h6">
          {contactName ? `Send SMS to ${contactName}` : 'Send SMS'}
        </Typography>
      </DialogTitle>
      <DialogContent sx={{ pt: 3, pb: 2 }}>
        {success ? (
          <Box sx={{ textAlign: 'center', py: 2 }}>
            <Typography variant="h6" color="primary" gutterBottom>
              Message Sent Successfully!
            </Typography>
            <Typography variant="body1">
              Your SMS has been sent to {contactName}.
            </Typography>
          </Box>
        ) : (
          <>
            {contactPhone && (
              <Typography variant="body2" sx={{ mb: 2 }}>
                Phone: {contactPhone}
              </Typography>
            )}
            
            <TextField
              fullWidth
              label="Message"
              multiline
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type your message here..."
              variant="outlined"
              disabled={sending}
              error={!!error}
              helperText={error}
              sx={{ mb: 2 }}
            />
            
            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                variant="contained"
                color="primary"
                onClick={handleSendSms}
                disabled={sending || !message.trim()}
                startIcon={sending ? <CircularProgress size={20} /> : <SmsIcon />}
                sx={{
                  background: theme.customGradients.primary || theme.palette.primary.main,
                  '&:hover': {
                    background: theme.customGradients.primary
                      ? theme.customGradients.primary
                      : theme.palette.primary.dark
                  }
                }}
              >
                {sending ? 'Sending...' : 'Send SMS'}
              </Button>
            </Box>
          </>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} color="inherit">
          {success ? 'Close' : 'Cancel'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

// Email Modal Component
interface EmailModalProps {
  open: boolean;
  onClose: () => void;
  contactId?: string;
  contactName?: string;
  contactEmail?: string;
}

const EmailModal: React.FC<EmailModalProps> = ({ 
  open, 
  onClose, 
  contactId,
  contactName,
  contactEmail
}) => {
  const theme = useTheme();
  const [subject, setSubject] = useState('');
  const [emailContent, setEmailContent] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSendEmail = async () => {
    if (!contactId) {
      setError('Contact ID is required');
      return;
    }

    if (!subject.trim()) {
      setError('Please enter a subject');
      return;
    }

    if (!emailContent.trim()) {
      setError('Please enter email content');
      return;
    }

    setSending(true);
    setError('');
    
    try {
      // Convert plain text to basic HTML
      const htmlContent = emailContent.replace(/\n/g, '<br>');
      await sendEmailToContact(contactId, subject, htmlContent);
      setSuccess(true);
      // Reset form after successful send
      setSubject('');
      setEmailContent('');
    } catch (err) {
      console.error('Error sending email:', err);
      setError('Failed to send email. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const handleClose = () => {
    // Reset state on close
    setSubject('');
    setEmailContent('');
    setError('');
    setSuccess(false);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
    >
      <DialogTitle
        sx={{
          background: theme.customGradients.primary || theme.palette.primary.main,
          color: theme.palette.primary.contrastText
        }}
      >
        <Typography variant="h6">
          {contactName ? `Send Email to ${contactName}` : 'Send Email'}
        </Typography>
      </DialogTitle>
      <DialogContent sx={{ pt: 3, pb: 2 }}>
        {success ? (
          <Box sx={{ textAlign: 'center', py: 2 }}>
            <Typography variant="h6" color="primary" gutterBottom>
              Email Sent Successfully!
            </Typography>
            <Typography variant="body1">
              Your email has been sent to {contactName}.
            </Typography>
          </Box>
        ) : (
          <>
            {contactEmail && (
              <Typography variant="body2" sx={{ mb: 2 }}>
                Email: {contactEmail}
              </Typography>
            )}
            
            <TextField
              fullWidth
              label="Subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Enter email subject..."
              variant="outlined"
              disabled={sending}
              error={!!error && !subject.trim()}
              sx={{ mb: 2 }}
            />
            
            <TextField
              fullWidth
              label="Email Content"
              multiline
              rows={8}
              value={emailContent}
              onChange={(e) => setEmailContent(e.target.value)}
              placeholder="Type your email content here..."
              variant="outlined"
              disabled={sending}
              error={!!error && !emailContent.trim()}
              helperText={error}
              sx={{ mb: 2 }}
            />
            
            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                variant="contained"
                color="primary"
                onClick={handleSendEmail}
                disabled={sending || !subject.trim() || !emailContent.trim()}
                startIcon={sending ? <CircularProgress size={20} /> : <EmailIcon />}
                sx={{
                  background: theme.customGradients.primary || theme.palette.primary.main,
                  '&:hover': {
                    background: theme.customGradients.primary
                      ? theme.customGradients.primary
                      : theme.palette.primary.dark
                  }
                }}
              >
                {sending ? 'Sending...' : 'Send Email'}
              </Button>
            </Box>
          </>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} color="inherit">
          {success ? 'Close' : 'Cancel'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

interface EventCardProps {
  event: {
    id: string;
    title: string;
    startTime: string;
    endTime: string;
    contactInfo?: {
      id?: string;
      name?: string;
      email?: string;
      phone?: string;
    };
    location?: string;
    isCustomLocation?: boolean;
    notes?: string;
    contactId?: string;
  };
}

const EventCard: React.FC<EventCardProps> = ({ event }) => {
  const theme = useTheme();
  const [notesModalOpen, setNotesModalOpen] = useState(false);
  const [addNoteModalOpen, setAddNoteModalOpen] = useState(false);
  const [phoneModalOpen, setPhoneModalOpen] = useState(false);
  const [petProfileModalOpen, setPetProfileModalOpen] = useState(false);
  const [smsModalOpen, setSmsModalOpen] = useState(false);
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [contactData, setContactData] = useState<any>(null);
  const [loadingContact, setLoadingContact] = useState(false);
  
  // New state for pet data
  const [petForAppointment, setPetForAppointment] = useState<PetForAppointment | null>(null);
  const [loadingPetData, setLoadingPetData] = useState(false);
  const [petDataError, setPetDataError] = useState<string | null>(null);
  
  // Fetch contact details when the component mounts or contactId changes
  useEffect(() => {
    const fetchContactData = async () => {
      if (event.contactInfo?.id && !contactData) { // Only fetch if ID exists and data isn't already loaded
        setLoadingContact(true);
        try {
          const data = await getContact(event.contactInfo.id);
          if (data && data.contact) {
            setContactData(data.contact);
          } else {
            console.warn('Contact data not found for ID:', event.contactInfo.id);
            setContactData(null); // Explicitly set to null if not found
          }
        } catch (error) {
          console.error('Error fetching contact details:', error);
          setContactData(null); // Set to null on error
        } finally {
          setLoadingContact(false);
        }
      }
    };

    fetchContactData();
  }, [event.contactInfo?.id, contactData]); // Depend on contactId and contactData to prevent re-fetch if data already exists

  // Fetch pet data for the appointment
  useEffect(() => {
    const fetchPetData = async () => {
      const contactId = event.contactInfo?.id || event.contactId;
      if (!contactId || !event.title) return;
      
      setLoadingPetData(true);
      setPetDataError(null);
      
      try {
        const matchedPet = await findMatchingPetForAppointment(contactId, event.title);
        setPetForAppointment(matchedPet);
      } catch (error) {
        console.error('Error fetching pet data for appointment:', error);
        setPetDataError('Failed to load pet information');
        setPetForAppointment(null);
      } finally {
        setLoadingPetData(false);
      }
    };

    fetchPetData();
  }, [event.contactInfo?.id, event.contactId, event.title]);

  const startDateTime = new Date(event.startTime);
  const endDateTime = new Date(event.endTime);
  
  // Format the time to display
  const startTimeFormatted = format(startDateTime, 'h:mm a');
  const endTimeFormatted = format(endDateTime, 'h:mm a');
  const duration = Math.round((endDateTime.getTime() - startDateTime.getTime()) / (1000 * 60));
  
  // Get the effective contactId from either location
  const contactId = event.contactInfo?.id || event.contactId;
  
  // Determine card color based on appointment type (simple example)
  const isGrooming = event.title.toLowerCase().includes('groom');
  const isBath = event.title.toLowerCase().includes('bath');
  const isFace = event.title.toLowerCase().includes('face');
  
  const getBorderColor = () => {
    if (isGrooming) return theme.palette.info.main;
    if (isBath) return theme.palette.success.main;
    if (isFace) return theme.palette.warning.main;
    return theme.palette.grey[400];
  };

  const handleOpenNotesModal = async () => {
    // If we don't have contact data and we have a contactId, try to fetch it
    if (!contactData && contactId && !loadingContact) {
      setLoadingContact(true);
      try {
        const data = await getContact(contactId);
        if (data && data.contact) {
          setContactData(data.contact);
        }
      } catch (error) {
        console.error('Error fetching contact details:', error);
      } finally {
        setLoadingContact(false);
      }
    }
    
    setNotesModalOpen(true);
  };

  const handleCloseNotesModal = () => {
    setNotesModalOpen(false);
  };
  
  const handleOpenAddNoteModal = () => {
    setAddNoteModalOpen(true);
  };

  const handleCloseAddNoteModal = () => {
    setAddNoteModalOpen(false);
  };

  const handleOpenPhoneModal = () => {
    setPhoneModalOpen(true);
  };

  const handleClosePhoneModal = () => {
    setPhoneModalOpen(false);
  };
  
  const handleOpenPetProfileModal = async () => {
    // If we don't have contact data and we have a contactId, try to fetch it
    if (!contactData && contactId && !loadingContact) {
      setLoadingContact(true);
      try {
        const data = await getContact(contactId);
        if (data && data.contact) {
          setContactData(data.contact);
        }
      } catch (error) {
        console.error('Error fetching contact details:', error);
      } finally {
        setLoadingContact(false);
      }
    }
    
    setPetProfileModalOpen(true);
  };

  const handleClosePetProfileModal = () => {
    setPetProfileModalOpen(false);
  };

  const handleOpenSmsModal = () => {
    setSmsModalOpen(true);
  };

  const handleCloseSmsModal = () => {
    setSmsModalOpen(false);
  };

  const handleOpenEmailModal = () => {
    setEmailModalOpen(true);
  };

  const handleCloseEmailModal = () => {
    setEmailModalOpen(false);
  };

  // Get the contact name from either source, preferring fetched data
  const getDisplayName = () => {
    if (loadingContact) {
      return <CircularProgress size={16} sx={{ ml: 1 }} />;
    }
    if (contactData) {
      const fullName = `${contactData.firstName || ''} ${contactData.lastName || ''}`.trim();
      return fullName || contactData.name || 'Unknown Client'; // Use full name, fallback to name, then unknown
    }
    // Fallback if no contactId or fetch failed
    return event.contactInfo?.name || 'Unknown Client'; 
  };
  
  // Calculate the display name string to pass to modals
  const displayNameString = (() => {
    if (contactData) {
      const fullName = `${contactData.firstName || ''} ${contactData.lastName || ''}`.trim();
      return fullName || contactData.name || 'Unknown Client';
    }
    return event.contactInfo?.name || 'Unknown Client';
  })();
  
  // Get contact phone from either source
  const contactPhone = contactData?.phone || event.contactInfo?.phone;
  
  // Get contact email from either source
  const contactEmail = contactData?.email || event.contactInfo?.email;

  // Check if we should show pet icons
  const shouldShowPetIcons = petForAppointment && 
                           petForAppointment.petData && 
                           petHasActiveIcons(petForAppointment.petData);

  // Show pet name indicator if we have a matched pet
  const petNameIndicator = petForAppointment?.isMatched && petForAppointment.petData ? 
    (petForAppointment.petData.name || petForAppointment.petData.pet_name || petForAppointment.petData.properties?.name) : null;
  
  return (
    <>
      <Card
        sx={{
          mb: 2,
          borderLeft: 4,
          borderColor: getBorderColor(),
          backgroundColor: 'white',
          boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
          transition: 'all 0.2s ease',
          '&:hover': {
            boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
            transform: 'translateY(-2px)'
          }
        }}
      >
        <CardContent sx={{ p: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                {event.title}
              </Typography>
              
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1, mt: 0.5 }}>
                <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
                  {startTimeFormatted} - {endTimeFormatted}
                </Typography>
                <Chip 
                  label={`${duration} min`} 
                  size="small" 
                  sx={{ 
                    ml: 1, 
                    height: 20, 
                    fontSize: '0.7rem',
                    bgcolor: alpha(theme.palette.text.primary, 0.08)
                  }} 
                />
              </Box>

              {/* Pet Icons Section */}
              {shouldShowPetIcons && (
                <Box sx={{ mb: 1 }}>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    {loadingPetData ? (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <CircularProgress size={16} />
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                          Loading pet info...
                        </Typography>
                      </Box>
                    ) : petDataError ? (
                      <Typography variant="caption" sx={{ color: 'error.main' }}>
                        {petDataError}
                      </Typography>
                    ) : (
                      <>
                        {petNameIndicator && (
                          <Chip
                            label={petNameIndicator}
                            size="small"
                            sx={{
                              backgroundColor: alpha(theme.palette.success.main, 0.15),
                              color: theme.palette.success.main,
                              border: `1px solid ${alpha(theme.palette.success.main, 0.3)}`,
                              fontWeight: 600,
                              fontSize: '0.7rem'
                            }}
                          />
                        )}
                        <PetIcons 
                          petData={petForAppointment.petData} 
                          size="small"
                          maxIcons={4}
                          variant="minimal"
                        />
                      </>
                    )}
                  </Stack>
                </Box>
              )}
            </Box>
            
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              {contactId && (
                <>
                  <Tooltip title="View Pet Profile">
                    <IconButton 
                      size="small" 
                      onClick={handleOpenPetProfileModal}
                      sx={{ 
                        mr: 1,
                        color: theme.palette.success.main // Green color for pet icon
                      }}
                    >
                      <PetsIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="View Contact Notes">
                    <IconButton 
                      size="small" 
                      onClick={handleOpenNotesModal}
                      sx={{ mr: 1 }}
                    >
                      <NoteIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Add Note">
                    <IconButton 
                      size="small" 
                      onClick={handleOpenAddNoteModal}
                      color="primary"
                      sx={{ mr: 1 }}
                    >
                      <AddIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Call Client">
                    <IconButton 
                      size="small" 
                      onClick={handleOpenPhoneModal}
                      color="success"
                      sx={{ mr: 1 }}
                      disabled={!contactPhone}
                    >
                      <PhoneIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Send SMS">
                    <IconButton 
                      size="small" 
                      onClick={handleOpenSmsModal}
                      sx={{ 
                        mr: 1,
                        color: theme.palette.warning.main
                      }}
                      disabled={!contactPhone}
                    >
                      <SmsIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Send Email">
                    <IconButton 
                      size="small" 
                      onClick={handleOpenEmailModal}
                      sx={{ 
                        mr: 1,
                        color: theme.palette.info.main
                      }}
                      disabled={!contactEmail}
                    >
                      <EmailIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </>
              )}
              <Avatar 
                sx={{ 
                  bgcolor: theme.palette.primary.main,
                  color: theme.palette.primary.contrastText,
                  width: 36,
                  height: 36
                }}
              >
                <PersonIcon fontSize="small" />
              </Avatar>
            </Box>
          </Box>

          {/* Display Contact Name - Updated Logic */}
          {(contactId || event.contactInfo?.name) && (
            <Box sx={{ mt: 1 }}>
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                {getDisplayName()}
              </Typography>
              {/* Keep phone display as is, potentially update similarly if needed */}
              {event.contactInfo?.phone && (
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  {event.contactInfo.phone}
                </Typography>
              )}
            </Box>
          )}
          
          {event.location && (
            <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
              <PlaceIcon fontSize="small" sx={{ mr: 0.5, color: 'text.secondary', fontSize: '1rem' }} />
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {event.isCustomLocation ? 'Mobile: ' : ''}{event.location}
              </Typography>
            </Box>
          )}
          
          {event.notes && (
            <>
              <Divider sx={{ my: 1.5 }} />
              <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.8rem' }}>
                {event.notes}
              </Typography>
            </>
          )}
        </CardContent>
      </Card>

      {/* Notes Modal */}
      <NotesModal
        open={notesModalOpen}
        onClose={handleCloseNotesModal}
        contactId={contactId}
        contactName={displayNameString}
      />

      {/* Add Note Modal */}
      <AddNoteModal
        open={addNoteModalOpen}
        onClose={handleCloseAddNoteModal}
        contactId={contactId}
        contactName={displayNameString}
        onNoteAdded={() => {
          // Refresh notes if the note modal is also open
          if (notesModalOpen) {
            handleOpenNotesModal();
          }
        }}
      />
      
      {/* Phone Modal */}
      <PhoneModal
        open={phoneModalOpen}
        onClose={handleClosePhoneModal}
        contactName={displayNameString}
        phoneNumber={contactPhone}
      />
      
      {/* Pet Profile Modal */}
      <PetProfileModal
        open={petProfileModalOpen}
        onClose={handleClosePetProfileModal}
        contactId={contactId}
        contactName={displayNameString}
        eventId={event.id}
      />

      {/* New modals for SMS and Email */}
      <SmsModal
        open={smsModalOpen}
        onClose={handleCloseSmsModal}
        contactId={contactId}
        contactName={displayNameString}
        contactPhone={contactPhone}
      />

      <EmailModal
        open={emailModalOpen}
        onClose={handleCloseEmailModal}
        contactId={contactId}
        contactName={displayNameString}
        contactEmail={contactEmail}
      />
    </>
  );
};

export default EventCard; 

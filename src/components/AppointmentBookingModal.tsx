import React, { useState, useEffect, useCallback } from 'react';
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
  Stepper,
  Step,
  StepLabel,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  FormHelperText,
  Chip,
  Stack,
  Divider,
  Paper
} from '@mui/material';
import { format, addHours, startOfDay, setHours, setMinutes } from 'date-fns';
import ContactSearch from './ContactSearch';
import {
  createCalendarEvent,
  getCalendars,
  getContactPetAssociations,
  getPetRecord,
  ContactSearchResult,
  Pet,
  CreateCalendarEventOptions
} from '@/services/staff-api.service';
import { getLocationId } from '@/services/oauth.service';

interface Calendar {
  id: string;
  name: string;
  eventColor?: string;
  [key: string]: unknown;
}

interface AppointmentBookingModalProps {
  open: boolean;
  onClose: () => void;
  onAppointmentCreated?: () => void;
}

type BookingStep = 'customer' | 'details' | 'datetime' | 'review';

const AppointmentBookingModal: React.FC<AppointmentBookingModalProps> = ({
  open,
  onClose,
  onAppointmentCreated
}) => {
  const [activeStep, setActiveStep] = useState<BookingStep>('customer');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Form data
  const [selectedContact, setSelectedContact] = useState<ContactSearchResult | null>(null);
  const [selectedPetIds, setSelectedPetIds] = useState<string[]>([]);
  const [availablePets, setAvailablePets] = useState<Pet[]>([]);
  const [calendars, setCalendars] = useState<Calendar[]>([]);
  const [selectedCalendarId, setSelectedCalendarId] = useState<string>('');
  const [appointmentTitle, setAppointmentTitle] = useState('');
  const [appointmentDescription, setAppointmentDescription] = useState('');
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedStartTime, setSelectedStartTime] = useState<string>('09:00');
  const [durationHours, setDurationHours] = useState<number>(1);
  const [durationMinutes, setDurationMinutes] = useState<number>(0);

  const locationId = getLocationId();

  // Load calendars when modal opens
  useEffect(() => {
    if (open) {
      loadCalendars();
    }
  }, [open]);

  // Load pets when contact is selected
  useEffect(() => {
    if (selectedContact?.id && locationId) {
      loadPetsForContact(selectedContact.id);
    } else {
      setAvailablePets([]);
      setSelectedPetIds([]);
    }
  }, [selectedContact, locationId]);

  const loadCalendars = async () => {
    try {
      const response = await getCalendars();
      const calendarsList = Array.isArray(response?.calendars)
        ? response.calendars
        : Array.isArray(response)
          ? response
          : [];
      
      setCalendars(calendarsList as Calendar[]);
      
      // Auto-select first calendar if available
      if (calendarsList.length > 0 && !selectedCalendarId) {
        setSelectedCalendarId((calendarsList[0] as Calendar).id);
      }
    } catch (err) {
      console.error('Failed to load calendars:', err);
      setError('Failed to load calendars. Please try again.');
    }
  };

  const loadPetsForContact = async (contactId: string) => {
    if (!locationId) return;
    
    try {
      const petIds = await getContactPetAssociations(contactId, { locationId });
      if (petIds.length > 0) {
        const petRecords = await Promise.all(
          petIds.map(async (petId) => {
            try {
              return await getPetRecord(petId);
            } catch (err) {
              console.warn(`Failed to load pet ${petId}:`, err);
              return null;
            }
          })
        );
        setAvailablePets(petRecords.filter((pet): pet is Pet => Boolean(pet)));
      } else {
        setAvailablePets([]);
      }
    } catch (err) {
      console.error('Failed to load pets:', err);
      // Don't show error - contact might not have pets yet
      setAvailablePets([]);
    }
  };

  const handleContactSelect = (contact: ContactSearchResult) => {
    setSelectedContact(contact);
    setError(null);
    
    // Auto-generate title if contact has name
    if (!appointmentTitle && contact.name) {
      const petNames = availablePets
        .filter(p => selectedPetIds.includes(p.id))
        .map(p => p.name)
        .join(', ');
      setAppointmentTitle(petNames ? `${contact.name} - ${petNames}` : contact.name);
    }
  };

  const handleNext = () => {
    if (activeStep === 'customer') {
      if (!selectedContact) {
        setError('Please select a customer');
        return;
      }
      setActiveStep('details');
    } else if (activeStep === 'details') {
      if (!selectedCalendarId) {
        setError('Please select a calendar');
        return;
      }
      if (!appointmentTitle.trim()) {
        setError('Please enter an appointment title');
        return;
      }
      setActiveStep('datetime');
    } else if (activeStep === 'datetime') {
      setActiveStep('review');
    }
  };

  const handleBack = () => {
    if (activeStep === 'details') {
      setActiveStep('customer');
    } else if (activeStep === 'datetime') {
      setActiveStep('details');
    } else if (activeStep === 'review') {
      setActiveStep('datetime');
    }
  };

  const handleSubmit = async () => {
    if (!selectedContact || !selectedCalendarId) {
      setError('Missing required information');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Build start and end times
      const [hours, minutes] = selectedStartTime.split(':').map(Number);
      const startDateTime = setMinutes(setHours(startOfDay(selectedDate), hours), minutes);
      const totalDurationHours = durationHours + durationMinutes / 60;
      const endDateTime = addHours(startDateTime, totalDurationHours);

      const appointmentData: CreateCalendarEventOptions = {
        calendarId: selectedCalendarId,
        contactId: selectedContact.id,
        startTime: startDateTime,
        endTime: endDateTime,
        title: appointmentTitle.trim(),
        description: appointmentDescription.trim() || undefined,
        appointmentStatus: 'confirmed',
        toNotify: true
      };

      await createCalendarEvent(appointmentData);
      
      setSuccess(true);
      
      // Call callback to refresh appointments list
      if (onAppointmentCreated) {
        onAppointmentCreated();
      }

      // Auto-close after 2 seconds
      setTimeout(() => {
        handleClose();
      }, 2000);
    } catch (err: any) {
      console.error('Error creating appointment:', err);
      setError(err.message || 'Failed to create appointment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    // Reset form state
    setActiveStep('customer');
    setSelectedContact(null);
    setSelectedPetIds([]);
    setAvailablePets([]);
    setSelectedCalendarId('');
    setAppointmentTitle('');
    setAppointmentDescription('');
    setSelectedDate(new Date());
    setSelectedStartTime('09:00');
    setDurationHours(1);
    setDurationMinutes(0);
    setError(null);
    setSuccess(false);
    onClose();
  };

  const steps: Array<{ label: string; step: BookingStep }> = [
    { label: 'Customer', step: 'customer' },
    { label: 'Details', step: 'details' },
    { label: 'Date & Time', step: 'datetime' },
    { label: 'Review', step: 'review' }
  ];

  const stepIndex = steps.findIndex(s => s.step === activeStep);

  // Generate time slots (every 30 minutes from 8 AM to 6 PM)
  const timeSlots: string[] = [];
  for (let hour = 8; hour < 18; hour++) {
    timeSlots.push(`${hour.toString().padStart(2, '0')}:00`);
    timeSlots.push(`${hour.toString().padStart(2, '0')}:30`);
  }

  // Calculate end time for display
  const [startHours, startMinutes] = selectedStartTime.split(':').map(Number);
  const startDateTime = setMinutes(setHours(startOfDay(selectedDate), startHours), startMinutes);
  const endDateTime = addHours(startDateTime, durationHours + durationMinutes / 60);

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="md"
      aria-labelledby="appointment-booking-title"
    >
      <DialogTitle
        id="appointment-booking-title"
        sx={{
          bgcolor: (theme) => theme.palette.primary.main,
          color: (theme) => theme.palette.primary.contrastText
        }}
      >
        <Typography variant="h6">Create New Appointment</Typography>
      </DialogTitle>

      <DialogContent sx={{ pt: 3 }}>
        <Stepper activeStep={stepIndex} sx={{ mb: 4 }}>
          {steps.map((step) => (
            <Step key={step.step}>
              <StepLabel>{step.label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            Appointment created successfully!
          </Alert>
        )}

        {/* Step 1: Customer Selection */}
        {activeStep === 'customer' && (
          <Box>
            <Typography variant="h6" gutterBottom>
              Select Customer
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Search for an existing customer or select from recent searches
            </Typography>
            <ContactSearch
              onContactSelect={handleContactSelect}
              placeholder="Search customers by name, phone, or email..."
              maxResults={10}
            />
            {selectedContact && (
              <Paper sx={{ mt: 2, p: 2, bgcolor: 'action.selected' }}>
                <Typography variant="subtitle2" gutterBottom>
                  Selected Customer:
                </Typography>
                <Typography variant="body1" fontWeight={500}>
                  {selectedContact.name || 
                   [selectedContact.firstName, selectedContact.lastName].filter(Boolean).join(' ') ||
                   'Unknown'}
                </Typography>
                {selectedContact.phone && (
                  <Typography variant="body2" color="text.secondary">
                    Phone: {selectedContact.phone}
                  </Typography>
                )}
                {selectedContact.email && (
                  <Typography variant="body2" color="text.secondary">
                    Email: {selectedContact.email}
                  </Typography>
                )}
              </Paper>
            )}
          </Box>
        )}

        {/* Step 2: Appointment Details */}
        {activeStep === 'details' && (
          <Box>
            <Typography variant="h6" gutterBottom>
              Appointment Details
            </Typography>

            <Stack spacing={3} sx={{ mt: 2 }}>
              <FormControl fullWidth required error={!selectedCalendarId}>
                <InputLabel>Calendar</InputLabel>
                <Select
                  value={selectedCalendarId}
                  onChange={(e) => setSelectedCalendarId(e.target.value)}
                  label="Calendar"
                  disabled={loading}
                >
                  {calendars.map((calendar) => (
                    <MenuItem key={calendar.id} value={calendar.id}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {calendar.eventColor && (
                          <Box
                            sx={{
                              width: 16,
                              height: 16,
                              borderRadius: '50%',
                              bgcolor: calendar.eventColor
                            }}
                          />
                        )}
                        {calendar.name}
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
                {!selectedCalendarId && (
                  <FormHelperText>Please select a calendar</FormHelperText>
                )}
              </FormControl>

              <TextField
                fullWidth
                label="Appointment Title"
                value={appointmentTitle}
                onChange={(e) => setAppointmentTitle(e.target.value)}
                required
                disabled={loading}
                helperText="e.g., Grooming - Max, Boarding - Bella"
              />

              {availablePets.length > 0 && (
                <Box>
                  <Typography variant="subtitle2" gutterBottom>
                    Pets (optional)
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                    {availablePets.map((pet) => (
                      <Chip
                        key={pet.id}
                        label={pet.name}
                        onClick={() => {
                          setSelectedPetIds((prev) =>
                            prev.includes(pet.id)
                              ? prev.filter((id) => id !== pet.id)
                              : [...prev, pet.id]
                          );
                        }}
                        color={selectedPetIds.includes(pet.id) ? 'primary' : 'default'}
                        variant={selectedPetIds.includes(pet.id) ? 'filled' : 'outlined'}
                      />
                    ))}
                  </Stack>
                </Box>
              )}

              <TextField
                fullWidth
                label="Notes / Special Instructions"
                value={appointmentDescription}
                onChange={(e) => setAppointmentDescription(e.target.value)}
                multiline
                rows={3}
                disabled={loading}
                helperText="Add any special instructions or notes for this appointment"
              />
            </Stack>
          </Box>
        )}

        {/* Step 3: Date & Time */}
        {activeStep === 'datetime' && (
          <Box>
            <Typography variant="h6" gutterBottom>
              Date & Time
            </Typography>

            <Stack spacing={3} sx={{ mt: 2 }}>
              <TextField
                fullWidth
                label="Date"
                type="date"
                value={format(selectedDate, 'yyyy-MM-dd')}
                onChange={(e) => {
                  const newDate = new Date(e.target.value);
                  if (!isNaN(newDate.getTime())) {
                    setSelectedDate(newDate);
                  }
                }}
                InputLabelProps={{ shrink: true }}
                disabled={loading}
                required
              />

              <FormControl fullWidth required>
                <InputLabel>Start Time</InputLabel>
                <Select
                  value={selectedStartTime}
                  onChange={(e) => setSelectedStartTime(e.target.value)}
                  label="Start Time"
                  disabled={loading}
                >
                  {timeSlots.map((time) => (
                    <MenuItem key={time} value={time}>
                      {time}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Box>
                <Typography variant="subtitle2" gutterBottom>
                  Duration
                </Typography>
                <Stack direction="row" spacing={2} alignItems="center">
                  <FormControl sx={{ minWidth: 120 }}>
                    <InputLabel>Hours</InputLabel>
                    <Select
                      value={durationHours}
                      onChange={(e) => setDurationHours(Number(e.target.value))}
                      label="Hours"
                      disabled={loading}
                    >
                      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((h) => (
                        <MenuItem key={h} value={h}>
                          {h} {h === 1 ? 'hour' : 'hours'}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <FormControl sx={{ minWidth: 120 }}>
                    <InputLabel>Minutes</InputLabel>
                    <Select
                      value={durationMinutes}
                      onChange={(e) => setDurationMinutes(Number(e.target.value))}
                      label="Minutes"
                      disabled={loading}
                    >
                      {[0, 15, 30, 45].map((m) => (
                        <MenuItem key={m} value={m}>
                          {m} min
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Stack>
              </Box>

              <Paper sx={{ p: 2, bgcolor: 'action.selected' }}>
                <Typography variant="subtitle2" gutterBottom>
                  Appointment Summary:
                </Typography>
                <Typography variant="body2">
                  <strong>Start:</strong> {format(startDateTime, 'EEE, MMM d, yyyy h:mm a')}
                </Typography>
                <Typography variant="body2">
                  <strong>End:</strong> {format(endDateTime, 'EEE, MMM d, yyyy h:mm a')}
                </Typography>
                <Typography variant="body2" sx={{ mt: 1 }}>
                  <strong>Duration:</strong> {durationHours > 0 && `${durationHours} hour${durationHours > 1 ? 's' : ''} `}
                  {durationMinutes > 0 && `${durationMinutes} minute${durationMinutes > 1 ? 's' : ''}`}
                  {durationHours === 0 && durationMinutes === 0 && '0 minutes'}
                </Typography>
              </Paper>
            </Stack>
          </Box>
        )}

        {/* Step 4: Review */}
        {activeStep === 'review' && (
          <Box>
            <Typography variant="h6" gutterBottom>
              Review & Confirm
            </Typography>

            <Stack spacing={2} sx={{ mt: 2 }}>
              <Paper sx={{ p: 2 }}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  CUSTOMER
                </Typography>
                <Typography variant="body1" fontWeight={500}>
                  {selectedContact?.name || 
                   [selectedContact?.firstName, selectedContact?.lastName].filter(Boolean).join(' ') ||
                   'Unknown'}
                </Typography>
                {selectedContact?.phone && (
                  <Typography variant="body2" color="text.secondary">
                    {selectedContact.phone}
                  </Typography>
                )}
              </Paper>

              <Paper sx={{ p: 2 }}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  CALENDAR
                </Typography>
                <Typography variant="body1" fontWeight={500}>
                  {calendars.find(c => c.id === selectedCalendarId)?.name || 'Unknown'}
                </Typography>
              </Paper>

              <Paper sx={{ p: 2 }}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  APPOINTMENT
                </Typography>
                <Typography variant="body1" fontWeight={500} gutterBottom>
                  {appointmentTitle || 'Untitled'}
                </Typography>
                {selectedPetIds.length > 0 && (
                  <Box sx={{ mt: 1 }}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Pets:
                    </Typography>
                    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                      {availablePets
                        .filter(p => selectedPetIds.includes(p.id))
                        .map((pet) => (
                          <Chip key={pet.id} label={pet.name} size="small" />
                        ))}
                    </Stack>
                  </Box>
                )}
                {appointmentDescription && (
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    {appointmentDescription}
                  </Typography>
                )}
              </Paper>

              <Paper sx={{ p: 2 }}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  DATE & TIME
                </Typography>
                <Typography variant="body1" fontWeight={500}>
                  {format(startDateTime, 'EEEE, MMMM d, yyyy')}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {format(startDateTime, 'h:mm a')} - {format(endDateTime, 'h:mm a')}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  Duration: {durationHours > 0 && `${durationHours} hour${durationHours > 1 ? 's' : ''} `}
                  {durationMinutes > 0 && `${durationMinutes} minute${durationMinutes > 1 ? 's' : ''}`}
                </Typography>
              </Paper>
            </Stack>
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={handleClose} color="inherit" disabled={loading}>
          Cancel
        </Button>
        {activeStep !== 'customer' && (
          <Button onClick={handleBack} disabled={loading}>
            Back
          </Button>
        )}
        {activeStep !== 'review' ? (
          <Button
            onClick={handleNext}
            variant="contained"
            color="primary"
            disabled={loading}
          >
            Next
          </Button>
        ) : (
          <Button
            onClick={handleSubmit}
            variant="contained"
            color="primary"
            disabled={loading || success}
            startIcon={loading ? <CircularProgress size={20} /> : null}
          >
            {loading ? 'Creating...' : success ? 'Created!' : 'Create Appointment'}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default AppointmentBookingModal;


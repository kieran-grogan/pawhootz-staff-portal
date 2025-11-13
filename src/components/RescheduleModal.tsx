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
  Paper,
  Stack,
  Divider
} from '@mui/material';
import { format, addHours, startOfDay, setHours, setMinutes, parseISO } from 'date-fns';
import { getCalendars, updateAppointment, getAppointmentDetails, UpdateAppointmentOptions } from '@/services/staff-api.service';
import { getLocationId } from '@/services/oauth.service';

interface Calendar {
  id: string;
  name: string;
  eventColor?: string;
  [key: string]: unknown;
}

interface RescheduleModalProps {
  open: boolean;
  onClose: () => void;
  appointmentId: string;
  currentTitle?: string;
  currentCustomerName?: string;
  currentStartTime?: Date | number | string;
  currentEndTime?: Date | number | string;
  currentCalendarId?: string;
  currentDescription?: string;
  onAppointmentRescheduled?: () => void;
}

const RescheduleModal: React.FC<RescheduleModalProps> = ({
  open,
  onClose,
  appointmentId,
  currentTitle,
  currentCustomerName,
  currentStartTime,
  currentEndTime,
  currentCalendarId,
  currentDescription,
  onAppointmentRescheduled
}) => {
  const [loading, setLoading] = useState(false);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form data
  const [calendars, setCalendars] = useState<Calendar[]>([]);
  const [selectedCalendarId, setSelectedCalendarId] = useState<string>(currentCalendarId || '');
  const [appointmentTitle, setAppointmentTitle] = useState(currentTitle || '');
  const [appointmentDescription, setAppointmentDescription] = useState(currentDescription || '');
  
  // Parse current times
  const parseDate = (date?: Date | number | string): Date => {
    if (!date) return new Date();
    if (date instanceof Date) return date;
    if (typeof date === 'number') return new Date(date);
    try {
      return parseISO(date);
    } catch {
      return new Date(date);
    }
  };

  const currentStart = parseDate(currentStartTime);
  const currentEnd = parseDate(currentEndTime);
  const durationMs = currentEnd.getTime() - currentStart.getTime();
  const durationHours = Math.floor(durationMs / (1000 * 60 * 60));
  const durationMinutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60));

  const [selectedDate, setSelectedDate] = useState<Date>(currentStart);
  const [selectedStartTime, setSelectedStartTime] = useState<string>(
    format(currentStart, 'HH:mm')
  );
  const [durationHoursState, setDurationHoursState] = useState<number>(durationHours || 1);
  const [durationMinutesState, setDurationMinutesState] = useState<number>(durationMinutes || 0);

  const locationId = getLocationId();

  // Load calendars and appointment details when modal opens
  useEffect(() => {
    if (open) {
      loadCalendars();
      if (appointmentId && (!currentStartTime || !currentCalendarId)) {
        loadAppointmentDetails();
      }
    }
  }, [open, appointmentId]);

  // Initialize form with current values when they change
  useEffect(() => {
    if (currentCalendarId) {
      setSelectedCalendarId(currentCalendarId);
    }
    if (currentTitle) {
      setAppointmentTitle(currentTitle);
    }
    if (currentDescription !== undefined) {
      setAppointmentDescription(currentDescription);
    }
    if (currentStartTime) {
      const start = parseDate(currentStartTime);
      setSelectedDate(start);
      setSelectedStartTime(format(start, 'HH:mm'));
    }
    if (currentEndTime && currentStartTime) {
      const start = parseDate(currentStartTime);
      const end = parseDate(currentEndTime);
      const durationMs = end.getTime() - start.getTime();
      const hours = Math.floor(durationMs / (1000 * 60 * 60));
      const minutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60));
      setDurationHoursState(hours || 1);
      setDurationMinutesState(minutes || 0);
    }
  }, [currentCalendarId, currentTitle, currentDescription, currentStartTime, currentEndTime]);

  const loadCalendars = async () => {
    try {
      const response = await getCalendars();
      const calendarsList = Array.isArray(response?.calendars)
        ? response.calendars
        : Array.isArray(response)
          ? response
          : [];
      
      setCalendars(calendarsList as Calendar[]);
      
      // Set calendar if not already set
      if (!selectedCalendarId && calendarsList.length > 0) {
        setSelectedCalendarId((calendarsList[0] as Calendar).id);
      }
    } catch (err) {
      console.error('Failed to load calendars:', err);
      setError('Failed to load calendars. Please try again.');
    }
  };

  const loadAppointmentDetails = async () => {
    if (!appointmentId) return;
    
    setLoadingDetails(true);
    try {
      const details = await getAppointmentDetails(appointmentId);
      
      if (details.calendarId) {
        setSelectedCalendarId(details.calendarId);
      }
      if (details.title) {
        setAppointmentTitle(details.title);
      }
      if (details.description) {
        setAppointmentDescription(details.description);
      }
      if (details.startTime) {
        const start = parseDate(details.startTime);
        setSelectedDate(start);
        setSelectedStartTime(format(start, 'HH:mm'));
      }
      if (details.endTime && details.startTime) {
        const start = parseDate(details.startTime);
        const end = parseDate(details.endTime);
        const durationMs = end.getTime() - start.getTime();
        const hours = Math.floor(durationMs / (1000 * 60 * 60));
        const minutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60));
        setDurationHoursState(hours || 1);
        setDurationMinutesState(minutes || 0);
      }
    } catch (err: any) {
      console.error('Failed to load appointment details:', err);
      setError(err.message || 'Failed to load appointment details.');
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleSubmit = async () => {
    if (!selectedCalendarId) {
      setError('Please select a calendar');
      return;
    }

    if (!appointmentTitle.trim()) {
      setError('Please enter an appointment title');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Build start and end times
      const [hours, minutes] = selectedStartTime.split(':').map(Number);
      const startDateTime = setMinutes(setHours(startOfDay(selectedDate), hours), minutes);
      const totalDurationHours = durationHoursState + durationMinutesState / 60;
      const endDateTime = addHours(startDateTime, totalDurationHours);

      const updateData: UpdateAppointmentOptions = {
        eventId: appointmentId,
        calendarId: selectedCalendarId,
        startTime: startDateTime,
        endTime: endDateTime,
        title: appointmentTitle.trim(),
        description: appointmentDescription.trim() || undefined,
        toNotify: true
      };

      await updateAppointment(updateData);
      
      // Call callback to refresh appointments list
      if (onAppointmentRescheduled) {
        onAppointmentRescheduled();
      }

      // Close dialog
      handleClose();
    } catch (err: any) {
      console.error('Error rescheduling appointment:', err);
      setError(err.message || 'Failed to reschedule appointment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    // Reset error state
    setError(null);
    onClose();
  };

  // Generate time slots (every 30 minutes from 8 AM to 6 PM)
  const timeSlots: string[] = [];
  for (let hour = 8; hour < 18; hour++) {
    timeSlots.push(`${hour.toString().padStart(2, '0')}:00`);
    timeSlots.push(`${hour.toString().padStart(2, '0')}:30`);
  }

  // Calculate end time for display
  const [startHours, startMinutes] = selectedStartTime.split(':').map(Number);
  const startDateTime = setMinutes(setHours(startOfDay(selectedDate), startHours), startMinutes);
  const endDateTime = addHours(startDateTime, durationHoursState + durationMinutesState / 60);

  // Calculate original end time for comparison
  const originalEnd = parseDate(currentEndTime);

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="md"
      aria-labelledby="reschedule-appointment-title"
    >
      <DialogTitle
        id="reschedule-appointment-title"
        sx={{
          bgcolor: (theme) => theme.palette.primary.main,
          color: (theme) => theme.palette.primary.contrastText
        }}
      >
        <Typography variant="h6">Reschedule Appointment</Typography>
      </DialogTitle>

      <DialogContent sx={{ pt: 3 }}>
        {loadingDetails && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {!loadingDetails && (
          <>
            {currentCustomerName && (
              <Paper sx={{ p: 2, mb: 3, bgcolor: 'action.selected' }}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  CURRENT APPOINTMENT
                </Typography>
                <Typography variant="body1" fontWeight={500} gutterBottom>
                  Customer: {currentCustomerName}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Current Time: {format(parseDate(currentStartTime), 'EEEE, MMMM d, yyyy h:mm a')} - {format(originalEnd, 'h:mm a')}
                </Typography>
              </Paper>
            )}

            <Stack spacing={3}>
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
              />

              <TextField
                fullWidth
                label="Notes / Special Instructions"
                value={appointmentDescription}
                onChange={(e) => setAppointmentDescription(e.target.value)}
                multiline
                rows={3}
                disabled={loading}
              />

              <Divider />

              <Typography variant="h6" gutterBottom>
                New Date & Time
              </Typography>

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
                      value={durationHoursState}
                      onChange={(e) => setDurationHoursState(Number(e.target.value))}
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
                      value={durationMinutesState}
                      onChange={(e) => setDurationMinutesState(Number(e.target.value))}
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
                  New Appointment Time:
                </Typography>
                <Typography variant="body2">
                  <strong>Start:</strong> {format(startDateTime, 'EEEE, MMM d, yyyy h:mm a')}
                </Typography>
                <Typography variant="body2">
                  <strong>End:</strong> {format(endDateTime, 'EEEE, MMM d, yyyy h:mm a')}
                </Typography>
                <Typography variant="body2" sx={{ mt: 1 }}>
                  <strong>Duration:</strong> {durationHoursState > 0 && `${durationHoursState} hour${durationHoursState > 1 ? 's' : ''} `}
                  {durationMinutesState > 0 && `${durationMinutesState} minute${durationMinutesState > 1 ? 's' : ''}`}
                  {durationHoursState === 0 && durationMinutesState === 0 && '0 minutes'}
                </Typography>
              </Paper>
            </Stack>
          </>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={handleClose} color="inherit" disabled={loading || loadingDetails}>
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          color="primary"
          disabled={loading || loadingDetails || !selectedCalendarId || !appointmentTitle.trim()}
          startIcon={loading ? <CircularProgress size={20} /> : null}
        >
          {loading ? 'Rescheduling...' : 'Reschedule Appointment'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default RescheduleModal;





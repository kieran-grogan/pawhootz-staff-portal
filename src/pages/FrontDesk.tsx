import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Divider,
  IconButton,
  Skeleton,
  Snackbar,
  Stack,
  Tooltip,
  Typography
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import NoteAddIcon from '@mui/icons-material/NoteAdd';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import PetsIcon from '@mui/icons-material/Pets';
import TimelineIcon from '@mui/icons-material/Timeline';
import { format, endOfDay, startOfDay } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { useStaffAuth } from '../contexts/StaffAuthContext';
import StatusBadge, { AppointmentStatus } from '../components/StatusBadge';
import PetChips from '../components/PetChips';
import AddNoteModal from '../../components/AddNoteModal';
import {
  ContactNote,
  Pet,
  createContactNote,
  deleteContactNote,
  getAllLocationEvents,
  getContact,
  getContactNotes,
  getContactPetAssociations,
  getPetRecord
} from '../../services/staff-api.service';

interface FrontDeskAppointment {
  eventId: string;
  title: string;
  startTime: number;
  endTime?: number;
  contactId?: string;
  contactName: string;
  contactEmail?: string;
  contactPhone?: string;
  calendarName?: string;
  pets: Pet[];
  status: AppointmentStatus;
  lastStatusNoteId?: string;
  lastStatusAt?: number;
}

interface UndoState {
  appointmentId: string;
  contactId: string;
  noteId: string;
  previousStatus: AppointmentStatus;
  previousNoteId?: string;
}

const STATUS_PREFIX = '[STATUS]';
const statusOrder: AppointmentStatus[] = ['scheduled', 'arrived', 'in_service', 'completed'];

const statusLabel: Record<AppointmentStatus, string> = {
  scheduled: 'Scheduled',
  arrived: 'Arrived',
  in_service: 'In Service',
  completed: 'Completed'
};

const normalizeTimestamp = (value: unknown): number | null => {
  if (typeof value === 'number') {
    return value;
  }
  if (typeof value === 'string') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : Date.parse(value);
  }
  return null;
};

const parseStatusFromNote = (note: ContactNote): { status: AppointmentStatus; createdAt: number } | null => {
  const body = note.body || '';
  if (!body.startsWith(STATUS_PREFIX)) {
    return null;
  }

  const [, statusTextRaw] = body.split(STATUS_PREFIX);
  const statusText = statusTextRaw?.trim().toLowerCase() ?? '';

  let status: AppointmentStatus | null = null;
  if (statusText.startsWith('arrived')) {
    status = 'arrived';
  } else if (statusText.startsWith('in service') || statusText.startsWith('in-service')) {
    status = 'in_service';
  } else if (statusText.startsWith('completed') || statusText.startsWith('complete')) {
    status = 'completed';
  }

  if (!status) {
    return null;
  }

  const createdAt = Date.parse(note.createdAt);
  if (!Number.isFinite(createdAt)) {
    return null;
  }

  return { status, createdAt };
};

const resolveStatusFromNotes = (
  notes: ContactNote[],
  eventStartTime: number
): { status: AppointmentStatus; noteId?: string; notedAt?: number } => {
  const relevant = notes
    .map((note) => {
      const parsed = parseStatusFromNote(note);
      if (!parsed) {
        return null;
      }
      if (parsed.createdAt < eventStartTime) {
        return null;
      }
      return {
        status: parsed.status,
        createdAt: parsed.createdAt,
        noteId: note.id
      };
    })
    .filter((entry): entry is { status: AppointmentStatus; createdAt: number; noteId: string } => Boolean(entry))
    .sort((a, b) => b.createdAt - a.createdAt);

  if (relevant.length === 0) {
    return { status: 'scheduled' };
  }

  const latest = relevant[0];
  return { status: latest.status, noteId: latest.noteId, notedAt: latest.createdAt };
};

const statusRank = (status: AppointmentStatus) => statusOrder.indexOf(status);

const FrontDeskPage: React.FC = () => {
  const navigate = useNavigate();
  const { role, locationId } = useStaffAuth();
  const [appointments, setAppointments] = useState<FrontDeskAppointment[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [noteModal, setNoteModal] = useState<{
    open: boolean;
    contactId: string;
    contactName: string;
  } | null>(null);
  const [undoState, setUndoState] = useState<UndoState | null>(null);
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [snackbarMessage, setSnackbarMessage] = useState<string>('');

  useEffect(() => {
    if (role && role !== 'frontdesk') {
      navigate(role === 'groomer' ? '/dashboard' : '/select-role', { replace: true });
    }
  }, [navigate, role]);

  const loadAppointments = useCallback(async () => {
    if (!locationId) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const now = new Date();
      const rangeStart = startOfDay(now);
      const rangeEnd = endOfDay(now);
      const { events } = await getAllLocationEvents(rangeStart, rangeEnd);

      const sortedEvents = [...events].sort((a, b) => {
        const aStart = normalizeTimestamp((a as { startTime?: unknown }).startTime) ?? 0;
        const bStart = normalizeTimestamp((b as { startTime?: unknown }).startTime) ?? 0;
        return aStart - bStart;
      });

      const rows: FrontDeskAppointment[] = await Promise.all(
        sortedEvents.map(async (event) => {
          const startTime = normalizeTimestamp((event as { startTime?: unknown }).startTime) ?? Date.now();
          const endTime = normalizeTimestamp((event as { endTime?: unknown }).endTime) ?? undefined;
          const fallbackIdBase = (event as { title?: string }).title ?? 'event';
          const eventId = (event as { id?: string }).id ?? `${startTime}-${fallbackIdBase}`;
          const calendarName = (event as { calendarName?: string }).calendarName;
          const title = (event as { title?: string }).title ?? calendarName ?? 'Appointment';
          const contactId = (event as { contactId?: string }).contactId;

          let contactName = (event as { contactName?: string }).contactName
            ?? (event as { contact?: { name?: string } }).contact?.name
            ?? 'Guest';
          let contactEmail = (event as { contact?: { email?: string } }).contact?.email;
          let contactPhone = (event as { contact?: { phone?: string } }).contact?.phone;

          let pets: Pet[] = [];
          let notes: ContactNote[] = [];

          if (contactId) {
            const [contactResponse, fetchedNotes, petIds] = await Promise.all([
              getContact(contactId).catch(() => null),
              getContactNotes(contactId).catch(() => []),
              getContactPetAssociations(contactId, { locationId }).catch(() => [])
            ]);

            const contactData = (contactResponse as { contact?: Record<string, unknown>; name?: string }) ?? null;
            const contact = (contactData && 'contact' in contactData)
              ? (contactData as { contact?: Record<string, unknown> }).contact ?? null
              : contactData;

            if (contact) {
              const contactRecord = contact as Record<string, unknown>;
              if (typeof contactRecord.name === 'string') {
                contactName = contactRecord.name;
              }
              if (typeof contactRecord.email === 'string') {
                contactEmail = contactRecord.email;
              }
              if (typeof contactRecord.phone === 'string') {
                contactPhone = contactRecord.phone;
              }
            }

            notes = fetchedNotes;

            if (petIds.length > 0) {
              const petRecords = await Promise.all(
                petIds.map(async (petId) => {
                  try {
                    return await getPetRecord(petId);
                  } catch (petError) {
                    console.warn('Failed to load pet record', petError);
                    return null;
                  }
                })
              );
              pets = petRecords.filter((pet): pet is Pet => Boolean(pet));
            }
          }

          const statusInfo = resolveStatusFromNotes(notes, startTime);

          return {
            eventId,
            title,
            startTime,
            endTime,
            contactId,
            contactName,
            contactEmail,
            contactPhone,
            calendarName,
            pets,
            status: statusInfo.status,
            lastStatusNoteId: statusInfo.noteId,
            lastStatusAt: statusInfo.notedAt
          };
        })
      );

      setAppointments(rows);
    } catch (err) {
      console.error('Failed to load front desk appointments', err);
      setError('Unable to load appointments. Please refresh.');
    } finally {
      setLoading(false);
    }
  }, [locationId]);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      loadAppointments();
    }, 1000 * 60 * 5);

    return () => window.clearInterval(interval);
  }, [loadAppointments]);

  const handleStatusChange = useCallback(async (
    appointment: FrontDeskAppointment,
    nextStatus: AppointmentStatus
  ) => {
    if (!appointment.contactId) {
      return;
    }

    const previousStatus = appointment.status;
    if (statusRank(nextStatus) <= statusRank(previousStatus)) {
      return;
    }

    setAppointments((current) =>
      current.map((item) =>
        item.eventId === appointment.eventId
          ? { ...item, status: nextStatus }
          : item
      )
    );

    const noteText = `${STATUS_PREFIX} ${statusLabel[nextStatus]}`;

    try {
      const createdNote = await createContactNote(appointment.contactId, noteText);

      setAppointments((current) =>
        current.map((item) =>
          item.eventId === appointment.eventId
            ? {
              ...item,
              status: nextStatus,
              lastStatusNoteId: createdNote.id,
              lastStatusAt: Date.parse(createdNote.createdAt)
            }
            : item
        )
      );

      setUndoState({
        appointmentId: appointment.eventId,
        contactId: appointment.contactId,
        noteId: createdNote.id,
        previousStatus,
        previousNoteId: appointment.lastStatusNoteId
      });
      setSnackbarMessage(`Status changed to ${statusLabel[nextStatus]} for ${appointment.contactName}`);
      setSnackbarOpen(true);
    } catch (error) {
      console.error('Failed to update status', error);
      setError('Could not update status. Please try again.');
      setAppointments((current) =>
        current.map((item) =>
          item.eventId === appointment.eventId
            ? { ...item, status: previousStatus }
            : item
        )
      );
    }
  }, []);

  const handleUndo = useCallback(async () => {
    if (!undoState) {
      return;
    }

    try {
      await deleteContactNote(undoState.contactId, undoState.noteId);
      setAppointments((current) =>
        current.map((item) =>
          item.eventId === undoState.appointmentId
            ? {
              ...item,
              status: undoState.previousStatus,
              lastStatusNoteId: undoState.previousNoteId
            }
            : item
        )
      );
    } catch (error) {
      console.error('Failed to undo status', error);
      setError('Undo failed. Please refresh.');
    } finally {
      setSnackbarOpen(false);
      setUndoState(null);
    }
  }, [undoState]);

  const openNoteModal = useCallback((appointment: FrontDeskAppointment) => {
    if (!appointment.contactId) {
      return;
    }

    setNoteModal({
      open: true,
      contactId: appointment.contactId,
      contactName: appointment.contactName
    });
  }, []);

  const handleNoteModalClose = useCallback(() => {
    setNoteModal(null);
  }, []);

  const handleNoteAdded = useCallback(() => {
    loadAppointments();
  }, [loadAppointments]);

  const appointmentSkeletons = useMemo(
    () => (
      <Stack spacing={2}>
        {Array.from({ length: 3 }).map((_, index) => (
          <Card key={index}>
            <CardContent>
              <Stack spacing={1}>
                <Skeleton variant="text" width="40%" height={28} />
                <Skeleton variant="text" width="60%" height={20} />
                <Skeleton variant="rounded" width="100%" height={32} />
              </Stack>
            </CardContent>
          </Card>
        ))}
      </Stack>
    ),
    []
  );

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700 }}>
            Today’s Appointments
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Front Desk · Mobile-first · Fast actions
          </Typography>
        </Box>
        <Stack direction="row" spacing={1} alignItems="center">
          <Tooltip title="Refresh">
            <IconButton color="primary" onClick={loadAppointments}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        </Stack>
      </Stack>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {loading && appointmentSkeletons}

      {!loading && appointments.length === 0 && !error && (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 6 }}>
            <PetsIcon color="disabled" sx={{ fontSize: 48, mb: 2 }} />
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              You’re all caught up!
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              No appointments found for today. Refresh to check for new bookings.
            </Typography>
            <Button variant="contained" onClick={loadAppointments} startIcon={<RefreshIcon />}>
              Refresh
            </Button>
          </CardContent>
        </Card>
      )}

      <Stack spacing={2}>
        {appointments.map((appointment) => {
          const startTimeLabel = format(new Date(appointment.startTime), 'h:mm a');
          const disableArrived = statusRank(appointment.status) >= statusRank('arrived');
          const disableInService = statusRank(appointment.status) >= statusRank('in_service');
          const disableCompleted = statusRank(appointment.status) >= statusRank('completed');

          return (
            <Card key={appointment.eventId}>
              <CardContent>
                <Stack
                  direction={{ xs: 'column', md: 'row' }}
                  spacing={3}
                  divider={<Divider flexItem orientation="vertical" sx={{ display: { xs: 'none', md: 'block' } }} />}
                >
                  <Stack spacing={1} flex={1}>
                    <Typography variant="subtitle2" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                      {startTimeLabel}
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      {appointment.contactName}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {appointment.title}
                    </Typography>
                    {appointment.contactPhone && (
                      <Typography variant="body2" color="text.secondary">
                        {appointment.contactPhone}
                      </Typography>
                    )}
                  </Stack>

                  <Stack spacing={1} flex={1}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Pet(s)
                    </Typography>
                    <PetChips pets={appointment.pets} loading={false} />
                  </Stack>

                  <Stack spacing={1} alignItems={{ xs: 'flex-start', md: 'center' }}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Status
                    </Typography>
                    <StatusBadge status={appointment.status} />
                    {appointment.lastStatusAt && (
                      <Typography variant="caption" color="text.secondary">
                        Updated {format(new Date(appointment.lastStatusAt), 'h:mm a')}
                      </Typography>
                    )}
                  </Stack>
                </Stack>

                <Stack
                  direction={{ xs: 'column', md: 'row' }}
                  spacing={1}
                  sx={{ mt: 3 }}
                >
                  <Button
                    variant="outlined"
                    startIcon={<TimelineIcon />}
                    disabled={disableArrived}
                    onClick={() => handleStatusChange(appointment, 'arrived')}
                  >
                    Check-In
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<CheckCircleOutlineIcon />}
                    disabled={disableInService}
                    onClick={() => handleStatusChange(appointment, 'in_service')}
                  >
                    In Service
                  </Button>
                  <Button
                    variant="contained"
                    startIcon={<CheckCircleOutlineIcon />}
                    disabled={disableCompleted}
                    onClick={() => handleStatusChange(appointment, 'completed')}
                  >
                    Completed
                  </Button>
                  <Button
                    variant="text"
                    startIcon={<NoteAddIcon />}
                    onClick={() => openNoteModal(appointment)}
                  >
                    Add Note
                  </Button>
                  <Button
                    variant="text"
                    startIcon={<TaskAltIcon />}
                    onClick={() => {
                      setUndoState(null);
                      setSnackbarMessage('Follow-up tasks coming soon');
                      setSnackbarOpen(true);
                    }}
                  >
                    Follow-Up Task
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          );
        })}
      </Stack>

      <AddNoteModal
        open={Boolean(noteModal)}
        contactId={noteModal?.contactId}
        contactName={noteModal?.contactName}
        onClose={handleNoteModalClose}
        onNoteAdded={handleNoteAdded}
      />

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={5000}
        onClose={() => {
          setSnackbarOpen(false);
          setUndoState(null);
        }}
        message={snackbarMessage}
        action={
          undoState ? (
            <Button color="secondary" size="small" onClick={handleUndo}>
              Undo
            </Button>
          ) : undefined
        }
      />
    </Container>
  );
};

export default FrontDeskPage;

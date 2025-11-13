import React, { Suspense, useCallback, useEffect, useMemo, useState, lazy } from 'react';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  Paper,
  Skeleton,
  Snackbar,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography
} from '@mui/material';
import { alpha, darken, useTheme } from '@mui/material/styles';
import RefreshIcon from '@mui/icons-material/Refresh';
import NoteAddIcon from '@mui/icons-material/NoteAdd';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import PetsIcon from '@mui/icons-material/Pets';
import TimelineIcon from '@mui/icons-material/Timeline';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import ScheduleIcon from '@mui/icons-material/Schedule';
import HolidayVillageIcon from '@mui/icons-material/HolidayVillage';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import AddIcon from '@mui/icons-material/Add';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import EditIcon from '@mui/icons-material/Edit';
import CancelIcon from '@mui/icons-material/Cancel';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import CollectionsIcon from '@mui/icons-material/Collections';
import VaccinesIcon from '@mui/icons-material/Vaccines';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { IconButton, Menu, MenuItem, ListItemIcon, ListItemText } from '@mui/material';
import { format, endOfDay, startOfDay } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { useStaffAuth } from '@/contexts/StaffAuthContext';
import StatusBadge, {
  APPOINTMENT_STATUS_COLORS as statusChipColor,
  APPOINTMENT_STATUS_LABELS as statusLabel,
  AppointmentStatus
} from '@/components/StatusBadge';
import { formatPhoneNumber } from '@/utils/phoneUtils';
import PetChips from '@/components/PetChips';
import AddNoteModal from '@/components/AddNoteModal';
import TaskDrawer from '@/components/TaskDrawer';
import ContactSearch from '@/components/ContactSearch';
import AppointmentBookingModal from '@/components/AppointmentBookingModal';
import RescheduleModal from '@/components/RescheduleModal';
import CancelAppointmentDialog from '@/components/CancelAppointmentDialog';
import PhotoUploadModal from '@/components/PhotoUploadModal';
import PhotoGallery from '@/components/PhotoGallery';
import PetRecordModal from '@/components/PetRecordModal';
import ContactProfileCard from '@/components/ContactProfileCard';
import ContactFormModal from '@/components/ContactFormModal';
import VaccineApprovalModal from '@/components/VaccineApprovalModal';
import {
  ContactNote,
  Pet,
  createContactNote,
  deleteContactNote,
  getAllLocationEvents,
  getContact,
  getContactNotes,
  getContactPetAssociations,
  getPetRecord,
  ContactSearchResult,
  searchPendingVaccineRecords
} from '@/services/staff-api.service';

interface FrontDeskAppointment {
  eventId: string;
  title: string;
  startTime: number;
  endTime?: number;
  contactId?: string;
  contactName: string;
  contactEmail?: string;
  contactPhone?: string;
  calendarId?: string;
  calendarName?: string;
  calendarColor?: string;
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

type TaskSummary = { open: number; completed: number };

const getInitials = (name: string): string => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return 'FD';
  }

  const initials = parts.slice(0, 2).map((part) => part[0]?.toUpperCase() ?? '').join('');
  return initials || 'FD';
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
  const theme = useTheme();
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
  const [statusFilter, setStatusFilter] = useState<'all' | AppointmentStatus>('all');
  const [taskSummary, setTaskSummary] = useState<Record<string, TaskSummary>>({});
  const [taskDrawer, setTaskDrawer] = useState<{ contactId: string; contactName: string } | null>(null);
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);
  const [appointmentModalOpen, setAppointmentModalOpen] = useState(false);
  const [rescheduleModal, setRescheduleModal] = useState<{ appointment: FrontDeskAppointment } | null>(null);
  const [cancelDialog, setCancelDialog] = useState<{ appointment: FrontDeskAppointment } | null>(null);
  const [actionMenuAnchor, setActionMenuAnchor] = useState<{ element: HTMLElement; appointment: FrontDeskAppointment } | null>(null);
  const [photoUploadModal, setPhotoUploadModal] = useState<{ appointment: FrontDeskAppointment } | null>(null);
  const [photoGalleryModal, setPhotoGalleryModal] = useState<{ appointment: FrontDeskAppointment } | null>(null);
  const [addPetModal, setAddPetModal] = useState<{ contactId: string; contactName: string } | null>(null);
  const [contactProfileCard, setContactProfileCard] = useState<ContactSearchResult | null>(null);
  const [newContactModalOpen, setNewContactModalOpen] = useState(false);
  const [vaccineApprovalModalOpen, setVaccineApprovalModalOpen] = useState(false);
  const [pendingVaccineCount, setPendingVaccineCount] = useState<number | null>(null);
  const [loadingVaccineCount, setLoadingVaccineCount] = useState(false);

  const [activeSection, setActiveSection] = useState<'boarding' | 'queue'>('queue');

  const primaryMain = theme.palette.primary.main;
  const primaryDark = theme.palette.primary.dark ?? darken(primaryMain, 0.25);
  const heroGradient =
    theme.customGradients?.frontDeskHero || `linear-gradient(135deg, ${primaryMain} 0%, ${primaryDark} 100%)`;
  const heroShadow = `0 16px 40px ${alpha(theme.palette.common.black, 0.35)}`;
  const whiteOverlay = (opacity: number) => alpha(theme.palette.common.white, opacity);
  const cardShadow = `0 12px 32px ${alpha(theme.palette.common.black, 0.12)}`;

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
          const calendarId = (event as { calendarId?: string }).calendarId;
          const calendarName = (event as { calendarName?: string }).calendarName;
          const calendarColor = (event as { calendarColor?: string }).calendarColor;
          const title = (event as { title?: string }).title ?? calendarName ?? 'Appointment';
          const contactId = (event as { contactId?: string }).contactId;

          // Extract contact name from event data - check multiple possible fields
          const eventContact = (event as { contact?: Record<string, unknown> }).contact;
          let contactName = (event as { contactName?: string }).contactName;
          
          if (!contactName && eventContact) {
            if (typeof eventContact.name === 'string' && eventContact.name.trim()) {
              contactName = eventContact.name.trim();
            } else {
              const firstName = typeof eventContact.firstName === 'string' ? eventContact.firstName.trim() : '';
              const lastName = typeof eventContact.lastName === 'string' ? eventContact.lastName.trim() : '';
              const fullName = [firstName, lastName].filter(Boolean).join(' ').trim();
              if (fullName) {
                contactName = fullName;
              }
            }
          }
          
          // Fallback to 'Guest' only if no contact name found anywhere
          if (!contactName) {
            contactName = 'Guest';
          }
          
          let contactEmail = eventContact && typeof eventContact.email === 'string' ? eventContact.email : undefined;
          let contactPhone = eventContact && typeof eventContact.phone === 'string' ? eventContact.phone : undefined;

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
              
              // Extract contact name - check name field first, then construct from firstName/lastName
              if (typeof contactRecord.name === 'string' && contactRecord.name.trim()) {
                contactName = contactRecord.name.trim();
              } else {
                const firstName = typeof contactRecord.firstName === 'string' ? contactRecord.firstName.trim() : '';
                const lastName = typeof contactRecord.lastName === 'string' ? contactRecord.lastName.trim() : '';
                const fullName = [firstName, lastName].filter(Boolean).join(' ').trim();
                if (fullName) {
                  contactName = fullName;
                }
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
            calendarId,
            calendarName,
            calendarColor,
            pets,
            status: statusInfo.status,
            lastStatusNoteId: statusInfo.noteId,
            lastStatusAt: statusInfo.notedAt
          };
        })
      );

      setAppointments(rows);
      setLastUpdated(Date.now());
      setTaskSummary((current) => {
        const allowedIds = new Set(
          rows
            .map((item) => item.contactId)
            .filter((value): value is string => Boolean(value))
        );

        if (allowedIds.size === 0) {
          return {};
        }

        const next: Record<string, TaskSummary> = {};
        Object.entries(current).forEach(([contactId, summary]) => {
          if (allowedIds.has(contactId)) {
            next[contactId] = summary;
          }
        });

        return next;
      });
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

  const loadPendingVaccineCount = useCallback(async () => {
    if (!locationId) {
      return;
    }

    setLoadingVaccineCount(true);
    try {
      const pendingVaccines = await searchPendingVaccineRecords(locationId);
      setPendingVaccineCount(pendingVaccines.length);
    } catch (err) {
      console.error('Failed to load pending vaccine count', err);
      setPendingVaccineCount(null);
    } finally {
      setLoadingVaccineCount(false);
    }
  }, [locationId]);

  useEffect(() => {
    loadPendingVaccineCount();
    const interval = window.setInterval(() => {
      loadPendingVaccineCount();
    }, 1000 * 60 * 5); // Refresh every 5 minutes

    return () => window.clearInterval(interval);
  }, [loadPendingVaccineCount]);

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

      const notedAt = normalizeTimestamp(createdNote.createdAt) ?? Date.now();

      setAppointments((current) =>
        current.map((item) =>
          item.eventId === appointment.eventId
            ? {
              ...item,
              status: nextStatus,
              lastStatusNoteId: createdNote.id,
              lastStatusAt: notedAt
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

  const handleFilterChange = useCallback((_: React.MouseEvent<HTMLElement>, nextValue: 'all' | AppointmentStatus | null) => {
    if (!nextValue) {
      return;
    }
    setStatusFilter(nextValue);
  }, []);

  const handleTaskDrawerOpen = useCallback((appointment: FrontDeskAppointment) => {
    if (!appointment.contactId) {
      setSnackbarMessage('No contact is linked to this appointment yet.');
      setSnackbarOpen(true);
      return;
    }

    setTaskDrawer({ contactId: appointment.contactId, contactName: appointment.contactName });
  }, [setSnackbarMessage, setSnackbarOpen]);

  const handleTaskDrawerClose = useCallback(() => {
    setTaskDrawer(null);
  }, []);

  const handleTaskSummaryChange = useCallback((contactId: string, summary: TaskSummary) => {
    setTaskSummary((current) => ({ ...current, [contactId]: summary }));
  }, []);

  const handleSectionSelect = useCallback((section: 'boarding' | 'queue') => {
    setActiveSection(section);
  }, []);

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

  const filteredAppointments = useMemo(() => {
    if (statusFilter === 'all') {
      return appointments;
    }
    return appointments.filter((appointment) => appointment.status === statusFilter);
  }, [appointments, statusFilter]);

  const appointmentStats = useMemo(() => {
    return appointments.reduce(
      (acc, appointment) => {
        acc.total += 1;
        acc[appointment.status] += 1;
        return acc;
      },
      {
        total: 0,
        scheduled: 0,
        arrived: 0,
        in_service: 0,
        completed: 0
      } as Record<'total' | AppointmentStatus, number>
    );
  }, [appointments]);

  const todayLabel = useMemo(() => format(new Date(), 'EEEE, MMMM d'), []);
  const lastUpdatedLabel = useMemo(
    () => (lastUpdated ? format(new Date(lastUpdated), 'h:mm a') : null),
    [lastUpdated]
  );

  const filterOptions: Array<'all' | AppointmentStatus> = ['all', ...statusOrder];
  const BoardingCapacityPanel = lazy(() => import('@/components/BoardingCapacityPanel'));

  const sectionOptions = useMemo(() => ([
    {
      id: 'boarding' as const,
      label: 'Boarding Houses',
      description: 'Check boarding occupancy',
      icon: HolidayVillageIcon
    },
    {
      id: 'queue' as const,
      label: 'Client Queue',
      description: 'Manage arrivals and status updates',
      icon: FormatListBulletedIcon
    }
  ]), []);

  const renderQueueSection = () => (
    <>
              <Stack
                direction={{ xs: 'column', md: 'row' }}
                spacing={2}
                alignItems={{ xs: 'flex-start', md: 'center' }}
                justifyContent="space-between"
              >
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  Client queue
                </Typography>
                <ToggleButtonGroup
                  value={statusFilter}
                  exclusive
                  onChange={handleFilterChange}
                  color="primary"
                  size="small"
                >
                  {filterOptions.map((option) => {
                    const label = option === 'all' ? 'All' : statusLabel[option];
                    const count = option === 'all' ? appointmentStats.total : appointmentStats[option];
                    return (
                      <ToggleButton key={option} value={option} sx={{ textTransform: 'none', fontWeight: 600 }}>
                        {label} ({count})
                      </ToggleButton>
                    );
                  })}
                </ToggleButtonGroup>
              </Stack>

              {error && (
                <Alert severity="error" onClose={() => setError(null)}>
                  {error}
                </Alert>
              )}

              {loading && appointmentSkeletons}

              {!loading && filteredAppointments.length === 0 && !error && (
                <Card sx={{ borderRadius: 4 }}>
                  <CardContent sx={{ textAlign: 'center', py: 6 }}>
                    <PetsIcon color="disabled" sx={{ fontSize: 48, mb: 2 }} />
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      {statusFilter === 'all' ? 'You’re all caught up!' : `No ${statusLabel[statusFilter]} appointments yet.`}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      Refresh to see the latest bookings and client updates.
                    </Typography>
                    <Button variant="contained" onClick={loadAppointments} startIcon={<RefreshIcon />}>
                      Refresh
                    </Button>
                  </CardContent>
                </Card>
              )}

              {!loading && filteredAppointments.length > 0 && (
                <Stack spacing={3}>
                  {filteredAppointments.map((appointment) => {
                    const startTimeLabel = format(new Date(appointment.startTime), 'h:mm a');
                    const disableArrived = statusRank(appointment.status) >= statusRank('arrived');
                    const disableInService = statusRank(appointment.status) >= statusRank('in_service');
                    const disableCompleted = statusRank(appointment.status) >= statusRank('completed');
                    const summary = appointment.contactId ? taskSummary[appointment.contactId] : undefined;

                    return (
                      <Card
                        key={appointment.eventId}
                        sx={{
                          borderRadius: 4,
                          border: (theme) => `1px solid ${theme.palette.divider}`,
                          boxShadow: cardShadow
                        }}
                      >
                        <CardContent sx={{ p: { xs: 3, md: 4 } }}>
                          <Stack spacing={3}>
                            <Stack
                              direction={{ xs: 'column', md: 'row' }}
                              spacing={3}
                              justifyContent="space-between"
                              alignItems={{ xs: 'flex-start', md: 'center' }}
                            >
                              <Stack direction="row" spacing={2} alignItems="center" sx={{ width: '100%' }}>
                                <Avatar
                                  sx={{
                                    bgcolor: appointment.calendarColor ?? 'primary.main',
                                    color: 'common.white',
                                    width: 56,
                                    height: 56,
                                    fontWeight: 600
                                  }}
                                >
                                  {getInitials(appointment.contactName)}
                                </Avatar>
                                <Box sx={{ flex: 1, minWidth: 0 }}>
                                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5, flexWrap: 'wrap' }}>
                                    <ScheduleIcon fontSize="small" color="action" />
                                    <Typography variant="body2" color="text.secondary">
                                      {startTimeLabel}
                                      {appointment.calendarName ? ` • ${appointment.calendarName}` : ''}
                                    </Typography>
                                  </Stack>
                                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5, wordBreak: 'break-word' }}>
                                    {appointment.contactName}
                                  </Typography>
                                  <Typography variant="body2" color="text.secondary" sx={{ wordBreak: 'break-word' }}>
                                    {appointment.title}
                                  </Typography>
                                </Box>
                              </Stack>
                              <Stack spacing={1} alignItems={{ xs: 'flex-start', md: 'flex-end' }}>
                                <Stack direction="row" spacing={1} alignItems="center">
                                  <StatusBadge status={appointment.status} />
                                  <IconButton
                                    size="small"
                                    onClick={(e) => setActionMenuAnchor({ element: e.currentTarget, appointment })}
                                    sx={{ color: 'text.secondary' }}
                                  >
                                    <MoreVertIcon fontSize="small" />
                                  </IconButton>
                                </Stack>
                                {appointment.lastStatusAt && (
                                  <Typography variant="caption" color="text.secondary">
                                    Updated {format(new Date(appointment.lastStatusAt), 'h:mm a')}
                                  </Typography>
                                )}
                                {appointment.contactId && (
                                  <Chip
                                    size="small"
                                    onClick={() => handleTaskDrawerOpen(appointment)}
                                    icon={<TaskAltIcon fontSize="small" />}
                                    label={summary ? `${summary.open} open task${summary.open === 1 ? '' : 's'}` : 'Track tasks'}
                                    color={summary && summary.open > 0 ? 'warning' : 'default'}
                                    variant={summary && summary.open > 0 ? 'filled' : 'outlined'}
                                    sx={{ cursor: 'pointer' }}
                                  />
                                )}
                              </Stack>
                            </Stack>

                            <Divider />

                            <Stack direction={{ xs: 'column', md: 'row' }} spacing={3}>
                              <Box flex={1}>
                                <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1, letterSpacing: '0.08em' }}>
                                  CONTACT
                                </Typography>
                                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                                  {appointment.contactPhone && (
                                    <Chip
                                      component="a"
                                      href={`tel:${appointment.contactPhone}`}
                                      clickable
                                      icon={<PhoneIcon fontSize="small" />}
                                      label={formatPhoneNumber(appointment.contactPhone)}
                                      variant="outlined"
                                      size="small"
                                    />
                                  )}
                                  {appointment.contactEmail && (
                                    <Chip
                                      component="a"
                                      href={`mailto:${appointment.contactEmail}`}
                                      clickable
                                      icon={<EmailIcon fontSize="small" />}
                                      label={appointment.contactEmail}
                                      variant="outlined"
                                      size="small"
                                    />
                                  )}
                                  {!appointment.contactPhone && !appointment.contactEmail && (
                                    <Typography variant="body2" color="text.secondary">
                                      No contact details on file.
                                    </Typography>
                                  )}
                                </Stack>
                              </Box>
                              <Box flex={1}>
                                <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1, letterSpacing: '0.08em' }}>
                                  PETS
                                </Typography>
                                <PetChips pets={appointment.pets} loading={false} />
                              </Box>
                              <Box flex={1}>
                                <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1, letterSpacing: '0.08em' }}>
                                  STATUS TRACKER
                                </Typography>
                                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                                  {statusOrder.map((stage) => (
                                    <Chip
                                      key={stage}
                                      label={statusLabel[stage]}
                                      size="small"
                                      color={statusRank(appointment.status) >= statusRank(stage) ? statusChipColor[stage] : 'default'}
                                      variant={statusRank(appointment.status) >= statusRank(stage) ? 'filled' : 'outlined'}
                                    />
                                  ))}
                                </Stack>
                              </Box>
                            </Stack>

                            <Divider />

                            <Stack
                              direction={{ xs: 'column', md: 'row' }}
                              spacing={1.5}
                              alignItems={{ xs: 'stretch', md: 'center' }}
                              justifyContent="space-between"
                            >
                              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} flexWrap="wrap" useFlexGap>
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
                              </Stack>
                              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                                <Button variant="text" startIcon={<NoteAddIcon />} onClick={() => openNoteModal(appointment)}>
                                  Add Note
                                </Button>
                                <Button
                                  variant="text"
                                  startIcon={<TaskAltIcon />}
                                  onClick={() => handleTaskDrawerOpen(appointment)}
                                  disabled={!appointment.contactId}
                                >
                                  {summary ? `Tasks (${summary.open})` : 'Follow-up tasks'}
                                </Button>
                              </Stack>
                            </Stack>
                          </Stack>
                        </CardContent>
                      </Card>
                    );
                  })}
                </Stack>
              )}

    </>
  );

  return (
    <Box sx={{ bgcolor: (muiTheme) => muiTheme.palette.grey[50], minHeight: '100vh' }}>
      <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
        <Stack spacing={4}>
          <Box
            sx={{
              p: { xs: 3, md: 4 },
              borderRadius: 4,
              background: heroGradient,
              color: theme.palette.common.white,
              boxShadow: heroShadow
            }}
          >
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              spacing={3}
              justifyContent="space-between"
              alignItems={{ xs: 'flex-start', md: 'center' }}
            >
              <Box>
                <Typography variant="overline" sx={{ letterSpacing: '0.18em', opacity: 0.75 }}>
                  Front Desk
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 700, mt: 0.5 }}>
                  Today’s schedule
                </Typography>
                <Typography variant="body1" sx={{ opacity: 0.9 }}>
                  {todayLabel}
                </Typography>
              </Box>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ xs: 'stretch', sm: 'center' }}>
                <Chip
                  variant="outlined"
                  color="default"
                  icon={<PetsIcon sx={{ color: 'inherit !important' }} />}
                  label={`${appointmentStats.total} appointments`}
                  sx={{
                    bgcolor: whiteOverlay(0.16),
                    color: theme.palette.common.white,
                    borderColor: whiteOverlay(0.25),
                    fontWeight: 600
                  }}
                />
                {lastUpdatedLabel && (
                  <Chip
                    variant="outlined"
                    color="default"
                    icon={<ScheduleIcon sx={{ color: 'inherit !important' }} />}
                    label={`Updated ${lastUpdatedLabel}`}
                    sx={{
                      bgcolor: whiteOverlay(0.12),
                      color: theme.palette.common.white,
                      borderColor: whiteOverlay(0.25),
                      fontWeight: 600
                    }}
                  />
                )}
                <Button
                  variant="contained"
                  onClick={() => setAppointmentModalOpen(true)}
                  startIcon={<AddIcon />}
                  sx={{
                    bgcolor: whiteOverlay(0.22),
                    color: theme.palette.common.white,
                    fontWeight: 600,
                    '&:hover': {
                      bgcolor: whiteOverlay(0.3)
                    }
                  }}
                >
                  New Appointment
                </Button>
                <Button
                  variant="outlined"
                  onClick={loadAppointments}
                  startIcon={<RefreshIcon />}
                  sx={{
                    bgcolor: whiteOverlay(0.16),
                    color: theme.palette.common.white,
                    borderColor: whiteOverlay(0.25),
                    fontWeight: 600,
                    '&:hover': {
                      bgcolor: whiteOverlay(0.24),
                      borderColor: whiteOverlay(0.35)
                    }
                  }}
                >
                  Refresh
                </Button>
                <Button
                  variant={pendingVaccineCount !== null && pendingVaccineCount > 0 ? 'contained' : 'outlined'}
                  onClick={() => setVaccineApprovalModalOpen(true)}
                  startIcon={
                    pendingVaccineCount !== null && pendingVaccineCount === 0 ? (
                      <CheckCircleIcon />
                    ) : (
                      <VaccinesIcon />
                    )
                  }
                  sx={{
                    bgcolor:
                      pendingVaccineCount !== null && pendingVaccineCount > 0
                        ? whiteOverlay(0.28)
                        : whiteOverlay(0.16),
                    color: theme.palette.common.white,
                    borderColor: whiteOverlay(0.25),
                    fontWeight: 600,
                    position: 'relative',
                    '&:hover': {
                      bgcolor:
                        pendingVaccineCount !== null && pendingVaccineCount > 0
                          ? whiteOverlay(0.35)
                          : whiteOverlay(0.24),
                      borderColor: whiteOverlay(0.35)
                    }
                  }}
                >
                  {loadingVaccineCount
                    ? 'Loading...'
                    : pendingVaccineCount !== null && pendingVaccineCount > 0
                      ? `Vaccines (${pendingVaccineCount})`
                      : 'Vaccines'}
                  {pendingVaccineCount !== null && pendingVaccineCount > 0 && (
                    <Box
                      sx={{
                        position: 'absolute',
                        top: -4,
                        right: -4,
                        width: 20,
                        height: 20,
                        borderRadius: '50%',
                        bgcolor: 'error.main',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: `2px solid ${theme.palette.common.white}`
                      }}
                    >
                      <Typography variant="caption" sx={{ color: 'white', fontWeight: 700, fontSize: '0.7rem' }}>
                        {pendingVaccineCount > 99 ? '99+' : pendingVaccineCount}
                      </Typography>
                    </Box>
                  )}
                </Button>
              </Stack>
            </Stack>

            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              useFlexGap
              flexWrap="wrap"
              sx={{ mt: 3 }}
            >
              {[
                { label: 'Scheduled', value: appointmentStats.scheduled },
                { label: 'Arrived', value: appointmentStats.arrived },
                { label: 'In Service', value: appointmentStats.in_service },
                { label: 'Completed', value: appointmentStats.completed }
              ].map((stat) => (
                <Box
                  key={stat.label}
                  sx={{
                    flex: { xs: '1 1 100%', sm: '1 1 calc(50% - 8px)', md: '1 1 0' },
                    minWidth: 150,
                    borderRadius: 3,
                    border: `1px solid ${whiteOverlay(0.25)}`,
                    bgcolor: whiteOverlay(0.14),
                    px: 3,
                    py: 2.5
                  }}
                >
                  <Typography variant="h5" sx={{ fontWeight: 700 }}>
                    {stat.value}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.85 }}>
                    {stat.label}
                  </Typography>
                </Box>
              ))}
            </Stack>
          </Box>

          {/* Contact Search Bar */}
          <Paper
            elevation={2}
            sx={{
              p: 2,
              borderRadius: 3,
              bgcolor: 'background.paper',
              border: `1px solid ${theme.palette.divider}`
            }}
          >
            <Stack direction="row" spacing={2} alignItems="center">
              <Box sx={{ flex: 1 }}>
                <ContactSearch
                  onContactSelect={(contact: ContactSearchResult) => {
                    setContactProfileCard(contact);
                  }}
                  placeholder="Search customers by name, phone, or email..."
                  maxResults={10}
                />
              </Box>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => setNewContactModalOpen(true)}
                sx={{ whiteSpace: 'nowrap' }}
              >
                New Contact
              </Button>
            </Stack>
          </Paper>

          <Stack direction={{ xs: 'column', md: 'row' }} spacing={{ xs: 3, md: 4 }} alignItems="flex-start">
            <Box sx={{ width: { xs: '100%', md: 240 }, flexShrink: 0 }}>
              <Paper
                variant="outlined"
                sx={{
                  p: 2.5,
                  borderRadius: 3,
                  bgcolor: 'background.paper',
                  position: { md: 'sticky' },
                  top: { md: 32 }
                }}
              >
                <Typography
                  variant="overline"
                  sx={{ letterSpacing: '0.14em', color: 'text.secondary', display: 'block', mb: 1.5 }}
                >
                  Sections
                </Typography>
                <Stack spacing={1.5}>
                  {sectionOptions.map((item) => {
                    const IconComponent = item.icon;
                    const isActive = activeSection === item.id;
                    return (
                      <Stack key={item.id} spacing={0.5}>
                        <Button
                          onClick={() => handleSectionSelect(item.id)}
                          variant={isActive ? 'contained' : 'outlined'}
                          color={isActive ? 'primary' : 'inherit'}
                          startIcon={<IconComponent fontSize='small' />}
                          fullWidth
                          sx={{
                            justifyContent: 'flex-start',
                            fontWeight: 600,
                            borderRadius: 2,
                            textTransform: 'none'
                          }}
                        >
                          {item.label}
                        </Button>
                        <Typography variant="caption" color="text.secondary">
                          {item.description}
                        </Typography>
                      </Stack>
                    );
                  })}
                </Stack>
              </Paper>
            </Box>

            <Box sx={{ flex: 1, width: '100%' }}>
              {activeSection === 'boarding' && (
                <Suspense fallback={<Skeleton variant="rounded" height={320} />}>
                  <BoardingCapacityPanel locationId={locationId} />
                </Suspense>
              )}

              {activeSection === 'queue' && renderQueueSection()}
            </Box>
          </Stack>

        </Stack>

        <AddNoteModal
          open={Boolean(noteModal)}
          contactId={noteModal?.contactId}
          contactName={noteModal?.contactName}
          onClose={handleNoteModalClose}
          onNoteAdded={handleNoteAdded}
        />
      </Container>

      <TaskDrawer
        open={Boolean(taskDrawer)}
        contactId={taskDrawer?.contactId}
        contactName={taskDrawer?.contactName}
        onClose={handleTaskDrawerClose}
        onSummaryChange={handleTaskSummaryChange}
      />

      <AppointmentBookingModal
        open={appointmentModalOpen}
        onClose={() => setAppointmentModalOpen(false)}
        onAppointmentCreated={() => {
          loadAppointments();
        }}
      />

      {rescheduleModal && (
        <RescheduleModal
          open={Boolean(rescheduleModal)}
          onClose={() => setRescheduleModal(null)}
          appointmentId={rescheduleModal.appointment.eventId}
          currentTitle={rescheduleModal.appointment.title}
          currentCustomerName={rescheduleModal.appointment.contactName}
          currentStartTime={rescheduleModal.appointment.startTime}
          currentEndTime={rescheduleModal.appointment.endTime}
          currentCalendarId={rescheduleModal.appointment.calendarId}
          currentDescription={undefined}
          onAppointmentRescheduled={() => {
            loadAppointments();
            setRescheduleModal(null);
          }}
        />
      )}

      {cancelDialog && (
        <CancelAppointmentDialog
          open={Boolean(cancelDialog)}
          onClose={() => setCancelDialog(null)}
          appointmentId={cancelDialog.appointment.eventId}
          appointmentTitle={cancelDialog.appointment.title}
          customerName={cancelDialog.appointment.contactName}
          appointmentDate={cancelDialog.appointment.startTime}
          onAppointmentCancelled={() => {
            loadAppointments();
            setCancelDialog(null);
          }}
          isRecurring={false}
        />
      )}

      <Menu
        anchorEl={actionMenuAnchor?.element}
        open={Boolean(actionMenuAnchor)}
        onClose={() => setActionMenuAnchor(null)}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right'
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right'
        }}
      >
        <MenuItem
          onClick={() => {
            if (actionMenuAnchor) {
              setRescheduleModal({ appointment: actionMenuAnchor.appointment });
              setActionMenuAnchor(null);
            }
          }}
        >
          <ListItemIcon>
            <EditIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Reschedule</ListItemText>
        </MenuItem>
        {actionMenuAnchor?.appointment.contactId && (
          <MenuItem
            onClick={() => {
              if (actionMenuAnchor) {
                setAddPetModal({
                  contactId: actionMenuAnchor.appointment.contactId!,
                  contactName: actionMenuAnchor.appointment.contactName
                });
                setActionMenuAnchor(null);
              }
            }}
          >
            <ListItemIcon>
              <PetsIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Add Pet</ListItemText>
          </MenuItem>
        )}
        <MenuItem
          onClick={() => {
            if (actionMenuAnchor) {
              setPhotoUploadModal({ appointment: actionMenuAnchor.appointment });
              setActionMenuAnchor(null);
            }
          }}
        >
          <ListItemIcon>
            <PhotoCameraIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Upload Photos</ListItemText>
        </MenuItem>
        <MenuItem
          onClick={() => {
            if (actionMenuAnchor) {
              setPhotoGalleryModal({ appointment: actionMenuAnchor.appointment });
              setActionMenuAnchor(null);
            }
          }}
        >
          <ListItemIcon>
            <CollectionsIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>View Photos</ListItemText>
        </MenuItem>
        <MenuItem
          onClick={() => {
            if (actionMenuAnchor) {
              setCancelDialog({ appointment: actionMenuAnchor.appointment });
              setActionMenuAnchor(null);
            }
          }}
          sx={{ color: 'error.main' }}
        >
          <ListItemIcon>
            <CancelIcon fontSize="small" sx={{ color: 'error.main' }} />
          </ListItemIcon>
          <ListItemText>Cancel Appointment</ListItemText>
        </MenuItem>
      </Menu>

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

      {photoUploadModal && (
        <PhotoUploadModal
          open={Boolean(photoUploadModal)}
          onClose={() => setPhotoUploadModal(null)}
          contactId={photoUploadModal.appointment.contactId}
          contactName={photoUploadModal.appointment.contactName}
          appointmentId={photoUploadModal.appointment.eventId}
          onUploadComplete={() => {
            loadAppointments();
            // Optionally refresh gallery if open
            if (photoGalleryModal) {
              // Trigger reload by closing and reopening
              const currentGallery = photoGalleryModal;
              setPhotoGalleryModal(null);
              setTimeout(() => setPhotoGalleryModal(currentGallery), 100);
            }
          }}
        />
      )}

      {photoGalleryModal && (
        <Dialog
          open={Boolean(photoGalleryModal)}
          onClose={() => setPhotoGalleryModal(null)}
          fullWidth
          maxWidth="lg"
          aria-labelledby="photo-gallery-title"
        >
          <DialogTitle
            id="photo-gallery-title"
            sx={{
              bgcolor: (theme) => theme.palette.primary.main,
              color: (theme) => theme.palette.primary.contrastText
            }}
          >
            <Typography variant="h6">Photo Gallery</Typography>
            {photoGalleryModal.appointment.contactName && (
              <Typography variant="body2" sx={{ opacity: 0.9, mt: 0.5 }}>
                {photoGalleryModal.appointment.contactName}
              </Typography>
            )}
          </DialogTitle>
          <DialogContent sx={{ pt: 3 }}>
            <PhotoGallery
              contactId={photoGalleryModal.appointment.contactId}
              contactName={photoGalleryModal.appointment.contactName}
              onPhotoDeleted={() => {
                loadAppointments();
              }}
            />
          </DialogContent>
        </Dialog>
      )}

      {addPetModal && (
        <PetRecordModal
          open={Boolean(addPetModal)}
          onClose={() => setAddPetModal(null)}
          contactId={addPetModal.contactId}
          contactName={addPetModal.contactName}
          onPetSaved={() => {
            loadAppointments();
            setAddPetModal(null);
          }}
        />
      )}

      {contactProfileCard && (
        <ContactProfileCard
          contact={contactProfileCard}
          onClose={() => setContactProfileCard(null)}
          onContactUpdated={() => {
            loadAppointments();
          }}
        />
      )}

      <ContactFormModal
        open={newContactModalOpen}
        onClose={() => setNewContactModalOpen(false)}
        onContactCreated={(contact) => {
          // Show the newly created contact's profile
          setContactProfileCard({
            id: contact.id,
            firstName: contact.firstName,
            lastName: contact.lastName,
            name: contact.name,
            email: contact.email,
            phone: contact.phone
          });
          setNewContactModalOpen(false);
          loadAppointments();
        }}
      />

      <VaccineApprovalModal
        open={vaccineApprovalModalOpen}
        onClose={() => setVaccineApprovalModalOpen(false)}
        onVaccineUpdated={() => {
          loadPendingVaccineCount();
        }}
      />
    </Box>
  );
};

export default FrontDeskPage;





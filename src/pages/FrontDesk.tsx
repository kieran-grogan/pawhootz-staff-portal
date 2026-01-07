import React, { Suspense, useCallback, useEffect, useMemo, useState, lazy } from 'react';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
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
import { useNavigate, useParams } from 'react-router-dom';
import { useStaffAuth } from '@/contexts/StaffAuthContext';
import StatusBadge, {
  APPOINTMENT_STATUS_COLORS as statusChipColor,
  APPOINTMENT_STATUS_LABELS as statusLabel,
  AppointmentStatus
} from '@/components/StatusBadge';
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
import PetCardDialog from '@/components/PetCardDialog';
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
import config from '@/config';
import { isFeatureEnabled } from '@/config/featureFlags';
import {
  QueueSearchBar,
  QueueFilterBar,
  QueueSortMenu,
  QueueControlToolbar,
  EnhancedAppointmentCard,
  QueueTimelineView,
  QueueView,
} from '@/components/queue';
import { useQueueFilters } from '@/hooks/useQueueFilters';
import { useQueueSearch } from '@/hooks/useQueueSearch';
import { processAppointments, SortOption } from '@/utils/appointmentFilters';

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

type QueueWorkspace = 'frontdesk' | 'daycare' | 'training';

interface FrontDeskPageProps {
  workspace?: QueueWorkspace;
}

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

const FrontDeskPage: React.FC<FrontDeskPageProps> = ({ workspace = 'frontdesk' }) => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { section } = useParams<{ section?: string }>();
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

  // Phase 1 Queue Enhancement: Search, Filters, and Sort
  const { searchQuery, setSearchQuery, clearSearch, hasSearch } = useQueueSearch();
  const { filters, setFilters, resetFilters, hasActiveFilters } = useQueueFilters();
  const [sortOption, setSortOption] = useState<SortOption>('time_asc');

  // Phase 3: Timeline View
  const [queueView, setQueueView] = useState<QueueView>('list');

  const [cancelDialog, setCancelDialog] = useState<{ appointment: FrontDeskAppointment } | null>(null);
  const [actionMenuAnchor, setActionMenuAnchor] = useState<{ element: HTMLElement; appointment: FrontDeskAppointment } | null>(null);
  const [photoUploadModal, setPhotoUploadModal] = useState<{ appointment: FrontDeskAppointment } | null>(null);
  const [photoGalleryModal, setPhotoGalleryModal] = useState<{ appointment: FrontDeskAppointment } | null>(null);
  const [petCardDialogAppointment, setPetCardDialogAppointment] = useState<FrontDeskAppointment | null>(null);
  const [addPetModal, setAddPetModal] = useState<{ contactId: string; contactName: string } | null>(null);
  const [contactProfileCard, setContactProfileCard] = useState<ContactSearchResult | null>(null);
  const [newContactModalOpen, setNewContactModalOpen] = useState(false);
  const [vaccineApprovalModalOpen, setVaccineApprovalModalOpen] = useState(false);
  const [pendingVaccineCount, setPendingVaccineCount] = useState<number | null>(null);
  const [loadingVaccineCount, setLoadingVaccineCount] = useState(false);

  const showVaccines = workspace === 'frontdesk';
  const workspaceLabel = workspace === 'frontdesk' ? 'Front Desk' : workspace === 'daycare' ? 'Daycare' : 'Training';

  const activeSection: 'boarding' | 'queue' = section === 'boarding' ? 'boarding' : 'queue';

  const primaryMain = theme.palette.primary.main;
  const primaryDark = theme.palette.primary.dark ?? darken(primaryMain, 0.25);
  const heroGradient =
    theme.customGradients?.frontDeskHero || `linear-gradient(135deg, ${primaryMain} 0%, ${primaryDark} 100%)`;
  const heroShadow = `0 16px 40px ${alpha(theme.palette.common.black, 0.35)}`;
  const whiteOverlay = (opacity: number) => alpha(theme.palette.common.white, opacity);
  const cardShadow = `0 12px 32px ${alpha(theme.palette.common.black, 0.12)}`;

  useEffect(() => {
    if (workspace !== 'frontdesk') {
      return;
    }

    if (role && role !== 'frontdesk') {
      navigate(role === 'groomer' ? '/dashboard' : '/select-role', { replace: true });
    }
  }, [navigate, role, workspace]);

  useEffect(() => {
    if (workspace !== 'frontdesk') {
      return;
    }

    if (section && section !== 'boarding' && section !== 'queue') {
      navigate('/frontdesk/queue', { replace: true });
    }
  }, [navigate, section, workspace]);

  const allowedCalendarIds = useMemo(() => {
    if (workspace === 'frontdesk') {
      return null;
    }

    const ids = config.calendars
      .filter((calendar) => calendar.type === workspace)
      .map((calendar) => calendar.id);

    return new Set(ids);
  }, [workspace]);

  const matchesWorkspaceCalendar = useCallback(
    (appointment: Pick<FrontDeskAppointment, 'calendarId' | 'calendarName' | 'title'>) => {
      if (!allowedCalendarIds) {
        return true;
      }

      if (appointment.calendarId && allowedCalendarIds.has(appointment.calendarId)) {
        return true;
      }

      const name = appointment.calendarName?.toLowerCase() ?? '';
      const title = appointment.title?.toLowerCase() ?? '';
      const needle = workspace === 'daycare' ? 'daycare' : 'training';
      return name.includes(needle) || title.includes(needle);
    },
    [allowedCalendarIds, workspace]
  );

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
            } else if (isFeatureEnabled('enableMockData')) {
              // ⚠️ TEMPORARY: Mock data for UI development - REMOVE when real API is ready
              const { getMockPetsForAppointment } = await import('@/utils/mockData');
              pets = getMockPetsForAppointment(eventId);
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

      const filteredRows = rows.filter(matchesWorkspaceCalendar);
      setAppointments(filteredRows);
      setLastUpdated(Date.now());
      setTaskSummary((current) => {
        const allowedIds = new Set(
          filteredRows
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
      console.error('Failed to load appointments', err);
      setError('Unable to load appointments. Please refresh.');
    } finally {
      setLoading(false);
    }
  }, [locationId, matchesWorkspaceCalendar]);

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
    if (!showVaccines || !locationId) {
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
  }, [locationId, showVaccines]);

  useEffect(() => {
    if (!showVaccines) {
      return;
    }

    loadPendingVaccineCount();
    const interval = window.setInterval(() => {
      loadPendingVaccineCount();
    }, 1000 * 60 * 5); // Refresh every 5 minutes

    return () => window.clearInterval(interval);
  }, [loadPendingVaccineCount, showVaccines]);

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

  const handleAppointmentCardClick = useCallback((event: React.MouseEvent<HTMLElement>, appointment: FrontDeskAppointment) => {
    const target = event.target as HTMLElement | null;

    if (
      target?.closest(
        'button, a, [role="button"], input, textarea, select, .MuiChip-root, .MuiIconButton-root, .MuiMenu-root'
      )
    ) {
      return;
    }

    setPetCardDialogAppointment(appointment);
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
    const combinedFilters = {
      ...filters,
      status: statusFilter
    };

    return processAppointments(appointments, searchQuery, combinedFilters, sortOption);
  }, [appointments, statusFilter, searchQuery, filters, sortOption]);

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

  const renderQueueSection = () => (
    <>
              {/* Consolidated Toolbar Layout */}
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                sx={{ mb: 2 }}
              >
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  Client queue
                </Typography>
              </Stack>

              <QueueControlToolbar
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                filters={filters}
                onFiltersChange={setFilters}
                calendars={config.calendars.map(cal => ({
                  id: cal.id,
                  name: cal.name,
                  type: cal.type
                }))}
                sortOption={sortOption}
                onSortChange={setSortOption}
                statusFilter={statusFilter}
                onStatusFilterChange={handleFilterChange}
                statusOptions={filterOptions.map((option) => ({
                  value: option,
                  label: option === 'all' ? 'All' : statusLabel[option],
                  count: option === 'all' ? appointmentStats.total : appointmentStats[option],
                }))}
                view={queueView}
                onViewChange={setQueueView}
                showViewToggle={isFeatureEnabled('enableTimelineView')}
                totalResults={filteredAppointments.length}
                totalAppointments={appointments.length}
              />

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

              {/* Timeline View (Phase 3) */}
              {!loading && filteredAppointments.length > 0 && isFeatureEnabled('enableTimelineView') && queueView === 'timeline' && (
                <QueueTimelineView
                  appointments={filteredAppointments}
                  onAppointmentClick={(appointment) => setPetCardDialogAppointment(appointment as any)}
                />
              )}

              {/* List View - Enhanced Cards */}
              {!loading && filteredAppointments.length > 0 && (!isFeatureEnabled('enableTimelineView') || queueView === 'list') && (
                <Stack spacing={3}>
                  {filteredAppointments.map((appointment) => {
                    const summary = appointment.contactId ? taskSummary[appointment.contactId] : undefined;

                    return (
                      <EnhancedAppointmentCard
                        key={appointment.eventId}
                        eventId={appointment.eventId}
                        contactName={appointment.contactName}
                        title={appointment.title}
                        startTime={appointment.startTime}
                        endTime={appointment.endTime}
                        calendarName={appointment.calendarName}
                        calendarColor={appointment.calendarColor}
                        contactPhone={appointment.contactPhone}
                        contactEmail={appointment.contactEmail}
                        pets={appointment.pets}
                        status={appointment.status}
                        lastStatusAt={appointment.lastStatusAt}
                        contactId={appointment.contactId}
                        taskSummary={summary}
                        statusRank={statusRank}
                        onStatusChange={(status) => handleStatusChange(appointment, status)}
                        onCardClick={(event) => handleAppointmentCardClick(event, appointment)}
                        onActionMenuClick={(element) => setActionMenuAnchor({ element, appointment })}
                        onNoteClick={() => openNoteModal(appointment)}
                        onTaskClick={() => handleTaskDrawerOpen(appointment)}
                      />
                    );
                  })}
                </Stack>
              )}

    </>
  );

  return (
    <>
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
                  {workspaceLabel}
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 700, mt: 0.5 }}>
                  Today&apos;s schedule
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
                {showVaccines && (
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
                )}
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

          <Box sx={{ width: '100%' }}>
            {activeSection === 'boarding' && (
              <Suspense fallback={<Skeleton variant="rounded" height={320} />}>
                <BoardingCapacityPanel locationId={locationId} />
              </Suspense>
            )}

            {activeSection === 'queue' && renderQueueSection()}
          </Box>
        </Stack>

      <AddNoteModal
        open={Boolean(noteModal)}
        contactId={noteModal?.contactId}
        contactName={noteModal?.contactName}
        onClose={handleNoteModalClose}
        onNoteAdded={handleNoteAdded}
      />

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

      {showVaccines && (
        <VaccineApprovalModal
          open={vaccineApprovalModalOpen}
          onClose={() => setVaccineApprovalModalOpen(false)}
          onVaccineUpdated={() => {
            loadPendingVaccineCount();
          }}
        />
      )}

      <PetCardDialog
        open={Boolean(petCardDialogAppointment)}
        onClose={() => setPetCardDialogAppointment(null)}
        appointment={petCardDialogAppointment}
      />
    </>
  );
};

export default FrontDeskPage;





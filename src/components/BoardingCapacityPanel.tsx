import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
  LinearProgress,
  Stack,
  Tooltip,
  Typography
} from '@mui/material';
import { alpha, darken, lighten, useTheme } from '@mui/material/styles';
import RefreshIcon from '@mui/icons-material/Refresh';
import PetsIcon from '@mui/icons-material/Pets';
import CottageIcon from '@mui/icons-material/Cottage';
import HolidayVillageIcon from '@mui/icons-material/HolidayVillage';
import CabinIcon from '@mui/icons-material/Cabin';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { endOfDay, format, startOfDay } from 'date-fns';
import { getCalendarById, getCalendarEvents } from '@/services/staff-api.service';
import {
  clientConfig,
  type BoardingCalendarConfigEntry,
  type BoardingCalendarIconKey
} from '@/config/clientConfig';

const CANCELLED_STATUSES = new Set<string>([
  'cancelled',
  'canceled',
  'declined',
  'no_show',
  'no-show',
  'noshow',
  'deleted',
  'inactive',
  'void',
  'rescheduled'
]);

const CAPACITY_KEYS = [
  'appoinmentPerDay',
  'appointmentPerDay',
  'appoinmentPerSlot',
  'appointmentPerSlot',
  'maxAttendees',
  'maxCapacity',
  'classSize'
] as const;

const BOARDING_ICON_COMPONENTS: Record<BoardingCalendarIconKey, React.ElementType> = {
  cottage: CottageIcon,
  village: HolidayVillageIcon,
  cabin: CabinIcon,
  pets: PetsIcon
};

const DEFAULT_CALENDAR_ICONS: BoardingCalendarIconKey[] = ['cottage', 'village', 'cabin'];

const FALLBACK_BOARDING_CALENDARS: BoardingCalendarConfigEntry[] = [
  {
    id: 'GmhrXLC9VYsmFNLXWg1x',
    label: 'North Wing',
    icon: 'cottage',
    colorToken: 'accent1'
  },
  {
    id: 'Mio0TwZKlZRwXEQIJ1FC',
    label: 'Central Wing',
    icon: 'village',
    colorToken: 'accent0'
  },
  {
    id: 'RPGNTsMRo8yJpuALjPOM',
    label: 'South Wing',
    icon: 'cabin',
    colorToken: 'accent3'
  }
];

const asString = (value: unknown): string | null => {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed ? trimmed : null;
  }
  return null;
};

const toNumber = (value: unknown): number | null => {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) {
      return null;
    }
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
};

const toTimestamp = (value: unknown): number | null => {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) {
      return null;
    }
    const numeric = Number(trimmed);
    if (Number.isFinite(numeric)) {
      return numeric;
    }
    const parsed = Date.parse(trimmed);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
};

const formatTimeLabel = (timestamp: number | null): string => {
  if (typeof timestamp === 'number' && Number.isFinite(timestamp)) {
    try {
      return format(new Date(timestamp), 'h:mm a');
    } catch {
      return 'All day';
    }
  }
  return 'All day';
};

const prettifyStatus = (status: string): string => {
  if (!status) {
    return 'Scheduled';
  }
  return status
    .split(/[_\s-]+/)
    .filter(Boolean)
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(' ');
};

const readCapacity = (calendar: Record<string, unknown>): number | null => {
  for (const key of CAPACITY_KEYS) {
    const value = calendar[key];
    const parsed = toNumber(value);
    if (parsed !== null && parsed > 0) {
      return parsed;
    }
  }
  return null;
};

interface BoardingCalendarConfig {
  id: string;
  label: string;
  gradient: string;
  roofColor: string;
  progressColor: string;
  chipBackground: string;
  icon: React.ElementType;
}

interface BoardingEvent {
  id: string;
  contactName: string;
  title: string;
  status: string;
  startTime: number | null;
}

interface BoardingSnapshot {
  config: BoardingCalendarConfig;
  capacity: number | null;
  booked: number;
  remaining: number | null;
  occupancy: number | null;
  statuses: Record<string, number>;
  cancelledCount: number;
  events: BoardingEvent[];
  error?: string;
}

type BoardingCapacityPanelProps = {
  locationId: string | null;
};

const BoardingCapacityPanel: React.FC<BoardingCapacityPanelProps> = ({ locationId }) => {
  const theme = useTheme();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [snapshots, setSnapshots] = useState<BoardingSnapshot[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshNonce, setRefreshNonce] = useState(0);

  const resolvedCalendars = useMemo<BoardingCalendarConfig[]>(() => {
    const definitions =
      clientConfig.modules?.boarding?.calendars?.length
        ? clientConfig.modules.boarding.calendars
        : FALLBACK_BOARDING_CALENDARS;

    const accents = clientConfig.colors?.accents ?? [];
    const fallbackAccent = (index: number) =>
      accents.length > 0 ? accents[index % accents.length] : theme.palette.primary.main;

    const getColorFromToken = (token: string | undefined, index: number): string => {
      if (!token) {
        return fallbackAccent(index);
      }

      if (token.startsWith('accent')) {
        const accentIndex = Number(token.replace('accent', ''));
        if (Number.isFinite(accentIndex) && accentIndex >= 0 && accentIndex < accents.length) {
          return accents[accentIndex];
        }
      }

      switch (token) {
        case 'primary':
          return theme.palette.primary.main;
        case 'secondary':
          return theme.palette.secondary.main;
        case 'success':
          return theme.palette.success.main;
        case 'warning':
          return theme.palette.warning.main;
        case 'info':
          return theme.palette.info.main;
        default:
          return fallbackAccent(index);
      }
    };

    return definitions.map((definition, index) => {
      const defaultIcon = DEFAULT_CALENDAR_ICONS[index % DEFAULT_CALENDAR_ICONS.length] ?? 'pets';
      const iconKey: BoardingCalendarIconKey =
        definition.icon && BOARDING_ICON_COMPONENTS[definition.icon]
          ? definition.icon
          : defaultIcon;
      const IconComponent = BOARDING_ICON_COMPONENTS[iconKey] ?? PetsIcon;

      const baseColor =
        definition.colors?.base ??
        getColorFromToken(definition.colorToken, index) ??
        fallbackAccent(index);

      const gradient =
        definition.colors?.gradient ??
        `linear-gradient(180deg, ${lighten(baseColor, 0.12)} 0%, ${darken(baseColor, 0.08)} 100%)`;
      const roofColor = definition.colors?.roof ?? darken(baseColor, 0.2);
      const progressColor = definition.colors?.progress ?? lighten(baseColor, 0.35);
      const chipBackground =
        definition.colors?.chipBackground ?? alpha('#ffffff', 0.18);

      return {
        id: definition.id,
        label: definition.label,
        gradient,
        roofColor,
        progressColor,
        chipBackground,
        icon: IconComponent
      };
    });
  }, [theme]);

  const selectedDateLabel = useMemo(
    () => format(selectedDate, 'EEEE, MMMM d, yyyy'),
    [selectedDate]
  );

  useEffect(() => {
    if (!locationId) {
      setSnapshots([]);
      setError(null);
      setLoading(false);
      return;
    }

    if (resolvedCalendars.length === 0) {
      setSnapshots([]);
      setError(
        'No boarding calendars are configured. Update clientConfig.modules.boarding.calendars to enable this panel.'
      );
      setLoading(false);
      return;
    }

    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError(null);

      try {
        const rangeStart = startOfDay(selectedDate);
        const rangeEnd = endOfDay(selectedDate);

        const snapshotPromises = resolvedCalendars.map(async (config) => {
          if (!config.id) {
            return {
              config,
              capacity: null,
              booked: 0,
              remaining: null,
              occupancy: null,
              statuses: {},
              cancelledCount: 0,
              events: [],
              error: 'Calendar ID not configured.'
            } satisfies BoardingSnapshot;
          }

          const [calendarRaw, eventsPayload] = await Promise.all([
            getCalendarById(config.id),
            getCalendarEvents(config.id, rangeStart, rangeEnd)
          ]);

          const calendar = (calendarRaw ?? {}) as Record<string, unknown>;
          const capacity = readCapacity(calendar);

          const payload = eventsPayload as { events?: unknown };
          const rawEvents = Array.isArray(payload?.events)
            ? payload.events
            : Array.isArray(eventsPayload)
              ? (eventsPayload as unknown[])
              : [];

          const normalizedEvents: BoardingEvent[] = rawEvents.map((rawEvent) => {
            const record = (rawEvent ?? {}) as Record<string, unknown>;
            const id =
              asString(record['id']) ?? `${config.id}-${toTimestamp(record['startTime']) ?? Date.now()}`;
            const title = asString(record['title']) ?? config.label;
            const status = asString(record['appointmentStatus'])?.toLowerCase() ?? '';
            const startTime = toTimestamp(record['startTime']);

            let contactName = asString(record['contactName']);
            if (!contactName) {
              const contactValue = record['contact'];
              if (contactValue && typeof contactValue === 'object') {
                const contactRecord = contactValue as Record<string, unknown>;
                contactName = asString(contactRecord['name']);
              }
            }

            return {
              id,
              contactName: contactName ?? 'Guest Pup',
              title,
              status,
              startTime
            };
          });

          const activeEvents = normalizedEvents.filter((event) => !CANCELLED_STATUSES.has(event.status));
          const booked = activeEvents.length;
          const remaining = capacity != null ? capacity - booked : null;
          const occupancy = capacity && capacity > 0 ? Math.round((booked / capacity) * 100) : null;

          const statuses = activeEvents.reduce<Record<string, number>>((acc, event) => {
            const statusKey = event.status || 'scheduled';
            acc[statusKey] = (acc[statusKey] ?? 0) + 1;
            return acc;
          }, {});

          return {
            config,
            capacity,
            booked,
            remaining,
            occupancy,
            statuses,
            cancelledCount: normalizedEvents.length - activeEvents.length,
            events: activeEvents
          } satisfies BoardingSnapshot;
        });

        const results = await Promise.allSettled(snapshotPromises);

        if (cancelled) {
          return;
        }

        const parsed = results.map((result, index) => {
          if (result.status === 'fulfilled') {
            return result.value;
          }

          console.warn(`Failed to load boarding calendar ${resolvedCalendars[index].id}`, result.reason);

          return {
            config: resolvedCalendars[index],
            capacity: null,
            booked: 0,
            remaining: null,
            occupancy: null,
            statuses: {},
            cancelledCount: 0,
            events: [],
            error:
              result.reason instanceof Error
                ? result.reason.message
                : 'Unable to load calendar data.'
          } as BoardingSnapshot;
        });

        const allErrored = parsed.every((snapshot) => snapshot.error);

        setSnapshots(parsed);
        setError(allErrored ? 'Unable to load boarding calendars. Please refresh.' : null);
      } catch (err) {
        console.error('Failed to load boarding calendars', err);
        if (!cancelled) {
          setError('Unable to load boarding calendars. Please refresh.');
          setSnapshots([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [locationId, selectedDate, refreshNonce, resolvedCalendars]);

  const handleRefresh = () => {
    setRefreshNonce((value) => value + 1);
  };

  const showGlobalError = Boolean(error);

  return (
    <Box sx={{ mt: { xs: 2, md: 3 } }}>
      <Stack spacing={3}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={3}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', md: 'center' }}
        >
          <Box>
            <Typography variant="overline" sx={{ letterSpacing: '0.16em', color: 'text.secondary' }}>
              Boarding Overview
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              Boarding Occupancy
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {selectedDateLabel}
            </Typography>
          </Box>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ xs: 'stretch', sm: 'center' }}>
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <DatePicker
                label="Boarding date"
                value={selectedDate}
                onChange={(nextDate) => {
                  if (nextDate) {
                    setSelectedDate(nextDate);
                  }
                }}
                format="MM/dd/yyyy"
                slotProps={{
                  textField: {
                    size: 'small',
                    sx: {
                      minWidth: { xs: '100%', sm: 180 }
                    }
                  }
                }}
              />
            </LocalizationProvider>
            <Button
              variant="contained"
              onClick={handleRefresh}
              startIcon={
                loading ? <CircularProgress color="inherit" size={16} thickness={5} /> : <RefreshIcon />
              }
              disabled={loading}
              sx={{ fontWeight: 600 }}
            >
              {loading ? 'Refreshing' : 'Refresh'}
            </Button>
          </Stack>
        </Stack>
        {showGlobalError && (
          <Alert severity="error" onClose={() => setError(null)}>
            {error}
          </Alert>
        )}
        <Grid container spacing={3}>
          {loading && snapshots.length === 0
            ? resolvedCalendars.map((config) => (
                <Grid item xs={12} md={4} key={config.id || config.label}>
                  <Card
                    sx={{
                      position: 'relative',
                      borderRadius: 4,
                      minHeight: 260,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: config.gradient,
                      color: '#fff',
                      boxShadow: '0 18px 40px rgba(15, 23, 42, 0.18)'
                    }}
                  >
                    <Stack spacing={2} alignItems="center">
                      <CircularProgress sx={{ color: 'rgba(255,255,255,0.85)' }} />
                      <Typography variant="body2">Fetching {config.label}</Typography>
                    </Stack>
                  </Card>
                </Grid>
              ))
            : snapshots.map((snapshot) => {
                const { config } = snapshot;
                const IconComponent = config.icon;
                const isOverCapacity = snapshot.capacity != null && (snapshot.remaining ?? 0) < 0;
                const vacancyValue =
                  snapshot.capacity != null ? Math.max(snapshot.remaining ?? 0, 0) : null;
                const vacancyLabel =
                  snapshot.capacity != null
                    ? isOverCapacity
                      ? 'Waitlist'
                      : 'Vacant'
                    : 'Vacancy';
                const progressVariant = snapshot.capacity && snapshot.capacity > 0 ? 'determinate' : 'indeterminate';
                const progressValue =
                  progressVariant === 'determinate'
                    ? Math.min(snapshot.occupancy ?? 0, 100)
                    : undefined;
                const statusEntries = Object.entries(snapshot.statuses)
                  .sort((a, b) => b[1] - a[1]);
                if (snapshot.cancelledCount > 0) {
                  statusEntries.push(['cancelled', snapshot.cancelledCount]);
                }
                const occupantPreviewLimit = 4;
                const occupantPreviews = snapshot.events
                  .slice()
                  .sort((a, b) => (a.startTime ?? 0) - (b.startTime ?? 0))
                  .slice(0, occupantPreviewLimit);
                const extraOccupants = Math.max(snapshot.events.length - occupantPreviews.length, 0);

                return (
                  <Grid item xs={12} md={4} key={config.id}>
                    <Card
                      sx={{
                        position: 'relative',
                        borderRadius: 4,
                        color: '#fff',
                        background: config.gradient,
                        minHeight: 320,
                        overflow: 'hidden',
                        boxShadow: '0 18px 40px rgba(15, 23, 42, 0.18)',
                        '&:before': {
                          content: '""',
                          position: 'absolute',
                          top: -120,
                          left: '50%',
                          transform: 'translateX(-50%) rotate(45deg)',
                          width: 220,
                          height: 220,
                          background: config.roofColor,
                          opacity: 0.7
                        }
                      }}
                    >
                      <CardContent sx={{ position: 'relative', zIndex: 1, pt: 8 }}>
                        <Box
                          sx={{
                            position: 'absolute',
                            top: 16,
                            left: '50%',
                            transform: 'translateX(-50%)',
                            width: 72,
                            height: 72,
                            borderRadius: '50%',
                            bgcolor: config.roofColor,
                            border: '3px solid rgba(255,255,255,0.6)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 12px 24px rgba(15, 23, 42, 0.25)'
                          }}
                        >
                          <IconComponent sx={{ fontSize: 36, color: '#fff' }} />
                        </Box>
                        <Stack spacing={2} sx={{ mt: 8 }}>
                          <Stack direction="row" spacing={1} justifyContent="space-between" alignItems="center">
                            <Typography variant="h5" sx={{ fontWeight: 700 }}>
                              {config.label}
                            </Typography>
                            {isOverCapacity && (
                              <Chip
                                label="Overbooked"
                                size="small"
                                sx={{
                                  bgcolor: 'rgba(248,113,113,0.85)',
                                  color: '#fff',
                                  fontWeight: 600
                                }}
                              />
                            )}
                          </Stack>
                          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.85)' }}>
                            {selectedDateLabel}
                          </Typography>
                          <Stack direction="row" spacing={1.5}>
                            <Box
                              sx={{
                                flex: 1,
                                bgcolor: 'rgba(0,0,0,0.25)',
                                borderRadius: 3,
                                px: 2,
                                py: 1.5
                              }}
                            >
                              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)' }}>
                                Booked
                              </Typography>
                              <Typography variant="h4" sx={{ fontWeight: 800 }}>
                                {snapshot.booked}
                              </Typography>
                            </Box>
                            <Box
                              sx={{
                                flex: 1,
                                bgcolor: isOverCapacity ? 'rgba(248,113,113,0.35)' : 'rgba(0,0,0,0.2)',
                                borderRadius: 3,
                                px: 2,
                                py: 1.5
                              }}
                            >
                              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)' }}>
                                {vacancyLabel}
                              </Typography>
                              <Typography variant="h4" sx={{ fontWeight: 800 }}>
                                {snapshot.capacity != null
                                  ? isOverCapacity
                                    ? Math.abs(snapshot.remaining ?? 0)
                                    : vacancyValue
                                  : '—'}
                              </Typography>
                            </Box>
                            <Box
                              sx={{
                                flex: 1,
                                bgcolor: 'rgba(0,0,0,0.15)',
                                borderRadius: 3,
                                px: 2,
                                py: 1.5
                              }}
                            >
                              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)' }}>
                                Capacity
                              </Typography>
                              <Typography variant="h4" sx={{ fontWeight: 800 }}>
                                {snapshot.capacity ?? '—'}
                              </Typography>
                            </Box>
                          </Stack>
                          <Box>
                            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                Occupancy
                              </Typography>
                              {snapshot.capacity != null && snapshot.capacity > 0 && (
                                <Chip
                                  label={`${snapshot.booked}/${snapshot.capacity}`}
                                  size="small"
                                  sx={{
                                    bgcolor: 'rgba(0,0,0,0.25)',
                                    color: '#fff',
                                    borderRadius: 2,
                                    fontWeight: 600
                                  }}
                                />
                              )}
                            </Stack>
                            <LinearProgress
                              variant={progressVariant}
                              value={progressValue}
                              sx={{
                                height: 10,
                                borderRadius: 5,
                                bgcolor: 'rgba(255,255,255,0.25)',
                                '& .MuiLinearProgress-bar': {
                                  borderRadius: 5,
                                  backgroundColor: config.progressColor
                                }
                              }}
                            />
                          </Box>
                          {statusEntries.length > 0 && (
                            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                              {statusEntries.map(([status, count]) => (
                                <Chip
                                  key={status}
                                  label={`${prettifyStatus(status)} (${count})`}
                                  size="small"
                                  sx={{
                                    bgcolor:
                                      status === 'cancelled'
                                        ? 'rgba(248,113,113,0.35)'
                                        : config.chipBackground,
                                    color: '#fff',
                                    borderRadius: 2,
                                    fontWeight: 600
                                  }}
                                />
                              ))}
                            </Stack>
                          )}
                          <Box>
                            <Typography
                              variant="subtitle2"
                              sx={{
                                mb: 1,
                                letterSpacing: '0.1em',
                                textTransform: 'uppercase',
                                color: 'rgba(255,255,255,0.8)',
                                fontWeight: 700
                              }}
                            >
                              Boarding pups
                            </Typography>
                            {snapshot.events.length === 0 ? (
                              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.85)' }}>
                                No bookings yet for this day.
                              </Typography>
                            ) : (
                              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                                {occupantPreviews.map((event) => (
                                  <Tooltip
                                    key={event.id}
                                    title={`${event.title} - ${formatTimeLabel(event.startTime)}`}
                                  >
                                    <Chip
                                      icon={<PetsIcon fontSize="small" />}
                                      label={`${formatTimeLabel(event.startTime)} - ${event.contactName}`}
                                      sx={{
                                        bgcolor: 'rgba(255,255,255,0.25)',
                                        color: '#fff',
                                        borderRadius: 2,
                                        fontWeight: 600,
                                        '& .MuiChip-icon': {
                                          color: '#fff'
                                        }
                                      }}
                                    />
                                  </Tooltip>
                                ))}
                                {extraOccupants > 0 && (
                                  <Chip
                                    label={`+${extraOccupants} more`}
                                    sx={{
                                      bgcolor: 'rgba(255,255,255,0.2)',
                                      color: '#fff',
                                      borderRadius: 2,
                                      fontWeight: 600
                                    }}
                                  />
                                )}
                              </Stack>
                            )}
                          </Box>
                          {snapshot.error && (
                            <Alert
                              severity="warning"
                              sx={{
                                bgcolor: 'rgba(255,255,255,0.2)',
                                color: '#fff',
                                border: 'none'
                              }}
                            >
                              {snapshot.error}
                            </Alert>
                          )}
                        </Stack>
                      </CardContent>
                    </Card>
                  </Grid>
                );
              })}
        </Grid>
      </Stack>
    </Box>
  );
};

export default BoardingCapacityPanel;


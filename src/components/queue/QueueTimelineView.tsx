/**
 * Queue Timeline View Component (Phase 3)
 *
 * Displays appointments grouped by hour in a visual timeline format
 */

import React, { useMemo } from 'react';
import {
  Box,
  Typography,
  Stack,
  Card,
  CardContent,
  Chip,
  Avatar,
  Paper,
  Divider,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { format } from 'date-fns';
import ScheduleIcon from '@mui/icons-material/Schedule';
import PetsIcon from '@mui/icons-material/Pets';
import StatusBadge, { AppointmentStatus } from '@/components/StatusBadge';
import { Pet } from '@/services/staff-api.service';
import { groupAppointmentsByHour, getBusinessHours } from '@/utils/timelineUtils';
import AlertBadges from './AlertBadges';
import { getAppointmentAlerts } from '@/utils/appointmentAlerts';

export interface TimelineAppointment {
  eventId: string;
  contactName: string;
  title: string;
  startTime: number;
  endTime?: number;
  calendarName?: string;
  calendarColor?: string;
  pets: Pet[];
  status: AppointmentStatus;
}

export interface QueueTimelineViewProps {
  appointments: TimelineAppointment[];
  onAppointmentClick: (appointment: TimelineAppointment) => void;
}

const getInitials = (name: string): string => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'FD';
  const initials = parts.slice(0, 2).map((part) => part[0]?.toUpperCase() ?? '').join('');
  return initials || 'FD';
};

const TimelineAppointmentCard: React.FC<{
  appointment: TimelineAppointment;
  onClick: () => void;
}> = ({ appointment, onClick }) => {
  const startTimeLabel = format(new Date(appointment.startTime), 'h:mm a');
  const alerts = getAppointmentAlerts(appointment);

  return (
    <Card
      onClick={onClick}
      sx={{
        cursor: 'pointer',
        transition: 'transform 100ms ease, box-shadow 100ms ease',
        borderLeft: (theme) => `3px solid ${appointment.calendarColor || theme.palette.primary.main}`,
        '&:hover': {
          transform: 'translateY(-1px)',
          boxShadow: (theme) => `0 4px 12px ${alpha(theme.palette.common.black, 0.1)}`,
        },
      }}
    >
      <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
        <Stack spacing={1}>
          <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between">
            <Stack direction="row" spacing={1} alignItems="center" sx={{ flex: 1, minWidth: 0 }}>
              <Avatar
                sx={{
                  bgcolor: appointment.calendarColor ?? 'primary.main',
                  color: 'common.white',
                  width: 32,
                  height: 32,
                  fontSize: '0.875rem',
                  fontWeight: 600,
                }}
              >
                {getInitials(appointment.contactName)}
              </Avatar>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography
                  variant="body2"
                  fontWeight={600}
                  noWrap
                  sx={{ overflow: 'hidden', textOverflow: 'ellipsis' }}
                >
                  {appointment.contactName}
                </Typography>
                <Typography variant="caption" color="text.secondary" noWrap>
                  {appointment.title}
                </Typography>
              </Box>
            </Stack>
            <Stack direction="row" spacing={0.5} alignItems="center">
              <StatusBadge status={appointment.status} />
              {alerts.length > 0 && <AlertBadges alerts={alerts} maxVisible={1} size="small" />}
            </Stack>
          </Stack>

          {appointment.pets.length > 0 && (
            <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
              {appointment.pets.slice(0, 3).map((pet, idx) => (
                <Chip
                  key={idx}
                  icon={<PetsIcon fontSize="small" />}
                  label={pet.name}
                  size="small"
                  variant="outlined"
                  sx={{ height: 20, '& .MuiChip-label': { px: 1, fontSize: '0.7rem' } }}
                />
              ))}
              {appointment.pets.length > 3 && (
                <Chip
                  label={`+${appointment.pets.length - 3}`}
                  size="small"
                  variant="outlined"
                  sx={{ height: 20, '& .MuiChip-label': { px: 1, fontSize: '0.7rem' } }}
                />
              )}
            </Stack>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
};

const QueueTimelineView: React.FC<QueueTimelineViewProps> = ({
  appointments,
  onAppointmentClick,
}) => {
  const businessHours = useMemo(() => getBusinessHours(appointments), [appointments]);

  const timelineSlots = useMemo(() => {
    return groupAppointmentsByHour(appointments, businessHours.start, businessHours.end);
  }, [appointments, businessHours]);

  if (appointments.length === 0) {
    return (
      <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 3 }}>
        <ScheduleIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
        <Typography variant="h6" color="text.secondary">
          No appointments to display
        </Typography>
      </Paper>
    );
  }

  return (
    <Stack spacing={0}>
      {timelineSlots.map((slot) => (
        <Box key={slot.hour}>
          <Stack
            direction="row"
            spacing={2}
            sx={{
              minHeight: slot.appointments.length === 0 ? 40 : 'auto',
              position: 'relative',
            }}
          >
            {/* Time Label Column */}
            <Box
              sx={{
                width: 100,
                flexShrink: 0,
                pt: 1,
                position: 'sticky',
                top: 0,
                zIndex: 1,
              }}
            >
              <Typography
                variant="body2"
                fontWeight={600}
                color={slot.appointments.length > 0 ? 'text.primary' : 'text.disabled'}
              >
                {slot.label}
              </Typography>
              {slot.appointments.length > 0 && (
                <Chip
                  label={slot.appointments.length}
                  size="small"
                  color="primary"
                  variant="outlined"
                  sx={{ height: 18, mt: 0.5, '& .MuiChip-label': { px: 1, fontSize: '0.65rem' } }}
                />
              )}
            </Box>

            {/* Timeline Bar */}
            <Box
              sx={{
                width: 2,
                bgcolor: slot.appointments.length > 0 ? 'primary.main' : 'divider',
                flexShrink: 0,
                position: 'relative',
              }}
            >
              {slot.appointments.length > 0 && (
                <Box
                  sx={{
                    position: 'absolute',
                    left: -4,
                    top: 8,
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    bgcolor: 'primary.main',
                    border: (theme) => `2px solid ${theme.palette.background.paper}`,
                  }}
                />
              )}
            </Box>

            {/* Appointments Column */}
            <Box sx={{ flex: 1, minWidth: 0, py: 1 }}>
              {slot.appointments.length === 0 ? (
                <Typography variant="caption" color="text.disabled" sx={{ fontStyle: 'italic' }}>
                  No appointments
                </Typography>
              ) : (
                <Stack spacing={1.5}>
                  {slot.appointments.map((appointment) => (
                    <TimelineAppointmentCard
                      key={appointment.eventId}
                      appointment={appointment}
                      onClick={() => onAppointmentClick(appointment)}
                    />
                  ))}
                </Stack>
              )}
            </Box>
          </Stack>
        </Box>
      ))}
    </Stack>
  );
};

export default QueueTimelineView;

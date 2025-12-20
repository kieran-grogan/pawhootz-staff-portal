/**
 * Enhanced Appointment Card Component (Phase 2)
 *
 * Compact card design with enhanced pet information and alert badges
 * ~50% height reduction compared to original card
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  IconButton,
  Stack,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { format } from 'date-fns';
import ScheduleIcon from '@mui/icons-material/Schedule';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import TimelineIcon from '@mui/icons-material/Timeline';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import NoteAddIcon from '@mui/icons-material/NoteAdd';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import StatusBadge, { AppointmentStatus } from '@/components/StatusBadge';
import { getMediaFiles, Pet } from '@/services/staff-api.service';
import { formatPhoneNumber } from '@/utils/phoneUtils';
import AppointmentPetSummary from './AppointmentPetSummary';
import AlertBadges from './AlertBadges';
import { getAppointmentAlerts } from '@/utils/appointmentAlerts';

export interface EnhancedAppointmentCardProps {
  // Appointment data
  eventId: string;
  contactName: string;
  title: string;
  startTime: number;
  endTime?: number;
  calendarName?: string;
  calendarColor?: string;
  contactPhone?: string;
  contactEmail?: string;
  pets: Pet[];
  status: AppointmentStatus;
  lastStatusAt?: number;
  contactId?: string;

  // Task summary
  taskSummary?: { open: number; completed: number };

  // Status progression
  statusRank: (status: AppointmentStatus) => number;

  // Event handlers
  onStatusChange: (status: AppointmentStatus) => void;
  onCardClick: (event: React.MouseEvent) => void;
  onActionMenuClick: (element: HTMLElement) => void;
  onNoteClick: () => void;
  onTaskClick: () => void;
}

const getInitials = (name: string): string => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'FD';
  const initials = parts.slice(0, 2).map((part) => part[0]?.toUpperCase() ?? '').join('');
  return initials || 'FD';
};

const mediaUrlCache = new Map<string, string>();

const looksLikeUrl = (value: string): boolean => /^https?:\/\//i.test(value) || /^data:image\//i.test(value);

const resolveMediaUrl = async (fileId: string): Promise<string | null> => {
  const cached = mediaUrlCache.get(fileId);
  if (cached) {
    return cached;
  }

  try {
    const response = await getMediaFiles({ query: fileId, limit: 50 });
    const match = response.files.find((file) => file.id === fileId || file._id === fileId);
    const url = match?.url ?? null;
    if (url) {
      mediaUrlCache.set(fileId, url);
    }
    return url;
  } catch (error) {
    console.warn('Failed to resolve pet profile picture', error);
    return null;
  }
};

const EnhancedAppointmentCard: React.FC<EnhancedAppointmentCardProps> = ({
  eventId,
  contactName,
  title,
  startTime,
  endTime,
  calendarName,
  calendarColor,
  contactPhone,
  contactEmail,
  pets,
  status,
  lastStatusAt,
  contactId,
  taskSummary,
  statusRank,
  onStatusChange,
  onCardClick,
  onActionMenuClick,
  onNoteClick,
  onTaskClick,
}) => {
  const startTimeLabel = format(new Date(startTime), 'h:mm a');
  const endTimeLabel = endTime ? format(new Date(endTime), 'h:mm a') : null;
  const timeRangeLabel = endTimeLabel ? `${startTimeLabel} - ${endTimeLabel}` : startTimeLabel;

  const disableArrived = statusRank(status) >= statusRank('arrived');
  const disableInService = statusRank(status) >= statusRank('in_service');
  const disableCompleted = statusRank(status) >= statusRank('completed');

  // Get alerts for this appointment
  const alerts = getAppointmentAlerts({ pets, startTime, endTime });

  // Extract primary pet name from title (e.g., "Booker - Boarding" -> "Booker")
  const primaryPetName = title.split('-')[0]?.trim() || title;

  const primaryPet = useMemo(() => {
    const normalizedPrimaryName = primaryPetName.trim().toLowerCase();
    return pets.find((pet) => pet.name?.trim().toLowerCase() === normalizedPrimaryName) ?? pets[0];
  }, [pets, primaryPetName]);

  const petPhotoSource = primaryPet?.profilePicture?.trim() || '';
  const [resolvedPetPhotoUrl, setResolvedPetPhotoUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      if (!petPhotoSource) {
        setResolvedPetPhotoUrl(null);
        return;
      }

      if (looksLikeUrl(petPhotoSource)) {
        setResolvedPetPhotoUrl(petPhotoSource);
        return;
      }

      const resolved = await resolveMediaUrl(petPhotoSource);
      if (!cancelled) {
        setResolvedPetPhotoUrl(resolved);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [petPhotoSource]);

  const cardShadow = `0 1px 2px ${alpha('#000', 0.08)}, 0 2px 8px ${alpha('#000', 0.08)}`;

  return (
    <Card
      key={eventId}
      onClick={onCardClick}
      sx={{
        borderRadius: 3,
        border: (theme) => `1px solid ${theme.palette.divider}`,
        boxShadow: cardShadow,
        cursor: 'pointer',
        transition: 'transform 140ms ease, box-shadow 140ms ease',
        '&:hover': {
          transform: 'translateY(-1px)',
          boxShadow: (theme) => `0 8px 24px ${alpha(theme.palette.common.black, 0.12)}`,
        },
      }}
    >
      <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
        <Stack spacing={2}>
          {/* Header: Customer Name, Pet Name, Status in one row */}
          <Stack spacing={1}>
            {/* Row 1: Names and Status */}
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: '1fr auto 1fr',
                alignItems: 'center',
                columnGap: 2,
              }}
            >
              {/* Customer Name - Left */}
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 700,
                  fontSize: '1.15rem',
                  minWidth: 0,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {contactName}
              </Typography>

              {/* Pet Name - Center */}
              <Stack direction="row" spacing={1} alignItems="center" sx={{ minWidth: 0, justifySelf: 'center' }}>
                <Avatar
                  src={resolvedPetPhotoUrl ?? undefined}
                  sx={{
                    width: 32,
                    height: 32,
                    bgcolor: 'primary.main',
                    color: 'common.white',
                    fontWeight: 800,
                    fontSize: '0.95rem',
                    flexShrink: 0,
                  }}
                >
                  {primaryPetName?.trim()?.[0]?.toUpperCase() ?? 'P'}
                </Avatar>
                <Typography
                  variant="h5"
                  noWrap
                  sx={{
                    fontWeight: 700,
                    fontSize: '1.35rem',
                    color: 'primary.main',
                    minWidth: 0,
                    maxWidth: { xs: 180, sm: 240, md: 320 },
                  }}
                >
                  {primaryPetName}
                </Typography>
              </Stack>

              {/* Status, Alerts, Menu - Right */}
              <Stack direction="row" spacing={0.5} alignItems="center" sx={{ flexShrink: 0, justifySelf: 'end' }}>
                <StatusBadge status={status} />
                {alerts.length > 0 && <AlertBadges alerts={alerts} maxVisible={2} />}
                <IconButton
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    onActionMenuClick(e.currentTarget);
                  }}
                  sx={{ color: 'text.secondary' }}
                >
                  <MoreVertIcon fontSize="small" />
                </IconButton>
              </Stack>
            </Box>

            {/* Row 2: Time and Service - Full Width */}
            <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap>
              <Typography variant="body2" fontWeight={600}>
                {timeRangeLabel}
              </Typography>
              {calendarName && (
                <>
                  <Typography variant="body2" color="text.secondary">•</Typography>
                  <Typography variant="body2" color="text.secondary" fontWeight={500}>
                    {calendarName}
                  </Typography>
                </>
              )}
            </Stack>
          </Stack>

          <Divider sx={{ my: 1 }} />

          {/* Contact & Pets Section - Two Columns with Visual Separation */}
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} divider={<Divider orientation="vertical" flexItem />}>
            {/* Left Column: Contact Info */}
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Box sx={{
                bgcolor: 'action.hover',
                px: 1.5,
                py: 0.75,
                borderRadius: 1,
                mb: 1.5,
                display: 'inline-block'
              }}>
                <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ letterSpacing: 0.5 }}>
                  CONTACT
                </Typography>
              </Box>
              <Stack spacing={1.25}>
                {contactPhone && (
                  <Stack direction="row" spacing={1} alignItems="center">
                    <PhoneIcon fontSize="small" color="action" />
                    <Chip
                      component="a"
                      href={`tel:${contactPhone}`}
                      clickable
                      label={formatPhoneNumber(contactPhone)}
                      variant="outlined"
                      size="small"
                      onClick={(e) => e.stopPropagation()}
                      sx={{
                        fontWeight: 500,
                        '&:hover': { bgcolor: 'action.hover' }
                      }}
                    />
                  </Stack>
                )}
                {contactEmail && (
                  <Stack direction="row" spacing={1} alignItems="center">
                    <EmailIcon fontSize="small" color="action" />
                    <Chip
                      component="a"
                      href={`mailto:${contactEmail}`}
                      clickable
                      label={contactEmail}
                      variant="outlined"
                      size="small"
                      onClick={(e) => e.stopPropagation()}
                      sx={{
                        fontWeight: 500,
                        maxWidth: '100%',
                        '& .MuiChip-label': {
                          overflow: 'hidden',
                          textOverflow: 'ellipsis'
                        },
                        '&:hover': { bgcolor: 'action.hover' }
                      }}
                    />
                  </Stack>
                )}
              </Stack>
            </Box>

            {/* Right Column: Pets */}
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Box sx={{
                bgcolor: 'action.hover',
                px: 1.5,
                py: 0.75,
                borderRadius: 1,
                mb: 1.5,
                display: 'inline-block'
              }}>
                <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ letterSpacing: 0.5 }}>
                  PETS ({pets.length})
                </Typography>
              </Box>
              <Box sx={{ maxWidth: '100%' }}>
                <AppointmentPetSummary
                  pets={pets}
                  compact={true}
                  showTime={true}
                  showFlags={true}
                  primaryPetName={primaryPetName}
                />
              </Box>
            </Box>
          </Stack>

          <Divider />

          {/* Action Buttons (Compact Row) */}
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1}
            flexWrap="wrap"
            justifyContent="space-between"
          >
            <Stack direction="row" spacing={1} flexWrap="wrap">
              <Button
                variant="outlined"
                size="small"
                startIcon={<TimelineIcon fontSize="small" />}
                disabled={disableArrived}
                onClick={(e) => {
                  e.stopPropagation();
                  onStatusChange('arrived');
                }}
              >
                Check-In
              </Button>
              <Button
                variant="outlined"
                size="small"
                startIcon={<CheckCircleOutlineIcon fontSize="small" />}
                disabled={disableInService}
                onClick={(e) => {
                  e.stopPropagation();
                  onStatusChange('in_service');
                }}
              >
                In Service
              </Button>
              <Button
                variant="contained"
                size="small"
                startIcon={<CheckCircleOutlineIcon fontSize="small" />}
                disabled={disableCompleted}
                onClick={(e) => {
                  e.stopPropagation();
                  onStatusChange('completed');
                }}
              >
                Complete
              </Button>
            </Stack>

            <Stack direction="row" spacing={1} alignItems="center">
              <Button
                variant="text"
                size="small"
                startIcon={<NoteAddIcon fontSize="small" />}
                onClick={(e) => {
                  e.stopPropagation();
                  onNoteClick();
                }}
              >
                Add Note
              </Button>

              <Button
                variant="text"
                size="small"
                startIcon={<TaskAltIcon fontSize="small" />}
                disabled={!contactId}
                onClick={(e) => {
                  e.stopPropagation();
                  onTaskClick();
                }}
              >
                {taskSummary ? `Tasks (${taskSummary.open})` : 'Follow-up tasks'}
              </Button>
            </Stack>
          </Stack>

          {/* Last updated timestamp */}
          {lastStatusAt && (
            <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'right' }}>
              Updated {format(new Date(lastStatusAt), 'h:mm a')}
            </Typography>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
};

export default EnhancedAppointmentCard;

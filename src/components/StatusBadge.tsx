import React from 'react';
import { Chip, type ChipProps } from '@mui/material';

export type AppointmentStatus = 'scheduled' | 'arrived' | 'in_service' | 'completed';

export const APPOINTMENT_STATUS_LABELS: Record<AppointmentStatus, string> = {
  scheduled: 'Scheduled',
  arrived: 'Arrived',
  in_service: 'In Service',
  completed: 'Completed'
};

export const APPOINTMENT_STATUS_COLORS: Record<AppointmentStatus, ChipProps['color']> = {
  scheduled: 'default',
  arrived: 'info',
  in_service: 'warning',
  completed: 'success'
};

interface StatusBadgeProps {
  status: AppointmentStatus;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => (
  <Chip
    label={APPOINTMENT_STATUS_LABELS[status]}
    color={APPOINTMENT_STATUS_COLORS[status]}
    size="small"
    variant={status === 'scheduled' ? 'outlined' : 'filled'}
  />
);

export default StatusBadge;

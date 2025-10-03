import React from 'react';
import { Chip } from '@mui/material';

export type AppointmentStatus = 'scheduled' | 'arrived' | 'in_service' | 'completed';

const statusLabel: Record<AppointmentStatus, string> = {
  scheduled: 'Scheduled',
  arrived: 'Arrived',
  in_service: 'In Service',
  completed: 'Completed'
};

const statusColor: Record<AppointmentStatus, 'default' | 'info' | 'warning' | 'success' | 'primary'> = {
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
    label={statusLabel[status]}
    color={statusColor[status]}
    size="small"
    variant={status === 'scheduled' ? 'outlined' : 'filled'}
  />
);

export default StatusBadge;

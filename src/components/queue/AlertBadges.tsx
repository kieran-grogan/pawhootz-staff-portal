/**
 * Alert Badges Component
 *
 * Displays alert icons with tooltips for appointments
 */

import React from 'react';
import { Stack, Tooltip, Chip, IconButton } from '@mui/material';
import WarningIcon from '@mui/icons-material/Warning';
import VaccinesIcon from '@mui/icons-material/Vaccines';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import StarIcon from '@mui/icons-material/Star';
import ScheduleIcon from '@mui/icons-material/Schedule';
import { AppointmentAlert, AlertType } from '@/utils/appointmentAlerts';

export interface AlertBadgesProps {
  alerts: AppointmentAlert[];
  maxVisible?: number;
  size?: 'small' | 'medium';
  variant?: 'icon' | 'chip';
}

const getAlertIcon = (iconName: string) => {
  const iconProps = { fontSize: 'small' as const };

  switch (iconName) {
    case 'Vaccines':
      return <VaccinesIcon {...iconProps} />;
    case 'Warning':
      return <WarningIcon {...iconProps} />;
    case 'MedicalServices':
      return <MedicalServicesIcon {...iconProps} />;
    case 'Star':
      return <StarIcon {...iconProps} />;
    case 'Schedule':
      return <ScheduleIcon {...iconProps} />;
    default:
      return <WarningIcon {...iconProps} />;
  }
};

const getAlertColor = (type: AlertType): 'error' | 'warning' | 'info' | 'success' => {
  switch (type) {
    case 'critical':
      return 'error';
    case 'warning':
      return 'warning';
    case 'info':
      return 'info';
    case 'success':
      return 'success';
  }
};

const AlertBadges: React.FC<AlertBadgesProps> = ({
  alerts,
  maxVisible = 3,
  size = 'small',
  variant = 'icon',
}) => {
  if (alerts.length === 0) {
    return null;
  }

  const visibleAlerts = alerts.slice(0, maxVisible);
  const remainingCount = Math.max(0, alerts.length - maxVisible);

  if (variant === 'chip') {
    return (
      <Stack direction="row" spacing={0.5} flexWrap="wrap">
        {visibleAlerts.map((alert, idx) => (
          <Tooltip key={idx} title={alert.message} arrow>
            <Chip
              icon={getAlertIcon(alert.icon)}
              label={alert.message.split(' - ')[1] || alert.message}
              size={size}
              color={getAlertColor(alert.type)}
              variant="outlined"
              sx={{ height: size === 'small' ? 20 : 24 }}
            />
          </Tooltip>
        ))}
        {remainingCount > 0 && (
          <Tooltip
            title={`${remainingCount} more alert${remainingCount > 1 ? 's' : ''}`}
            arrow
          >
            <Chip
              label={`+${remainingCount}`}
              size={size}
              variant="outlined"
              sx={{ height: size === 'small' ? 20 : 24 }}
            />
          </Tooltip>
        )}
      </Stack>
    );
  }

  // Icon variant (default)
  return (
    <Stack direction="row" spacing={0.5} alignItems="center">
      {visibleAlerts.map((alert, idx) => (
        <Tooltip key={idx} title={alert.message} arrow>
          <IconButton
            size={size}
            color={getAlertColor(alert.type)}
            sx={{
              padding: size === 'small' ? 0.5 : 1,
              '&:hover': {
                backgroundColor: (theme) =>
                  theme.palette[getAlertColor(alert.type)].main + '20',
              },
            }}
          >
            {getAlertIcon(alert.icon)}
          </IconButton>
        </Tooltip>
      ))}
      {remainingCount > 0 && (
        <Tooltip
          title={`${remainingCount} more alert${remainingCount > 1 ? 's' : ''}`}
          arrow
        >
          <Chip
            label={`+${remainingCount}`}
            size={size}
            color="default"
            sx={{ height: size === 'small' ? 20 : 24, fontSize: '0.7rem' }}
          />
        </Tooltip>
      )}
    </Stack>
  );
};

export default AlertBadges;

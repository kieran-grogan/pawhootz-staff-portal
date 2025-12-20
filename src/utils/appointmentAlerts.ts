/**
 * Appointment Alert Detection Utility
 *
 * Detects and prioritizes alerts/flags for appointments
 */

import { ReactNode } from 'react';
import { Pet } from '@/services/staff-api.service';

export type AlertType = 'critical' | 'warning' | 'info' | 'success';

export interface AppointmentAlert {
  type: AlertType;
  icon: string; // Icon name for Material-UI
  message: string;
  priority: number; // Lower = higher priority
}

export interface AppointmentData {
  pets: Pet[];
  startTime: number;
  endTime?: number;
}

/**
 * Get all alerts for an appointment
 */
export const getAppointmentAlerts = (appointment: AppointmentData): AppointmentAlert[] => {
  const alerts: AppointmentAlert[] = [];

  // Check pet flags
  appointment.pets.forEach((pet) => {
    if (pet.flags && pet.flags.length > 0) {
      pet.flags.forEach((flag) => {
        const flagLower = flag.toLowerCase();

        // Vaccine alerts
        if (flagLower.includes('vaccine') && flagLower.includes('overdue')) {
          alerts.push({
            type: 'critical',
            icon: 'Vaccines',
            message: `${pet.name} - Vaccine overdue`,
            priority: 1,
          });
        } else if (flagLower.includes('vaccine') && flagLower.includes('due')) {
          alerts.push({
            type: 'warning',
            icon: 'Vaccines',
            message: `${pet.name} - Vaccine due soon`,
            priority: 2,
          });
        }

        // Special handling alerts
        if (flagLower.includes('special') || flagLower.includes('aggressive') || flagLower.includes('anxious')) {
          alerts.push({
            type: 'warning',
            icon: 'Warning',
            message: `${pet.name} - ${flag}`,
            priority: 3,
          });
        }

        // Medical alerts
        if (flagLower.includes('medical') || flagLower.includes('medication') || flagLower.includes('allergy')) {
          alerts.push({
            type: 'critical',
            icon: 'MedicalServices',
            message: `${pet.name} - ${flag}`,
            priority: 1,
          });
        }

        // VIP/Special service
        if (flagLower.includes('vip') || flagLower.includes('premium')) {
          alerts.push({
            type: 'info',
            icon: 'Star',
            message: `${pet.name} - ${flag}`,
            priority: 5,
          });
        }
      });
    }
  });

  // Check appointment duration
  if (appointment.endTime) {
    const duration = appointment.endTime - appointment.startTime;
    const hours = duration / (1000 * 60 * 60);

    if (hours > 3) {
      alerts.push({
        type: 'info',
        icon: 'Schedule',
        message: 'Extended appointment (3+ hours)',
        priority: 6,
      });
    }
  }

  // Sort by priority and deduplicate
  return alerts
    .sort((a, b) => a.priority - b.priority)
    .filter((alert, index, self) =>
      index === self.findIndex((a) => a.message === alert.message)
    );
};

/**
 * Get alert count by type
 */
export const getAlertCounts = (alerts: AppointmentAlert[]): Record<AlertType, number> => {
  return alerts.reduce(
    (acc, alert) => {
      acc[alert.type]++;
      return acc;
    },
    { critical: 0, warning: 0, info: 0, success: 0 } as Record<AlertType, number>
  );
};

/**
 * Check if appointment has critical alerts
 */
export const hasCriticalAlerts = (alerts: AppointmentAlert[]): boolean => {
  return alerts.some((alert) => alert.type === 'critical');
};

/**
 * Get the highest priority alert type
 */
export const getHighestPriorityAlertType = (alerts: AppointmentAlert[]): AlertType | null => {
  if (alerts.length === 0) return null;
  return alerts[0].type;
};

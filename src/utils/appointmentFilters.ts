/**
 * Utility functions for filtering and sorting appointments
 */

import { AppointmentStatus } from '@/components/StatusBadge';
import { Pet } from '@/services/staff-api.service';

export interface FrontDeskAppointment {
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

export interface QueueFilters {
  status: 'all' | AppointmentStatus;
  calendarIds: string[];
  timeBlock: 'all' | 'morning' | 'afternoon' | 'evening';
}

export type SortOption = 'time_asc' | 'time_desc' | 'name_asc' | 'status_progress' | 'duration_desc';

const statusRank = (status: AppointmentStatus): number => {
  const order: AppointmentStatus[] = ['scheduled', 'arrived', 'in_service', 'completed'];
  return order.indexOf(status);
};

/**
 * Filter appointments by search query
 */
export const searchAppointments = (
  appointments: FrontDeskAppointment[],
  searchQuery: string
): FrontDeskAppointment[] => {
  if (!searchQuery.trim()) {
    return appointments;
  }

  const query = searchQuery.toLowerCase().trim();

  return appointments.filter((apt) => {
    const searchableText = [
      apt.contactName,
      apt.contactPhone,
      apt.contactEmail,
      apt.title,
      ...apt.pets.map((p) => p.name),
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    return searchableText.includes(query);
  });
};

/**
 * Filter appointments by status
 */
export const filterByStatus = (
  appointments: FrontDeskAppointment[],
  status: 'all' | AppointmentStatus
): FrontDeskAppointment[] => {
  if (status === 'all') {
    return appointments;
  }
  return appointments.filter((apt) => apt.status === status);
};

/**
 * Filter appointments by calendar IDs
 */
export const filterByCalendar = (
  appointments: FrontDeskAppointment[],
  calendarIds: string[]
): FrontDeskAppointment[] => {
  if (calendarIds.length === 0) {
    return appointments;
  }
  return appointments.filter((apt) => apt.calendarId && calendarIds.includes(apt.calendarId));
};

/**
 * Filter appointments by time block
 */
export const filterByTimeBlock = (
  appointments: FrontDeskAppointment[],
  timeBlock: 'all' | 'morning' | 'afternoon' | 'evening'
): FrontDeskAppointment[] => {
  if (timeBlock === 'all') {
    return appointments;
  }

  return appointments.filter((apt) => {
    const hour = new Date(apt.startTime).getHours();

    if (timeBlock === 'morning') return hour < 12;
    if (timeBlock === 'afternoon') return hour >= 12 && hour < 17;
    if (timeBlock === 'evening') return hour >= 17;

    return true;
  });
};

/**
 * Apply all filters to appointments
 */
export const applyFilters = (
  appointments: FrontDeskAppointment[],
  filters: QueueFilters
): FrontDeskAppointment[] => {
  let result = appointments;

  result = filterByStatus(result, filters.status);
  result = filterByCalendar(result, filters.calendarIds);
  result = filterByTimeBlock(result, filters.timeBlock);

  return result;
};

/**
 * Sort appointments by the specified option
 */
export const sortAppointments = (
  appointments: FrontDeskAppointment[],
  sortOption: SortOption
): FrontDeskAppointment[] => {
  const result = [...appointments];

  switch (sortOption) {
    case 'time_asc':
      return result.sort((a, b) => a.startTime - b.startTime);

    case 'time_desc':
      return result.sort((a, b) => b.startTime - a.startTime);

    case 'name_asc':
      return result.sort((a, b) => a.contactName.localeCompare(b.contactName));

    case 'status_progress':
      return result.sort((a, b) => {
        const statusDiff = statusRank(a.status) - statusRank(b.status);
        return statusDiff !== 0 ? statusDiff : a.startTime - b.startTime;
      });

    case 'duration_desc':
      return result.sort((a, b) => {
        const aDuration = (a.endTime || a.startTime) - a.startTime;
        const bDuration = (b.endTime || b.startTime) - b.startTime;
        return bDuration - aDuration;
      });

    default:
      return result;
  }
};

/**
 * Process appointments with search, filters, and sorting
 */
export const processAppointments = (
  appointments: FrontDeskAppointment[],
  searchQuery: string,
  filters: QueueFilters,
  sortOption: SortOption
): FrontDeskAppointment[] => {
  let result = appointments;

  // Apply search
  result = searchAppointments(result, searchQuery);

  // Apply filters
  result = applyFilters(result, filters);

  // Apply sorting
  result = sortAppointments(result, sortOption);

  return result;
};

/**
 * Get the default filters
 */
export const getDefaultFilters = (): QueueFilters => ({
  status: 'all',
  calendarIds: [],
  timeBlock: 'all',
});

/**
 * Load filters from sessionStorage
 */
export const loadFiltersFromStorage = (): QueueFilters => {
  try {
    const stored = sessionStorage.getItem('frontdesk_queue_filters');
    if (stored) {
      const parsed = JSON.parse(stored);
      return { ...getDefaultFilters(), ...parsed };
    }
  } catch (error) {
    console.error('Failed to load filters from storage:', error);
  }
  return getDefaultFilters();
};

/**
 * Save filters to sessionStorage
 */
export const saveFiltersToStorage = (filters: QueueFilters): void => {
  try {
    sessionStorage.setItem('frontdesk_queue_filters', JSON.stringify(filters));
  } catch (error) {
    console.error('Failed to save filters to storage:', error);
  }
};

/**
 * Timeline Utility Functions
 *
 * Helper functions for grouping appointments by time blocks
 */

export interface TimelineSlot {
  hour: number; // 0-23 (24-hour format)
  label: string; // "8:00 AM", "2:00 PM", etc.
  appointments: any[]; // Generic to work with different appointment types
}

/**
 * Group appointments by hour
 */
export const groupAppointmentsByHour = <T extends { startTime: number }>(
  appointments: T[],
  startHour: number = 6, // Default: 6 AM
  endHour: number = 20 // Default: 8 PM
): TimelineSlot[] => {
  const slots: TimelineSlot[] = [];

  for (let hour = startHour; hour <= endHour; hour++) {
    const hourStart = new Date();
    hourStart.setHours(hour, 0, 0, 0);
    const hourEnd = new Date();
    hourEnd.setHours(hour + 1, 0, 0, 0);

    const aptsInSlot = appointments.filter((apt) => {
      const aptTime = new Date(apt.startTime);
      return aptTime >= hourStart && aptTime < hourEnd;
    });

    slots.push({
      hour,
      label: formatHourLabel(hour),
      appointments: aptsInSlot,
    });
  }

  return slots;
};

/**
 * Format hour as readable label
 */
export const formatHourLabel = (hour: number): string => {
  if (hour === 0) return '12:00 AM';
  if (hour === 12) return '12:00 PM';
  if (hour < 12) return `${hour}:00 AM`;
  return `${hour - 12}:00 PM`;
};

/**
 * Get business hours based on appointments
 * Returns the earliest and latest hours that have appointments
 */
export const getBusinessHours = <T extends { startTime: number }>(
  appointments: T[]
): { start: number; end: number } => {
  if (appointments.length === 0) {
    return { start: 8, end: 17 }; // Default 8 AM - 5 PM
  }

  const hours = appointments.map((apt) => new Date(apt.startTime).getHours());
  const minHour = Math.min(...hours);
  const maxHour = Math.max(...hours);

  // Add buffer of 1 hour before/after
  return {
    start: Math.max(0, minHour - 1),
    end: Math.min(23, maxHour + 2),
  };
};

/**
 * Check if a time slot is empty
 */
export const isSlotEmpty = (slot: TimelineSlot): boolean => {
  return slot.appointments.length === 0;
};

/**
 * Get total appointment count for a timeline
 */
export const getTotalAppointmentCount = (slots: TimelineSlot[]): number => {
  return slots.reduce((total, slot) => total + slot.appointments.length, 0);
};

/**
 * Find the busiest time slot
 */
export const getBusiestSlot = (slots: TimelineSlot[]): TimelineSlot | null => {
  if (slots.length === 0) return null;

  return slots.reduce((busiest, slot) => {
    return slot.appointments.length > busiest.appointments.length ? slot : busiest;
  }, slots[0]);
};

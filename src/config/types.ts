/**
 * Configuration Types
 * 
 * TypeScript interfaces for organization configuration structure.
 * Used for white-label scalability and multi-organization support.
 */

export interface PetFieldMappings {
  name: string;
  breed: string;
  size: string;
  hairLength: string;
  hairThickness: string;
  notes: string;
  time: string;
  boardedPreviously: string;
}

export interface CustomFieldIds {
  password: string;
  vetInfo: string;
  waiversComplete?: string; // PP - Waivers Complete field ID
  pets: {
    pet1: string;
    pet2: string;
    pet3?: string;
    pet4?: string;
    pet5?: string;
    pet6?: string;
  };
}

export interface CalendarOpenHours {
  daysOfTheWeek: number[];
  hours: Array<{
    openHour: number;
    openMinute: number;
    closeHour: number;
    closeMinute: number;
  }>;
}

export interface CalendarConfig {
  id: string;
  name: string;
  type: 'grooming' | 'boarding' | 'daycare' | 'training';
  locationId: string;
  groupId?: string;
  openHours: CalendarOpenHours[];
}

export interface CalendarGroupConfig {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
}

export interface GroomingCalendarMapping {
  /** Calendar ID for 1-hour grooming appointments */
  oneHour?: string;
  /** Calendar ID for 2-hour grooming appointments */
  twoHours?: string;
  /** Calendar ID for 3-hour grooming appointments */
  threeHours?: string;
}

export interface PetCardConfig {
  /**
   * Optional URL template for opening registration from the Pet Card.
   * Supports `{contactId}` and `{petId}` placeholders.
   */
  registrationUrl?: string;
  /**
   * Optional URL template for opening the grooming questionnaire from the Pet Card.
   * Supports `{contactId}` and `{petId}` placeholders.
   */
  groomingQuestionnaireUrl?: string;

  /**
   * Optional completion signals (choose tags or custom fields).
   * If unset, Pet Card will show "Unknown" status.
   */
  registrationCompleteTag?: string;
  registrationStatusFieldId?: string;
  groomingQuestionnaireCompleteTag?: string;
  groomingQuestionnaireStatusFieldId?: string;
}

export interface OrganizationConfig {
  // Core IDs
  locationId: string;
  petObjectKey: string; // 'custom_objects.pets'
  stayObjectKey?: string; // 'custom_objects.stays' or 'custom_objects.reservations'
  contactPetAssociationId: string;
  petVaccineAssociationId?: string; // Pet-Vaccine association ID
  /**
   * Optional list of Pet↔Vaccine association IDs to query (in priority order).
   * First entry is treated as the primary ID for creating new associations.
   */
  petVaccineAssociationIds?: string[];
  
  // Custom Field IDs
  fields: CustomFieldIds;
  
  // Pet Field Mappings (for custom object properties)
  petFieldMappings: PetFieldMappings;
  
  // Calendar Configuration
  calendars: CalendarConfig[];
  
  // Calendar Groups
  calendarGroups: CalendarGroupConfig[];
  
  // Grooming Calendar Mappings
  // Maps grooming time (1, 2, or 3 hours) to specific calendar IDs
  groomingCalendars?: GroomingCalendarMapping;

  // Pet Card configuration (optional)
  petCard?: PetCardConfig;
}


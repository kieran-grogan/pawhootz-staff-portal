/**
 * Default Organization Configuration
 * 
 * This is the default/fallback configuration for the staff portal.
 * For white-label scalability, create organization-specific configs
 * in this directory (e.g., organization1.ts, organization2.ts).
 * 
 * The config loader (src/config/index.ts) will select the appropriate
 * config based on the ORG_ID environment variable.
 */

import { OrganizationConfig } from '../types';

const defaultConfig: OrganizationConfig = {
  // Core IDs
  locationId: 'dSMazNc3NkiqdkOVHX1x', // From calendar data
  petObjectKey: 'custom_objects.pets',
  stayObjectKey: 'custom_objects.stays', // TODO: Confirm actual custom object key for stays/reservations
  contactPetAssociationId: '6906285c6217e8b47daf7816', // Contact-Pet association ID (contact_custom_pets)
  // Pet↔Vaccine association IDs (keep both for safe migration / cross-portal compatibility).
  // - Client Portal typically uses: key "pet_vaccine_records"
  // - Staff Portal historically used: key "vaccine"
  petVaccineAssociationIds: [
    '68dd7b36450c11e1da043cc5', // key: "vaccine"
    '690628651e8d5f9dee9dd0e2'  // key: "pet_vaccine_records" (legacy)
  ],
  petVaccineAssociationId: '68dd7b36450c11e1da043cc5', // Primary Pet-Vaccine association ID
  
  // Custom Field IDs
  // Note: These are placeholder values - update with actual field IDs from your GHL instance
  fields: {
    password: '', // TODO: Add actual password field ID
    vetInfo: '', // TODO: Add actual vet info field ID
    waiversComplete: '', // TODO: Add actual PP - Waivers Complete field ID
    pets: {
      pet1: 'ToRIeEC5EXnSBfOoycTJ',
      pet2: 'gKZLT2qjZtGBW4LRhO7G',
      pet3: 'O1t4vOJAUSsefNNNwNYy',
      pet4: 'IddF3TASSfsmEc2KNxKA',
      pet5: 'Ig8pqf0E9PYy7wje8NVA',
      pet6: 'dHMc70ZGST6dJfMtPIBr'
    }
  },
  
  // Pet Field Mappings (for custom object properties)
  // These map to the property keys in the pet custom object
  // Note: The API requires 'pet' as the field key (fieldKey: "custom_objects.pets.pet")
  // but we use 'name' internally for clarity, so we map name -> pet when sending to API
  petFieldMappings: {
    name: 'pet', // Maps to custom_objects.pets.pet (required field)
    breed: 'breed',
    size: 'size',
    hairLength: 'hairLength',
    hairThickness: 'hairThickness',
    notes: 'notes',
    time: 'time',
    boardedPreviously: 'boardedPreviously'
  },

  // Pet Card configuration (optional)
  // Fill these in to enable "Open Registration" / "Open Questionnaire" actions from the Pet Card dialog.
  // URL templates support `{contactId}` and `{petId}` placeholders.
  petCard: {
    registrationUrl: '',
    groomingQuestionnaireUrl: '',
    registrationCompleteTag: '',
    registrationStatusFieldId: '',
    groomingQuestionnaireCompleteTag: '',
    groomingQuestionnaireStatusFieldId: ''
  },
  
  // Calendar Configuration
  calendars: [
    {
      id: '2jS7FYsXyOshXxpX5J6c',
      name: 'Grooming Services',
      type: 'grooming',
      locationId: 'dSMazNc3NkiqdkOVHX1x',
      groupId: '',
      openHours: [
        {
          daysOfTheWeek: [1], // Monday
          hours: [
            {
              openHour: 8,
              openMinute: 0,
              closeHour: 17,
              closeMinute: 0
            }
          ]
        },
        {
          daysOfTheWeek: [2], // Tuesday
          hours: [
            {
              openHour: 8,
              openMinute: 0,
              closeHour: 17,
              closeMinute: 0
            }
          ]
        },
        {
          daysOfTheWeek: [3], // Wednesday
          hours: [
            {
              openHour: 8,
              openMinute: 0,
              closeHour: 17,
              closeMinute: 0
            }
          ]
        },
        {
          daysOfTheWeek: [4], // Thursday
          hours: [
            {
              openHour: 8,
              openMinute: 0,
              closeHour: 17,
              closeMinute: 0
            }
          ]
        },
        {
          daysOfTheWeek: [5], // Friday
          hours: [
            {
              openHour: 8,
              openMinute: 0,
              closeHour: 17,
              closeMinute: 0
            }
          ]
        }
      ]
    },
    {
      id: '7hyrkK7mA50HpCLSF26M',
      name: 'Daycare Services',
      type: 'daycare',
      locationId: 'dSMazNc3NkiqdkOVHX1x',
      groupId: 'ppNrVWlTVUGdhOi5keXr',
      openHours: [
        {
          daysOfTheWeek: [1, 2, 3, 4, 5],
          hours: [
            {
              openHour: 8,
              openMinute: 0,
              closeHour: 17,
              closeMinute: 0
            }
          ]
        }
      ]
    },
    {
      id: 'CF8Gkj4eaAgN39OoNWRW',
      name: 'Lodging/Boarding Services',
      type: 'boarding',
      locationId: 'dSMazNc3NkiqdkOVHX1x',
      groupId: 'lGffsFMpDaKZ5jK38i5I',
      openHours: [
        {
          daysOfTheWeek: [1, 2, 3, 4, 5],
          hours: [
            {
              openHour: 8,
              openMinute: 0,
              closeHour: 17,
              closeMinute: 0
            }
          ]
        }
      ]
    },
    {
      id: 'MA0W4wnBbfz1Xgcj97CU',
      name: 'Training Services',
      type: 'training',
      locationId: 'dSMazNc3NkiqdkOVHX1x',
      groupId: '',
      openHours: [
        {
          daysOfTheWeek: [1, 2, 3, 4, 5],
          hours: [
            {
              openHour: 8,
              openMinute: 0,
              closeHour: 17,
              closeMinute: 0
            }
          ]
        }
      ]
    }
  ],
  
  // Calendar Groups
  calendarGroups: [
    // TODO: Add calendar group configurations if needed
    // Example: { id: 'ppNrVWlTVUGdhOi5keXr', name: 'Daycare Yard', slug: 'daycare-yard', isActive: true }
  ],
  
  // Grooming Calendar Mappings
  // Maps grooming time to calendar IDs for automatic calendar selection
  // NOTE: Currently only one grooming calendar exists (1-hour slot duration)
  // You may need to create separate calendars for 2-hour and 3-hour grooming times
  // or use the same calendar for all grooming appointments
  groomingCalendars: {
    // 1-hour grooming calendar (slotDuration: 1 hour)
    oneHour: '2jS7FYsXyOshXxpX5J6c',
    // TODO: Add calendar IDs for 2-hour and 3-hour grooming when available
    // twoHours: 'calendar-id-for-2-hour-grooming',
    // threeHours: 'calendar-id-for-3-hour-grooming'
    
    // TEMPORARY: If you want to use the same calendar for all grooming times,
    // uncomment the lines below:
    // twoHours: '2jS7FYsXyOshXxpX5J6c',
    // threeHours: '2jS7FYsXyOshXxpX5J6c'
  }
};

export default defaultConfig;


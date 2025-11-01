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
  locationId: '', // Will be populated from environment or OAuth
  petObjectKey: 'custom_objects.pets',
  contactPetAssociationId: '6906285c6217e8b47daf7816', // Contact-Pet association ID (contact_custom_pets)
  petVaccineAssociationId: '67ffe69c0812c47e40553e11', // Pet-Vaccine association ID
  
  // Custom Field IDs
  // Note: These are placeholder values - update with actual field IDs from your GHL instance
  fields: {
    password: '', // TODO: Add actual password field ID
    vetInfo: '', // TODO: Add actual vet info field ID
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
  
  // Calendar Configuration
  // TODO: Populate with actual calendar configurations from your GHL instance
  calendars: [],
  
  // Calendar Groups
  // TODO: Populate with actual calendar group configurations
  calendarGroups: []
};

export default defaultConfig;


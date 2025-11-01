# Pet CRUD & Configuration Consolidation Handoff

> **Priority**: High  
> **Status**: In Progress  
> **Dependencies**: Photo Upload Feature (✅ Complete)

---

## Executive Summary

This document tracks the implementation of Pet Record CRUD operations in the staff portal, aligned with the client portal's migration from custom contact fields to pet records + associations. Additionally, it outlines the critical need for consolidating all calendar configurations, field IDs, and organization-specific settings into a scalable white-label configuration system.

---

## Background & Context

### Migration History
- **Legacy System**: Dogs were stored as custom contact fields (Pet #1 through Pet #6) with TEXTBOX_LIST data types
- **Current System**: Using `custom_objects.pets` records with associations linking pets to contacts
- **Reason for Migration**: Better data structure, unlimited pets per contact, richer pet profiles

### Current State
- **Client Portal**: ✅ Fully migrated to pet records + associations
- **Staff Portal**: ⚠️ Needs implementation of pet CRUD aligned with client portal patterns

---

## 1. Pet CRUD Implementation Requirements

### 1.1 API Functions Needed

**File**: `services/staff-api.service.ts`

#### Create Pet Record
```typescript
POST /objects/custom_objects.pets/records
API Version: 2021-07-28
Body: {
  properties: {
    name: string,
    breed: string,
    size: string,
    hairLength: string,
    hairThickness: string,
    notes: string,
    time?: string,
    boardedPreviously?: 'yes' | 'no',
    profilePicture?: string (fileId from media upload)
  },
  locationId: string
}
```

#### Create Pet Association
```typescript
POST /associations/relations
API Version: 2021-07-28
Body: {
  associationId: string, // CONTACT_PET_ASSOCIATION_ID from config
  firstRecordId: string, // contactId
  secondRecordId: string, // petRecordId
  locationId: string
}
```

#### Update Pet Record
```typescript
PUT /objects/custom_objects.pets/records/{recordId}
API Version: 2021-07-28
Query: { locationId: string }
Body: {
  properties: { ...petData }
}
```

#### Delete Pet Record
```typescript
DELETE /objects/custom_objects.pets/records/{recordId}
API Version: 2021-07-28
Query: { locationId: string }
```

#### Delete Pet Association
```typescript
DELETE /associations/relations/{relationId}
API Version: 2021-07-28
Query: { locationId: string }
```

### 1.2 UI Components Needed

#### PetRecordModal.tsx
- **Purpose**: Create/Edit pet records
- **Fields**: Name, Breed, Size, Hair Length, Hair Thickness, Notes, Boarded Previously, Profile Picture
- **Actions**: Save, Cancel, Delete (for edit mode)
- **Location**: `src/components/PetRecordModal.tsx`

#### PetProfileModal.tsx Enhancement
- **Current**: Display-only modal
- **Enhancement**: Add "Edit" button that opens PetRecordModal
- **Location**: `src/components/PetProfileModal.tsx`

#### FrontDesk.tsx Integration
- **Add**: "Add Pet" button in appointment action menu
- **Flow**: Search contact → Create pet → Create association → Refresh pet list

---

## 2. Configuration Consolidation Requirements

### 2.1 Current Configuration Scattered Issues

**Found in Client Portal Analysis:**

1. **Root Level Configs** (not scalable):
   - `calendarconfig` - 539 lines, calendar definitions, location IDs, team members
   - `calendargroupconfig` - Calendar groups (Daycare Yards, Runs, etc.)
   - `customFields.json` - 2068 lines, all custom field definitions

2. **Hardcoded in Services**:
   - `api.service.ts` - FIELD_IDS, PET_FIELD_MAPPING, PASSWORD_FIELD_ID
   - `association.service.ts` - CONTACT_PET_ASSOCIATION_ID = '67ec210e35f5b25402d79de4'
   - `petObject.service.ts` - PET_OBJECT_KEY = 'custom_objects.pets'

3. **Environment Variables** (good):
   - `REACT_APP_GHL_API_TOKEN`
   - `REACT_APP_GHL_LOCATION_ID`

### 2.2 Proposed Configuration Structure

```
src/config/
├── organization/
│   ├── default.ts          # Default/fallback config
│   ├── organization1.ts    # Example: Champion Dog Products
│   └── organization2.ts    # Example: Future white-label client
├── index.ts                # Config loader (selects by ORG_ID env var)
└── types.ts                # TypeScript interfaces for config
```

**Config File Structure**:
```typescript
interface OrganizationConfig {
  // Core IDs
  locationId: string;
  petObjectKey: string; // 'custom_objects.pets'
  contactPetAssociationId: string;
  
  // Custom Field IDs
  fields: {
    password: string;
    vetInfo: string;
    pets: {
      pet1: string;
      pet2: string;
      // ... (for backward compatibility during migration)
    };
  };
  
  // Pet Field Mappings (for custom object properties)
  petFieldMappings: {
    name: string;
    breed: string;
    size: string;
    hairLength: string;
    hairThickness: string;
    notes: string;
    time: string;
    boardedPreviously: string;
  };
  
  // Calendar Configuration
  calendars: {
    id: string;
    name: string;
    type: 'grooming' | 'boarding' | 'daycare' | 'training';
    locationId: string;
    groupId?: string;
    openHours: Array<{
      daysOfTheWeek: number[];
      hours: Array<{
        openHour: number;
        openMinute: number;
        closeHour: number;
        closeMinute: number;
      }>;
    }>;
  }[];
  
  // Calendar Groups
  calendarGroups: Array<{
    id: string;
    name: string;
    slug: string;
    isActive: boolean;
  }>;
}
```

### 2.3 Migration Strategy

**Phase 1: Consolidate Staff Portal**
1. Create `src/config/organization/default.ts` with current hardcoded values
2. Update all services to import from config instead of hardcoding
3. Test thoroughly

**Phase 2: Multi-Organization Support**
1. Add `ORG_ID` environment variable support
2. Create config loader that selects based on `ORG_ID`
3. Add validation to ensure required config values exist

**Phase 3: Migrate Client Portal**
1. Apply same structure to client portal
2. Migrate all hardcoded values to config files
3. Remove root-level config files

---

## 3. Appointment Booking with Custom Time Frames

### 3.1 Current Implementation (Staff Portal)
- ✅ Appointment creation with custom start/end times
- ✅ Calendar selection
- ✅ Duration configuration (hours + minutes)
- ✅ `createCalendarEvent()` function uses `startTime` and `endTime` as ISO strings
- ✅ Supports `ignoreFreeSlotValidation` and `ignoreDateRange` flags

### 3.2 Client Portal Patterns (Reference)

**Appointment Creation Flow** (`createCalendarAppointment` function):
```typescript
POST /calendars/events/appointments
API Version: 2021-04-15
Body: {
  calendarId: string (required),
  locationId: string (optional, defaults to LOCATION_ID),
  contactId: string (required),
  startTime: string (ISO 8601 format, required),
  endTime?: string (ISO 8601 format, optional),
  title: string (required),
  appointmentStatus?: 'new' | 'confirmed' | 'cancelled' | 'showed' | 'noshow' | 'invalid',
  assignedUserId?: string,
  address?: string,
  meetingLocationType?: 'default' | 'custom',
  ignoreDateRange?: boolean,
  toNotify?: boolean (defaults to true),
  ignoreFreeSlotValidation?: boolean,
  rrule?: string (for recurring),
  notes?: string
}
```

**Calendar Selection**:
- Uses calendar IDs from `calendarconfig` file (root level, needs consolidation)
- Different calendars for different services:
  - Grooming Services (calendar ID from config)
  - Boarding calendars
  - Daycare calendars  
  - Training calendars
- Calendar groups (`calendargroupconfig`) for organizational grouping:
  - Daycare Yard(s)
  - Run(s) - "Boarding at Night ONLY"
  - Test groups

**Time Frame Handling**:
- **Custom Time Calculation**: `calculateGroomingTime()` function uses OpenAI GPT-4 to estimate grooming time (1, 2, or 3 hours) based on:
  - Breed
  - Animal Size
  - Hair Length
  - Hair Thickness
- **Time-Based Calendar Mapping**: Different calendar widget URLs for different time slots:
  - 1 Hour: `https://api.leadconnectorhq.com/widget/service-menu/677311d394281a6caf79646d`
  - 2 Hour: `https://api.leadconnectorhq.com/widget/service-menu/677312183e9a58d55e74629c`
  - 3 Hour: `https://api.leadconnectorhq.com/widget/service-menu/677312881165f2e7c6bdf929`
- **Free Slot Validation**: Uses `getCalendarFreeSlots()` to check availability:
  ```typescript
  GET /calendars/{calendarId}/free-slots
  API Version: 2021-04-15
  Query: {
    startDate: number (timestamp),
    endDate: number (timestamp),
    userId?: string (optional)
  }
  ```

**Pet Selection**:
- Shows associated pets from pet records (not custom fields) via associations
- Uses `getAssociatedPetIds()` to fetch pets linked to contact
- Allows selection of multiple pets for group appointments
- Can create new pet on-the-fly during booking using `AddPetDialog`
- Pet data includes: name, breed, size, hairLength, hairThickness, time (calculated), notes

**Appointment Title Pattern**:
- Client portal uses pet name in appointment title: `{{contact.name}}` or pet name
- Staff portal currently uses custom title - should align with client portal pattern

### 3.3 Alignment Requirements

1. **Staff Portal Should**:
   - Use same calendar IDs from consolidated config (not hardcoded)
   - Support same time calculation logic (optional - can keep manual duration)
   - Show pets from pet records via associations (not custom fields)
   - Allow pet creation during appointment booking
   - Use same appointment creation payload structure
   - Support same optional flags (`ignoreFreeSlotValidation`, `ignoreDateRange`, etc.)

2. **Configuration-Driven**:
   - Calendar IDs should come from config, not hardcoded
   - Calendar groups should be configurable per organization
   - Time-based calendar mappings should be configurable (if implementing time calculation)
   - Association IDs should come from config

3. **Legacy Support** (During Migration):
   - May need to support reading pets from old custom fields (Pet #1-6) during transition
   - Should prioritize pet records but fallback to custom fields if needed
   - Consider data migration script to move existing pets from custom fields to records

---

## 4. Implementation Checklist

### Phase 1: Pet CRUD Implementation
- [ ] Add `createPetRecord()` function to `services/staff-api.service.ts`
- [ ] Add `updatePetRecord()` function
- [ ] Add `deletePetRecord()` function
- [ ] Add `createPetAssociation()` function
- [ ] Add `deletePetAssociation()` function
- [ ] Create `src/components/PetRecordModal.tsx`
- [ ] Enhance `src/components/PetProfileModal.tsx` with Edit button
- [ ] Add "Add Pet" button to `src/pages/FrontDesk.tsx`
- [ ] Add confirmation dialog for pet deletion
- [ ] Test pet creation → association → display flow

### Phase 2: Configuration Consolidation
- [ ] Create `src/config/organization/default.ts`
- [ ] Create `src/config/types.ts` with interfaces
- [ ] Create `src/config/index.ts` config loader
- [ ] Update `services/staff-api.service.ts` to use config
- [ ] Update `services/association.service.ts` (when created) to use config
- [ ] Move calendar configs from root to `src/config/organization/`
- [ ] Update all calendar-related code to use config
- [ ] Add validation for required config values
- [ ] Document config structure in `docs/CONFIGURATION.md`

### Phase 3: Multi-Organization Support
- [ ] Add `ORG_ID` environment variable support
- [ ] Create example organization config file
- [ ] Update config loader to select by `ORG_ID`
- [ ] Add config validation on app startup
- [ ] Document multi-org setup process

### Phase 4: Client Portal Alignment
- [ ] Review client portal code for additional patterns
- [ ] Ensure staff portal matches client portal API usage
- [ ] Test end-to-end: Create pet in staff portal → View in client portal
- [ ] Test: Create pet in client portal → View in staff portal

---

## 5. Technical Details

### 5.1 API Versions
- **Custom Objects**: `2021-07-28`
- **Associations**: `2021-07-28`
- **Calendar Events**: `2021-04-15` (default)
- **Media Upload**: `2021-07-28`

### 5.2 Pet Record Schema (Expected)
Based on client portal `AddPetDialog.tsx` and `petObject.service.ts`:

**Required Fields**:
- `name`: string (required)

**Optional Fields**:
- `breed`: string
- `size`: string 
  - Options: 'Small (Under 25 LBS)', 'Medium (26-50 LBS)', 'Large (51-100 LBS)', 'Extra Large (Over 100 LBS)'
- `hairLength`: string
  - Options: 'short', 'medium', 'long'
- `hairThickness`: string
  - Options: 'light', 'medium', 'heavy'
- `notes`: string
- `time`: string (calculated grooming time - 1, 2, or 3 hours)
- `boardedPreviously`: 'yes' | 'no' | ''
- `profilePicture`: string (fileId from media library)

**API Request Format**:
```typescript
POST /objects/custom_objects.pets/records
{
  properties: {
    name: string,
    breed?: string,
    size?: string,
    hairLength?: string,
    hairThickness?: string,
    notes?: string,
    time?: string,
    boardedPreviously?: 'yes' | 'no',
    profilePicture?: string
  },
  locationId: string
}
```

**API Response Format**:
```typescript
{
  record: {
    id: string,
    properties: { ...petData },
    createdAt: string,
    updatedAt: string
  }
}
```

### 5.3 Association Schema
- `associationId`: Contact-Pet association ID (from config)
- `firstRecordId`: Contact ID
- `secondRecordId`: Pet Record ID
- `locationId`: Location ID

---

## 6. Testing Requirements

### 6.1 Pet CRUD Tests
- [ ] Create pet record
- [ ] Create association
- [ ] View pet in PetProfileModal
- [ ] Update pet record
- [ ] Delete association
- [ ] Delete pet record
- [ ] Error handling for missing contact
- [ ] Error handling for invalid pet data

### 6.2 Configuration Tests
- [ ] Config loads correctly with default org
- [ ] Config validation catches missing required fields
- [ ] Multi-org config switching works
- [ ] Calendar configs load correctly
- [ ] Field IDs resolve correctly

### 6.3 Integration Tests
- [ ] Create pet → View in appointment context
- [ ] Create pet → Create appointment with pet
- [ ] Update pet → Changes reflect in UI
- [ ] Delete pet → Removed from associations

---

## 7. Documentation Requirements

- [ ] Update `DIRECTORY_MAP.md` with new files
- [ ] Create `docs/CONFIGURATION.md` with config structure
- [ ] Update `docs/API_CONTRACT.md` with pet CRUD endpoints
- [ ] Update `docs/INTEGRATION_ROADMAP.md` with completion status

---

## 8. References

### Client Portal Files (Reference)
- `src/components/portal/AddPetDialog.tsx` - Pet creation UI with form validation, breed autocomplete, grooming time calculation
- `src/services/petObject.service.ts` - Pet CRUD functions (createPetRecord, updatePetRecord, getPetRecordById)
- `src/services/association.service.ts` - Association functions (getAssociatedPetIds, getRelationsForContact, createAssociation, deleteAssociation)
- `src/services/api.service.ts` - General API functions including createCalendarAppointment, getCalendarFreeSlots, calculateGroomingTime
- `src/components/portal/BookingDialog.tsx` - Appointment booking dialog (reference for pet selection patterns)
- `calendarconfig` - Calendar configurations (539 lines, needs consolidation)
- `calendargroupconfig` - Calendar group configs (32 lines, needs consolidation)
- `customFields.json` - Field definitions (2068 lines, reference only - legacy system)

### Key Client Portal Patterns
1. **Pet Creation Flow**: Form → Validate → Create Pet Record → Create Association → Update UI
2. **Association Pattern**: Contact (firstRecordId) ↔ Pet (secondRecordId) via associationId
3. **Appointment Booking**: Select Contact → Select Pet(s) → Select Calendar → Select Time → Create Appointment
4. **Time Calculation**: AI-powered grooming time estimation (1-3 hours) based on pet characteristics
5. **Calendar Selection**: Service-specific calendars with different configurations (open hours, team members, etc.)

### Staff Portal Files (Implementation)
- `services/staff-api.service.ts` - Add pet CRUD functions
- `src/components/PetRecordModal.tsx` - Create/edit pet UI
- `src/components/PetProfileModal.tsx` - Enhance with edit
- `src/pages/FrontDesk.tsx` - Add "Add Pet" integration
- `src/config/organization/` - New config structure

---

## 9. Notes & Considerations

### Migration from Custom Fields
- **Legacy Support**: May need to support reading from old custom fields during transition
- **Data Migration**: Consider script to migrate existing pet data from custom fields to pet records
- **Backward Compatibility**: Ensure both systems work during migration period

### White-Label Scalability
- **Organization Isolation**: Each org should have isolated config
- **Shared Defaults**: Common defaults in `default.ts`
- **Environment-Based**: Use env vars for org selection
- **Validation**: Strict validation to catch misconfigurations early

### Performance Considerations
- **Config Caching**: Load config once on app start
- **Lazy Loading**: Consider lazy loading org-specific configs
- **Validation Overhead**: Cache validation results

---

## 10. Success Criteria

✅ **Pet CRUD Complete**:
- Staff can create, read, update, delete pets
- Pets are properly associated with contacts
- Pet data aligns with client portal structure

✅ **Configuration Consolidated**:
- All hardcoded IDs moved to config files
- Calendar configs centralized
- Multi-org support ready

✅ **Aligned with Client Portal**:
- Same API patterns
- Same data structures
- Same user experience patterns

---

**Last Updated**: 2025-11-01  
**Status**: Ready for Implementation  
**Next Steps**: Begin Phase 1 - Pet CRUD Implementation


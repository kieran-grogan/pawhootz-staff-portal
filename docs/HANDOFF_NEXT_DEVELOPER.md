# Handoff Message for Next AI Developer

> **Start Here**: Read this message fully before beginning any work.

---

## Current Status & Context

**Previous Work Completed**: ✅ Photo Upload Feature (fully implemented and working)

**Current Task**: Pet CRUD Implementation & Configuration Consolidation

**Priority**: HIGH - This is critical for white-label scalability and aligning staff portal with client portal patterns.

**⚠️ IMMEDIATE FIX NEEDED**: There was a terminal error regarding `PetProfileModal` import path that has been fixed. The file `PetProfileModal.tsx` exists in `components/` (root level), not `src/components/`. The import in `src/components/ContactProfileCard.tsx` was changed from `@/components/PetProfileModal` to `../../components/PetProfileModal`. **Please verify the dev server runs without errors before proceeding.** If you see any import errors, check the file structure - some components are in root `components/` folder, others are in `src/components/`.

---

## 📚 Essential Reading (Read These First!)

1. **`docs/HANDOFF_PET_CRUD_CONFIG_CONSOLIDATION.md`** ⚠️ **START HERE**
   - Complete implementation plan for Pet CRUD
   - Configuration consolidation strategy
   - Detailed API patterns and requirements
   - Full checklist of tasks

2. **`DIRECTORY_MAP.md`** 
   - Current project structure
   - Task tracker (T-39 through T-45 are your tasks)
   - Recent updates section

3. **`docs/HANDOFF_PHOTO_UPLOAD.md`**
   - Reference for implementation patterns
   - Modal/component structure examples
   - API function patterns to follow

4. **`docs/GHL_API_REFERENCE.md`**
   - API endpoint documentation
   - Request/response schemas

---

## 🔍 Reference Client Portal (Important!)

**Repository**: `https://github.com/mastanley13/Pawhootz-Client-Portal`

**Key Files to Reference** (use @Browser tool if needed):
- `src/components/portal/AddPetDialog.tsx` - Pet creation UI pattern
- `src/services/petObject.service.ts` - Pet CRUD API functions
- `src/services/association.service.ts` - Association API functions
- `src/services/api.service.ts` - General API patterns including `createCalendarAppointment`

**Browser Tool Available**: You can use `@Browser` to navigate and view the client portal code directly if you need to see the exact implementation patterns.

**Note**: The client portal migrated from custom contact fields (Pet #1-6) to pet records + associations. Your implementation should use the NEW pattern (pet records), not the legacy custom fields pattern.

---

## 🎯 Your Immediate Tasks

### Phase 1: Pet CRUD Implementation (Priority)

**Task T-40**: Add pet CRUD functions to `services/staff-api.service.ts`
- `createPetRecord(petData, locationId)` - POST `/objects/custom_objects.pets/records`
- `updatePetRecord(recordId, petData, locationId)` - PUT `/objects/custom_objects.pets/records/{id}`
- `deletePetRecord(recordId, locationId)` - DELETE `/objects/custom_objects.pets/records/{id}`
- `createPetAssociation(contactId, petRecordId, associationId, locationId)` - POST `/associations/relations`
- `deletePetAssociation(relationId, locationId)` - DELETE `/associations/relations/{id}`
- `getPetRecordById(recordId)` - GET `/objects/custom_objects.pets/records/{id}`
- `getAssociatedPets(contactId, associationId, locationId)` - GET `/associations/relations/{contactId}`

**Important API Details**:
- API Version: `2021-07-28` for custom objects and associations (NOT the default `2021-04-15`)
- Pet records use `properties` wrapper: `{ properties: petData, locationId }`
- Associations require: `{ associationId, firstRecordId (contact), secondRecordId (pet), locationId }`

**Task T-41**: Create `src/components/PetRecordModal.tsx`
- Form fields: name (required), breed, size, hairLength, hairThickness, notes, boardedPreviously, profilePicture
- Support both create and edit modes
- Validation (name required)
- Uses `createPetRecord` or `updatePetRecord` from staff-api.service.ts
- After save, creates/updates association if needed
- Follow patterns from `src/components/AppointmentBookingModal.tsx` for modal structure

**Task T-42**: Enhance `src/components/PetProfileModal.tsx`
- Add "Edit" button that opens `PetRecordModal` in edit mode
- Add "Delete" button with confirmation dialog
- Ensure pet data loads correctly from pet records (not custom fields)

**Task T-43**: Update `src/pages/FrontDesk.tsx`
- Add "Add Pet" option to appointment action menu (three-dot menu)
- Flow: Select contact → Open PetRecordModal → Create pet → Create association → Refresh

### Phase 2: Configuration Consolidation (Critical for Scalability)

**Task T-44**: Create `src/config/organization/default.ts`
- Move all hardcoded IDs from services to this config file
- Include: field IDs, association IDs, pet object key, calendar IDs
- See `docs/HANDOFF_PET_CRUD_CONFIG_CONSOLIDATION.md` section 2.2 for exact structure

**Task T-45**: Create `src/config/index.ts` and `src/config/types.ts`
- Config loader that selects organization config based on `ORG_ID` env var
- TypeScript interfaces for config structure
- Validation for required config values

**After Config Files Created**:
- Update `services/staff-api.service.ts` to import from config instead of hardcoding
- Update any other services that have hardcoded IDs
- Test that everything still works

---

## 🔧 Technical Implementation Notes

### API Version Handling
- Custom Objects (`/objects/`): Use `2021-07-28`
- Associations (`/associations/`): Use `2021-07-28`
- Calendar Events (`/calendars/events/`): Use `2021-04-15` (default)
- Media (`/medias/`): Use `2021-07-28`

The `services/http.ts` interceptor already handles versioning based on URL patterns. Check if `/objects/` and `/associations/` patterns are covered.

### Pet Record Schema
```typescript
{
  name: string (required),
  breed?: string,
  size?: 'Small (Under 25 LBS)' | 'Medium (26-50 LBS)' | 'Large (51-100 LBS)' | 'Extra Large (Over 100 LBS)',
  hairLength?: 'short' | 'medium' | 'long',
  hairThickness?: 'light' | 'medium' | 'heavy',
  notes?: string,
  time?: string,
  boardedPreviously?: 'yes' | 'no',
  profilePicture?: string (fileId from media upload)
}
```

### Association Pattern
- `associationId`: From config (currently hardcoded as `'67ec210e35f5b25402d79de4'` in client portal)
- `firstRecordId`: Contact ID
- `secondRecordId`: Pet Record ID
- `locationId`: Location ID

### Existing Code Patterns to Follow

**Modal Pattern**: See `src/components/AppointmentBookingModal.tsx`
- Multi-step wizard structure
- Form validation
- Loading states
- Error handling
- Success feedback

**API Function Pattern**: See `services/staff-api.service.ts`
- Uses `getAuthenticatedAxios()` and `getLocationId()` helpers
- Proper error handling with user-friendly messages
- TypeScript interfaces for request/response types
- Console logging for debugging

**Photo Upload Pattern**: See `src/components/PhotoUploadModal.tsx` and `services/staff-api.service.ts` (uploadMediaFile function)
- File handling
- Progress tracking
- Error handling

---

## 🧪 Testing Checklist

After implementing each component, test:

**Pet CRUD**:
- [ ] Can create pet record successfully
- [ ] Can create association linking pet to contact
- [ ] Can fetch pet record by ID
- [ ] Can fetch associated pets for a contact
- [ ] Can update pet record
- [ ] Can delete association
- [ ] Can delete pet record
- [ ] Error handling works (missing contact, invalid data, etc.)

**UI Components**:
- [ ] PetRecordModal opens and closes correctly
- [ ] Form validation works (name required)
- [ ] Create mode works
- [ ] Edit mode pre-fills data correctly
- [ ] Delete confirmation dialog works
- [ ] PetProfileModal Edit button works
- [ ] FrontDesk "Add Pet" integration works

**Configuration**:
- [ ] Config loads correctly with default org
- [ ] All hardcoded IDs moved to config
- [ ] Services import from config correctly
- [ ] Config validation catches missing values

---

## 🚨 Important Reminders

1. **API Versions**: Custom objects and associations use `2021-07-28`, NOT `2021-04-15`
2. **Migration Context**: Client portal migrated from custom fields to pet records - use NEW pattern
3. **Configuration**: ALL hardcoded IDs must move to config files for white-label scalability
4. **Pattern Alignment**: Follow client portal patterns exactly for consistency
5. **Error Handling**: Always provide user-friendly error messages
6. **Testing**: Test each function individually before building UI

---

## 📖 Reference Documents Quick Links

- **Main Tracking**: `docs/HANDOFF_PET_CRUD_CONFIG_CONSOLIDATION.md`
- **Directory Map**: `DIRECTORY_MAP.md`
- **Photo Upload Reference**: `docs/HANDOFF_PHOTO_UPLOAD.md`
- **API Reference**: `docs/GHL_API_REFERENCE.md`
- **Client Portal**: `https://github.com/mastanley13/Pawhootz-Client-Portal` (use @Browser)

---

## 🛠️ Tools Available

- **@Browser**: Can navigate to GitHub and view client portal code directly
- **Code Search**: Use `codebase_search` to find patterns in staff portal
- **File Reading**: All files in workspace are accessible
- **Terminal**: Can run commands if needed for testing

---

## ✅ Success Criteria

**Pet CRUD Complete When**:
- Staff can create, read, update, delete pets from FrontDesk
- Pets are properly associated with contacts
- Pet data aligns with client portal structure
- All API functions work correctly

**Configuration Complete When**:
- All hardcoded IDs moved to config files
- Config system supports multi-organization
- Calendar configs consolidated
- Everything still works after migration

---

## 🎬 Next Steps After Completion

1. Update `DIRECTORY_MAP.md` task tracker (mark T-40 through T-45 as complete)
2. Test end-to-end: Create pet in staff portal → View in client portal
3. Document any deviations from client portal patterns
4. Update this handoff document with completion status

---

**Remember**: The client portal is your reference implementation. When in doubt, check how they do it and align accordingly. Use @Browser to navigate to the GitHub repository if you need to see the actual code.

Good luck! 🚀


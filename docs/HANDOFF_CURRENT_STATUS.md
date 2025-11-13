# Handoff Message for Next AI Developer

> **⚠️ CRITICAL**: Read this entire message before starting any work. There are immediate issues to fix.

---

## 🚨 IMMEDIATE ISSUE TO FIX (Start Here!)

### Terminal Error - Import Path Issue
**Status**: ✅ **FIXED** - The import path for `PetProfileModal` has been corrected from `@/components/PetProfileModal` to `../../components/PetProfileModal` in `ContactProfileCard.tsx`.

**Verify**: The dev server should now start without import errors. If you still see errors, check that the file exists at `components/PetProfileModal.tsx` (root level, not in `src/components/`).

---

## 📊 Current Development Status

### ✅ Completed Features

1. **Photo Upload Feature** - Fully implemented and working
   - `PhotoUploadModal.tsx` - Drag-and-drop upload with preview
   - `PhotoGallery.tsx` - Gallery view with filters and lightbox
   - Integrated into FrontDesk appointment action menu

2. **Pet CRUD Functions** - API functions exist but **mapping issue needs fixing**
   - `createPetRecord()` - ✅ Implemented
   - `updatePetRecord()` - ✅ Implemented  
   - `deletePetRecord()` - ✅ Implemented
   - `getPetRecordById()` - ✅ Implemented
   - `createPetAssociation()` - ✅ Implemented
   - `deletePetAssociation()` - ✅ Implemented
   - `getAssociatedPets()` - ✅ Implemented
   - `getPetsForContact()` - ✅ Implemented
   - `getPetVaccineRecords()` - ✅ Implemented
   - `updateVaccineApproval()` - ✅ Implemented

3. **Pet CRUD UI Components** - Implemented
   - `PetRecordModal.tsx` - Create/edit pet modal ✅
   - `PetProfileModal.tsx` - View pet modal with Edit/Delete buttons ✅
   - `ContactProfileCard.tsx` - Contact profile with pets and vaccines ✅

4. **Configuration System** - Partially implemented
   - `src/config/organization/default.ts` - ✅ Created
   - `src/config/index.ts` - ✅ Created (config loader)
   - `src/config/types.ts` - ✅ Created (TypeScript interfaces)

---

## ⚠️ CRITICAL ISSUES TO FIX

### Issue #1: Pet Name Field Mapping (HIGH PRIORITY)

**Problem**: The API requires `pet` (fieldKey: `custom_objects.pets.pet`) as the required field, but the code sends `name` internally. This causes pets to display as "Unnamed Pet" even when a name was provided.

**Root Cause**:
- API Schema requires: `custom_objects.pets.pet` (fieldKey)
- Code sends: `name` property (doesn't match API)
- Code reads: `properties.name` (API returns `properties.pet`)

**What Needs to be Fixed**:

1. **`createPetRecord()` in `services/staff-api.service.ts`** (lines ~2185-2236):
   ```typescript
   // BEFORE (WRONG):
   const requestBody = {
     properties: petData,  // ❌ Sends {name: "Fluffy"} but API needs {pet: "Fluffy"}
     locationId: resolvedLocationId
   };
   
   // AFTER (CORRECT):
   const mappedData = { ...petData };
   if (mappedData.name) {
     mappedData.pet = mappedData.name;  // Map name -> pet
     delete mappedData.name;  // Remove name to avoid confusion
   }
   const requestBody = {
     properties: mappedData,
     locationId: resolvedLocationId
   };
   ```

2. **`updatePetRecord()` in `services/staff-api.service.ts`** (lines ~2243-2300):
   - Apply same mapping logic as `createPetRecord()`

3. **`normalizePet()` in `services/staff-api.service.ts`** (lines ~1266-1298):
   ```typescript
   // BEFORE (WRONG):
   const nameValue = properties.name;  // ❌ API returns properties.pet, not properties.name
   
   // AFTER (CORRECT):
   const nameValue = properties.pet || properties.name;  // ✅ Check pet first, fallback to name
   ```

4. **Filter in `normalizePet()`** (line ~1274):
   ```typescript
   // BEFORE:
   if (key === 'name' || key === 'breed' || key === 'notes' || key === 'additionalNotes') {
   
   // AFTER:
   if (key === 'name' || key === 'pet' || key === 'breed' || key === 'notes' || key === 'additionalNotes') {
   ```

5. **`PetRecordModal.tsx`** - Already handles both `pet` and `name` when reading initialData (line ~73) ✅

6. **`PetProfileModal.tsx`** - Already updated to check both `pet` and `name` properties ✅

**Reference**: See `src/config/organization/default.ts` lines 40-41:
```typescript
petFieldMappings: {
  name: 'pet', // Maps to custom_objects.pets.pet (required field)
  ...
}
```

**Testing**: After fixing, create a pet with name "Test Pet" and verify it displays correctly instead of "Unnamed Pet".

---

### Issue #2: Gray Overlay / Modal Backdrop Problem (MEDIUM PRIORITY)

**Problem**: During browser testing, a darker gray overlay appears (likely a modal backdrop), and after that, clicks on buttons/dropdowns stop working.

**Investigation Needed**:
- Check z-index stacking of modals
- Verify backdrop click handlers aren't blocking interactions
- Review modal state management
- Check if multiple modals are opening simultaneously
- Verify modal cleanup on close

**Files to Check**:
- `src/components/PetRecordModal.tsx`
- `src/components/PetProfileModal.tsx`
- `src/components/ContactProfileCard.tsx`
- `src/components/PhotoUploadModal.tsx`
- `src/components/PhotoGallery.tsx`
- `src/pages/FrontDesk.tsx` (modal state management)

**Potential Causes**:
- Modal backdrop not being removed on close
- Z-index conflicts between modals
- Event handlers not being cleaned up
- Multiple modals opening at once

---

## 📋 Next Steps After Fixes

### Priority 1: Finish Pet Name Mapping
1. Fix `createPetRecord()` mapping
2. Fix `updatePetRecord()` mapping  
3. Fix `normalizePet()` to read `pet` property
4. Test pet creation → verify name displays correctly
5. Test pet editing → verify name updates correctly

### Priority 2: Fix Gray Overlay Issue
1. Investigate modal z-index stacking
2. Check backdrop click handlers
3. Review modal state management in FrontDesk
4. Test modal interactions end-to-end

### Priority 3: Configuration Consolidation (Ongoing)
- Move remaining hardcoded IDs to config
- Add calendar configurations to config
- Update services to use config instead of hardcoded values

---

## 📚 Essential Reading

1. **`docs/HANDOFF_PET_CRUD_CONFIG_CONSOLIDATION.md`** ⚠️ **START HERE**
   - Complete implementation plan
   - Configuration consolidation strategy
   - API patterns and requirements

2. **`DIRECTORY_MAP.md`**
   - Current project structure
   - Task tracker (T-40 through T-48 are completed)

3. **`src/config/organization/default.ts`**
   - Pet field mappings configuration
   - Shows `name: 'pet'` mapping

---

## 🔍 Reference Client Portal

**Repository**: `https://github.com/mastanley13/Pawhootz-Client-Portal`

**Key Files** (use @Browser tool if needed):
- `src/services/petObject.service.ts` - See how they map `name` to `pet`
- `src/components/portal/AddPetDialog.tsx` - Pet creation UI pattern

**Browser Tool**: You can use `@Browser` to navigate and view the client portal code directly.

---

## 🛠️ Technical Implementation Notes

### API Version Handling
- Custom Objects (`/objects/`): Use `2021-07-28`
- Associations (`/associations/`): Use `2021-07-28`
- Calendar Events (`/calendars/events/`): Use `2021-04-15` (default)
- Media (`/medias/`): Use `2021-07-28`

The `services/http.ts` interceptor handles versioning based on URL patterns.

### Pet Record Schema
- **API Field**: `pet` (required) - fieldKey: `custom_objects.pets.pet`
- **Internal Field**: `name` (for clarity in code)
- **Mapping**: `name` → `pet` when sending to API, `pet` → `name` when reading from API

### Association Pattern
- `associationId`: From config (`config.contactPetAssociationId`)
- `firstRecordId`: Contact ID
- `secondRecordId`: Pet Record ID
- `locationId`: Location ID

---

## 🧪 Testing Checklist

After fixing the name mapping:

- [ ] Create pet with name "Test Pet" → Verify displays correctly
- [ ] Edit pet name → Verify updates correctly
- [ ] View pet in PetProfileModal → Verify name displays
- [ ] View pet in ContactProfileCard → Verify name displays
- [ ] Delete pet → Verify removes correctly

After fixing gray overlay:

- [ ] Open PetRecordModal → Verify no overlay issues
- [ ] Open PetProfileModal → Verify no overlay issues
- [ ] Open ContactProfileCard → Verify no overlay issues
- [ ] Open PhotoUploadModal → Verify no overlay issues
- [ ] Close modals → Verify cleanup works
- [ ] Multiple modals → Verify no conflicts

---

## 🚨 Important Reminders

1. **API Field Mapping**: Always map `name` → `pet` when sending to API, `pet` → `name` when reading
2. **API Versions**: Custom objects and associations use `2021-07-28`, NOT `2021-04-15`
3. **Configuration**: Use `config.petFieldMappings.name` to get the API field name (`'pet'`)
4. **Modal Management**: Ensure modals clean up properly to avoid overlay issues
5. **Testing**: Test each fix individually before moving to next

---

## 📖 Quick Links

- **Main Tracking**: `docs/HANDOFF_PET_CRUD_CONFIG_CONSOLIDATION.md`
- **Directory Map**: `DIRECTORY_MAP.md`
- **Config**: `src/config/organization/default.ts`
- **Pet CRUD Functions**: `services/staff-api.service.ts` (lines ~2185-2500)
- **Normalize Function**: `services/staff-api.service.ts` (lines ~1266-1298)

---

## ✅ Success Criteria

**Pet Name Mapping Fixed When**:
- Pet names display correctly in all UI components
- Pet creation works with name field
- Pet editing updates name correctly
- No "Unnamed Pet" displays when pet has a name

**Gray Overlay Fixed When**:
- Modals open and close cleanly
- No blocking overlays remain after modal close
- Buttons/dropdowns work after closing modals
- Multiple modals can be opened/closed without conflicts

---

**Remember**: Start with the pet name mapping fix - it's the most critical issue preventing pets from displaying correctly. Then tackle the gray overlay issue to restore full UI functionality.

Good luck! 🚀




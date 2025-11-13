# Handoff: Photo Upload Implementation

## ✅ Completed: Appointment Management

**Status**: Fully implemented and working

**What was built:**

1. **Appointment Creation** (`src/components/AppointmentBookingModal.tsx`)
   - Multi-step wizard (Customer → Details → Date/Time → Review)
   - Customer search integration using `ContactSearch` component
   - Calendar selection with color indicators
   - Pet selection (chips) for customers with pets
   - Date/time picker with duration selector
   - Form validation and error handling

2. **Appointment Rescheduling** (`src/components/RescheduleModal.tsx`)
   - Pre-fills current appointment details
   - Calendar selection dropdown
   - Date/time picker with duration adjustment
   - Shows current vs. new appointment time comparison
   - Auto-loads appointment details if needed

3. **Appointment Cancellation** (`src/components/CancelAppointmentDialog.tsx`)
   - Confirmation dialog with appointment summary
   - Cancellation reason dropdown (Customer Request, Illness, Weather, etc.)
   - Custom reason field for "Other"
   - Recurring appointment support (this instance, all following, all)
   - 24-hour warning for cancellation fees
   - Option to send notification to customer

4. **API Functions** (`services/staff-api.service.ts`)
   - `createCalendarEvent()` - Create new appointments
   - `getAppointmentDetails()` - Fetch appointment details
   - `updateAppointment()` - Update/reschedule appointments
   - `cancelAppointment()` - Cancel appointments with recurring support

5. **FrontDesk Integration** (`src/pages/FrontDesk.tsx`)
   - "New Appointment" button in hero section
   - Three-dot action menu on each appointment card
   - Reschedule and Cancel options in menu
   - Auto-refresh appointments list after changes

**Key Implementation Details:**
- All API functions follow existing patterns in `services/staff-api.service.ts`
- Uses API version `2021-04-15` (default) for calendar endpoints
- Error handling with user-friendly messages
- Form validation at each step
- Success feedback with auto-close modals

---

## 🎯 Next Task: Pet Photo Upload

**Priority**: HIGH — Essential for modern pet grooming services

**Reference Documents:**

1. **Main spec**: `docs/INDUSTRY_EXPERT_RECOMMENDATIONS.md` (lines 980-1094)
   - Full industry context and requirements
   - UI/UX suggestions
   - Use cases and integration points

2. **API reference**: `docs/ghl-api-reference/apps/medias.json`
   - Operation ID: `upload-media-content` (lines 143-210)
   - Operation ID: `fetch-media-content` (lines 4-141)
   - Verify exact request/response schemas

3. **Implementation guide**: `docs/HANDOFF_DEVELOPMENT_TEAM.md`
   - General implementation patterns
   - Common pitfalls to avoid

4. **Existing patterns**: 
   - `services/staff-api.service.ts` — Follow patterns used in other functions
   - `src/components/AppointmentBookingModal.tsx` — Reference for modal patterns
   - `src/pages/FrontDesk.tsx` — Integration examples

**Endpoint Details:**

**Primary Upload Endpoint**: `POST /medias/upload-file`
- **Spec File**: `docs/ghl-api-reference/apps/medias.json` (lines 143-210)
- **Operation ID**: `upload-media-content`
- **API Version**: `2021-07-28` ⚠️ (NOT the default `2021-04-15`!)
- **Required Scope**: `medias.write` (✅ already configured)
- **Content-Type**: `multipart/form-data` (NOT `application/json`!)

**Request Body** (multipart/form-data):
```
file: [binary file, max 25 MB] (required)
name: "string" (optional - file name)
parentId: "string" (optional - folder ID)
hosted: boolean (optional - if true, use fileUrl instead)
fileUrl: "string" (optional - if hosted=true)
```

**List Media Endpoint**: `GET /medias/files`
- **Spec File**: `docs/ghl-api-reference/apps/medias.json` (lines 4-141)
- **Operation ID**: `fetch-media-content`
- **API Version**: `2021-07-28` ⚠️
- **Required Scope**: `medias.readonly` (✅ already configured)
- **Query Parameters**:
  - `altId` (required - location ID)
  - `altType` (required - "location")
  - `type` (required - "file")
  - `parentId` (optional - folder ID)
  - `limit` (optional)
  - `offset` (optional)
  - `sortBy` (required - e.g., "createdAt")
  - `sortOrder` (required - "asc" or "desc")
  - `query` (optional - search term)

**Important Notes:**
- ⚠️ **API Version**: Media endpoints use `2021-07-28`, NOT the default `2021-04-15`
- ⚠️ **Content-Type**: Upload requires `multipart/form-data`, not JSON
- ⚠️ **File Size Limit**: Maximum 25 MB per file
- ⚠️ **HTTP Interceptor**: Check `services/http.ts` - may need special handling for multipart requests
- Verify the exact response schema in `docs/ghl-api-reference/apps/medias.json`

**Dependencies Available:**
- ✅ `getLocationId()` — Helper function for location ID
- ✅ `getAuthenticatedAxios()` — Helper function for authenticated requests
- ✅ `medias.write` scope — Already configured in OAuth
- ✅ `medias.readonly` scope — Already configured in OAuth

**Implementation Steps:**

1. **Add media upload functions to `services/staff-api.service.ts`**
   - `uploadMediaFile(file: File, options?: { name?: string, parentId?: string })`
     - Uses `FormData` for multipart/form-data
     - Sets `Content-Type: multipart/form-data` header
     - Handles API version `2021-07-28` (may need special header handling)
     - Validates file size (max 25 MB)
     - Returns uploaded media details
   
   - `getMediaFiles(options?: { parentId?: string, limit?: number, offset?: number, query?: string })`
     - Lists media files for the location
     - Uses query parameters as specified
     - Returns array of media files

   - `deleteMediaFile(mediaId: string)` (optional - for future use)
     - DELETE `/medias/{id}` endpoint

2. **Create PhotoUploadModal component** (`src/components/PhotoUploadModal.tsx`)
   - Drag-and-drop zone (use MUI or react-dropzone)
   - File picker button
   - Multiple file selection support
   - Image preview before upload
   - Before/After toggle for each photo
   - Caption/notes field for each photo
   - Progress indicator during upload (individual per file)
   - Error handling for:
     - File size exceeded (25 MB limit)
     - Invalid file types
     - Network errors
     - Upload failures

3. **Create PhotoGallery component** (`src/components/PhotoGallery.tsx`)
   - Grid view of photos (use MUI Grid or ImageList)
   - Lightbox/modal for full-size view (use MUI Dialog or react-image-gallery)
   - Filter by Before/After
   - Filter by date
   - "Share" button (optional - can integrate with SMS/Email later)
   - Delete button (optional - requires delete endpoint)

4. **Integrate into FrontDesk page**
   - Add "Upload Photos" button on appointment cards
   - Open PhotoUploadModal with appointment context
   - Associate photos with contact/pet (may need custom fields or notes)
   - Show photo count badge on appointment cards

5. **Integration into Pet Profile Modal** (optional but recommended)
   - Add "Photos" tab or section
   - Show PhotoGallery filtered by pet
   - Add upload button

**UI/UX Requirements** (from recommendations doc):

**Upload Interface:**
- Drag-and-drop zone with visual feedback
- File picker button as alternative
- Preview selected files before upload
- Before/After toggle for each photo (checkboxes or toggle buttons)
- Caption field for each photo
- Progress indicator during upload (per file)
- Show file size and validation status
- Allow removing files before upload

**Photo Gallery:**
- Grid view of photos (responsive, mobile-friendly)
- Lightbox for full-size view (click to expand)
- Filter by Before/After (toggle buttons)
- Filter by date (date range picker)
- "Share" button to send to customer (can use existing SMS/Email functionality)
- Photo metadata display (date, caption, before/after status)

**Integration Points:**
- Upload button on appointment cards (in action menu or separate button)
- Upload button in pet detail view (PetProfileModal)
- Photo count badge on pet cards/appointment cards

**Technical Considerations:**

1. **Multipart Form Data Handling**:
   ```typescript
   const formData = new FormData();
   formData.append('file', file);
   formData.append('name', fileName);
   // Note: Do NOT set Content-Type header manually - browser sets it with boundary
   ```

2. **API Version Header**:
   - Media endpoints require `Version: 2021-07-28`
   - Check `services/http.ts` interceptor - may need to add special handling
   - The interceptor currently sets version based on path patterns

3. **File Size Validation**:
   ```typescript
   const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25 MB in bytes
   if (file.size > MAX_FILE_SIZE) {
     throw new Error('File size exceeds 25 MB limit');
   }
   ```

4. **Image Preview**:
   ```typescript
   const reader = new FileReader();
   reader.onload = (e) => {
     setPreview(e.target?.result as string);
   };
   reader.readAsDataURL(file);
   ```

5. **Associating Photos with Contacts/Pets**:
   - May need to use custom fields on contacts/pets
   - Or add notes with photo URLs
   - Or use `parentId` parameter to organize in folders
   - Verify in API spec how to associate media with contacts/pets

**Files to Create/Modify:**

**Create:**
- `src/components/PhotoUploadModal.tsx` — Upload interface component
- `src/components/PhotoGallery.tsx` — Gallery display component

**Modify:**
- `services/staff-api.service.ts` — Add upload/list/delete media functions
- `services/http.ts` — May need to handle multipart requests differently
- `src/pages/FrontDesk.tsx` — Add upload button and integrate gallery
- `src/components/PetProfileModal.tsx` — Add photos section (optional)

**Testing Checklist:**

- [ ] Can upload single photo successfully
- [ ] Can upload multiple photos at once
- [ ] File size validation works (rejects > 25 MB)
- [ ] File type validation works (accepts images only)
- [ ] Progress indicator shows during upload
- [ ] Image preview works before upload
- [ ] Before/After toggle works
- [ ] Caption field saves correctly
- [ ] Error handling for network failures
- [ ] Error handling for file size exceeded
- [ ] Error handling for invalid file types
- [ ] Can list uploaded photos
- [ ] Photo gallery displays correctly
- [ ] Lightbox/full-size view works
- [ ] Filter by Before/After works
- [ ] Filter by date works
- [ ] Photos are associated with correct contact/pet
- [ ] Upload button appears on appointment cards
- [ ] Photo count badge displays correctly

**Important Reminders:**

1. **Always verify against OpenAPI spec**: Check `docs/ghl-api-reference/apps/medias.json` for exact request/response formats
2. **API Version**: Media endpoints use `2021-07-28` - ensure HTTP interceptor handles this
3. **Multipart Form Data**: Do NOT manually set `Content-Type` header - browser sets it with boundary
4. **File Size**: Enforce 25 MB limit client-side before upload
5. **Error Handling**: Provide user-friendly error messages for all failure scenarios
6. **Progress Feedback**: Show upload progress for better UX
7. **Follow Existing Patterns**: Use same patterns as other modals/components in the codebase

**Reference Existing Code:**

- Modal patterns: `src/components/AppointmentBookingModal.tsx`
- API function patterns: `services/staff-api.service.ts` (see `createCalendarEvent` as example)
- Error handling: Check how errors are handled in existing API functions
- Loading states: See how loading states are managed in existing modals

**Success Criteria:**

✅ Staff can upload photos from appointment cards  
✅ Staff can upload multiple photos at once  
✅ Photos can be tagged as Before/After  
✅ Photos can have captions/notes  
✅ Staff can view photo gallery filtered by pet/date  
✅ Upload progress is clearly visible  
✅ File size and type validation prevents errors  
✅ Photos are properly associated with contacts/pets  

---

## 📚 Quick Reference

**Always check these first:**

1. `docs/ghl-api-reference/apps/medias.json` — Official OpenAPI spec (source of truth)
2. `docs/INDUSTRY_EXPERT_RECOMMENDATIONS.md` (lines 980-1094) — Feature requirements and context
3. `docs/HANDOFF_DEVELOPMENT_TEAM.md` — Implementation patterns and common pitfalls
4. `services/staff-api.service.ts` — Existing API patterns to follow

**Remember:**

- API request formats in recommendation docs may be outdated
- Always verify against OpenAPI specs in `docs/ghl-api-reference/apps/`
- Follow existing code patterns for consistency
- Test with real API calls before building full UI
- Pay special attention to multipart/form-data handling
- API version `2021-07-28` required for media endpoints

Good luck with Photo Upload implementation! Appointment management is complete and working, so you can reference those patterns for consistency.

---





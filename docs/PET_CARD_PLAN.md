# Pet Card (Staff Portal) — Implementation Plan

## Goal
When staff click an appointment in the Client Queue, show a **Pet Card** experience that is fast to open, easy to scan, and includes the operational details staff need (grooming/training/daycare/boarding).

This plan focuses on **data mapping + UI structure** so we can implement incrementally behind a feature flag.

## Desired Fields (Requested)
**Per Pet**
- Pet photo
- Breed
- Size
- Hair length
- Hair thickness
- Expected time (grooming time estimate)
- Group placement (e.g., yard/run/play group)
- Training active
- Registration submission status + action (open/view)
- Grooming questionnaire status + action (open/view)

**Per Client (shown alongside pet cards)**
- Veterinarian information (business name, phone, email, address)

## Current State (What We Already Have)
- Queue click opens a dialog listing basic Pet Cards (name + some attributes).
- Queue appointment data includes `pets: Pet[]` (loaded from custom object pet records).
- `Pet` currently normalizes a limited subset: `{ id, name, breed, size, hairLength, hairThickness, time, notes, flags }`.

## Data Sources & Mapping (Proposed)
Because this app has **no backend DB**, all fields must come from LeadConnector / HighLevel entities:
- Pet Custom Object record (`custom_objects.pets`)
- Contact record (including `customFields` and/or tags)
- Media Library (for resolving photo file IDs/URLs)
- Optional: Notes/Tasks (if used as status markers)

### 1) Pet Profile Fields (Breed/Size/Hair/Time/Notes)
**Primary source**: Pet custom object record properties.

Implementation tasks:
- Expand the pet normalizer to return a richer shape (see “PetCard data contract” below).
- Make normalization resilient to **snake_case vs camelCase** key differences, since examples exist in `petFields` / `petObjectSchema.json`.

Suggested key fallbacks per field:
- `name`: `pet` or `name`
- `breed`: `breed`
- `size`: `size` or `animal_size`
- `hairLength`: `hairLength` or `hair_length`
- `hairThickness`: `hairThickness` or `hair_thickness`
- `expectedTime`: `time` or `expected_grooming_time`
- `notes`: `notes` or `special_notes_for_pet` or `additionalNotes`
- `profilePicture`: `profilePicture` or `profile_picture`
- `groupPlacement`: `groupPlacement` or `most_recent_yard_assignment` or `most_recent_run_assignment`

### 2) Training Active
**Primary source options (choose one):**
1) Pet property (boolean / yes-no) such as `trainingActive` or icon fields like `icon_training_client`
2) Derived from `training_session_balance` (if present and > 0)

Implementation tasks:
- Confirm the canonical signal in your HighLevel schema.
- Normalize to `trainingActive: boolean | null` (null when unknown).

### 3) Group Placement
**Primary source options (choose one):**
1) Pet property `most_recent_yard_assignment` / `most_recent_run_assignment`
2) Pet property “play group” icon fields (e.g. `icon_small_dog_play_group`, `icon_large_dog_playgroup`)

Implementation tasks:
- Decide whether “group placement” is “yard/run assignment”, “play group”, or both.
- Normalize to:
  - `groupPlacementLabel?: string`
  - `groupPlacementStatus?: 'confirmed' | 'evaluation_pending' | 'unknown'`

### 4) Pet Photo
**Primary source**: Pet property that references media.

Reality check needed:
- In some schemas, FILE_UPLOAD fields store a **URL**.
- In others, they store a **media file id** that must be resolved via `/medias/files`.

Implementation tasks:
- Normalize `profilePicture` as `{ fileId?: string; url?: string }`.
- Add a small “media resolve” helper:
  - If URL exists: use directly.
  - If fileId exists: call `getMediaFiles({ query: fileId })` and match by `id/_id`.
  - Cache results per fileId for the session to avoid repeated calls.

### 5) Veterinarian Information (Client-level)
**Primary source options (choose one):**
1) A single Contact custom field (config `fields.vetInfo`) containing a structured string/JSON
2) Multiple Contact custom fields (preferred for structured data)
3) A separate Vet custom object (only if your GHL instance already uses one)

Implementation tasks:
- Confirm where vet info is stored in your HighLevel instance.
- Define a normalized shape:
  - `vet: { businessName?: string; phone?: string; email?: string; address?: string } | null`
- Add parser based on the chosen storage approach.

### 6) Registration Submission & Grooming Questionnaire
These need two things:
1) **Status** (submitted / missing / pending review)
2) **Action** (open/view the submission or open the form)

**Primary source options for status (choose one):**
- Contact tags (e.g. `registration_complete`, `grooming_questionnaire_complete`)
- Contact custom fields (e.g. `registrationStatus`, `questionnaireStatus`)
- Notes/tasks markers (less ideal; harder to keep consistent)

**Primary source options for action (choose one):**
- Static URLs (configured per org): form links or portal links
- Stored URLs per contact/pet (custom field/property)
- Document file URLs (media upload) on contact/pet records

Implementation tasks:
- Decide the canonical “status source” (tags vs fields).
- Add org config for:
  - `registrationUrl`
  - `groomingQuestionnaireUrl`
  - (optional) required tags/field IDs used to compute status

## Pet Card UI Structure (Proposed)
### A) Pet Cards (per pet)
- Header: photo avatar + pet name + status chips (Training Active, Group Placement)
- “Quick facts” grid (like the client portal):
  - Breed, Size, Hair Length, Hair Thickness
  - Expected Time
  - Group Placement
  - Training Active
- Registration panel:
  - Status badge + CTA button (“Open Registration” / “View Submission”)
- Grooming questionnaire panel:
  - Status badge + CTA button (“Open Questionnaire” / “View Submission”)
- Notes panel (collapsed by default if long)

### B) Client-level Veterinarian Card
- Shown once per dialog (above or below pet list)
- Fields: business name, phone, email, address
- If missing: “Not provided” placeholders + optional CTA to edit (future)

### C) Loading / Error States
- Opening dialog:
  - If appointment already has enough data: render immediately.
  - Otherwise: show skeletons for vet + pet sections.
- Partial data:
  - Show “Not provided” for optional fields.
  - Show “Unknown”/“Needs review” chips for status-like fields.
- Errors:
  - Non-blocking per-section errors (e.g., photo resolve failure should not break the card).
  - Provide a small “Retry” action for vet/status fetch.

## PetCard Data Contract (Draft)
Introduce a UI-friendly type so the UI isn’t coupled to raw API shapes:

- `PetCardData`
  - `petId: string`
  - `name: string`
  - `photo?: { url?: string; fileId?: string }`
  - `breed?: string`
  - `size?: string`
  - `hairLength?: string`
  - `hairThickness?: string`
  - `expectedTime?: string` (display label, e.g. “1 Hour”)
  - `groupPlacement?: { label?: string; status?: string }`
  - `trainingActive?: boolean | null`
  - `registration?: { status?: string; actionUrl?: string }`
  - `groomingQuestionnaire?: { status?: string; actionUrl?: string }`
  - `notes?: string`
  - `raw?: Record<string, unknown>` (optional, for debugging)

## API / Config Additions (Proposed)
### Service-layer additions
- Expand pet normalization (or add a new `normalizePetForCard`) to include:
  - `profilePicture`, `expectedTime`, `groupPlacement`, `trainingActive` (derived), plus raw properties.
- Add a `resolveMediaUrl(fileId)` helper with in-memory caching for the session.
- Add a `computeRegistrationStatus(contact)` helper (tags/custom fields) once canonical rules are defined.
- Add a `computeQuestionnaireStatus(contact)` helper once canonical rules are defined.

### Configuration additions (organization-scoped)
To avoid hard-coding field keys/tags/URLs:
- `org.fields.vetInfo`: ID(s) for vet data (already present, currently blank in default config).
- Add one of:
  - `org.links.registrationUrl`, `org.links.groomingQuestionnaireUrl`, and optional “status tags”
  - or `org.fields.registrationStatus`, `org.fields.questionnaireStatus` (if using custom fields)

### Implementation touchpoints (files)
- Feature gating: `src/config/featureFlags.ts` (`enableCardRedesign`)
- Org config + typing:
  - `src/config/types.ts` (extend `OrganizationConfig` if adding `links` / status tag config)
  - `src/config/organization/default.ts` (fill in `fields.vetInfo`, add URLs/tags if needed)
- Data fetching + normalization: `services/staff-api.service.ts`
- Queue integration (open dialog, pass contact context): `src/pages/FrontDesk.tsx`
- UI components (recommended split):
  - `src/components/PetCard.tsx`
  - `src/components/PetCardDialog.tsx`
  - `src/components/VetInfoCard.tsx` (optional)

## Integration Notes (Queue → Pet Card)
- The queue currently loads pets via `getPetRecord(petId)` while building appointments.
- For vet/status fields, prefer **lazy loading on click** to avoid fetching extra contact data for every appointment, unless performance allows caching/batching.
- If we keep eager `getContact(contactId)` (already called in the queue), store:
  - `tags`, `customFields`, and any vet fields needed in appointment state so the Pet Card dialog doesn’t refetch.

## Feature Flag / Rollout
Use `enableCardRedesign` (Phase 2) to gate the expanded Pet Card UI:
- Off: keep the current simple dialog cards.
- On: use the new `PetCard` layout + vet/registration panels.

### Rollout plan (suggested)
1) Implement behind `enableCardRedesign` and ship disabled.
2) Enable in the **Training** workspace only (if you want a safer pilot) by adding a small workspace check in `src/pages/FrontDesk.tsx`.
3) Enable for Front Desk after verifying:
   - media/photo resolution behavior,
   - vet info parsing,
   - registration/questionnaire status correctness.
4) After stabilization, consider making Pet Card the default and reserving the flag for “legacy view”.

## Milestones
1) **Data readiness**: confirm field keys + vet info source + registration/questionnaire status source.
2) **Service layer**: expand normalizers + add media resolve helper + cache.
3) **UI component**: `src/components/PetCard.tsx` + `PetCardDialog` layout.
4) **Wire-up**: queue click opens dialog with richer data; handle loading states.
5) **Hardening**: empty/missing states, performance (avoid N+1 calls), and error UX.

## QA Checklist (Acceptance)
- Click appointment opens Pet Card within ~100ms (no visible lag when data is already present).
- Pet photo:
  - Shows when present, falls back to initials/avatar when missing.
  - Doesn’t break UI when media lookup fails.
- Quick facts:
  - Breed/Size/Hair/Expected Time render correctly with missing-field placeholders.
  - Expected Time displays as a label (“1 Hour”, “2 Hours”, “3 Hours”), not raw numbers.
- Group placement and training:
  - Status chips display correct values for known test records.
  - Unknown values degrade gracefully.
- Veterinarian card:
  - Displays all sub-fields when present.
  - “Not provided” when missing.
- Registration + questionnaire:
  - Status is computed correctly based on the chosen schema.
  - CTA opens the correct URL (new tab) and is disabled/hidden when unavailable.
- Regression:
  - Existing queue actions (status buttons, menu, tasks, phone/email chips) still work and do not trigger the Pet Card dialog unintentionally.

## Open Questions (Need Answers to Implement)
1) Where is **Veterinarian Information** stored today (tags, custom fields, object)?
2) What is the canonical **Group Placement** field (yard/run assignment vs play group vs both)?
3) What is the canonical **Training Active** signal (icon field vs balance vs tag)?
4) Where do **Registration** and **Grooming Questionnaire** live (URLs, uploads, submissions), and how do we detect “submitted”?

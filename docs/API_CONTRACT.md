# LeadConnector API Contract

All requests target `https://services.leadconnectorhq.com` with a bearer token supplied by OAuth. The shared Axios client (`services/http.ts`) injects the correct `Authorization` header and an API `Version` header per endpoint.

## Version headers
| Endpoint | Version |
| --- | --- |
| Calendars, Contacts, Notes | `2021-04-15` |
| Associations (Relations) | `2021-07-28` |
| Tasks (search, complete) | `2021-07-28` |

The interceptor matches request paths against regexes so only the relations/tasks routes receive the newer version.

## Calendars — List events
```
GET /calendars/events
Query:
  locationId (string, required)
  startTime (number, ms since epoch)
  endTime (number, ms since epoch)
  calendarId | groupId | userId (one required)
Headers:
  Authorization: Bearer <token>
  Version: 2021-04-15
```
**Response (trimmed)**
```
{
  "events": [
    {
      "id": "evt_123",
      "title": "Full Groom",
      "startTime": 1714070400000,
      "endTime": 1714074000000,
      "contactId": "cnt_456",
      "calendarId": "cal_001"
    }
  ]
}
```

## Associations — Relations
```
GET /associations/relations/{recordId}
Query:
  locationId (string, required)
  associationIds (string | string[], required)
Headers:
  Authorization: Bearer <token>
  Version: 2021-07-28
```
Use the Contact ID as `{recordId}` to retrieve related custom object IDs (e.g., pets). Each relation provides `firstObjectKey`, `firstRecordId`, `secondObjectKey`, `secondRecordId` to determine direction.

**Response (trimmed)**
```
{
  "relations": [
    {
      "associationId": "67ec210e35f5b25402d79de4",
      "firstObjectKey": "contacts",
      "firstRecordId": "cnt_456",
      "secondObjectKey": "custom_objects.pets",
      "secondRecordId": "pet_789"
    }
  ]
}
```

## Custom Objects — Pet record
```
GET /objects/custom_objects.pets/records/{id}
Headers:
  Authorization: Bearer <token>
  Version: 2021-04-15
```
**Response (trimmed)**
```
{
  "record": {
    "id": "pet_789",
    "properties": {
      "name": "Luna",
      "breed": "Goldendoodle",
      "behaviorFlags": ["Requires muzzle"],
      "notes": "Prefers warm water"
    }
  }
}
```

## Contacts — Notes
### List notes
```
GET /contacts/{contactId}/notes
Query:
  locationId (string, required)
Headers:
  Authorization: Bearer <token>
  Version: 2021-04-15
```

### Create note
```
POST /contacts/{contactId}/notes
Query:
  locationId (string, required)
Body:
  {
    "note": "[STATUS] Arrived",
    "userId": "usr_123"
  }
```
Returns the created note including `_id`, `createdAt`, and `note` body.

### Delete note
```
DELETE /contacts/{contactId}/notes/{noteId}
Query:
  locationId (string, required)
```
Used for “undo” on Front Desk status changes (remove the most recent status note).

## Tasks (optional follow-ups)
### Search tasks
```
POST /locations/{locationId}/tasks/search
Body:
  {
    "assignedTo": ["usr_123"],
    "completed": false,
    "skip": 0,
    "limit": 25
  }
Headers:
  Authorization: Bearer <token>
  Version: 2021-07-28
```

### Complete task
```
PUT /contacts/{contactId}/tasks/{taskId}/completed
Body:
  { "completed": true }
Headers:
  Authorization: Bearer <token>
  Version: 2021-07-28
```

These endpoints power optional follow-up tasks in the Front Desk workflow.

## Calendars — Additional Endpoints

### List all calendars
```
GET /calendars/
Query:
  locationId (string, required)
  showDrafted (boolean, optional)
Headers:
  Authorization: Bearer <token>
  Version: 2021-04-15
```
**Implementation**: `getCalendars()` in `services/staff-api.service.ts`

### Get calendar by ID
```
GET /calendars/{calendarId}
Query:
  locationId (string, required)
Headers:
  Authorization: Bearer <token>
  Version: 2021-04-15
```
**Implementation**: `getCalendarById()` in `services/staff-api.service.ts`

### List calendar groups
```
GET /calendars/groups
Query:
  locationId (string, required)
Headers:
  Authorization: Bearer <token>
  Version: 2021-04-15
```
**Implementation**: `getCalendarGroups()` in `services/staff-api.service.ts`

### Get event by ID
```
GET /calendars/events/{eventId}
Query:
  locationId (string, required)
Headers:
  Authorization: Bearer <token>
  Version: 2021-04-15
```
**Implementation**: Used internally in `getPetDetailsFromContact()` to fetch event-specific notes.

## Contacts — Additional Endpoints

### Get contact by ID
```
GET /contacts/{contactId}
Query:
  locationId (string, required)
Headers:
  Authorization: Bearer <token>
  Version: 2021-04-15
```
**Implementation**: `getContact()` in `services/staff-api.service.ts`

**Response (trimmed)**
```
{
  "contact": {
    "id": "cnt_456",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "phone": "+1234567890",
    "customFields": [...]
  }
}
```

### Create contact task
```
POST /contacts/{contactId}/tasks
Query:
  locationId (string, required)
Body:
  {
    "title": "Follow up call",
    "body": "Call customer about appointment",
    "description": "Call customer about appointment",
    "dueDate": 1714070400000,
    "assignedTo": ["usr_123"]
  }
Headers:
  Authorization: Bearer <token>
  Version: 2021-07-28
```
**Implementation**: `createContactTask()` in `services/staff-api.service.ts`

## Conversations — Messaging

### Send SMS message
```
POST /conversations/messages
Body:
  {
    "type": "SMS",
    "contactId": "cnt_456",
    "message": "Your appointment is confirmed"
  }
Headers:
  Authorization: Bearer <token>
  Version: 2021-04-15
```
**Implementation**: `sendSmsToContact()` in `services/staff-api.service.ts`

### Send email message
```
POST /conversations/messages
Body:
  {
    "type": "Email",
    "contactId": "cnt_456",
    "subject": "Appointment Confirmation",
    "html": "<p>Your appointment is confirmed</p>",
    "emailFrom": "noreply@example.com" (optional),
    "emailCc": ["cc@example.com"] (optional),
    "emailBcc": ["bcc@example.com"] (optional)
  }
Headers:
  Authorization: Bearer <token>
  Version: 2021-04-15
```
**Implementation**: `sendEmailToContact()` in `services/staff-api.service.ts`

## Custom Objects — Pet Records

### Get pet record by ID
```
GET /objects/custom_objects.pets/records/{petId}
Query:
  locationId (string, required)
Headers:
  Authorization: Bearer <token>
  Version: 2021-04-15
```
**Implementation**: `getPetRecord()` and `fetchPetRecord()` in `services/staff-api.service.ts`

**Response (trimmed)**
```
{
  "record": {
    "id": "pet_789",
    "properties": {
      "name": "Luna",
      "breed": "Goldendoodle",
      "notes": "Prefers warm water"
    }
  }
}
```

### Get pets for contact
**Implementation**: `getPetsForContact()` - Combines `getContactPetAssociations()` and `fetchPetRecord()` to retrieve all pet records associated with a contact.

## Location

### Get location by ID
```
GET /locations/{locationId}
Headers:
  Authorization: Bearer <token>
  Version: 2021-04-15
```
**Implementation**: `getLocation()` in `services/staff-api.service.ts`

**Response (trimmed)**
```
{
  "location": {
    "id": "loc_123",
    "name": "Champion Dog Products",
    "address": "123 Main St",
    ...
  }
}
```

## Helper Functions

### Get User ID
**Implementation**: `getUserId()` - Extracts user ID from stored tokens.

### Get Pet Details from Contact
**Implementation**: `getPetDetailsFromContact()` - Complex function that:
1. Fetches contact details
2. Extracts pet information from custom fields
3. Optionally fetches event-specific notes
4. Returns normalized pet data with booking information

This function handles both currently booked pets and standard pet slots, mapping custom field IDs to pet properties.
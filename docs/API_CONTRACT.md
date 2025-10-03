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

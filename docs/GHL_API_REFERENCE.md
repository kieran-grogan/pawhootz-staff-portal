# GoHighLevel API Reference - Complete Endpoint Documentation

> **Base URL**: `https://services.leadconnectorhq.com`  
> **Authentication**: Bearer token in `Authorization` header  
> **API Versions**: `2021-04-15` (default), `2021-07-28` (for associations/tasks), newer versions may apply  
> **Documentation Source**: [GoHighLevel API V2 Docs](https://github.com/GoHighLevel/highlevel-api-docs) | [Marketplace Docs](https://marketplace.gohighlevel.com/docs/ghl/)  
> **⚠️ Important**: For accurate endpoint details, request/response schemas, and exact parameters, refer to the official OpenAPI specs in `docs/ghl-api-reference/apps/`. This document provides a high-level overview but may not capture all details.

---

## Table of Contents

1. [Calendars & Events](#calendars--events)
2. [Contacts & CRM](#contacts--crm)
3. [Conversations](#conversations)
4. [Custom Objects & Associations](#custom-objects--associations)
5. [Tasks & Workflows](#tasks--workflows)
6. [Opportunities & Sales](#opportunities--sales)
7. [Payments & Orders](#payments--orders)
8. [Products & Inventory](#products--inventory)
9. [Invoices & Estimates](#invoices--estimates)
10. [Forms & Surveys](#forms--surveys)
11. [Media & Files](#media--files)
12. [Funnels & Pages](#funnels--pages)
13. [Courses & Education](#courses--education)
14. [Social Planner](#social-planner)
15. [Store & E-commerce](#store--e-commerce)
16. [Blogs & Content](#blogs--content)
17. [Emails & Marketing](#emails--marketing)
18. [Webhooks](#webhooks)
19. [Locations & Settings](#locations--settings)
20. [Links & Trigger Links](#links--trigger-links)

---

## Calendars & Events

**Required Scopes**: `calendars.readonly`, `calendars.write`, `calendars/events.readonly`, `calendars/events.write`, `calendars/groups.readonly`, `calendars/groups.write`, `calendars/resources.readonly`, `calendars/resources.write`

**API Version**: `2021-04-15`

### List Calendars
```
GET /calendars/
Query Parameters:
  locationId (string, required)
  showDrafted (boolean, optional)
```
**Status**: ✅ Implemented (`getCalendars()`)

### Get Calendar by ID
```
GET /calendars/{calendarId}
Query Parameters:
  locationId (string, required)
```
**Status**: ✅ Implemented (`getCalendarById()`)

### List Calendar Groups
```
GET /calendars/groups
Query Parameters:
  locationId (string, required)
```
**Status**: ✅ Implemented (`getCalendarGroups()`)

### List Calendar Events
```
GET /calendars/events
Query Parameters:
  locationId (string, required)
  startTime (number, ms since epoch, required)
  endTime (number, ms since epoch, required)
  calendarId (string, optional) - filter by calendar
  groupId (string, optional) - filter by group
  userId (string, optional) - filter by user
  (one of calendarId, groupId, or userId required)
```
**Status**: ✅ Implemented (`getCalendarEvents()`, `getAllLocationEvents()`, `getGroupEvents()`, `getUserEvents()`, `getTodayEvents()`, `getEventsForDateRange()`)

### Get Event by ID
```
GET /calendars/events/{eventId}
Query Parameters:
  locationId (string, required)
```
**Status**: 🔄 Partially Implemented (used internally in `getPetDetailsFromContact()`)

### Create Calendar Event
```
POST /calendars/events
Query Parameters:
  locationId (string, required)
Body:
  {
    "calendarId": "string",
    "title": "string",
    "startTime": number,
    "endTime": number,
    "contactId": "string",
    "assignedTo": ["string"],
    "notes": "string",
    ...
  }
```
**Status**: ❌ Not Implemented

### Update Calendar Event
```
PUT /calendars/events/{eventId}
Query Parameters:
  locationId (string, required)
Body:
  {
    "title": "string",
    "startTime": number,
    "endTime": number,
    ...
  }
```
**Status**: ❌ Not Implemented

### Delete Calendar Event
```
DELETE /calendars/events/{eventId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

### Calendar Resources
```
GET /calendars/resources
POST /calendars/resources
PUT /calendars/resources/{resourceId}
DELETE /calendars/resources/{resourceId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

---

## Contacts & CRM

**Required Scopes**: `contacts.readonly`, `contacts.write`

**API Version**: `2021-04-15`

### Search Contacts (Advanced)
```
POST /contacts/search
Headers:
  Version: 2021-07-28 (required)
Body:
  {
    "query": {
      "locationId": "string",
      "limit": number,
      "skip": number,
      "tags": ["string"],
      ... (advanced filter options)
    }
  }
```
**Status**: ❌ Not Implemented  
**Note**: Contact search uses POST (not GET) and requires API version `2021-07-28`. See `docs/ghl-api-reference/apps/contacts.json` for complete filter options.

### Get Duplicate Contact
```
GET /contacts/search/duplicate
Query Parameters:
  locationId (string, required)
  number (string, optional) - phone number (URL encoded)
  email (string, optional)
Headers:
  Version: 2021-07-28 (required)
```
**Status**: ❌ Not Implemented

### Get Contact by ID
```
GET /contacts/{contactId}
Query Parameters:
  locationId (string, required)
```
**Status**: ✅ Implemented (`getContact()`)

### Create Contact
```
POST /contacts/
Query Parameters:
  locationId (string, required)
Body:
  {
    "firstName": "string",
    "lastName": "string",
    "email": "string",
    "phone": "string",
    "tags": ["string"],
    "customFields": [...],
    ...
  }
```
**Status**: ❌ Not Implemented

### Update Contact
```
PUT /contacts/{contactId}
Query Parameters:
  locationId (string, required)
Body:
  {
    "firstName": "string",
    "lastName": "string",
    ...
  }
```
**Status**: ❌ Not Implemented

### Delete Contact
```
DELETE /contacts/{contactId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

### List Contact Notes
```
GET /contacts/{contactId}/notes
Query Parameters:
  locationId (string, required)
```
**Status**: ✅ Implemented (`getContactNotes()`)

### Create Contact Note
```
POST /contacts/{contactId}/notes
Query Parameters:
  locationId (string, required)
Body:
  {
    "note": "string",
    "body": "string",
    "userId": "string" (optional)
  }
```
**Status**: ✅ Implemented (`createContactNote()`)

### Delete Contact Note
```
DELETE /contacts/{contactId}/notes/{noteId}
Query Parameters:
  locationId (string, required)
```
**Status**: ✅ Implemented (`deleteContactNote()`)

### List Contact Tasks
```
GET /contacts/{contactId}/tasks
Query Parameters:
  locationId (string, required)
```
**Status**: ✅ Implemented (`getContactTasks()`)

### Create Contact Task
```
POST /contacts/{contactId}/tasks
Query Parameters:
  locationId (string, required)
Body:
  {
    "title": "string",
    "body": "string",
    "description": "string",
    "dueDate": number,
    "assignedTo": ["string"]
  }
```
**Status**: ✅ Implemented (`createContactTask()`)

### Update Task Completion Status
```
PUT /contacts/{contactId}/tasks/{taskId}/completed
Body:
  {
    "completed": boolean
  }
```
**Status**: ✅ Implemented (`updateTaskCompletedStatus()`)

---

## Conversations

**Required Scopes**: `conversations.readonly`, `conversations.write`, `conversations/message.readonly`, `conversations/message.write`, `conversations/reports.readonly`, `conversations/livechat.write`

**API Version**: `2021-04-15`

### Send Message (SMS/Email)
```
POST /conversations/messages
Body:
  {
    "type": "SMS" | "Email",
    "contactId": "string",
    "message": "string" (for SMS),
    "subject": "string" (for Email),
    "html": "string" (for Email),
    "emailFrom": "string" (optional),
    "emailCc": ["string"] (optional),
    "emailBcc": ["string"] (optional)
  }
```
**Status**: ✅ Implemented (`sendSmsToContact()`, `sendEmailToContact()`)

### List Conversations
```
GET /conversations/
Query Parameters:
  locationId (string, required)
  contactId (string, optional)
  limit (number, optional)
  skip (number, optional)
```
**Status**: ❌ Not Implemented

### Get Conversation by ID
```
GET /conversations/{conversationId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

### List Conversation Messages
```
GET /conversations/{conversationId}/messages
Query Parameters:
  locationId (string, required)
  limit (number, optional)
  skip (number, optional)
```
**Status**: ❌ Not Implemented

### Conversation Reports
```
GET /conversations/reports
Query Parameters:
  locationId (string, required)
  startDate (string, optional)
  endDate (string, optional)
```
**Status**: ❌ Not Implemented

### Live Chat
```
POST /conversations/livechat
Body:
  {
    "locationId": "string",
    ...
  }
```
**Status**: ❌ Not Implemented

---

## Custom Objects & Associations

**Required Scopes**: `objects/schema.readonly`, `objects/schema.write`, `objects/record.readonly`, `objects/record.write`, `associations.readonly`, `associations.write`, `associations/relation.readonly`, `associations/relation.write`

**API Version**: `2021-04-15` (objects), `2021-07-28` (associations)

### List Custom Object Schemas
```
GET /objects/schema
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

### Get Custom Object Schema
```
GET /objects/schema/{objectType}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

### Create Custom Object Schema
```
POST /objects/schema
Query Parameters:
  locationId (string, required)
Body:
  {
    "name": "string",
    "fields": [...]
  }
```
**Status**: ❌ Not Implemented

### List Custom Object Records
```
GET /objects/{objectType}/records
Query Parameters:
  locationId (string, required)
  limit (number, optional)
  skip (number, optional)
  query (string, optional)
```
**Status**: ❌ Not Implemented

### Get Custom Object Record
```
GET /objects/{objectType}/records/{recordId}
Query Parameters:
  locationId (string, required)
```
**Status**: ✅ Implemented (`getPetRecord()`, `fetchPetRecord()` - for `custom_objects.pets`)

### Create Custom Object Record
```
POST /objects/{objectType}/records
Query Parameters:
  locationId (string, required)
Body:
  {
    "properties": {
      "fieldName": "value",
      ...
    }
  }
```
**Status**: ❌ Not Implemented

### Update Custom Object Record
```
PUT /objects/{objectType}/records/{recordId}
Query Parameters:
  locationId (string, required)
Body:
  {
    "properties": {
      "fieldName": "value",
      ...
    }
  }
```
**Status**: ❌ Not Implemented

### Delete Custom Object Record
```
DELETE /objects/{objectType}/records/{recordId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

### List Associations
```
GET /associations/
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

### Get Association Relations
```
GET /associations/relations/{recordId}
Query Parameters:
  locationId (string, required)
  associationIds (string | string[], required)
```
**Status**: ✅ Implemented (`getContactPetAssociations()`)

### Create Association Relation
```
POST /associations/relations
Query Parameters:
  locationId (string, required)
Body:
  {
    "associationId": "string",
    "firstObjectKey": "string",
    "firstRecordId": "string",
    "secondObjectKey": "string",
    "secondRecordId": "string"
  }
```
**Status**: ❌ Not Implemented

### Delete Association Relation
```
DELETE /associations/relations/{relationId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

---

## Tasks & Workflows

**Required Scopes**: `locations/tasks.readonly`, `locations/tasks.write`, `workflows.readonly`

**API Version**: `2021-07-28` (tasks)

### Search Tasks
```
POST /locations/{locationId}/tasks/search
Body:
  {
    "limit": number,
    "skip": number,
    "completed": boolean,
    "contactId": "string" (optional),
    "assignedTo": ["string"] (optional)
  }
```
**Status**: ✅ Implemented (`getTasks()`)

### Get Task by ID
```
GET /locations/{locationId}/tasks/{taskId}
```
**Status**: ❌ Not Implemented

### Create Task
```
POST /locations/{locationId}/tasks
Body:
  {
    "title": "string",
    "body": "string",
    "dueDate": number,
    "assignedTo": ["string"],
    "contactId": "string"
  }
```
**Status**: ❌ Not Implemented (but `createContactTask()` exists)

### Update Task
```
PUT /locations/{locationId}/tasks/{taskId}
Body:
  {
    "title": "string",
    "body": "string",
    "dueDate": number,
    ...
  }
```
**Status**: ❌ Not Implemented

### Delete Task
```
DELETE /locations/{locationId}/tasks/{taskId}
```
**Status**: ❌ Not Implemented

### List Workflows
```
GET /workflows/
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

### Get Workflow by ID
```
GET /workflows/{workflowId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

---

## Opportunities & Sales

**Required Scopes**: `opportunities.readonly`, `opportunities.write`

**API Version**: `2021-04-15`

### List Opportunities
```
GET /opportunities/
Query Parameters:
  locationId (string, required)
  contactId (string, optional)
  pipelineId (string, optional)
  stageId (string, optional)
  limit (number, optional)
  skip (number, optional)
```
**Status**: ❌ Not Implemented

### Get Opportunity by ID
```
GET /opportunities/{opportunityId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

### Create Opportunity
```
POST /opportunities/
Query Parameters:
  locationId (string, required)
Body:
  {
    "title": "string",
    "contactId": "string",
    "pipelineId": "string",
    "stageId": "string",
    "monetaryValue": number,
    ...
  }
```
**Status**: ❌ Not Implemented

### Update Opportunity
```
PUT /opportunities/{opportunityId}
Query Parameters:
  locationId (string, required)
Body:
  {
    "title": "string",
    "stageId": "string",
    "monetaryValue": number,
    ...
  }
```
**Status**: ❌ Not Implemented

### Delete Opportunity
```
DELETE /opportunities/{opportunityId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

---

## Payments & Orders

**Required Scopes**: `payments/orders.readonly`, `payments/orders.write`, `payments/integration.readonly`, `payments/integration.write`, `payments/transactions.readonly`, `payments/subscriptions.readonly`, `payments/custom-provider.readonly`, `payments/custom-provider.write`

**API Version**: `2021-04-15`

### List Orders
```
GET /payments/orders
Query Parameters:
  locationId (string, required)
  contactId (string, optional)
  limit (number, optional)
  skip (number, optional)
```
**Status**: ❌ Not Implemented

### Get Order by ID
```
GET /payments/orders/{orderId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

### Create Order
```
POST /payments/orders
Query Parameters:
  locationId (string, required)
Body:
  {
    "contactId": "string",
    "products": [...],
    "total": number,
    ...
  }
```
**Status**: ❌ Not Implemented

### List Transactions
```
GET /payments/transactions
Query Parameters:
  locationId (string, required)
  orderId (string, optional)
  limit (number, optional)
  skip (number, optional)
```
**Status**: ❌ Not Implemented

### List Subscriptions
```
GET /payments/subscriptions
Query Parameters:
  locationId (string, required)
  contactId (string, optional)
  limit (number, optional)
  skip (number, optional)
```
**Status**: ❌ Not Implemented

### Payment Integrations
```
GET /payments/integrations
POST /payments/integrations
PUT /payments/integrations/{integrationId}
DELETE /payments/integrations/{integrationId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

---

## Products & Inventory

**Required Scopes**: `products.readonly`, `products.write`, `products/prices.readonly`, `products/prices.write`, `products/collection.readonly`, `products/collection.write`

**API Version**: `2021-04-15`

### List Products
```
GET /products/
Query Parameters:
  locationId (string, required)
  limit (number, optional)
  skip (number, optional)
```
**Status**: ❌ Not Implemented

### Get Product by ID
```
GET /products/{productId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

### Create Product
```
POST /products/
Query Parameters:
  locationId (string, required)
Body:
  {
    "name": "string",
    "description": "string",
    "price": number,
    ...
  }
```
**Status**: ❌ Not Implemented

### Update Product
```
PUT /products/{productId}
Query Parameters:
  locationId (string, required)
Body:
  {
    "name": "string",
    "price": number,
    ...
  }
```
**Status**: ❌ Not Implemented

### Delete Product
```
DELETE /products/{productId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

### Product Prices
```
GET /products/{productId}/prices
POST /products/{productId}/prices
PUT /products/{productId}/prices/{priceId}
DELETE /products/{productId}/prices/{priceId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

### Product Collections
```
GET /products/collections
POST /products/collections
PUT /products/collections/{collectionId}
DELETE /products/collections/{collectionId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

---

## Invoices & Estimates

**Required Scopes**: `invoices.readonly`, `invoices.write`, `invoices/schedule.readonly`, `invoices/schedule.write`, `invoices/template.readonly`, `invoices/template.write`, `invoices/estimate.readonly`, `invoices/estimate.write`

**API Version**: `2021-04-15`

### List Invoices
```
GET /invoices/
Query Parameters:
  locationId (string, required)
  contactId (string, optional)
  status (string, optional)
  limit (number, optional)
  skip (number, optional)
```
**Status**: ❌ Not Implemented

### Get Invoice by ID
```
GET /invoices/{invoiceId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

### Create Invoice
```
POST /invoices/
Query Parameters:
  locationId (string, required)
Body:
  {
    "contactId": "string",
    "items": [...],
    "dueDate": string,
    ...
  }
```
**Status**: ❌ Not Implemented

### Update Invoice
```
PUT /invoices/{invoiceId}
Query Parameters:
  locationId (string, required)
Body:
  {
    "status": "string",
    "items": [...],
    ...
  }
```
**Status**: ❌ Not Implemented

### Delete Invoice
```
DELETE /invoices/{invoiceId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

### Invoice Templates
```
GET /invoices/templates
POST /invoices/templates
PUT /invoices/templates/{templateId}
DELETE /invoices/templates/{templateId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

### Invoice Schedules
```
GET /invoices/schedules
POST /invoices/schedules
PUT /invoices/schedules/{scheduleId}
DELETE /invoices/schedules/{scheduleId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

### Estimates
```
GET /invoices/estimates
POST /invoices/estimates
PUT /invoices/estimates/{estimateId}
DELETE /invoices/estimates/{estimateId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

---

## Forms & Surveys

**Required Scopes**: `forms.readonly`, `forms.write`, `surveys.readonly`, `surveys.write`

**API Version**: `2021-04-15`

### List Forms
```
GET /forms/
Query Parameters:
  locationId (string, required)
  limit (number, optional)
  skip (number, optional)
```
**Status**: ❌ Not Implemented

### Get Form by ID
```
GET /forms/{formId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

### Create Form
```
POST /forms/
Query Parameters:
  locationId (string, required)
Body:
  {
    "name": "string",
    "fields": [...],
    ...
  }
```
**Status**: ❌ Not Implemented

### Update Form
```
PUT /forms/{formId}
Query Parameters:
  locationId (string, required)
Body:
  {
    "name": "string",
    "fields": [...],
    ...
  }
```
**Status**: ❌ Not Implemented

### Delete Form
```
DELETE /forms/{formId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

### List Form Submissions
```
GET /forms/{formId}/submissions
Query Parameters:
  locationId (string, required)
  limit (number, optional)
  skip (number, optional)
```
**Status**: ❌ Not Implemented

### List Surveys
```
GET /surveys/
Query Parameters:
  locationId (string, required)
  limit (number, optional)
  skip (number, optional)
```
**Status**: ❌ Not Implemented

### Get Survey by ID
```
GET /surveys/{surveyId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

### Create Survey
```
POST /surveys/
Query Parameters:
  locationId (string, required)
Body:
  {
    "name": "string",
    "questions": [...],
    ...
  }
```
**Status**: ❌ Not Implemented

### Update Survey
```
PUT /surveys/{surveyId}
Query Parameters:
  locationId (string, required)
Body:
  {
    "name": "string",
    "questions": [...],
    ...
  }
```
**Status**: ❌ Not Implemented

### Delete Survey
```
DELETE /surveys/{surveyId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

### List Survey Responses
```
GET /surveys/{surveyId}/responses
Query Parameters:
  locationId (string, required)
  limit (number, optional)
  skip (number, optional)
```
**Status**: ❌ Not Implemented

---

## Media & Files

**Required Scopes**: `medias.readonly`, `medias.write`

**API Version**: `2021-04-15`

### List Media Files
```
GET /medias/
Query Parameters:
  locationId (string, required)
  limit (number, optional)
  skip (number, optional)
```
**Status**: ❌ Not Implemented

### Get Media File by ID
```
GET /medias/{mediaId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

### Upload Media File
```
POST /medias/
Query Parameters:
  locationId (string, required)
Body: multipart/form-data
  {
    "file": File,
    "name": "string" (optional),
    "folderId": "string" (optional)
  }
```
**Status**: ❌ Not Implemented

### Delete Media File
```
DELETE /medias/{mediaId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

---

## Funnels & Pages

**Required Scopes**: `funnels/redirect.readonly`, `funnels/redirect.write`, `funnels/page.readonly`, `funnels/funnel.readonly`, `funnels/pagecount.readonly`

**API Version**: `2021-04-15`

### List Funnels
```
GET /funnels/
Query Parameters:
  locationId (string, required)
  limit (number, optional)
  skip (number, optional)
```
**Status**: ❌ Not Implemented

### Get Funnel by ID
```
GET /funnels/{funnelId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

### List Funnel Pages
```
GET /funnels/{funnelId}/pages
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

### Get Funnel Page by ID
```
GET /funnels/{funnelId}/pages/{pageId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

### Get Funnel Page Count
```
GET /funnels/{funnelId}/pages/{pageId}/count
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

### List Funnel Redirects
```
GET /funnels/redirects
Query Parameters:
  locationId (string, required)
  limit (number, optional)
  skip (number, optional)
```
**Status**: ❌ Not Implemented

### Create Funnel Redirect
```
POST /funnels/redirects
Query Parameters:
  locationId (string, required)
Body:
  {
    "url": "string",
    "name": "string",
    ...
  }
```
**Status**: ❌ Not Implemented

### Update Funnel Redirect
```
PUT /funnels/redirects/{redirectId}
Query Parameters:
  locationId (string, required)
Body:
  {
    "url": "string",
    ...
  }
```
**Status**: ❌ Not Implemented

### Delete Funnel Redirect
```
DELETE /funnels/redirects/{redirectId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

---

## Courses & Education

**Required Scopes**: `courses.readonly`, `courses.write`

**API Version**: `2021-04-15`

### List Courses
```
GET /courses/
Query Parameters:
  locationId (string, required)
  limit (number, optional)
  skip (number, optional)
```
**Status**: ❌ Not Implemented

### Get Course by ID
```
GET /courses/{courseId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

### Create Course
```
POST /courses/
Query Parameters:
  locationId (string, required)
Body:
  {
    "name": "string",
    "description": "string",
    "lessons": [...],
    ...
  }
```
**Status**: ❌ Not Implemented

### Update Course
```
PUT /courses/{courseId}
Query Parameters:
  locationId (string, required)
Body:
  {
    "name": "string",
    "description": "string",
    ...
  }
```
**Status**: ❌ Not Implemented

### Delete Course
```
DELETE /courses/{courseId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

---

## Social Planner

**Required Scopes**: `socialplanner/post.readonly`, `socialplanner/post.write`, `socialplanner/account.readonly`, `socialplanner/account.write`, `socialplanner/csv.readonly`, `socialplanner/csv.write`, `socialplanner/category.readonly`, `socialplanner/category.write`, `socialplanner/tag.readonly`, `socialplanner/tag.write`, `socialplanner/oauth.write`

**API Version**: `2021-04-15`

### List Social Posts
```
GET /socialplanner/posts
Query Parameters:
  locationId (string, required)
  limit (number, optional)
  skip (number, optional)
```
**Status**: ❌ Not Implemented

### Get Social Post by ID
```
GET /socialplanner/posts/{postId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

### Create Social Post
```
POST /socialplanner/posts
Query Parameters:
  locationId (string, required)
Body:
  {
    "content": "string",
    "platforms": ["string"],
    "scheduledAt": string,
    ...
  }
```
**Status**: ❌ Not Implemented

### Update Social Post
```
PUT /socialplanner/posts/{postId}
Query Parameters:
  locationId (string, required)
Body:
  {
    "content": "string",
    ...
  }
```
**Status**: ❌ Not Implemented

### Delete Social Post
```
DELETE /socialplanner/posts/{postId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

### Social Accounts
```
GET /socialplanner/accounts
POST /socialplanner/accounts
PUT /socialplanner/accounts/{accountId}
DELETE /socialplanner/accounts/{accountId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

### Social Categories
```
GET /socialplanner/categories
POST /socialplanner/categories
PUT /socialplanner/categories/{categoryId}
DELETE /socialplanner/categories/{categoryId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

### Social Tags
```
GET /socialplanner/tags
POST /socialplanner/tags
PUT /socialplanner/tags/{tagId}
DELETE /socialplanner/tags/{tagId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

---

## Store & E-commerce

**Required Scopes**: `store/shipping.readonly`, `store/shipping.write`, `store/setting.readonly`, `store/setting.write`

**API Version**: `2021-04-15`

### Get Store Settings
```
GET /store/settings
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

### Update Store Settings
```
PUT /store/settings
Query Parameters:
  locationId (string, required)
Body:
  {
    "name": "string",
    "currency": "string",
    ...
  }
```
**Status**: ❌ Not Implemented

### List Shipping Methods
```
GET /store/shipping
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

### Create Shipping Method
```
POST /store/shipping
Query Parameters:
  locationId (string, required)
Body:
  {
    "name": "string",
    "rate": number,
    ...
  }
```
**Status**: ❌ Not Implemented

### Update Shipping Method
```
PUT /store/shipping/{shippingId}
Query Parameters:
  locationId (string, required)
Body:
  {
    "name": "string",
    "rate": number,
    ...
  }
```
**Status**: ❌ Not Implemented

### Delete Shipping Method
```
DELETE /store/shipping/{shippingId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

---

## Blogs & Content

**Required Scopes**: `blogs/post.write`, `blogs/post-update.write`, `blogs/check-slug.readonly`, `blogs/category.readonly`, `blogs/author.readonly`, `blogs/posts.readonly`, `blogs/list.readonly`

**API Version**: `2021-04-15`

### List Blog Posts
```
GET /blogs/posts
Query Parameters:
  locationId (string, required)
  limit (number, optional)
  skip (number, optional)
```
**Status**: ❌ Not Implemented

### Get Blog Post by ID
```
GET /blogs/posts/{postId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

### Create Blog Post
```
POST /blogs/posts
Query Parameters:
  locationId (string, required)
Body:
  {
    "title": "string",
    "content": "string",
    "slug": "string",
    "authorId": "string",
    "categoryId": "string",
    ...
  }
```
**Status**: ❌ Not Implemented

### Update Blog Post
```
PUT /blogs/posts/{postId}
Query Parameters:
  locationId (string, required)
Body:
  {
    "title": "string",
    "content": "string",
    ...
  }
```
**Status**: ❌ Not Implemented

### Delete Blog Post
```
DELETE /blogs/posts/{postId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

### Check Blog Slug Availability
```
GET /blogs/check-slug
Query Parameters:
  locationId (string, required)
  slug (string, required)
```
**Status**: ❌ Not Implemented

### List Blog Categories
```
GET /blogs/categories
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

### List Blog Authors
```
GET /blogs/authors
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

---

## Emails & Marketing

**Required Scopes**: `emails/builder.readonly`, `emails/builder.write`, `emails/schedule.readonly`, `lc-email.readonly`

**API Version**: `2021-04-15`

### List Email Campaigns
```
GET /emails/campaigns
Query Parameters:
  locationId (string, required)
  limit (number, optional)
  skip (number, optional)
```
**Status**: ❌ Not Implemented

### Get Email Campaign by ID
```
GET /emails/campaigns/{campaignId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

### Create Email Campaign
```
POST /emails/campaigns
Query Parameters:
  locationId (string, required)
Body:
  {
    "name": "string",
    "subject": "string",
    "html": "string",
    ...
  }
```
**Status**: ❌ Not Implemented

### Update Email Campaign
```
PUT /emails/campaigns/{campaignId}
Query Parameters:
  locationId (string, required)
Body:
  {
    "name": "string",
    "subject": "string",
    ...
  }
```
**Status**: ❌ Not Implemented

### Delete Email Campaign
```
DELETE /emails/campaigns/{campaignId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

### List Scheduled Emails
```
GET /emails/schedules
Query Parameters:
  locationId (string, required)
  limit (number, optional)
  skip (number, optional)
```
**Status**: ❌ Not Implemented

### Create Scheduled Email
```
POST /emails/schedules
Query Parameters:
  locationId (string, required)
Body:
  {
    "campaignId": "string",
    "scheduledAt": string,
    "contactIds": ["string"],
    ...
  }
```
**Status**: ❌ Not Implemented

---

## Webhooks

**API Version**: `2021-04-15`

### List Webhooks
```
GET /webhooks/
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

### Get Webhook by ID
```
GET /webhooks/{webhookId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

### Create Webhook
```
POST /webhooks/
Query Parameters:
  locationId (string, required)
Body:
  {
    "url": "string",
    "events": ["string"],
    ...
  }
```
**Status**: ❌ Not Implemented

### Update Webhook
```
PUT /webhooks/{webhookId}
Query Parameters:
  locationId (string, required)
Body:
  {
    "url": "string",
    "events": ["string"],
    ...
  }
```
**Status**: ❌ Not Implemented

### Delete Webhook
```
DELETE /webhooks/{webhookId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

---

## Locations & Settings

**Required Scopes**: `locations/customValues.readonly`, `locations/customValues.write`, `locations/customFields.readonly`, `locations/customFields.write`, `locations/tags.readonly`, `locations/tags.write`

**API Version**: `2021-04-15`

### Get Location by ID
```
GET /locations/{locationId}
```
**Status**: ✅ Implemented (`getLocation()`)

### Update Location
```
PUT /locations/{locationId}
Body:
  {
    "name": "string",
    "address": "string",
    ...
  }
```
**Status**: ❌ Not Implemented

### List Location Custom Fields
```
GET /locations/{locationId}/customFields
```
**Status**: ❌ Not Implemented

### Create Location Custom Field
```
POST /locations/{locationId}/customFields
Body:
  {
    "name": "string",
    "type": "string",
    ...
  }
```
**Status**: ❌ Not Implemented

### Update Location Custom Field
```
PUT /locations/{locationId}/customFields/{fieldId}
Body:
  {
    "name": "string",
    ...
  }
```
**Status**: ❌ Not Implemented

### Delete Location Custom Field
```
DELETE /locations/{locationId}/customFields/{fieldId}
```
**Status**: ❌ Not Implemented

### List Location Custom Values
```
GET /locations/{locationId}/customValues
```
**Status**: ❌ Not Implemented

### Set Location Custom Value
```
POST /locations/{locationId}/customValues
Body:
  {
    "fieldId": "string",
    "value": "any"
  }
```
**Status**: ❌ Not Implemented

### List Location Tags
```
GET /locations/{locationId}/tags
```
**Status**: ❌ Not Implemented

### Create Location Tag
```
POST /locations/{locationId}/tags
Body:
  {
    "name": "string",
    "color": "string" (optional)
  }
```
**Status**: ❌ Not Implemented

### Update Location Tag
```
PUT /locations/{locationId}/tags/{tagId}
Body:
  {
    "name": "string",
    "color": "string"
  }
```
**Status**: ❌ Not Implemented

### Delete Location Tag
```
DELETE /locations/{locationId}/tags/{tagId}
```
**Status**: ❌ Not Implemented

---

## Links & Trigger Links

**Required Scopes**: `links.readonly`, `links.write`

**API Version**: `2021-04-15`

### List Trigger Links
```
GET /links/
Query Parameters:
  locationId (string, required)
  limit (number, optional)
  skip (number, optional)
```
**Status**: ❌ Not Implemented

### Get Trigger Link by ID
```
GET /links/{linkId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

### Create Trigger Link
```
POST /links/
Query Parameters:
  locationId (string, required)
Body:
  {
    "name": "string",
    "url": "string",
    "workflowId": "string",
    ...
  }
```
**Status**: ❌ Not Implemented

### Update Trigger Link
```
PUT /links/{linkId}
Query Parameters:
  locationId (string, required)
Body:
  {
    "name": "string",
    "url": "string",
    ...
  }
```
**Status**: ❌ Not Implemented

### Delete Trigger Link
```
DELETE /links/{linkId}
Query Parameters:
  locationId (string, required)
```
**Status**: ❌ Not Implemented

---

## Status Legend

- ✅ **Fully Implemented** - Endpoint is implemented and used in the codebase
- 🔄 **Partially Implemented** - Endpoint is used internally but not exposed as a service function
- ❌ **Not Implemented** - Endpoint is available but not yet implemented
- 🎯 **High Priority** - Endpoint would be useful for staff platform operations
- 💡 **Future Consideration** - Endpoint may be useful in the future

---

## Notes

- All endpoints require `locationId` as a query parameter (except when it's part of the path)
- Authentication is handled via Bearer token in the `Authorization` header
- API version headers are automatically set by `services/http.ts` based on endpoint path patterns
- Most endpoints support pagination via `limit` and `skip` parameters
- Response formats may vary; always check the actual API response structure
- Some endpoints may require additional OAuth scopes not currently requested in the application

---

## References

- [GoHighLevel API V2 Documentation Repository](https://github.com/GoHighLevel/highlevel-api-docs)
- [GoHighLevel Marketplace API Documentation](https://marketplace.gohighlevel.com/docs/ghl/)
- [OAuth Scopes Documentation](https://marketplace.gohighlevel.com/docs/oauth/Scopes/)


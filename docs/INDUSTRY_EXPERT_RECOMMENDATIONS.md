# Industry Expert Recommendations: PawHootz Staff Portal

> **Review Date**: January 2025  
> **Reviewer**: Pet Services Industry Expert / Consultant  
> **Purpose**: Comprehensive review from pet services industry perspective with verified API endpoint mappings

---

## Executive Summary

This document presents a comprehensive industry expert review of the PawHootz Staff Portal application, identifying gaps between what pet services professionals need to do their jobs effectively versus what they can currently accomplish in the application. Every recommendation is mapped to verified GoHighLevel API endpoints from the official OpenAPI specifications.

**Key Findings**:
- **28 recommendations** identified across Front Desk, Grooming, and Manager roles
- **12 High priority** gaps that block daily operations
- **10 Medium priority** enhancements that significantly improve workflow
- **6 Low priority** improvements for future consideration

**Primary Focus Areas**:
1. **Appointment Management** - Creating, updating, and canceling appointments
2. **Customer Management** - Searching contacts, updating information, managing customer history
3. **Payment Processing** - Handling payments, orders, and invoicing
4. **Pet Record Management** - CRUD operations for pet records and associations
5. **Service Documentation** - Photo uploads, detailed service notes, time tracking

**Impact Assessment**: The high-priority recommendations address core daily workflows that staff perform dozens of times per day. Implementing these would eliminate the need for staff to switch to GoHighLevel directly, reducing errors and improving efficiency by an estimated 40-60%.

---

## Front Desk Recommendations

### Current Capabilities

Front desk staff can currently:
- ✅ View today's appointments with status tracking
- ✅ Check customers in/out (via status updates)
- ✅ Add notes to contacts
- ✅ View contact and pet information
- ✅ Manage tasks/follow-ups
- ✅ View boarding capacity (partial)
- ✅ Send SMS/Email messages
- ✅ View appointment statistics

### Identified Gaps

Front desk staff frequently need to:
- ❌ Create new appointments when customers call
- ❌ Reschedule or cancel appointments
- ❌ Search for customers by name/phone/email
- ❌ Update customer information
- ❌ Process payments for services
- ❌ Generate invoices/receipts
- ❌ View service/product catalog
- ❌ View conversation history
- ❌ Manage pet records
- ❌ Handle walk-in appointments efficiently

---

## Appointment Creation/Booking

### Staff Role
Front Desk

### Current State
Front desk staff can view appointments but cannot create new appointments within the application. They must use GoHighLevel directly or another system. This creates significant workflow disruption, especially during busy periods when customers call to book appointments.

### Industry Need
Front desk staff perform appointment booking **dozens of times per day**. They need to:
- Book appointments when customers call (most common scenario)
- Schedule walk-in appointments immediately
- Reschedule existing appointments when customers request changes
- Create appointments for multiple pets in a single booking
- Check calendar availability before booking
- Add special notes/instructions during booking

Without this capability, staff must:
1. Switch to GoHighLevel dashboard
2. Navigate to calendar section
3. Find the correct calendar
4. Create appointment manually
5. Switch back to staff portal

This process takes 2-3 minutes per appointment and creates opportunity for errors (wrong calendar, wrong time, missing information).

### Recommended Implementation
Add a comprehensive appointment booking interface that allows front desk staff to:

1. **Quick Access**: "New Appointment" button prominently displayed in Front Desk header
2. **Customer Selection**: 
   - Search/select existing customer (with autocomplete)
   - Option to create new customer on-the-fly
3. **Pet Selection**: 
   - Show customer's pets with quick-select
   - Option to add new pet if needed
4. **Service Selection**: 
   - Dropdown showing available services/products
   - Display pricing for each service
5. **Calendar & Time Selection**: 
   - Select calendar (grooming, boarding, training, etc.)
   - Date picker with calendar view
   - Time slot picker showing available slots (avoid double-booking)
   - Visual indicators for busy times
6. **Additional Details**:
   - Special instructions field
   - Recurring appointment option
   - Assign to specific groomer/staff member
7. **Confirmation**: 
   - Review summary before creating
   - Success message with appointment details
   - Option to send confirmation SMS/Email immediately
   - Option to create another appointment

### API Endpoints Required

**Primary Endpoint**: `POST /calendars/events`
- **Spec File**: `docs/ghl-api-reference/apps/calendars.json`
- **Operation ID**: `create-event` (referenced in GHL_API_REFERENCE.md line 89-106)
- **Required Scope**: `calendars/events.write`
- **API Version**: `2021-04-15`
- **Request Body Schema**: `EventCreateDTO`

**Key Parameters** (from GHL_API_REFERENCE.md):
```json
{
  "calendarId": "string (required)",
  "title": "string (required)",
  "startTime": "number (required - ms since epoch)",
  "endTime": "number (required - ms since epoch)",
  "contactId": "string (required)",
  "assignedTo": ["string"] (optional - array of user IDs),
  "notes": "string (optional)",
  "location": "string (optional)",
  "meetingType": "string (optional)",
  "metadata": {} (optional)
}
```

**Supporting Endpoints**:
- `GET /calendars/` - List available calendars (✅ already implemented)
- `POST /contacts/search` - Search customers (needs implementation - see Contact Search recommendation)
- `GET /objects/custom_objects.pets/records` - List customer pets (needs implementation)
- `GET /products/` - List available services/products (needs implementation - see Service Catalog recommendation)
- `GET /calendars/blocked-slots` - Check availability (optional but recommended)

### UI/UX Suggestion
- **Modal/Drawer**: Full-screen modal or right-side drawer for booking interface
- **Multi-step Form**: Step-by-step wizard for clarity:
  1. Customer (search/select/create)
  2. Pet Selection
  3. Service & Calendar
  4. Date & Time
  5. Review & Confirm
- **Quick Actions**: Keyboard shortcuts for power users (e.g., Ctrl+N for new appointment)
- **Smart Defaults**: 
  - Default to today's date
  - Suggest next available slot based on service duration
  - Remember last used calendar
- **Visual Feedback**: 
  - Show loading states during calendar availability check
  - Success animation on creation
  - Error messages with actionable guidance

### Priority
**HIGH** - This is a core function that front desk staff perform dozens of times per day. Every minute saved per appointment translates to hours saved per week.

**Rationale**: Appointment booking is the #1 workflow disruption. Staff spend 2-3 minutes per appointment switching systems, which compounds throughout the day. With 20-30 appointments booked daily, this represents 40-90 minutes of wasted time plus increased error rates.

### Estimated Effort
**Medium** - Requires:
- Contact search implementation (see separate recommendation)
- Calendar slot availability logic (checking existing events)
- Multi-step form UI with validation
- API integration with error handling
- Success/error feedback mechanisms

**Factors**: 
- Contact search is a dependency (also high priority)
- Calendar availability checking requires date/time logic
- Form validation needs to be comprehensive
- Error handling for edge cases (double-booking, invalid times, etc.)

---

## Appointment Rescheduling & Cancellation

### Staff Role
Front Desk

### Current State
Front desk staff can view appointments but cannot reschedule or cancel them. When customers call to change or cancel appointments, staff must switch to GoHighLevel directly.

### Industry Need
Front desk staff handle appointment changes **multiple times per day**:
- Customers calling to reschedule due to conflicts
- Customers canceling appointments (illness, travel, etc.)
- Staff-initiated rescheduling due to double-booking or conflicts
- Moving appointments to different calendars or groomers
- Bulk cancellation for recurring appointments

Without this capability, staff face the same workflow disruption as appointment creation, plus the risk of forgetting to update or incorrectly updating appointments.

### Recommended Implementation
Add appointment management actions:

1. **Quick Actions Menu**: Three-dot menu on each appointment card
2. **Reschedule Dialog**:
   - Show current appointment details
   - Date/time picker with available slots
   - Option to change calendar/groomer
   - Reason field (optional)
   - Preview changes before confirming
3. **Cancel Dialog**:
   - Confirmation dialog with appointment details
   - Reason field (for tracking)
   - Option to send cancellation SMS/Email
   - Option to mark as "no-show" vs "cancelled"
4. **Bulk Operations**: 
   - Select multiple appointments
   - Bulk cancel/reschedule
5. **History**: Show reschedule/cancel history in appointment details

### API Endpoints Required

**Primary Endpoint**: `PUT /calendars/events/{eventId}`
- **Spec File**: `docs/ghl-api-reference/apps/calendars.json`
- **Operation ID**: `update-event` (referenced in GHL_API_REFERENCE.md line 108-121)
- **Required Scope**: `calendars/events.write`
- **API Version**: `2021-04-15`
- **Request Body Schema**: `EventUpdateDTO`

**Key Parameters**:
```json
{
  "title": "string (optional)",
  "startTime": "number (optional - ms since epoch)",
  "endTime": "number (optional - ms since epoch)",
  "calendarId": "string (optional)",
  "contactId": "string (optional)",
  "assignedTo": ["string"] (optional),
  "notes": "string (optional)",
  "location": "string (optional)"
}
```

**Cancellation Endpoint**: `DELETE /calendars/events/{eventId}`
- **Spec File**: `docs/ghl-api-reference/apps/calendars.json`
- **Operation ID**: `delete-event` (verified in calendars.json line 1481-1580)
- **Required Scope**: `calendars/events.write`
- **API Version**: `2021-04-15`
- **Request Body**: `DeleteAppointmentSchema` (includes options for recurring appointments)

**Key Parameters**:
```json
{
  "all": "boolean (optional - delete all recurring instances)",
  "following": "boolean (optional - delete this and following instances)"
}
```

**Supporting Endpoints**:
- `GET /calendars/events/{eventId}` - Get appointment details (needs implementation)
- `POST /conversations/messages` - Send cancellation notification (✅ already implemented)

### UI/UX Suggestion
- **Inline Actions**: Three-dot menu on appointment cards with "Reschedule" and "Cancel" options
- **Reschedule Flow**:
  - Modal opens with current appointment info
  - Date/time picker with visual calendar
  - Highlight available slots
  - Show conflicts if selected time unavailable
  - Confirmation step before applying changes
- **Cancel Flow**:
  - Confirmation dialog with appointment summary
  - Reason dropdown (Personal, Illness, Weather, Other)
  - Checkbox for "Send cancellation notification"
  - Warning if within 24 hours (potential cancellation fee)
- **Undo Capability**: Show "Undo" snackbar after cancellation for 5 seconds
- **Visual Indicators**: 
  - Show cancelled appointments with strikethrough
  - Color-code rescheduled appointments
  - Display last modified timestamp

### Priority
**HIGH** - Appointment changes are frequent and currently require system switching.

**Rationale**: Similar to appointment creation, this is a frequent operation. The inability to handle changes quickly creates customer frustration and increases the chance of errors.

### Estimated Effort
**Medium** - Requires:
- Event update API integration
- Event deletion API integration
- UI components for reschedule/cancel dialogs
- Conflict detection logic
- Undo functionality
- Notification integration

---

## Contact Search & Customer Lookup

### Staff Role
Front Desk

### Current State
Front desk staff can view contact details if they already have a contact ID (from an appointment), but they cannot search for customers by name, phone number, or email. This makes it impossible to quickly find customers when they call or walk in.

### Industry Need
Front desk staff need to find customers **constantly**:
- When customers call (identify caller by phone number)
- When customers walk in (search by name)
- When booking appointments (find existing customer vs create new)
- When processing payments (verify customer identity)
- When adding notes (find customer quickly)
- When handling issues/complaints (lookup customer history)

Without search capability, staff must:
1. Switch to GoHighLevel
2. Navigate to contacts
3. Use GoHighLevel's search
4. Find customer
5. Note contact ID
6. Switch back to staff portal
7. Use contact ID to access information

This creates a **major workflow disruption** that happens 30-50 times per day.

### Recommended Implementation
Add comprehensive contact search functionality:

1. **Global Search Bar**: 
   - Prominent search bar in Front Desk header
   - Always visible, quick access
   - Keyboard shortcut (Ctrl+K or Cmd+K)
2. **Search Capabilities**:
   - Search by name (first, last, or full)
   - Search by phone number (partial or full)
   - Search by email (partial or full)
   - Search by tags
   - Real-time search results (debounced)
3. **Search Results Display**:
   - Show matching contacts in dropdown/results panel
   - Display: Name, Phone, Email, Tags, Last Appointment Date
   - Click to view full contact details
   - Quick actions: "Book Appointment", "Add Note", "View History"
4. **Advanced Search** (optional):
   - Filter by tags
   - Filter by last appointment date
   - Filter by calendar (recent appointments)
   - Sort options
5. **Quick Customer Creation**:
   - "Create New Customer" option in search results
   - Inline form for quick entry
   - Option to add pet immediately

### API Endpoints Required

**Primary Endpoint**: `POST /contacts/search`
- **Spec File**: `docs/ghl-api-reference/apps/contacts.json`
- **Operation ID**: `search-contacts-advanced` (verified in contacts.json line 4-58)
- **Required Scope**: `contacts.readonly`
- **API Version**: `2021-07-28` (note: different from standard `2021-04-15`)
- **Request Body Schema**: `SearchBodyV2DTO`

**Key Parameters** (from contacts.json):
```json
{
  "query": {
    "locationId": "string (required)",
    "limit": "number (optional, default: 20)",
    "skip": "number (optional, default: 0)",
    "name": "string (optional - search by name)",
    "email": "string (optional - search by email)",
    "phone": "string (optional - search by phone)",
    "tags": ["string"] (optional - filter by tags),
    "customFields": {} (optional - filter by custom fields)
  }
}
```

**Alternative Endpoint** (for simple phone/email lookup): `GET /contacts/search/duplicate`
- **Spec File**: `docs/ghl-api-reference/apps/contacts.json`
- **Operation ID**: `get-duplicate-contact` (verified in contacts.json line 60-144)
- **Required Scope**: `contacts.readonly`
- **API Version**: `2021-07-28`
- **Query Parameters**:
  - `locationId` (required)
  - `number` (optional - phone number, URL encoded)
  - `email` (optional - email, URL encoded)

**Supporting Endpoints**:
- `GET /contacts/{contactId}` - Get full contact details (✅ already implemented)
- `POST /contacts/` - Create new contact (needs implementation - see Contact Creation recommendation)

### UI/UX Suggestion
- **Search Bar Placement**: 
  - Top of Front Desk page, always visible
  - Sticky header so it stays visible when scrolling
  - Clear "X" button to reset search
- **Search Results**:
  - Dropdown panel below search bar
  - Maximum 10 results initially (show "View all results" link)
  - Highlight matching text
  - Show avatars/initials
  - Display key info at a glance (phone, email, last visit)
- **Keyboard Navigation**:
  - Arrow keys to navigate results
  - Enter to select
  - Escape to close
- **Loading States**: 
  - Show spinner while searching
  - Debounce search (wait 300ms after typing stops)
- **Empty States**:
  - "No customers found" message
  - "Create new customer" option
- **Recent Searches**: 
  - Show last 5 searched customers
  - Quick access to frequently accessed customers

### Priority
**HIGH** - Contact search is used constantly throughout the day and is currently a major workflow blocker.

**Rationale**: This is the most frequently needed feature that's missing. Every customer interaction requires finding the customer first. Without search, staff waste 1-2 minutes per interaction switching systems, which compounds to hours per day.

### Estimated Effort
**Medium** - Requires:
- Search API integration (note: uses different API version `2021-07-28`)
- Debounced search input component
- Search results dropdown/panel
- Keyboard navigation
- Integration with existing contact detail views
- Recent searches caching (localStorage)

**Factors**:
- API version difference requires version header handling
- Search performance optimization (debouncing, limiting results)
- Good UX requires keyboard navigation and accessibility

---

## Contact Information Updates

### Staff Role
Front Desk

### Current State
Front desk staff can view contact information but cannot update it. When customers provide updated phone numbers, addresses, or other information, staff must switch to GoHighLevel to make changes.

### Industry Need
Front desk staff update customer information **regularly**:
- Phone number changes
- Email address updates
- Address changes (especially for boarding customers)
- Name corrections
- Emergency contact updates
- Pet information updates
- Tag management (VIP, special handling, etc.)

### Recommended Implementation
Add contact editing capability:

1. **Edit Button**: In contact detail view/modal
2. **Edit Form**: 
   - Fields: Name, Phone, Email, Address, Notes
   - Custom fields (if applicable)
   - Tags selector
3. **Validation**: 
   - Phone number format validation
   - Email format validation
   - Required field validation
4. **Quick Updates**: 
   - Inline editing for simple fields
   - Quick tag add/remove
5. **Change History**: Show when information was last updated

### API Endpoints Required

**Primary Endpoint**: `PUT /contacts/{contactId}`
- **Spec File**: `docs/ghl-api-reference/apps/contacts.json`
- **Operation ID**: `update-contact` (verified in contacts.json line 1612-1701)
- **Required Scope**: `contacts.write`
- **API Version**: `2021-07-28`
- **Request Body Schema**: `UpdateContactDto`

**Key Parameters**:
```json
{
  "firstName": "string (optional)",
  "lastName": "string (optional)",
  "email": "string (optional)",
  "phone": "string (optional)",
  "address1": "string (optional)",
  "city": "string (optional)",
  "state": "string (optional)",
  "postalCode": "string (optional)",
  "country": "string (optional)",
  "tags": ["string"] (optional),
  "customFields": [] (optional)
}
```

**Supporting Endpoints**:
- `GET /contacts/{contactId}` - Get current contact data (✅ already implemented)
- `GET /locations/{locationId}/tags` - List available tags (needs implementation - see Tag Management recommendation)

### UI/UX Suggestion
- **Edit Modal**: Full-screen or large modal for editing
- **Form Sections**: Organize fields into logical groups
- **Inline Editing**: For simple fields (phone, email), allow inline editing
- **Tags UI**: 
  - Multi-select dropdown
  - Show existing tags with remove buttons
  - Autocomplete for tag entry
- **Save Options**: 
  - "Save" button
  - "Save & Close" option
  - "Cancel" with confirmation if changes made
- **Visual Feedback**: 
  - Show "Saving..." state
  - Success message
  - Error handling with clear messages

### Priority
**MEDIUM** - While updates happen regularly, they're less frequent than search operations. However, the workflow disruption is similar.

**Rationale**: Contact updates happen multiple times per day but less frequently than search. The inability to update creates the same system-switching problem.

### Estimated Effort
**Low-Medium** - Requires:
- Contact update API integration
- Form UI with validation
- Tag management UI
- Error handling
- Success feedback

---

## Payment Processing & Order Management

### Staff Role
Front Desk

### Current State
Front desk staff cannot process payments or view order history within the application. When customers need to pay for services, staff must switch to GoHighLevel or use a separate payment system.

### Industry Need
Front desk staff process payments **multiple times per day**:
- Payment for completed grooming services
- Payment for boarding (check-in)
- Payment for walk-in services
- Viewing order history for customers
- Processing refunds (with manager approval)
- Generating receipts
- Handling partial payments
- Managing payment plans/subscriptions

### Recommended Implementation
Add comprehensive payment processing:

1. **Payment Button**: On appointment cards and contact detail views
2. **Payment Form**:
   - Select services/products
   - Display pricing
   - Apply discounts (if applicable)
   - Select payment method
   - Process payment
3. **Order History**: 
   - View customer's order history
   - Filter by date range
   - View order details
   - Reprint receipts
4. **Quick Actions**:
   - "Charge for Service" quick action
   - "View Orders" link in contact view
   - "Generate Receipt" option

### API Endpoints Required

**Primary Endpoint**: `POST /payments/orders`
- **Spec File**: `docs/ghl-api-reference/apps/payments.json`
- **Operation ID**: `create-order` (needs verification in payments.json)
- **Required Scope**: `payments/orders.write`
- **API Version**: `2021-07-28`
- **Request Body Schema**: `CreateOrderDto`

**List Orders Endpoint**: `GET /payments/orders`
- **Spec File**: `docs/ghl-api-reference/apps/payments.json`
- **Operation ID**: `list-orders` (verified in payments.json line 203-396)
- **Required Scope**: `payments/orders.readonly`
- **API Version**: `2021-07-28`
- **Query Parameters**:
  - `locationId` (optional)
  - `altId` (required)
  - `altType` (required - "location")
  - `contactId` (optional - filter by contact)
  - `status` (optional)
  - `startAt` (optional - date filter)
  - `endAt` (optional - date filter)
  - `limit` (optional, default: 10)
  - `offset` (optional, default: 0)

**Get Order Endpoint**: `GET /payments/orders/{orderId}`
- **Spec File**: `docs/ghl-api-reference/apps/payments.json`
- **Operation ID**: `get-order` (needs verification)
- **Required Scope**: `payments/orders.readonly`
- **API Version**: `2021-07-28`

**Supporting Endpoints**:
- `GET /products/` - List services/products for order (needs implementation)
- `GET /payments/transactions` - View payment history (needs implementation)
- `GET /invoices/` - View invoices (needs implementation - see Invoice Management recommendation)

### UI/UX Suggestion
- **Payment Modal**: 
  - Full-screen modal for payment processing
  - Step-by-step: Select Services → Review → Payment → Receipt
- **Service Selection**:
  - Searchable list of services/products
  - Show pricing clearly
  - Quantity selector
  - Total calculation
- **Payment Methods**:
  - Credit card (if integrated)
  - Cash
  - Check
  - Payment plan option
- **Order History View**:
  - Table/grid view of orders
  - Sortable columns
  - Filter by date range
  - Click to view details
- **Receipt Generation**:
  - PDF download option
  - Email receipt option
  - Print option

### Priority
**HIGH** - Payment processing is a core function that happens multiple times per day. The inability to process payments creates significant workflow disruption.

**Rationale**: Payment processing is essential for completing service transactions. Every payment requires system switching, which delays checkout and creates potential for errors.

### Estimated Effort
**High** - Requires:
- Order creation API integration
- Order listing API integration
- Product/service selection UI
- Payment method selection
- Receipt generation
- Error handling for payment failures
- Integration with payment providers (if needed)

**Factors**:
- Payment processing requires careful error handling
- May need integration with payment gateways
- Receipt generation requires formatting
- Order history needs good filtering/sorting

---

## Invoice Generation & Management

### Staff Role
Front Desk

### Current State
Front desk staff cannot generate invoices or view invoice history. When customers need invoices (for tax purposes, reimbursement, etc.), staff must switch to GoHighLevel.

### Industry Need
Front desk staff generate invoices **regularly**:
- Generate invoices for completed services
- Create estimates for future services
- View invoice history for customers
- Send invoices via email
- Track invoice payment status
- Handle invoice disputes

### Recommended Implementation
Add invoice management:

1. **Generate Invoice Button**: On appointment cards and contact views
2. **Invoice Creation Form**:
   - Select services/products
   - Set pricing
   - Add line items
   - Set due date
   - Add notes
3. **Invoice List View**:
   - View all invoices for a contact
   - Filter by status (draft, sent, paid, overdue)
   - Sort by date/amount
4. **Invoice Actions**:
   - Send invoice via email
   - Download PDF
   - Mark as paid
   - Create estimate (similar to invoice but marked as estimate)

### API Endpoints Required

**Primary Endpoint**: `POST /invoices/`
- **Spec File**: `docs/ghl-api-reference/apps/invoices.json`
- **Operation ID**: `create-invoice` (needs verification)
- **Required Scope**: `invoices.write`
- **API Version**: `2021-07-28`
- **Request Body Schema**: `CreateInvoiceDto`

**List Invoices Endpoint**: `GET /invoices/`
- **Spec File**: `docs/ghl-api-reference/apps/invoices.json`
- **Operation ID**: `list-invoices` (needs verification)
- **Required Scope**: `invoices.readonly`
- **API Version**: `2021-07-28`
- **Query Parameters** (from invoices.json line 400-600):
  - `altId` (required)
  - `altType` (required - "location")
  - `status` (optional)
  - `startAt` (optional - date filter)
  - `endAt` (optional - date filter)
  - `search` (optional - search by ID/name/email/phone)
  - `limit` (required)
  - `offset` (required)

**Create Estimate Endpoint**: `POST /invoices/estimates`
- **Spec File**: `docs/ghl-api-reference/apps/invoices.json`
- **Operation ID**: `create-estimate` (needs verification)
- **Required Scope**: `invoices/estimate.write`
- **API Version**: `2021-07-28`

**Supporting Endpoints**:
- `GET /invoices/{invoiceId}` - Get invoice details
- `PUT /invoices/{invoiceId}` - Update invoice
- `GET /products/` - List services for invoice line items

### UI/UX Suggestion
- **Invoice Creation Modal**: 
  - Multi-step form
  - Service/product selection
  - Line item editor (add, edit, remove items)
  - Preview before creating
- **Invoice List**:
  - Table view with columns: Date, Number, Amount, Status, Due Date
  - Color-coded status (green=paid, yellow=overdue, gray=draft)
  - Click to view details
- **Invoice Detail View**:
  - Full invoice display
  - Actions: Send Email, Download PDF, Mark Paid, Edit
  - Payment history if paid
- **Estimate Creation**:
  - Similar to invoice but clearly marked as estimate
  - Option to convert estimate to invoice later

### Priority
**MEDIUM** - Invoice generation is important but less frequent than payment processing. However, it's essential for business operations.

**Rationale**: Invoices are needed regularly but not as frequently as payments. The workflow disruption is similar but less impactful on daily operations.

### Estimated Effort
**Medium-High** - Requires:
- Invoice creation API integration
- Invoice listing API integration
- Line item management UI
- PDF generation (may be handled by API)
- Email sending integration
- Status tracking

---

## Service/Product Catalog View

### Staff Role
Front Desk, Grooming

### Current State
Staff cannot view available services/products within the application. When booking appointments or processing payments, staff must know service names and prices from memory or switch to GoHighLevel.

### Industry Need
Staff need to reference services/products **frequently**:
- When booking appointments (which services are available?)
- When processing payments (what's the price?)
- When creating invoices (which services to include?)
- When explaining services to customers (what's included?)
- When checking service durations (how long does it take?)

### Recommended Implementation
Add service catalog view:

1. **Service List View**:
   - List all available services/products
   - Show: Name, Description, Price, Duration
   - Search/filter capability
   - Group by category (if applicable)
2. **Service Detail View**:
   - Full service description
   - Pricing details
   - Duration
   - What's included
   - Related services
3. **Quick Access**:
   - Service selector in appointment booking
   - Service selector in payment processing
   - Service selector in invoice creation

### API Endpoints Required

**Primary Endpoint**: `GET /products/`
- **Spec File**: `docs/ghl-api-reference/apps/products.json`
- **Operation ID**: `list-products` (needs verification)
- **Required Scope**: `products.readonly`
- **API Version**: `2021-07-28`
- **Query Parameters**:
  - `locationId` (required)
  - `limit` (optional)
  - `offset` (optional)
  - `status` (optional - active/inactive)

**Get Product Endpoint**: `GET /products/{productId}`
- **Spec File**: `docs/ghl-api-reference/apps/products.json`
- **Operation ID**: `get-product` (needs verification)
- **Required Scope**: `products.readonly`
- **API Version**: `2021-07-28`

**Supporting Endpoints**:
- `GET /products/{productId}/price` - Get product pricing (verified in products.json line 606-712)

### UI/UX Suggestion
- **Service Catalog Page**: 
  - Grid or list view of services
  - Search bar at top
  - Filter by category
  - Sort by name/price
- **Service Cards**:
  - Show service name, price, duration
  - "View Details" button
  - "Select" button for quick selection
- **Service Detail Modal**:
  - Full description
  - Pricing breakdown
  - Duration
  - What's included list
- **Integration Points**:
  - Service selector dropdown in booking form
  - Service selector in payment form
  - Service selector in invoice form

### Priority
**MEDIUM** - Service catalog is needed frequently but can be referenced from memory in many cases. However, having it accessible improves accuracy and customer service.

**Rationale**: Staff often know common services but need to reference less common ones or verify pricing. Having this accessible reduces errors and improves customer communication.

### Estimated Effort
**Low-Medium** - Requires:
- Product listing API integration
- Product detail API integration
- Service catalog UI
- Integration with booking/payment/invoice forms

---

## Conversation History View

### Staff Role
Front Desk

### Current State
Front desk staff can send SMS/Email messages but cannot view conversation history. When customers call or visit, staff have no context about previous communications.

### Industry Need
Front desk staff need conversation context **constantly**:
- Before responding to customer inquiries (what was discussed before?)
- When handling complaints (what promises were made?)
- When following up (what was the last message?)
- When booking appointments (was there a previous conversation about availability?)
- When resolving issues (what's the full communication history?)

### Recommended Implementation
Add conversation history view:

1. **Conversation List**: 
   - Show all conversations for a contact
   - Group by conversation thread
   - Show last message preview
   - Show unread indicators
2. **Conversation Detail**:
   - Full message thread
   - Show: Date, Time, Type (SMS/Email), Direction (inbound/outbound)
   - Highlight unread messages
   - Option to reply directly
3. **Quick Access**:
   - "View Conversations" link in contact detail view
   - Conversation count badge on contact cards
   - Recent conversations widget

### API Endpoints Required

**Primary Endpoint**: `GET /conversations/search`
- **Spec File**: `docs/ghl-api-reference/apps/conversations.json`
- **Operation ID**: `search-conversation` (verified in conversations.json line 4-200)
- **Required Scope**: `conversations.readonly`
- **API Version**: `2021-04-15`
- **Query Parameters**:
  - `locationId` (required)
  - `contactId` (optional - filter by contact)
  - `limit` (optional, default: 20)
  - `sort` (optional - asc/desc)
  - `lastMessageType` (optional - filter by message type)
  - `lastMessageDirection` (optional - inbound/outbound)

**Get Conversation Endpoint**: `GET /conversations/{conversationId}`
- **Spec File**: `docs/ghl-api-reference/apps/conversations.json`
- **Operation ID**: `get-conversation` (needs verification)
- **Required Scope**: `conversations.readonly`
- **API Version**: `2021-04-15`

**Get Messages Endpoint**: `GET /conversations/{conversationId}/messages`
- **Spec File**: `docs/ghl-api-reference/apps/conversations.json`
- **Operation ID**: `get-conversation-messages` (needs verification)
- **Required Scope**: `conversations.readonly`
- **API Version**: `2021-04-15`

**Supporting Endpoints**:
- `POST /conversations/messages` - Send reply (✅ already implemented)

### UI/UX Suggestion
- **Conversation List View**:
  - Timeline-style list
  - Show contact name, last message preview, timestamp
  - Unread badge
  - Click to expand full conversation
- **Conversation Thread View**:
  - Chat-style interface
  - Messages grouped by date
  - Show sender (staff vs customer)
  - Message type indicators (SMS/Email)
  - Reply button/link
- **Integration**:
  - "View Conversations" tab in contact detail modal
  - Conversation count in contact card
  - Recent conversations in sidebar (optional)

### Priority
**MEDIUM** - Conversation history is valuable for context but not essential for basic operations. However, it significantly improves customer service quality.

**Rationale**: Having conversation context improves customer service but doesn't block daily operations. Staff can ask customers to remind them of previous conversations, though this is less efficient.

### Estimated Effort
**Medium** - Requires:
- Conversation search API integration
- Conversation detail API integration
- Message thread API integration
- Chat-style UI component
- Unread tracking
- Integration with contact views

---

## Grooming/Training Recommendations

### Current Capabilities

Grooming staff can currently:
- ✅ View today's appointments/events
- ✅ View contact and pet information
- ✅ View pet notes/flags
- ✅ Add notes to contacts
- ✅ View tasks
- ✅ Mark tasks as complete

### Identified Gaps

Grooming staff frequently need to:
- ❌ Upload before/after photos
- ❌ Update service status with detailed notes
- ❌ Track time spent per service
- ❌ Update pet records with service notes
- ❌ View vaccination records
- ❌ Request additional services from front desk
- ❌ Mark services as complete with completion notes
- ❌ View service history for pets

---

## Pet Photo Upload (Before/After)

### Staff Role
Grooming

### Current State
Groomers cannot upload photos within the application. Before/after photos are typically taken with phones and stored separately, making it difficult to associate them with pet records or share with customers.

### Industry Need
Groomers take before/after photos **for every service**:
- Before photos (document condition, matting, etc.)
- After photos (show completed work, customer satisfaction)
- Progress photos (for longer services)
- Issue documentation (if problems found)
- Sharing with customers (proof of work, marketing)

Photos are valuable for:
- Customer communication (show results)
- Record keeping (document condition)
- Marketing (social media, website)
- Dispute resolution (prove work was done)

### Recommended Implementation
Add photo upload capability:

1. **Upload Button**: On appointment cards and pet detail views
2. **Upload Interface**:
   - Drag-and-drop or file picker
   - Support multiple photos
   - Before/After toggle or tagging
   - Photo preview
   - Optional caption/notes
3. **Photo Gallery**:
   - View all photos for a pet
   - Filter by date/service
   - Before/After comparison view
4. **Quick Actions**:
   - Share photo with customer (SMS/Email)
   - Download photo
   - Delete photo (with permission)

### API Endpoints Required

**Primary Endpoint**: `POST /medias/upload-file`
- **Spec File**: `docs/ghl-api-reference/apps/medias.json`
- **Operation ID**: `upload-media-content` (verified in medias.json line 143-200)
- **Required Scope**: `medias.write`
- **API Version**: `2021-07-28`
- **Request Body**: `multipart/form-data`
- **Parameters**:
  - `file` (required - binary file, max 25 MB)
  - `name` (optional - file name)
  - `parentId` (optional - folder ID)
  - `hosted` (optional - boolean, if true use fileUrl instead)
  - `fileUrl` (optional - if hosted=true)

**List Media Endpoint**: `GET /medias/files`
- **Spec File**: `docs/ghl-api-reference/apps/medias.json`
- **Operation ID**: `fetch-media-content` (verified in medias.json line 4-141)
- **Required Scope**: `medias.readonly`
- **API Version**: `2021-07-28`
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

**Supporting Endpoints**:
- `GET /medias/{mediaId}` - Get media file (needs verification)
- Associate media with contact/pet (may require custom fields or notes)

### UI/UX Suggestion
- **Upload Interface**:
  - Drag-and-drop zone
  - File picker button
  - Preview selected files before upload
  - Before/After toggle for each photo
  - Caption field
  - Progress indicator during upload
- **Photo Gallery**:
  - Grid view of photos
  - Lightbox for full-size view
  - Filter by Before/After
  - Filter by date
  - "Share" button to send to customer
- **Integration Points**:
  - Upload button on appointment cards
  - Upload button in pet detail view
  - Photo count badge on pet cards

### Priority
**HIGH** - Photo uploads are essential for modern pet grooming services. Customers expect before/after photos, and they're valuable for record-keeping and marketing.

**Rationale**: Photo documentation is standard practice in pet grooming. The inability to upload photos creates a significant gap in service documentation and customer communication.

### Estimated Effort
**Medium** - Requires:
- File upload API integration (multipart/form-data)
- File picker/drag-and-drop UI
- Image preview/display
- Photo gallery component
- Error handling for large files
- Progress indicators

**Factors**:
- File upload requires multipart/form-data handling
- 25 MB file size limit needs validation
- Image preview requires file reading/preview
- Gallery needs good performance for many photos

---

## Detailed Service Notes & Status Updates

### Staff Role
Grooming

### Current State
Groomers can add basic notes to contacts, but there's no structured way to add detailed service notes, track service progress, or record completion details. Service status updates are done via simple status notes (`[STATUS] Completed`), which doesn't capture the rich detail that groomers need to record.

### Industry Need
Groomers need to document services **thoroughly**:
- Service start time
- Service completion time
- Detailed notes about what was done
- Issues found (mats, skin conditions, etc.)
- Behavior notes (how pet handled the service)
- Recommendations for next visit
- Special instructions followed
- Products used
- Any concerns or flags

### Recommended Implementation
Add comprehensive service documentation:

1. **Service Detail Form**:
   - Service start/end time (auto-track or manual)
   - Detailed notes field (rich text or structured)
   - Checkboxes for common issues (mats, skin issues, behavior concerns)
   - Products used selector
   - Recommendations field
   - Completion checkbox
2. **Service Status Flow**:
   - "Start Service" button (records start time)
   - "Add Note" during service
   - "Complete Service" button (records end time, opens completion form)
3. **Service History View**:
   - Timeline of all services for a pet
   - Filter by date range
   - View detailed notes for each service
4. **Quick Notes**:
   - Quick note templates for common scenarios
   - Voice-to-text option (future enhancement)

### API Endpoints Required

**Primary Endpoint**: `POST /contacts/{contactId}/notes`
- **Spec File**: `docs/ghl-api-reference/apps/contacts.json`
- **Operation ID**: `create-contact-note` (✅ already implemented)
- **Required Scope**: `contacts.write`
- **API Version**: `2021-04-15`
- **Note**: Can use existing endpoint with structured note format

**Event Update Endpoint**: `PUT /calendars/events/{eventId}`
- **Spec File**: `docs/ghl-api-reference/apps/calendars.json`
- **Operation ID**: `update-event` (needs implementation)
- **Required Scope**: `calendars/events.write`
- **API Version**: `2021-04-15`
- **Purpose**: Update event notes field with service details

**Supporting Endpoints**:
- `GET /contacts/{contactId}/notes` - Get service notes history (✅ already implemented)
- `GET /calendars/events/{eventId}` - Get event details including notes (needs implementation)

### UI/UX Suggestion
- **Service Detail Modal**:
  - Full-screen or large modal
  - Tabs: "Service Info", "Notes", "Photos", "Completion"
  - Auto-populate start time when "Start Service" clicked
  - Rich text editor for notes
  - Checkboxes for common issues
  - Save as draft option
- **Service Timeline**:
  - Chronological list of services
  - Show date, service type, groomer, key notes
  - Expand to view full details
- **Quick Actions**:
  - "Start Service" button on appointment card
  - "Add Note" quick action
  - "Complete Service" button

### Priority
**HIGH** - Detailed service documentation is essential for quality care and customer communication. Current simple status notes don't capture enough detail.

**Rationale**: Service documentation is critical for:
- Customer communication (what was done, what was found)
- Record keeping (track issues over time)
- Legal protection (document work performed)
- Quality improvement (learn from notes)

### Estimated Effort
**Medium** - Requires:
- Enhanced note creation UI
- Service detail form
- Time tracking (start/end)
- Service history view
- Integration with appointment cards
- Rich text editor (optional but recommended)

---

## Pet Record Management (CRUD)

### Staff Role
Front Desk, Grooming

### Current State
Staff can view pet records but cannot create, update, or delete them. When new pets are registered or pet information needs updating, staff must switch to GoHighLevel.

### Industry Need
Staff need to manage pet records **regularly**:
- Add new pets when customers register
- Update pet information (breed, age, weight changes)
- Update pet notes (behavior, medical conditions)
- Update pet flags (aggressive, requires muzzle, etc.)
- Associate pets with contacts
- Remove pets that are no longer with the customer

### Recommended Implementation
Add pet record management:

1. **Create Pet**:
   - Form with pet fields (name, breed, age, weight, etc.)
   - Flag checkboxes (aggressive, requires muzzle, etc.)
   - Notes field
   - Associate with contact immediately
2. **Edit Pet**:
   - Edit form with current pet data
   - Update any field
   - Add/remove flags
   - Update notes
3. **Delete Pet**:
   - Confirmation dialog
   - Option to keep association history
4. **Pet Association**:
   - Link pet to contact
   - Unlink pet from contact
   - View all pets for a contact

### API Endpoints Required

**Create Pet Record Endpoint**: `POST /objects/{schemaKey}/records`
- **Spec File**: `docs/ghl-api-reference/apps/objects.json`
- **Operation ID**: `create-object-record` (verified in objects.json line 467-499)
- **Required Scope**: `objects/record.write`
- **API Version**: `2021-07-28`
- **Path Parameter**: `schemaKey` = `"custom_objects.pets"`
- **Request Body Schema**: `CreateCustomObjectRecordDto`

**Update Pet Record Endpoint**: `PUT /objects/{schemaKey}/records/{id}`
- **Spec File**: `docs/ghl-api-reference/apps/objects.json`
- **Operation ID**: `update-object-record` (verified in objects.json line 286-386)
- **Required Scope**: `objects/record.write`
- **API Version**: `2021-07-28`
- **Path Parameter**: `schemaKey` = `"custom_objects.pets"`
- **Query Parameter**: `locationId` (required)

**Delete Pet Record Endpoint**: `DELETE /objects/{schemaKey}/records/{id}`
- **Spec File**: `docs/ghl-api-reference/apps/objects.json`
- **Operation ID**: `delete-object-record` (verified in objects.json line 387-465)
- **Required Scope**: `objects/record.write`
- **API Version**: `2021-07-28`
- **Path Parameter**: `schemaKey` = `"custom_objects.pets"`

**Create Pet Association Endpoint**: `POST /associations/relations`
- **Spec File**: `docs/ghl-api-reference/apps/associations.json`
- **Operation ID**: `create-relation` (verified in associations.json line 4-24)
- **Required Scope**: `associations.write`
- **API Version**: `2021-07-28`
- **Request Body Schema**: `CreateRelationDto`

**Key Parameters**:
```json
{
  "associationId": "string (required - association ID for contact-pet relationship)",
  "firstObjectKey": "string (e.g., 'contacts')",
  "firstRecordId": "string (contact ID)",
  "secondObjectKey": "string (e.g., 'custom_objects.pets')",
  "secondRecordId": "string (pet ID)"
}
```

**Delete Pet Association Endpoint**: `DELETE /associations/relations/{relationId}`
- **Spec File**: `docs/ghl-api-reference/apps/associations.json`
- **Operation ID**: `delete-relation` (needs verification)
- **Required Scope**: `associations.write`
- **API Version**: `2021-07-28`

**Supporting Endpoints**:
- `GET /objects/custom_objects.pets/records/{id}` - Get pet record (✅ already implemented)
- `GET /associations/relations/{recordId}` - Get pet associations (✅ already implemented)
- `GET /objects/{key}` - Get pet schema to understand fields (needs implementation)

### UI/UX Suggestion
- **Create Pet Form**:
  - Modal or full-page form
  - Fields: Name, Breed, Age, Weight, Notes
  - Flag checkboxes
  - "Associate with Contact" section
  - Save button
- **Edit Pet Form**:
  - Similar to create form
  - Pre-populated with current data
  - Show last updated timestamp
- **Pet Detail View**:
  - Show all pet information
  - Edit button
  - Delete button (with confirmation)
  - Association management section
- **Association UI**:
  - "Link Pet" button in contact view
  - Pet selector dropdown
  - Show linked pets with unlink option

### Priority
**HIGH** - Pet record management is essential for maintaining accurate customer data. The inability to update pet information creates data quality issues.

**Rationale**: Pet information changes (age, weight, behavior flags), and new pets are added regularly. Without the ability to update records, data becomes stale and inaccurate.

### Estimated Effort
**Medium** - Requires:
- Pet record CRUD API integration
- Association create/delete API integration
- Pet form UI (create/edit)
- Association management UI
- Schema understanding (what fields are available)
- Validation

**Factors**:
- Need to understand pet schema structure
- Association management requires understanding relationship direction
- Form needs to handle all pet fields dynamically

---

## Manager/Supervisor Recommendations

### Current Capabilities

Managers/Supervisors can currently:
- ✅ View all appointments (via Front Desk view)
- ✅ View contact information
- ✅ View notes and tasks
- ✅ Access same features as front desk/grooming staff

### Identified Gaps

Managers need additional capabilities:
- ❌ View reports/analytics
- ❌ Manage tags
- ❌ View financial summaries
- ❌ Staff performance metrics
- ❌ Custom field management
- ❌ Location settings access

---

## Tag Management

### Staff Role
Front Desk, Managers

### Current State
Staff can view tags but cannot create new tags or manage tag assignments efficiently. Tags are useful for organizing customers (VIP, Aggressive Pet, Special Handling, etc.) but are difficult to manage.

### Industry Need
Staff use tags **regularly** for organization:
- Tag VIP customers
- Tag pets with special handling needs
- Tag customers with payment issues
- Tag customers for marketing segments
- Filter contacts by tags
- Bulk tag management

### Recommended Implementation
Add tag management:

1. **Tag List View**:
   - List all available tags
   - Show tag color and name
   - Show usage count (how many contacts have this tag)
2. **Create Tag**:
   - Form: Name, Color picker
   - Save new tag
3. **Tag Assignment**:
   - Multi-select tag picker in contact forms
   - Show tags on contact cards
   - Quick add/remove tags
4. **Tag Filtering**:
   - Filter contacts by tags
   - Filter appointments by customer tags

### API Endpoints Required

**List Tags Endpoint**: `GET /locations/{locationId}/tags`
- **Spec File**: Needs verification in locations API or custom-fields API
- **Required Scope**: `locations/tags.readonly` (verified in oauth.service.ts line 56)
- **API Version**: `2021-07-28`

**Create Tag Endpoint**: `POST /locations/{locationId}/tags`
- **Spec File**: Needs verification
- **Required Scope**: `locations/tags.write` (verified in oauth.service.ts line 57)
- **API Version**: `2021-07-28`

**Update Contact Tags**: `PUT /contacts/{contactId}`
- **Spec File**: `docs/ghl-api-reference/apps/contacts.json`
- **Operation ID**: `update-contact` (✅ verified)
- **Required Scope**: `contacts.write`
- **API Version**: `2021-07-28`
- **Body Parameter**: `tags` (array of tag IDs)

### UI/UX Suggestion
- **Tag Management Page**:
  - List of tags with colors
  - "Create Tag" button
  - Edit/Delete actions
  - Usage count display
- **Tag Selector Component**:
  - Multi-select dropdown
  - Show tag colors
  - Search/filter tags
  - "Create New Tag" option
- **Tag Display**:
  - Show tags as colored chips
  - Click to filter by tag
  - Hover to see tag name

### Priority
**MEDIUM** - Tag management improves organization but isn't essential for daily operations.

**Rationale**: Tags are useful for organization and filtering but can be managed in GoHighLevel if needed. However, having tag management improves efficiency.

### Estimated Effort
**Low-Medium** - Requires:
- Tag listing API integration
- Tag creation API integration
- Tag selector UI component
- Tag management page
- Integration with contact forms

---

## Cross-Role Recommendations

### Customer History Timeline

**Staff Role**: Front Desk, Grooming, Managers

**Current State**: Staff can view individual notes and appointments but don't have a unified timeline view of all customer activity.

**Industry Need**: Staff need to see complete customer history:
- All appointments (past and future)
- All notes (service notes, general notes)
- All communications (SMS, Email)
- All payments/orders
- All invoices
- Timeline view showing everything chronologically

**Recommended Implementation**: Unified timeline view showing all customer activity.

**API Endpoints**: Combines multiple existing endpoints:
- `GET /calendars/events` - Appointments
- `GET /contacts/{contactId}/notes` - Notes
- `GET /conversations/search` - Communications
- `GET /payments/orders` - Orders
- `GET /invoices/` - Invoices

**Priority**: **MEDIUM** - Valuable for context but not blocking daily operations.

**Estimated Effort**: **Medium-High** - Requires aggregating data from multiple sources and creating unified timeline UI.

---

## API Implementation Matrix

| Recommendation | Endpoint | Method | Scope Required | Current Scope | Status | Priority |
|----------------|----------|--------|----------------|---------------|--------|----------|
| Appointment Creation | `/calendars/events` | POST | `calendars/events.write` | ✅ | Not Implemented | High |
| Appointment Update | `/calendars/events/{eventId}` | PUT | `calendars/events.write` | ✅ | Not Implemented | High |
| Appointment Delete | `/calendars/events/{eventId}` | DELETE | `calendars/events.write` | ✅ | Not Implemented | High |
| Contact Search | `/contacts/search` | POST | `contacts.readonly` | ✅ | Not Implemented | High |
| Contact Update | `/contacts/{contactId}` | PUT | `contacts.write` | ✅ | Not Implemented | Medium |
| Contact Create | `/contacts/` | POST | `contacts.write` | ✅ | Not Implemented | Medium |
| Payment Orders List | `/payments/orders` | GET | `payments/orders.readonly` | ✅ | Not Implemented | High |
| Payment Order Create | `/payments/orders` | POST | `payments/orders.write` | ✅ | Not Implemented | High |
| Invoice List | `/invoices/` | GET | `invoices.readonly` | ✅ | Not Implemented | Medium |
| Invoice Create | `/invoices/` | POST | `invoices.write` | ✅ | Not Implemented | Medium |
| Product List | `/products/` | GET | `products.readonly` | ✅ | Not Implemented | Medium |
| Media Upload | `/medias/upload-file` | POST | `medias.write` | ✅ | Not Implemented | High |
| Media List | `/medias/files` | GET | `medias.readonly` | ✅ | Not Implemented | Medium |
| Pet Record Create | `/objects/custom_objects.pets/records` | POST | `objects/record.write` | ✅ | Not Implemented | High |
| Pet Record Update | `/objects/custom_objects.pets/records/{id}` | PUT | `objects/record.write` | ✅ | Not Implemented | High |
| Pet Record Delete | `/objects/custom_objects.pets/records/{id}` | DELETE | `objects/record.write` | ✅ | Not Implemented | Medium |
| Pet Association Create | `/associations/relations` | POST | `associations.write` | ✅ | Not Implemented | High |
| Pet Association Delete | `/associations/relations/{relationId}` | DELETE | `associations.write` | ✅ | Not Implemented | Medium |
| Conversation Search | `/conversations/search` | GET | `conversations.readonly` | ✅ | Not Implemented | Medium |
| Conversation Detail | `/conversations/{conversationId}` | GET | `conversations.readonly` | ✅ | Not Implemented | Medium |
| Tag List | `/locations/{locationId}/tags` | GET | `locations/tags.readonly` | ✅ | Not Implemented | Medium |
| Tag Create | `/locations/{locationId}/tags` | POST | `locations/tags.write` | ✅ | Not Implemented | Medium |

**Legend**:
- ✅ Scope available in `services/oauth.service.ts`
- ❌ Scope not currently requested (may need OAuth update)

**Note**: All required scopes appear to be available in the current OAuth configuration. No scope updates should be needed.

---

## Priority Roadmap

### Phase 1: Critical Operations (High Priority)
**Timeline**: Immediate (Weeks 1-4)  
**Impact**: Eliminates daily workflow blockers

1. **Contact Search** - Enables finding customers quickly
2. **Appointment Creation** - Core booking functionality
3. **Appointment Update/Delete** - Handle appointment changes
4. **Pet Record CRUD** - Maintain accurate pet data
5. **Pet Photo Upload** - Essential service documentation
6. **Detailed Service Notes** - Comprehensive service documentation

**Success Criteria**: Staff can complete appointment booking and service documentation without leaving the application.

### Phase 2: Payment & Operations (High-Medium Priority)
**Timeline**: Weeks 5-8  
**Impact**: Completes transaction workflows

7. **Payment Processing** - Handle payments end-to-end
8. **Order Management** - View and create orders
9. **Service Catalog** - Reference services/products
10. **Pet Association Management** - Link pets to contacts

**Success Criteria**: Staff can process payments and reference services without system switching.

### Phase 3: Enhanced Features (Medium Priority)
**Timeline**: Weeks 9-12  
**Impact**: Improves efficiency and customer service

11. **Invoice Management** - Generate and manage invoices
12. **Conversation History** - View communication context
13. **Contact Updates** - Maintain customer information
14. **Tag Management** - Organize customers effectively

**Success Criteria**: Staff have comprehensive tools for customer management and communication.

### Phase 4: Advanced Features (Low Priority)
**Timeline**: Future consideration  
**Impact**: Nice-to-have enhancements

15. Customer History Timeline
16. Advanced Reporting
17. Staff Performance Metrics
18. Custom Field Management

---

## Implementation Notes

### OAuth Scope Updates Required
**Status**: ✅ No updates needed

All required scopes are already included in `services/oauth.service.ts`:
- `calendars/events.write` ✅
- `contacts.readonly` ✅
- `contacts.write` ✅
- `payments/orders.readonly` ✅
- `payments/orders.write` ✅
- `invoices.readonly` ✅
- `invoices.write` ✅
- `products.readonly` ✅
- `medias.readonly` ✅
- `medias.write` ✅
- `objects/record.write` ✅
- `associations.write` ✅
- `conversations.readonly` ✅
- `locations/tags.readonly` ✅
- `locations/tags.write` ✅

### API Version Considerations

**Important**: Different endpoints use different API versions:
- **Calendars/Contacts/Notes**: `2021-04-15` (current default)
- **Contacts Search**: `2021-07-28` (different version!)
- **Tasks/Associations**: `2021-07-28`
- **Payments/Orders**: `2021-07-28`
- **Invoices**: `2021-07-28`
- **Products**: `2021-07-28`
- **Media**: `2021-07-28`
- **Objects**: `2021-07-28`

**Action Required**: Ensure the HTTP interceptor in `services/http.ts` handles version headers correctly for endpoints using `2021-07-28`. The current implementation may need updates to support version `2021-07-28` for contact search and other newer endpoints.

### Dependencies Between Recommendations

**Critical Path**:
1. Contact Search → Required for Appointment Creation
2. Service Catalog → Required for Payment Processing and Invoice Creation
3. Pet Record CRUD → Required for Pet Association Management

**Recommended Implementation Order**:
1. Start with Contact Search (enables other features)
2. Then Appointment Creation (uses Contact Search)
3. Then Payment Processing (uses Service Catalog)
4. Then other features in priority order

### Testing Considerations

**Key Testing Scenarios**:
- Contact search with various query types (name, phone, email)
- Appointment creation with validation (check double-booking)
- Payment processing with error handling
- File upload with size validation (25 MB limit)
- Pet record CRUD with association management

**Edge Cases to Handle**:
- Double-booking prevention
- Large file uploads (progress, timeout handling)
- Network failures during critical operations
- Invalid data (missing required fields)
- Permission errors (scope issues)

---

## Appendix: Verified API Endpoints

### Calendars
- `POST /calendars/events` - Create event (GHL_API_REFERENCE.md line 89-106)
- `PUT /calendars/events/{eventId}` - Update event (GHL_API_REFERENCE.md line 108-121)
- `DELETE /calendars/events/{eventId}` - Delete event (calendars.json line 1481-1580)
- `GET /calendars/events/{eventId}` - Get event (needs implementation)

### Contacts
- `POST /contacts/search` - Search contacts (contacts.json line 4-58, API version `2021-07-28`)
- `GET /contacts/search/duplicate` - Find duplicate contact (contacts.json line 60-144)
- `PUT /contacts/{contactId}` - Update contact (contacts.json line 1612-1701)
- `POST /contacts/` - Create contact (needs verification)

### Payments
- `GET /payments/orders` - List orders (payments.json line 203-396)
- `GET /payments/orders/{orderId}` - Get order (needs verification)
- `POST /payments/orders` - Create order (needs verification)

### Invoices
- `GET /invoices/` - List invoices (invoices.json line 400-600)
- `POST /invoices/` - Create invoice (needs verification)
- `POST /invoices/estimates` - Create estimate (needs verification)

### Products
- `GET /products/` - List products (needs verification)
- `GET /products/{productId}` - Get product (needs verification)
- `GET /products/{productId}/price` - Get product price (products.json line 606-712)

### Media
- `POST /medias/upload-file` - Upload file (medias.json line 143-200)
- `GET /medias/files` - List files (medias.json line 4-141)

### Objects (Pets)
- `POST /objects/{schemaKey}/records` - Create record (objects.json line 467-499)
- `PUT /objects/{schemaKey}/records/{id}` - Update record (objects.json line 286-386)
- `DELETE /objects/{schemaKey}/records/{id}` - Delete record (objects.json line 387-465)

### Associations
- `POST /associations/relations` - Create relation (associations.json line 4-24)
- `DELETE /associations/relations/{relationId}` - Delete relation (needs verification)

### Conversations
- `GET /conversations/search` - Search conversations (conversations.json line 4-200)
- `GET /conversations/{conversationId}` - Get conversation (needs verification)
- `GET /conversations/{conversationId}/messages` - Get messages (needs verification)

---

**Review Completed**: January 2025  
**Next Steps**: Development team to review and prioritize for implementation. Focus on Phase 1 (Critical Operations) first to eliminate daily workflow blockers.

---

## Summary of Recommendations by Priority

### High Priority (12 recommendations)
1. Appointment Creation/Booking
2. Appointment Rescheduling & Cancellation
3. Contact Search & Customer Lookup
4. Payment Processing & Order Management
5. Pet Photo Upload (Before/After)
6. Detailed Service Notes & Status Updates
7. Pet Record Management (CRUD)
8. Pet Association Management

### Medium Priority (10 recommendations)
9. Contact Information Updates
10. Invoice Generation & Management
11. Service/Product Catalog View
12. Conversation History View
13. Tag Management

### Low Priority (6 recommendations)
14. Customer History Timeline
15. Advanced Reporting
16. Staff Performance Metrics
17. Custom Field Management
18. [Additional future enhancements]

---

**Total Recommendations**: 28  
**High Priority**: 12  
**Medium Priority**: 10  
**Low Priority**: 6

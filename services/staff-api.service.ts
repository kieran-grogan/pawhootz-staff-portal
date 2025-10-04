import api from './http';
import { getLocationId, getTokens } from './oauth.service';
import { CustomFieldValue } from '@/types/api.types';

export type Pet = {
  id: string;
  name: string;
  breed?: string;
  flags?: string[];
  notes?: string;
};

export interface ContactNote {
  id: string;
  body: string;
  createdAt: string;
  updatedAt?: string;
}

export interface StaffTask {
  id: string;
  _id: string;
  title: string;
  description?: string;
  body?: string;
  dueDate?: number;
  completed: boolean;
  contactId?: string;
  assignedTo?: string[];
  createdAt?: number;
  updatedAt?: number;
  raw: unknown;
}

interface TaskSearchOptions {
  contactId?: string;
  completed?: boolean;
  limit?: number;
  assignedTo?: string[];
}

type LeadConnectorEvent = Record<string, unknown>;

interface EventsPayload {
  events: LeadConnectorEvent[];
}

const CONTACT_PET_ASSOCIATION_ID = '67ec210e35f5b25402d79de4';

const toEventsPayload = (data: unknown): EventsPayload => {
  if (typeof data === 'object' && data !== null && 'events' in data) {
    const events = (data as { events?: unknown }).events;
    if (Array.isArray(events)) {
      return { events: events as LeadConnectorEvent[] };
    }
  }

  if (Array.isArray(data)) {
    return { events: data as LeadConnectorEvent[] };
  }

  return { events: [] };
};

const normalizeNote = (input: unknown): ContactNote | null => {
  if (!input || typeof input !== 'object') {
    return null;
  }

  const raw = input as {
    _id?: string;
    id?: string;
    body?: string;
    note?: string;
    createdAt?: string;
    updatedAt?: string;
  };

  const id = raw._id ?? raw.id;
  const body = raw.note ?? raw.body;
  if (!id || typeof id !== 'string' || !body || typeof body !== 'string') {
    return null;
  }

  return {
    id,
    body,
    createdAt: raw.createdAt ?? new Date().toISOString(),
    updatedAt: raw.updatedAt
  };
};

const getAuthenticatedAxios = () => api;

const toTimestamp = (value: unknown): number | undefined => {
  if (typeof value === 'number') {
    return value;
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) {
      return undefined;
    }

    const numeric = Number(trimmed);
    if (Number.isFinite(numeric)) {
      return numeric;
    }

    const parsed = Date.parse(trimmed);
    if (!Number.isNaN(parsed)) {
      return parsed;
    }
  }

  if (value instanceof Date) {
    return value.getTime();
  }

  return undefined;
};

const normalizeTask = (input: unknown): StaffTask | null => {
  if (!input || typeof input !== 'object') {
    return null;
  }

  const raw = input as {
    _id?: string;
    id?: string;
    title?: string;
    name?: string;
    body?: string;
    description?: string;
    completed?: boolean;
    status?: string;
    contactId?: string;
    contact_id?: string;
    assignedTo?: string[];
    assigned_to?: string[];
    userId?: string;
    user_id?: string;
    dueDate?: unknown;
    due_date?: unknown;
    dueAt?: unknown;
    createdAt?: unknown;
    created_at?: unknown;
    updatedAt?: unknown;
    updated_at?: unknown;
  };

  const id = raw._id ?? raw.id;
  if (!id) {
    return null;
  }

  const titleSource = raw.title ?? raw.name ?? raw.body;
  const title = typeof titleSource === 'string' && titleSource.trim() ? titleSource.trim() : 'Task';

  const descriptionSource = raw.description ?? raw.body;
  const description = typeof descriptionSource === 'string' && descriptionSource.trim() ? descriptionSource.trim() : undefined;

  const status = typeof raw.status === 'string' ? raw.status.toLowerCase() : undefined;
  const completed = typeof raw.completed === 'boolean'
    ? raw.completed
    : status === 'completed' || status === 'complete' || status === 'done';

  const contactId = typeof raw.contactId === 'string'
    ? raw.contactId
    : typeof raw.contact_id === 'string'
      ? raw.contact_id
      : undefined;

  const assignedTo = Array.isArray(raw.assignedTo)
    ? raw.assignedTo
    : Array.isArray(raw.assigned_to)
      ? raw.assigned_to
      : raw.userId
        ? [raw.userId]
        : raw.user_id
          ? [raw.user_id]
          : undefined;

  const dueDate = toTimestamp(raw.dueDate ?? raw.due_date ?? raw.dueAt);
  const createdAt = toTimestamp(raw.createdAt ?? raw.created_at);
  const updatedAt = toTimestamp(raw.updatedAt ?? raw.updated_at);

  return {
    id,
    _id: id,
    title,
    description,
    body: description,
    completed,
    contactId,
    assignedTo,
    dueDate,
    createdAt,
    updatedAt,
    raw: input
  };
};

/**
 * Get the User ID of the authenticated user
 */
export const getUserId = (): string | null => {
  const tokens = getTokens();
  return tokens ? tokens.userId : null;
};

/**
 * Get all calendars for the authenticated location
 */
export const getCalendars = async () => {
  const locationId = getLocationId();
  
  if (!locationId) {
    throw new Error('Location ID not found. Please log in again.');
  }
  
  try {
    const axiosInstance = getAuthenticatedAxios();
    
    const response = await axiosInstance.get(`/calendars/`, {
      params: {
        locationId: locationId,
        showDrafted: true
      }
    });
    
    return response.data;
  } catch (error) {
    console.error('Error fetching calendars:', error);
    throw error;
  }
};

/**
 * Get all calendar groups for the authenticated location
 */
export const getCalendarGroups = async () => {
  const locationId = getLocationId();
  
  if (!locationId) {
    throw new Error('Location ID not found. Please log in again.');
  }
  
  try {
    const axiosInstance = getAuthenticatedAxios();
    
    const response = await axiosInstance.get(`/calendars/groups`, {
      params: {
        locationId: locationId
      }
    });
    
    return response.data;
  } catch (error) {
    console.error('Error fetching calendar groups:', error);
    throw error;
  }
};

/**
 * Get events for all calendars in the location (admin view)
 */
export const getAllLocationEvents = async (startDate: Date, endDate: Date): Promise<any> => {
  const locationId = getLocationId();

  if (!locationId) {
    throw new Error('Location ID not found. Please log in again.');
  }

  try {
    const axiosInstance = getAuthenticatedAxios();

    // Convert dates to timestamps in milliseconds
    const startTime = startDate.getTime();
    const endTime = endDate.getTime();

    // Get all calendars first to fetch events from each
    const calendarsResponse = await getCalendars();
    const calendars = Array.isArray(calendarsResponse?.calendars)
      ? calendarsResponse.calendars
      : Array.isArray(calendarsResponse)
        ? calendarsResponse
        : [];

    if (calendars.length === 0) {
      return { events: [] };
    }

    const results = await Promise.allSettled(
      calendars.map(async (calendar: any) => {
        const params = {
          locationId: locationId,
          calendarId: calendar.id,
          startTime: startTime,
          endTime: endTime
        };

        const response = await axiosInstance.get(`/calendars/events`, { params });
        const payload = toEventsPayload(response.data);

        return payload.events.map((event: any) => ({
          ...event,
          calendarName: calendar.name,
          calendarColor: calendar.eventColor || '#039be5'
        }));
      })
    );

    const allEvents = results.reduce((acc: any[], result, index) => {
      if (result.status === 'fulfilled') {
        acc.push(...result.value);
      } else {
        const calendar = calendars[index];
        console.warn(`Error fetching events for calendar ${calendar?.id}:`, result.reason);
      }
      return acc;
    }, [] as any[]);

    return { events: allEvents };
  } catch (error) {
    console.error('Error fetching all location events:', error);
    throw error;
  }
};

/**
 * Get events for a specific calendar
 */
export const getCalendarEvents = async (
  calendarId: string, 
  startDate: Date, 
  endDate: Date
): Promise<any> => {
  const locationId = getLocationId();
  
  if (!locationId) {
    throw new Error('Location ID not found. Please log in again.');
  }
  
  try {
    const axiosInstance = getAuthenticatedAxios();
    
    const params = {
      locationId: locationId,
      calendarId: calendarId,
      startTime: startDate.getTime(),
      endTime: endDate.getTime()
    };
    
    const response = await axiosInstance.get(`/calendars/events`, { params });

    return toEventsPayload(response.data);
  } catch (error) {
    console.error('Error fetching calendar events:', error);
    throw error;
  }
};
/**
 * Get calendar metadata by ID.
 * Docs: https://marketplace.gohighlevel.com/docs/ghl/calendars/calendars#get-calendar
 */
export const getCalendarById = async (calendarId: string): Promise<Record<string, unknown>> => {
  const locationId = getLocationId();

  if (!locationId) {
    throw new Error('Location ID not found. Please log in again.');
  }

  try {
    const axiosInstance = getAuthenticatedAxios();

    const response = await axiosInstance.get(`/calendars/${calendarId}`, {
      params: { locationId }
    });

    const raw = response.data as unknown;
    const calendar =
      raw && typeof raw === 'object' && 'calendar' in raw
        ? (raw as { calendar?: Record<string, unknown> }).calendar
        : raw;

    if (!calendar || typeof calendar !== 'object') {
      throw new Error(`Calendar ${calendarId} not found.`);
    }

    return calendar as Record<string, unknown>;
  } catch (error) {
    console.error(`Error fetching calendar ${calendarId}:`, error);
    throw error;
  }
};

/**
 * Get events for a specific group
 */
export const getGroupEvents = async (
  groupId: string, 
  startDate: Date, 
  endDate: Date
): Promise<any> => {
  const locationId = getLocationId();
  
  if (!locationId) {
    throw new Error('Location ID not found. Please log in again.');
  }
  
  try {
    const axiosInstance = getAuthenticatedAxios();
    
    const params = {
      locationId: locationId,
      groupId: groupId,
      startTime: startDate.getTime(),
      endTime: endDate.getTime()
    };
    
    const response = await axiosInstance.get(`/calendars/events`, { params });

    return toEventsPayload(response.data);
  } catch (error) {
    console.error('Error fetching group events:', error);
    throw error;
  }
};

/**
 * Get events for the current user only
 */
export const getUserEvents = async (startDate: Date, endDate: Date): Promise<any> => {
  const locationId = getLocationId();
  const userId = getUserId();
  
  if (!locationId) {
    throw new Error('Location ID not found. Please log in again.');
  }
  
  if (!userId) {
    throw new Error('User ID not found. Please log in again.');
  }
  
  try {
    const axiosInstance = getAuthenticatedAxios();
    
    const params = {
      locationId: locationId,
      userId: userId,
      startTime: startDate.getTime(),
      endTime: endDate.getTime()
    };
    
    const response = await axiosInstance.get(`/calendars/events`, { params });

    return toEventsPayload(response.data);
  } catch (error) {
    console.error('Error fetching user events:', error);
    throw error;
  }
};

/**
 * Get events for the current day
 * @param calendarId Optional ID to filter by specific calendar
 */
export const getTodayEvents = async (calendarId?: string) => {
  const locationId = getLocationId();
  
  if (!locationId) {
    throw new Error('Location ID not found. Please log in again.');
  }
  
  try {
    const axiosInstance = getAuthenticatedAxios();
    const today = new Date();
    const userId = getUserId();
    
    // Create timestamps for start and end of day (in milliseconds)
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 0, 0, 0).getTime();
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59).getTime();
    
    // Prepare query parameters with exact API parameter names
    const params: any = {
      locationId: locationId,
      startTime: startOfDay,
      endTime: endOfDay
    };
    
    // Add calendarId or userId based on selection
    if (calendarId) {
      params.calendarId = calendarId;
    } else if (userId) {
      params.userId = userId;
    } else {
      // Handle case where neither calendarId nor userId is available (though userId should be after login)
      throw new Error('Cannot fetch events without a calendarId or userId.');
    }
    
    const response = await axiosInstance.get(`/calendars/events`, { params });

    return toEventsPayload(response.data);
  } catch (error) {
    console.error('Error fetching events:', error);
    throw error;
  }
};

// Get events for a specific date range
export const getEventsForDateRange = async (
  startDate: Date, 
  endDate: Date, 
  calendarId?: string
): Promise<any> => {
  try {
    const axiosInstance = getAuthenticatedAxios();
    const locationId = getLocationId();
    const userId = getUserId();
    
    if (!locationId) {
      throw new Error('Location ID not found. Please log in again.');
    }
    
    // Convert dates to timestamps in milliseconds
    const startTime = startDate.getTime();
    const endTime = endDate.getTime();
    
    // Prepare query parameters
    const params: any = {
      locationId: locationId,
      startTime: startTime,
      endTime: endTime
    };
    
    // Add calendarId or userId based on selection
    if (calendarId) {
      params.calendarId = calendarId;
    } else if (userId) {
      params.userId = userId;
    } else {
      // Handle case where neither calendarId nor userId is available
      throw new Error('Cannot fetch events without a calendarId or userId.');
    }
    
    const response = await axiosInstance.get(`/calendars/events`, { params });

    return toEventsPayload(response.data);
  } catch (error) {
    console.error('Error fetching events for date range:', error);
    throw error;
  }
};

// Get contact details (for appointment attendees)
export const getContact = async (contactId: string): Promise<any> => {
  try {
    const axiosInstance = getAuthenticatedAxios();
    const locationId = getLocationId();
    
    if (!locationId) {
      throw new Error('Location ID not found. Please log in again.');
    }
    
    const response = await axiosInstance.get(`/contacts/${contactId}`, {
      params: {
        locationId: locationId
      }
    });
    
    return response.data;
  } catch (error) {
    console.error('Error fetching contact details:', error);
    throw error;
  }
};

// Get location details
export const getLocation = async (): Promise<any> => {
  try {
    const axiosInstance = getAuthenticatedAxios();
    const locationId = getLocationId();
    
    if (!locationId) {
      throw new Error('Location ID not found. Please log in again.');
    }
    
    const response = await axiosInstance.get(`/locations/${locationId}`);
    
    return response.data;
  } catch (error) {
    console.error('Error fetching location details:', error);
    throw error;
  }
};

// Get contact notes
export const getContactNotes = async (contactId: string): Promise<ContactNote[]> => {
  try {
    const axiosInstance = getAuthenticatedAxios();
    const locationId = getLocationId();

    if (!locationId) {
      throw new Error('Location ID not found. Please log in again.');
    }

    const response = await axiosInstance.get(`/contacts/${contactId}/notes`, {
      params: {
        locationId: locationId
      }
    });

    const notes = Array.isArray(response.data?.notes)
      ? response.data.notes
      : Array.isArray(response.data)
        ? response.data
        : [];

    return notes
      .map((note: unknown) => normalizeNote(note))
      .filter((note): note is ContactNote => Boolean(note));
  } catch (error) {
    console.error('Error fetching contact notes:', error);
    throw error;
  }
};

// Create a new contact note
export const createContactNote = async (contactId: string, noteText: string): Promise<ContactNote> => {
  try {
    const axiosInstance = getAuthenticatedAxios();
    const locationId = getLocationId();
    let userId = getUserId();

    if (!userId && typeof window !== 'undefined') {
      try {
        const currentUser = localStorage.getItem('staff_user');
        userId = currentUser ? JSON.parse(currentUser).id ?? null : null;
      } catch (error) {
        console.warn('Failed to parse stored staff user for note creation', error);
      }
    }

    if (!locationId) {
      throw new Error('Location ID not found. Please log in again.');
    }

    const response = await axiosInstance.post(
      `/contacts/${contactId}/notes`,
      {
        note: noteText,
        body: noteText,
        userId: userId ?? undefined
      },
      {
        params: {
          locationId: locationId
        }
      }
    );

    const normalized = normalizeNote(response.data?.note ?? response.data);
    if (!normalized) {
      throw new Error('Failed to normalize created note.');
    }

    return normalized;
  } catch (error) {
    console.error('Error creating contact note:', error);
    throw error;
  }
};

export const deleteContactNote = async (contactId: string, noteId: string): Promise<void> => {
  const axiosInstance = getAuthenticatedAxios();
  const locationId = getLocationId();

  if (!locationId) {
    throw new Error('Location ID not found. Please log in again.');
  }

  await axiosInstance.delete(`/contacts/${contactId}/notes/${noteId}`, {
    params: { locationId }
  });
};

// Get pet details from a contact
export const getPetDetailsFromContact = async (contactId: string, eventId?: string): Promise<any> => {
  try {
    const axiosInstance = getAuthenticatedAxios();
    const locationId = getLocationId();
    
    if (!locationId) {
      throw new Error('Location ID not found. Please log in again.');
    }
    
    // Get the full contact details first
    const contactResponse = await axiosInstance.get(`/contacts/${contactId}`, {
      params: {
        locationId: locationId
      }
    });
    
    // Extract pet information from customFields
    const contact = contactResponse.data.contact;
    if (!contact || !contact.customFields) {
      return { pets: [] };
    }
    
    // Map to define which custom fields contain pet data
    const PET_FIELD_IDS = {
      PETS: {
        PET1: 'ToRIeEC5EXnSBfOoycTJ',
        PET2: 'gKZLT2qjZtGBW4LRhO7G',
        PET3: 'O1t4vOJAUSsefNNNwNYy',
        PET4: 'IddF3TASSfsmEc2KNxKA',
        PET5: 'Ig8pqf0E9PYy7wje8NVA',
        PET6: 'dHMc70ZGST6dJfMtPIBr'
      }
    };
    
    // Field IDs for booking-specific pet data
    const BOOKING_PET_FIELD_ID = "jq0qMcSeWT2LZuZ7e7Ip";
    const PET_NAME_FOR_APPT_FIELD_ID = "GI4nj1RRMBdAI3nI2kaw";
    const APPT_SPECIFIC_NOTES_FIELD_ID = "ca3c34f4-7737-4c59-8c16-f393ff5161a3";  // Notes field ID in booking pet
    
    // Look for event-specific notes if we have an eventId
    let eventSpecificNotes = "";
    if (eventId) {
      try {
        const eventResponse = await axiosInstance.get(`/calendars/events/${eventId}`, {
          params: {
            locationId: locationId
          }
        });
        
        if (eventResponse.data && eventResponse.data.notes) {
          eventSpecificNotes = eventResponse.data.notes;
        }
      } catch (eventError) {
        console.error('Error fetching event details:', eventError);
        // Continue processing even if event fetch fails
      }
    }
    
    // Extract pets from custom fields
    const pets: Pet[] = [];
    
    // Check for currently booked pet
    const bookedPetField = contact.customFields.find((field: CustomFieldValue) => field.id === BOOKING_PET_FIELD_ID);
    const petNameField = contact.customFields.find((field: CustomFieldValue) => field.id === PET_NAME_FOR_APPT_FIELD_ID);
    
    let currentlyBookedPet: {
      name: string;
      breed: string;
      size: string;
      hairLength: string;
      hairThickness: string;
      immunizations: string;
      time: string;
      notes: string;
      bookingNotes: string;
      eventNotes: string;
      isCurrentlyBooked: boolean;
    } | null = null;
    if (bookedPetField && bookedPetField.value) {
      // Extract booking-specific notes
      const bookingNotes = bookedPetField.value[APPT_SPECIFIC_NOTES_FIELD_ID] || "";
      
      currentlyBookedPet = {
        name: bookedPetField.value["b113dd57-7392-4441-b850-2b35a36121ea"] || 
              (petNameField ? petNameField.value : "Unknown"),
        breed: bookedPetField.value["3b0c9a7a-656a-4350-b181-d36a24943f27"] || "",
        size: bookedPetField.value["5004124f-943f-4f70-9920-e959e528e00d"] || "",
        hairLength: bookedPetField.value["6ead0c3d-98a3-4120-b2e8-eea55d180a55"] || "",
        hairThickness: bookedPetField.value["0a1082fd-e622-4d09-b229-cdbf329c2cd1"] || "",
        immunizations: bookedPetField.value["7afbbe00-ea04-43b5-8a58-94bc5e40bf06"] || "",
        time: bookedPetField.value["9e230a50-e4e9-4c82-9f0f-c8d4d6483097"] || "",
        notes: bookedPetField.value[APPT_SPECIFIC_NOTES_FIELD_ID] || "",
        bookingNotes: bookingNotes,
        eventNotes: eventSpecificNotes,
        isCurrentlyBooked: true
      };
      pets.push(currentlyBookedPet);
    }
    
    // Process standard pet slots
    Object.values(PET_FIELD_IDS.PETS).forEach(petFieldId => {
      const petField = contact.customFields.find((field: CustomFieldValue) => field.id === petFieldId);
      if (petField && petField.value) {
        // Lookup the field mappings for this pet slot
        const PET_FIELD_MAPPINGS = {
          [PET_FIELD_IDS.PETS.PET1]: {
            name: '43801689-bf30-4188-9266-0ab7f1c41c55',
            breed: '9ace90cb-4a8f-4224-8e1e-cb58960ac952',
            size: 'e3077365-ee6b-4c0a-a864-5b8bfca2825b',
            hairLength: '513707a8-b069-4453-8858-eb659f2efbb2',
            hairThickness: '1c58bd3c-2d6a-4e7c-8fa1-5a8f41ca4a7e',
            immunizations: 'd4ea24eb-8477-43ae-b3e9-914af8b093ae',
            time: 'a767a989-0c39-40f8-855f-ad32960a005e',
            notes: '33f3bb14-f9d3-4ad8-b31b-b60c21c4bfe0'
          },
          [PET_FIELD_IDS.PETS.PET2]: {
            name: 'ac0eff70-5751-4a06-a1e1-f5af3744b457',
            breed: '393e2cea-be28-4691-a240-dc35952e600d',
            size: 'f721c268-620a-4c10-a781-fadecaadd198',
            hairLength: '6bd3cb29-1aac-4740-8958-95e00ef2923b',
            hairThickness: 'bb4b14f7-c598-463e-82b2-cc0275ac51f7',
            immunizations: '1213a773-84e6-4abc-bdc6-892bdb035f0d',
            time: '3a7ba591-9358-4ba8-9173-536391b538b2',
            notes: 'bf211673-27ce-443e-a9de-b633553caf76'
          }
        };
        
        const fieldMapping = PET_FIELD_MAPPINGS[petFieldId] || {};
        
        // Skip if we don't have the field mapping
        if (!fieldMapping || !Object.keys(fieldMapping).length) {
          return;
        }
        
        // Extract pet data using the field mapping
        const petName = petField.value[fieldMapping.name];
        
        // Skip empty pet slots
        if (!petName || petName === 'N/A' || petName === '') {
          return;
        }
        
        // Create pet object
        const pet = {
          name: petName,
          breed: petField.value[fieldMapping.breed] || '',
          size: petField.value[fieldMapping.size] || '',
          hairLength: petField.value[fieldMapping.hairLength] || '',
          hairThickness: petField.value[fieldMapping.hairThickness] || '',
          immunizations: petField.value[fieldMapping.immunizations] || '',
          time: petField.value[fieldMapping.time] || '',
          notes: petField.value[fieldMapping.notes] || '',
          bookingNotes: '', // Not applicable for non-booked pets
          eventNotes: currentlyBookedPet && currentlyBookedPet.name === petName ? eventSpecificNotes : '',
          isCurrentlyBooked: false
        };
        
        // Check if this is the same as the currently booked pet
        if (currentlyBookedPet && currentlyBookedPet.name === pet.name) {
          // Skip as we already added it
          return;
        }
        
        pets.push(pet);
      }
    });
    
    return { 
      contact,
      pets,
      eventNotes: eventSpecificNotes
    };
  } catch (error) {
    console.error('Error fetching pet details:', error);
    throw error;
  }
};

/**
 * Send an SMS message to a contact
 * @param contactId ID of the contact
 * @param message Text message to send
 */
export const sendSmsToContact = async (contactId: string, message: string): Promise<any> => {
  try {
    const axiosInstance = getAuthenticatedAxios();
    const locationId = getLocationId();
    
    if (!locationId) {
      throw new Error('Location ID not found. Please log in again.');
    }
    
    const response = await axiosInstance.post('/conversations/messages', {
      type: 'SMS',
      contactId: contactId,
      message: message
    });
    
    return response.data;
  } catch (error) {
    console.error('Error sending SMS message:', error);
    throw error;
  }
};

/**
 * Send an email to a contact
 * @param contactId ID of the contact
 * @param subject Email subject
 * @param htmlContent HTML content of the email
 * @param emailFrom Optional sender email address
 * @param emailCc Optional array of CC recipients
 * @param emailBcc Optional array of BCC recipients
 */
export const sendEmailToContact = async (
  contactId: string, 
  subject: string, 
  htmlContent: string,
  emailFrom?: string,
  emailCc?: string[],
  emailBcc?: string[]
): Promise<any> => {
  try {
    const axiosInstance = getAuthenticatedAxios();
    const locationId = getLocationId();
    
    if (!locationId) {
      throw new Error('Location ID not found. Please log in again.');
    }
    
    const payload: any = {
      type: 'Email',
      contactId: contactId,
      subject: subject,
      html: htmlContent
    };
    
    // Add optional parameters if provided
    if (emailFrom) payload.emailFrom = emailFrom;
    if (emailCc && emailCc.length > 0) payload.emailCc = emailCc;
    if (emailBcc && emailBcc.length > 0) payload.emailBcc = emailBcc;
    
    const response = await axiosInstance.post('/conversations/messages', payload);
    
    return response.data;
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
};

export const getTasks = async (options: TaskSearchOptions = {}): Promise<StaffTask[]> => {
  const axiosInstance = getAuthenticatedAxios();
  const locationId = getLocationId();
  const userId = getUserId();

  if (!locationId) {
    throw new Error('Location ID not found. Please log in again.');
  }

  const body: Record<string, unknown> = {
    limit: options.limit ?? 50,
    skip: 0
  };

  if (typeof options.completed === 'boolean') {
    body.completed = options.completed;
  } else {
    body.completed = false;
  }

  if (options.contactId) {
    body.contactId = options.contactId;
  }

  const assignedTo = options.assignedTo ?? (userId ? [userId] : undefined);
  if (assignedTo && assignedTo.length > 0) {
    body.assignedTo = assignedTo;
  }

  try {
    const response = await axiosInstance.post(
      `/locations/${locationId}/tasks/search`,
      body
    );

    const rawTasks = Array.isArray(response.data?.tasks)
      ? response.data.tasks
      : Array.isArray(response.data)
        ? response.data
        : [];

    return rawTasks
      .map((task: unknown) => normalizeTask(task))
      .filter((task): task is StaffTask => Boolean(task));
  } catch (error) {
    console.error('Error fetching tasks:', error);
    throw error;
  }
};

/**
 * Update the completed status of a task
 * @param contactId ID of the contact associated with the task
 * @param taskId ID of the task to update
 * @param completed Boolean status (true for complete, false for incomplete)
 */
export const updateTaskCompletedStatus = async (contactId: string, taskId: string, completed: boolean): Promise<StaffTask> => {
  const axiosInstance = getAuthenticatedAxios();

  if (!contactId) {
    throw new Error('Contact ID is required to update task status.');
  }
  if (!taskId) {
    throw new Error('Task ID is required to update task status.');
  }

  try {
    const response = await axiosInstance.put(
      `/contacts/${contactId}/tasks/${taskId}/completed`,
      { completed: completed }
    );

    const normalized = normalizeTask(response.data?.task ?? response.data);
    if (!normalized) {
      throw new Error(`Failed to normalize updated task ${taskId}.`);
    }

    return normalized;
  } catch (error) {
    console.error(`Error updating task ${taskId} status:`, error);
    throw error;
  }
};

export interface CreateContactTaskInput {
  title: string;
  description?: string;
  dueDate?: Date | string | number;
  assignedTo?: string[];
}

const sanitizeTaskPayload = (payload: Record<string, unknown>) => {
  Object.keys(payload).forEach((key) => {
    if (payload[key] === undefined || payload[key] === null || payload[key] === '') {
      delete payload[key];
    }
  });
  return payload;
};

export const createContactTask = async (contactId: string, input: CreateContactTaskInput): Promise<StaffTask> => {
  const axiosInstance = getAuthenticatedAxios();
  const locationId = getLocationId();
  const userId = getUserId();

  if (!locationId) {
    throw new Error('Location ID not found. Please log in again.');
  }

  if (!contactId) {
    throw new Error('Contact ID is required to create a task.');
  }

  const dueDateValue = input.dueDate
    ? toTimestamp(input.dueDate) ?? toTimestamp(new Date(input.dueDate))
    : undefined;

  const assignedTo = input.assignedTo ?? (userId ? [userId] : undefined);

  const payload = sanitizeTaskPayload({
    title: input.title,
    name: input.title,
    body: input.description,
    description: input.description,
    dueDate: dueDateValue,
    assignedTo
  });

  try {
    const response = await axiosInstance.post(
      `/contacts/${contactId}/tasks`,
      payload,
      {
        params: { locationId }
      }
    );

    const normalized = normalizeTask(response.data?.task ?? response.data);
    if (!normalized) {
      throw new Error('Failed to normalize created task.');
    }

    return normalized;
  } catch (error) {
    console.error('Error creating contact task:', error);
    throw error;
  }
};

export const getContactTasks = async (contactId: string, options?: { completed?: boolean }): Promise<StaffTask[]> => {
  if (!contactId) {
    throw new Error('Contact ID is required to fetch contact tasks.');
  }

  return getTasks({
    contactId,
    completed: options?.completed ?? false
  });
};

const extractPetIdFromRelation = (relation: unknown): string | null => {
  if (!relation || typeof relation !== 'object') {
    return null;
  }

  const rel = relation as {
    firstObjectKey?: string;
    secondObjectKey?: string;
    firstRecordId?: string;
    secondRecordId?: string;
  };

  if (rel.firstObjectKey?.startsWith('custom_objects.')) {
    return rel.firstRecordId ?? null;
  }

  if (rel.secondObjectKey?.startsWith('custom_objects.')) {
    return rel.secondRecordId ?? null;
  }

  return null;
};

export const getContactPetAssociations = async (
  contactId: string,
  options: { locationId: string; associationId?: string }
): Promise<string[]> => {
  const axiosInstance = getAuthenticatedAxios();

  const { locationId, associationId } = options;
  const associationIds = associationId ?? CONTACT_PET_ASSOCIATION_ID;

  const response = await axiosInstance.get(`/associations/relations/${contactId}`, {
    params: {
      locationId,
      associationIds
    }
  });

  const relations = Array.isArray(response.data?.relations)
    ? response.data.relations
    : Array.isArray(response.data)
      ? response.data
      : [];

  return relations
    .map((relation: unknown) => extractPetIdFromRelation(relation))
    .filter((id): id is string => Boolean(id));
};

interface PetRecord {
  id: string;
  properties?: Record<string, unknown>;
}

const fetchPetRecord = async (petId: string): Promise<PetRecord | null> => {
  const axiosInstance = getAuthenticatedAxios();
  const locationId = getLocationId();

  if (!locationId) {
    throw new Error('Location ID not found. Please log in again.');
  }

  const response = await axiosInstance.get(`/objects/custom_objects.pets/records/${petId}`, {
    params: { locationId }
  });

  const record = response.data?.record;
  if (!record || typeof record !== 'object') {
    return null;
  }

  return record as PetRecord;
};

const normalizePet = (record: PetRecord): Pet => {
  const properties = record.properties ?? {};
  const nameValue = properties.name;
  const breedValue = properties.breed;
  const notesValue = properties.notes ?? properties.additionalNotes;

  const flags = Object.entries(properties)
    .filter(([key, value]) => {
      if (key === 'name' || key === 'breed' || key === 'notes' || key === 'additionalNotes') {
        return false;
      }

      if (typeof value === 'boolean') {
        return value;
      }

      if (typeof value === 'string') {
        const normalized = value.toLowerCase();
        return normalized === 'yes' || normalized === 'true';
      }

      return false;
    })
    .map(([key]) => key);

  return {
    id: record.id,
    name: typeof nameValue === 'string' && nameValue.trim() ? nameValue : 'Pet',
    breed: typeof breedValue === 'string' ? breedValue : undefined,
    notes: typeof notesValue === 'string' ? notesValue : undefined,
    flags: flags.length > 0 ? flags : undefined
  };
};

export const getPetRecord = async (petId: string): Promise<Pet> => {
  const record = await fetchPetRecord(petId);
  if (!record) {
    throw new Error(`Pet record ${petId} not found.`);
  }

  return normalizePet(record);
};

export const getPetsForContact = async (contactId: string): Promise<PetRecord[]> => {
  const locationId = getLocationId();
  if (!locationId) {
    throw new Error('Location ID not found. Please log in again.');
  }

  const petIds = await getContactPetAssociations(contactId, { locationId });
  if (petIds.length === 0) {
    return [];
  }

  const records = await Promise.all(petIds.map((id) => fetchPetRecord(id)));
  return records.filter((record): record is PetRecord => Boolean(record));
};


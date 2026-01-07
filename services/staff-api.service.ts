import api from './http';
import { getLocationId, getTokens } from './oauth.service';
import { CustomFieldValue } from '@/types/api.types';
import config from '@/config';
import { isFeatureEnabled } from '@/config/featureFlags';
import { mockAppointments, getMockPetsForAppointment, getMockContact } from '@/utils/mockData';

export interface Calendar {
  id: string;
  name: string;
  eventColor?: string;
  [key: string]: unknown;
}

export type Pet = {
  id: string;
  name: string;
  breed?: string;
  size?: PetRecordData['size'];
  hairLength?: PetRecordData['hairLength'];
  hairThickness?: PetRecordData['hairThickness'];
  time?: string; // Calculated grooming time (1, 2, or 3 hours)
  expectedGroomingTime?: string; // Raw/legacy expected grooming time value (may differ from `time`)
  profilePicture?: string; // URL or media file ID (depends on org schema)
  mostRecentYardAssignment?: string;
  mostRecentRunAssignment?: string;
  trainingSessionBalance?: string;
  trainingActive?: boolean;
  flags?: string[];
  notes?: string;
  rawProperties?: Record<string, unknown>;
  // Safety flags and management fields
  biteHistory?: boolean;
  dogAggressive?: boolean;
  privatePlayRequired?: boolean;
  vaccineReviewStatus?: 'Not Submitted' | 'Pending Review' | 'Approved' | 'Rejected' | 'Expired';
  waiversComplete?: boolean;
  staffSafetyNotes?: string;
  roomTierAssigned?: 'Standard' | 'Suite' | 'Deluxe Suite' | 'KK';
  trainingTier?: 'Unassigned' | 'Beginner' | 'Intermediate' | 'Advanced';
  orientationCompleted?: boolean;
  consultationCompleted?: boolean;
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

// CONTACT_PET_ASSOCIATION_ID is now loaded from config

// Vaccine custom object key (env override + safe fallback list)
const LEGACY_VACCINE_OBJECT_KEY = 'custom_objects.vaccine_records';
const CONFIGURED_VACCINE_OBJECT_KEY = ((import.meta as any)?.env?.VITE_GHL_VACCINE_OBJECT_KEY as string | undefined) || '';
const VACCINE_OBJECT_KEYS = [
  CONFIGURED_VACCINE_OBJECT_KEY || LEGACY_VACCINE_OBJECT_KEY,
  LEGACY_VACCINE_OBJECT_KEY,
].filter(Boolean) as string[];
const VACCINE_FIELD_PREFIXES = [
  CONFIGURED_VACCINE_OBJECT_KEY || LEGACY_VACCINE_OBJECT_KEY,
  LEGACY_VACCINE_OBJECT_KEY,
].filter(Boolean) as string[];

const getVaccineProperty = (properties: Record<string, unknown>, key: string) => {
  if (key in properties) return properties[key];
  for (const prefix of VACCINE_FIELD_PREFIXES) {
    const qualified = `${prefix}.${key}`;
    if (qualified in properties) return properties[qualified];
  }
  return undefined;
};

const getVaccineRecordAnyKey = async (
  axiosInstance: ReturnType<typeof getAuthenticatedAxios>,
  vaccineId: string,
  resolvedLocationId: string,
) => {
  for (const objectKey of VACCINE_OBJECT_KEYS) {
    try {
      return await axiosInstance.get(`/objects/${objectKey}/records/${vaccineId}`, {
        params: { locationId: resolvedLocationId },
      });
    } catch (err: any) {
      const status = err?.response?.status;
      if (status === 404 || status === 422) continue;
      throw err;
    }
  }
  return null;
};

const getVaccineRecordsListAnyKey = async (
  axiosInstance: ReturnType<typeof getAuthenticatedAxios>,
  resolvedLocationId: string,
  page: number,
  pageLimit: number,
) => {
  for (const objectKey of VACCINE_OBJECT_KEYS) {
    try {
      return await axiosInstance.get(`/objects/${objectKey}/records`, {
        params: { locationId: resolvedLocationId, page, pageLimit },
      });
    } catch (err: any) {
      const status = err?.response?.status;
      if (status === 404 || status === 422 || status === 405) continue;
      throw err;
    }
  }
  return null;
};

const postVaccineSearchAnyKey = async (
  axiosInstance: ReturnType<typeof getAuthenticatedAxios>,
  body: Record<string, unknown>,
  options: { includeEmptyCursor?: boolean } = {},
) => {
  for (const objectKey of VACCINE_OBJECT_KEYS) {
    try {
      return await axiosInstance.post(`/objects/${objectKey}/records/search`, body);
    } catch (err: any) {
      const status = err?.response?.status;
      // Backward-compat: some tenants require searchAfter even on the first request.
      if (options.includeEmptyCursor && status === 400) {
        return await axiosInstance.post(`/objects/${objectKey}/records/search`, {
          ...body,
          searchAfter: [],
        });
      }
      if (status === 404 || status === 422) continue;
      throw err;
    }
  }
  return null;
};

const putVaccineRecordAnyKey = async (
  axiosInstance: ReturnType<typeof getAuthenticatedAxios>,
  vaccineRecordId: string,
  body: Record<string, unknown>,
  resolvedLocationId: string,
) => {
  for (const objectKey of VACCINE_OBJECT_KEYS) {
    try {
      return await axiosInstance.put(`/objects/${objectKey}/records/${vaccineRecordId}`, body, {
        params: { locationId: resolvedLocationId },
      });
    } catch (err: any) {
      const status = err?.response?.status;
      if (status === 404 || status === 422) continue;
      throw err;
    }
  }
  return null;
};

const postVaccineRecordAnyKey = async (
  axiosInstance: ReturnType<typeof getAuthenticatedAxios>,
  body: Record<string, unknown>,
) => {
  for (const objectKey of VACCINE_OBJECT_KEYS) {
    try {
      return await axiosInstance.post(`/objects/${objectKey}/records`, body);
    } catch (err: any) {
      const status = err?.response?.status;
      if (status === 404 || status === 422) continue;
      throw err;
    }
  }
  return null;
};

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
  // ⚠️ TEMPORARY: Mock data for UI development - REMOVE when real API is ready
  if (isFeatureEnabled('enableMockData')) {
    console.warn('⚠️ Using MOCK DATA for getCalendars - This is temporary for UI development');
    return {
      calendars: [
        {
          id: 'mock-calendar-grooming',
          name: 'Grooming Services',
          eventColor: '#FF6B6B'
        },
        {
          id: 'mock-calendar-boarding',
          name: 'Lodging/Boarding Services',
          eventColor: '#4ECDC4'
        },
        {
          id: 'mock-calendar-daycare',
          name: 'Daycare Services',
          eventColor: '#95E1D3'
        },
        {
          id: 'mock-calendar-training',
          name: 'Training Services',
          eventColor: '#F38181'
        },
        {
          id: 'GmhrXLC9VYsmFNLXWg1x',
          name: 'North Wing',
          eventColor: '#FF9800'
        },
        {
          id: 'Mio0TwZKlZRwXEQIJ1FC',
          name: 'Central Wing',
          eventColor: '#00BCD4'
        },
        {
          id: 'RPGNTsMRo8yJpuALjPOM',
          name: 'South Wing',
          eventColor: '#9C27B0'
        }
      ]
    };
  }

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
  // ⚠️ TEMPORARY: Mock data for UI development - REMOVE when real API is ready
  if (isFeatureEnabled('enableMockData')) {
    console.warn('⚠️ Using MOCK DATA for getCalendarGroups - This is temporary for UI development');
    return {
      groups: []
    };
  }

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
  // ⚠️ TEMPORARY: Mock data for UI development - REMOVE when real API is ready
  if (isFeatureEnabled('enableMockData')) {
    console.warn('⚠️ Using MOCK DATA for getAllLocationEvents - This is temporary for UI development');
    const startTime = startDate.getTime();
    const endTime = endDate.getTime();
    
    // Filter mock appointments by date range
    const filteredEvents = mockAppointments.filter(event => {
      return event.startTime >= startTime && event.startTime <= endTime;
    });
    
    return { events: filteredEvents };
  }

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
  // ⚠️ TEMPORARY: Mock data for UI development - REMOVE when real API is ready
  if (isFeatureEnabled('enableMockData')) {
    console.warn('⚠️ Using MOCK DATA for getCalendarEvents - This is temporary for UI development');
    const startTime = startDate.getTime();
    const endTime = endDate.getTime();
    
    // Filter mock appointments by date range and calendar ID
    const filteredEvents = mockAppointments.filter(event => {
      const matchesDate = event.startTime >= startTime && event.startTime <= endTime;
      const matchesCalendar = !calendarId || event.calendarId === calendarId;
      return matchesDate && matchesCalendar;
    });
    
    return { events: filteredEvents };
  }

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
  // ⚠️ TEMPORARY: Mock data for UI development - REMOVE when real API is ready
  if (isFeatureEnabled('enableMockData')) {
    console.warn('⚠️ Using MOCK DATA for getCalendarById - This is temporary for UI development');
    
    // Return mock calendar data with capacity
    const mockCalendar: Record<string, unknown> = {
      id: calendarId,
      name: calendarId.includes('north') ? 'North Wing' : 
            calendarId.includes('central') ? 'Central Wing' : 
            calendarId.includes('south') ? 'South Wing' : 
            'Boarding Calendar',
      capacity: 10, // Default capacity
      eventColor: calendarId.includes('north') ? '#FF9800' : 
                  calendarId.includes('central') ? '#00BCD4' : 
                  calendarId.includes('south') ? '#9C27B0' : '#4ECDC4'
    };
    
    return mockCalendar;
  }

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
  // ⚠️ TEMPORARY: Mock data for UI development - REMOVE when real API is ready
  if (isFeatureEnabled('enableMockData')) {
    const mockContact = getMockContact(contactId);
    if (mockContact) {
      console.warn('⚠️ Using MOCK DATA for getContact - This is temporary for UI development');
      return { contact: mockContact };
    }
    // If mock contact not found, fall through to real API
  }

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

export interface CreateContactData {
  firstName?: string;
  lastName?: string;
  name?: string;
  email?: string;
  phone?: string;
  address1?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  tags?: string[];
  customFields?: unknown[];
  [key: string]: unknown;
}

export interface CreateContactResponse {
  contact: {
    id: string;
    firstName?: string;
    lastName?: string;
    name?: string;
    email?: string;
    phone?: string;
    [key: string]: unknown;
  };
}

/**
 * Create a new contact
 * Uses API version 2021-07-28
 * Endpoint: POST /contacts/
 */
export const createContact = async (
  contactData: CreateContactData,
  locationId?: string
): Promise<CreateContactResponse> => {
  const axiosInstance = getAuthenticatedAxios();
  const resolvedLocationId = locationId ?? getLocationId();

  if (!resolvedLocationId) {
    throw new Error('Location ID not found. Please log in again.');
  }

  // At least name or firstName/lastName should be provided
  if (!contactData.name && !contactData.firstName && !contactData.lastName) {
    throw new Error('Contact name is required (provide name or firstName/lastName)');
  }

  try {
    const requestBody = {
      ...contactData,
      locationId: resolvedLocationId
    };

    const response = await axiosInstance.post('/contacts/', requestBody);

    const responseData = response.data?.contact ?? response.data;
    
    return {
      contact: {
        id: responseData?.id ?? responseData?._id ?? '',
        firstName: responseData?.firstName ?? contactData.firstName,
        lastName: responseData?.lastName ?? contactData.lastName,
        name: responseData?.name ?? contactData.name,
        email: responseData?.email ?? contactData.email,
        phone: responseData?.phone ?? contactData.phone,
        ...responseData
      }
    };
  } catch (error: any) {
    console.error('Error creating contact:', error);
    
    if (error.response?.status === 400) {
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error ||
                          'Invalid contact data. Please check all required fields.';
      throw new Error(`Failed to create contact: ${errorMessage}`);
    }
    
    if (error.response?.status === 422) {
      const errorMessage = error.response?.data?.message || 
                          'Validation error. Please check all required fields are provided.';
      throw new Error(`Failed to create contact: ${errorMessage}`);
    }
    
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

  const dueDateValue = (() => {
    if (input.dueDate === undefined || input.dueDate === null || input.dueDate === '') {
      return undefined;
    }

    if (input.dueDate instanceof Date) {
      return input.dueDate.toISOString();
    }

    if (typeof input.dueDate === 'string') {
      const trimmed = input.dueDate.trim();
      if (!trimmed) {
        return undefined;
      }
      return trimmed;
    }

    const timestamp = toTimestamp(input.dueDate);
    if (!timestamp) {
      return undefined;
    }
    return new Date(timestamp).toISOString();
  })();

  const assignedToValue =
    input.assignedTo?.[0] ?? (userId ? userId : undefined);

  const payload = sanitizeTaskPayload({
    title: input.title,
    body: input.description,
    dueDate: dueDateValue,
    completed: false,
    assignedTo: assignedToValue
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
  const axiosInstance = getAuthenticatedAxios();
  const locationId = getLocationId();

  if (!locationId) {
    throw new Error('Location ID not found. Please log in again.');
  }

  if (!contactId) {
    throw new Error('Contact ID is required to fetch contact tasks.');
  }

  const response = await axiosInstance.get(`/contacts/${contactId}/tasks`, {
    params: { locationId }
  });

  const rawTasks = Array.isArray(response.data?.tasks)
    ? response.data.tasks
    : Array.isArray(response.data)
      ? response.data
      : [];

  const targetCompleted = options?.completed ?? false;

  return rawTasks
    .map((task: unknown) => normalizeTask(task))
    .filter((task): task is StaffTask => Boolean(task))
    .filter((task) => Boolean(task.completed) === targetCompleted);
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
  const associationIds = associationId ?? config.contactPetAssociationId;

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

const isTruthyYes = (value: unknown): boolean => {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') return ['yes', 'true', '1'].includes(value.trim().toLowerCase());
  if (typeof value === 'number') return value > 0;
  return false;
};

const normalizePet = (record: PetRecord): Pet => {
  const properties = record.properties ?? {};
  // Map 'pet' (API field) to 'name' (internal field)
  const nameValue = properties.pet || properties.name;
  const breedValue = properties.breed;
  const sizeValue = properties.size ?? properties.animal_size;
  const hairLengthValue = properties.hairLength ?? properties.hair_length;
  const hairThicknessValue = properties.hairThickness ?? properties.hair_thickness;
  const timeValue = properties.time ?? properties.expected_grooming_time;
  const expectedGroomingTimeValue = properties.expected_grooming_time;
  const notesValue = properties.notes ?? properties.special_notes_for_pet ?? properties.additionalNotes;
  const profilePictureValue = properties.profilePicture ?? properties.profile_picture;
  const mostRecentYardAssignmentValue = properties.most_recent_yard_assignment;
  const mostRecentRunAssignmentValue = properties.most_recent_run_assignment;
  const trainingSessionBalanceValue = properties.training_session_balance;
  const trainingActiveValue = properties.trainingActive ?? properties.training_active ?? properties.icon_training_client;

  // Safety flags and management fields
  const biteHistoryValue = properties.biteHistory ?? properties.bite_history ?? properties.PET_BiteHistory;
  const dogAggressiveValue = properties.dogAggressive ?? properties.dog_aggressive ?? properties.PET_DogAggressive;
  const privatePlayRequiredValue = properties.privatePlayRequired ?? properties.private_play_required ?? properties.PET_PrivatePlayRequired;
  const vaccineReviewStatusValue = properties.vaccineReviewStatus ?? properties.vaccine_review_status ?? properties.PET_VaccineReviewStatus;
  const staffSafetyNotesValue = properties.staffSafetyNotes ?? properties.staff_safety_notes ?? properties.PET_StaffSafetyNotes;
  const roomTierAssignedValue = properties.roomTierAssigned ?? properties.room_tier_assigned ?? properties.PET_RoomTierAssigned;
  const trainingTierValue = properties.trainingTier ?? properties.training_tier ?? properties.PET_TrainingTier;
  const orientationCompletedValue = properties.orientationCompleted ?? properties.orientation_completed ?? properties.PET_OrientationCompleted;
  const consultationCompletedValue = properties.consultationCompleted ?? properties.consultation_completed ?? properties.PET_ConsultationCompleted;

  const flags = Object.entries(properties)
    .filter(([key, value]) => {
      // Exclude known fields from flags
      const excludedKeys = [
        'name', 'pet', 'breed', 'size', 'animal_size',
        'hairLength', 'hair_length', 'hairThickness', 'hair_thickness',
        'time', 'expected_grooming_time',
        'notes', 'special_notes_for_pet', 'additionalNotes',
        'profilePicture', 'profile_picture',
        'most_recent_yard_assignment', 'most_recent_run_assignment',
        'training_session_balance', 'trainingActive', 'training_active',
        'biteHistory', 'bite_history', 'PET_BiteHistory',
        'dogAggressive', 'dog_aggressive', 'PET_DogAggressive',
        'privatePlayRequired', 'private_play_required', 'PET_PrivatePlayRequired',
        'vaccineReviewStatus', 'vaccine_review_status', 'PET_VaccineReviewStatus',
        'staffSafetyNotes', 'staff_safety_notes', 'PET_StaffSafetyNotes',
        'roomTierAssigned', 'room_tier_assigned', 'PET_RoomTierAssigned',
        'trainingTier', 'training_tier', 'PET_TrainingTier',
        'orientationCompleted', 'orientation_completed', 'PET_OrientationCompleted',
        'consultationCompleted', 'consultation_completed', 'PET_ConsultationCompleted'
      ];
      if (excludedKeys.includes(key)) {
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
    size: typeof sizeValue === 'string' ? sizeValue as PetRecordData['size'] : undefined,
    hairLength: typeof hairLengthValue === 'string' ? hairLengthValue as PetRecordData['hairLength'] : undefined,
    hairThickness: typeof hairThicknessValue === 'string' ? hairThicknessValue as PetRecordData['hairThickness'] : undefined,
    time: typeof timeValue === 'string' ? timeValue : undefined,
    expectedGroomingTime: typeof expectedGroomingTimeValue === 'string' ? expectedGroomingTimeValue : undefined,
    notes: typeof notesValue === 'string' ? notesValue : undefined,
    profilePicture: typeof profilePictureValue === 'string' ? profilePictureValue : undefined,
    mostRecentYardAssignment: typeof mostRecentYardAssignmentValue === 'string' ? mostRecentYardAssignmentValue : undefined,
    mostRecentRunAssignment: typeof mostRecentRunAssignmentValue === 'string' ? mostRecentRunAssignmentValue : undefined,
    trainingSessionBalance: typeof trainingSessionBalanceValue === 'string' ? trainingSessionBalanceValue : undefined,
    trainingActive:
      typeof trainingActiveValue === 'boolean'
        ? trainingActiveValue
        : typeof trainingActiveValue === 'string'
          ? ['yes', 'true', '1'].includes(trainingActiveValue.toLowerCase())
          : undefined,
    flags: flags.length > 0 ? flags : undefined,
    rawProperties: properties as Record<string, unknown>,
    // Safety flags and management fields
    biteHistory: isTruthyYes(biteHistoryValue),
    dogAggressive: isTruthyYes(dogAggressiveValue),
    privatePlayRequired: isTruthyYes(privatePlayRequiredValue),
    vaccineReviewStatus: typeof vaccineReviewStatusValue === 'string' 
      ? (vaccineReviewStatusValue as 'Not Submitted' | 'Pending Review' | 'Approved' | 'Rejected' | 'Expired')
      : undefined,
    staffSafetyNotes: typeof staffSafetyNotesValue === 'string' ? staffSafetyNotesValue : undefined,
    roomTierAssigned: typeof roomTierAssignedValue === 'string'
      ? (roomTierAssignedValue as 'Standard' | 'Suite' | 'Deluxe Suite' | 'KK')
      : undefined,
    trainingTier: typeof trainingTierValue === 'string'
      ? (trainingTierValue as 'Unassigned' | 'Beginner' | 'Intermediate' | 'Advanced')
      : undefined,
    orientationCompleted: isTruthyYes(orientationCompletedValue),
    consultationCompleted: isTruthyYes(consultationCompletedValue)
  };
};

export const getPetRecord = async (petId: string): Promise<Pet> => {
  // ⚠️ TEMPORARY: Mock data for UI development - REMOVE when real API is ready
  if (isFeatureEnabled('enableMockData')) {
    const { mockPets } = await import('@/utils/mockData');
    const mockPet = mockPets.find(p => p.id === petId);
    if (mockPet) {
      console.warn('⚠️ Using MOCK DATA for getPetRecord - This is temporary for UI development');
      return mockPet;
    }
    // If mock pet not found, fall through to real API
  }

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

export interface ContactSearchOptions {
  name?: string;
  email?: string;
  phone?: string;
  tags?: string[];
  limit?: number;
  skip?: number;
}

export interface ContactSearchResult {
  id: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  email?: string;
  phone?: string;
  tags?: string[];
  source?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ContactSearchResponse {
  contacts: ContactSearchResult[];
  total?: number;
}

/**
 * Search for contacts by name, email, phone, or tags
 * Uses API version 2021-07-28 (handled by http.ts interceptor)
 */
export const searchContacts = async (options: ContactSearchOptions): Promise<ContactSearchResponse> => {
  const axiosInstance = getAuthenticatedAxios();
  const locationId = getLocationId();

  if (!locationId) {
    throw new Error('Location ID not found. Please log in again.');
  }

  try {
    // Build request body according to official API documentation
    // Reference: https://doc.clickup.com/8631005/d/h/87cpx-158396/6e629989abe7fad
    const requestBody: Record<string, unknown> = {
      locationId,
      pageLimit: options.limit ?? 20,
      page: options.skip ? Math.floor(options.skip / (options.limit ?? 20)) + 1 : 1
    };

    // Determine search type and build query/filters
    // The API supports a general "query" parameter for searching across searchable fields
    // OR specific filters for targeted searches
    
    if (options.name) {
      // Use query parameter for name search (searches across searchable fields)
      requestBody.query = options.name;
    } else if (options.email) {
      // For email, we can use query or filters
      // Using query for simplicity (searches across searchable fields including email)
      requestBody.query = options.email;
    } else if (options.phone) {
      // Remove formatting characters for phone search
      const cleanPhone = options.phone.replace(/[\s\-\(\)]/g, '');
      // Use query parameter (phone is searchable)
      requestBody.query = cleanPhone;
    }

    // For tags, we need to use filters array
    if (options.tags && options.tags.length > 0) {
      requestBody.filters = [
        {
          field: 'tags',
          operator: 'contains',
          value: options.tags[0] // API supports single tag in contains, or use eq for exact match
        }
      ];
    }

    const response = await axiosInstance.post(
      '/contacts/search',
      requestBody
    );

    // Normalize response - API may return contacts array directly or wrapped
    const contacts = Array.isArray(response.data?.contacts)
      ? response.data.contacts
      : Array.isArray(response.data)
        ? response.data
        : [];

    return {
      contacts: contacts.map((contact: unknown) => {
        const c = contact as Record<string, unknown>;
        return {
          id: typeof c.id === 'string' ? c.id : '',
          firstName: typeof c.firstName === 'string' ? c.firstName : undefined,
          lastName: typeof c.lastName === 'string' ? c.lastName : undefined,
          name: typeof c.name === 'string' ? c.name : undefined,
          email: typeof c.email === 'string' ? c.email : undefined,
          phone: typeof c.phone === 'string' ? c.phone : undefined,
          tags: Array.isArray(c.tags) ? c.tags as string[] : undefined,
          source: typeof c.source === 'string' ? c.source : undefined,
          createdAt: typeof c.createdAt === 'string' ? c.createdAt : undefined,
          updatedAt: typeof c.updatedAt === 'string' ? c.updatedAt : undefined
        };
      }),
      total: typeof response.data?.total === 'number' ? response.data.total : undefined
    };
  } catch (error: any) {
    console.error('Error searching contacts:', error);
    
    // Log detailed error information for debugging
    if (error.response) {
      console.error('API Error Response:', {
        status: error.response.status,
        statusText: error.response.statusText,
        data: error.response.data,
        headers: error.response.headers
      });
    }
    
    // Provide more helpful error message
    if (error.response?.status === 422) {
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error ||
                          'Invalid request format. Please check the search parameters.';
      throw new Error(`Contact search failed: ${errorMessage}`);
    }
    
    throw error;
  }
};

export interface CreateCalendarEventOptions {
  calendarId: string;
  contactId: string;
  startTime: Date | string | number; // Accept Date object, ISO string, or timestamp
  endTime?: Date | string | number; // Optional - will default to startTime + 1 hour if not provided
  title?: string;
  description?: string;
  assignedUserId?: string;
  address?: string;
  appointmentStatus?: 'new' | 'confirmed' | 'cancelled' | 'showed' | 'noshow' | 'invalid';
  toNotify?: boolean;
  ignoreDateRange?: boolean;
  ignoreFreeSlotValidation?: boolean;
}

export interface CalendarEventResponse {
  id: string;
  calendarId: string;
  locationId: string;
  contactId: string;
  startTime: string;
  endTime?: string;
  title?: string;
  description?: string;
  appointmentStatus?: string;
  [key: string]: unknown;
}

/**
 * Create a new calendar event/appointment
 * Uses API version 2021-04-15 (default)
 * Endpoint: POST /calendars/events/appointments
 */
export const createCalendarEvent = async (options: CreateCalendarEventOptions): Promise<CalendarEventResponse> => {
  const axiosInstance = getAuthenticatedAxios();
  const locationId = getLocationId();

  if (!locationId) {
    throw new Error('Location ID not found. Please log in again.');
  }

  if (!options.calendarId) {
    throw new Error('Calendar ID is required');
  }

  if (!options.contactId) {
    throw new Error('Contact ID is required');
  }

  // Convert startTime to ISO 8601 string
  let startTimeISO: string;
  if (options.startTime instanceof Date) {
    startTimeISO = options.startTime.toISOString();
  } else if (typeof options.startTime === 'number') {
    startTimeISO = new Date(options.startTime).toISOString();
  } else if (typeof options.startTime === 'string') {
    // If it's already an ISO string, use it; otherwise try to parse
    startTimeISO = options.startTime.includes('T') ? options.startTime : new Date(options.startTime).toISOString();
  } else {
    throw new Error('Invalid startTime format');
  }

  // Convert endTime to ISO 8601 string (optional)
  let endTimeISO: string | undefined;
  if (options.endTime) {
    if (options.endTime instanceof Date) {
      endTimeISO = options.endTime.toISOString();
    } else if (typeof options.endTime === 'number') {
      endTimeISO = new Date(options.endTime).toISOString();
    } else if (typeof options.endTime === 'string') {
      endTimeISO = options.endTime.includes('T') ? options.endTime : new Date(options.endTime).toISOString();
    }
  } else {
    // Default to 1 hour after startTime if not provided
    const startDate = new Date(startTimeISO);
    startDate.setHours(startDate.getHours() + 1);
    endTimeISO = startDate.toISOString();
  }

  try {
    const requestBody: Record<string, unknown> = {
      calendarId: options.calendarId,
      locationId: locationId,
      contactId: options.contactId,
      startTime: startTimeISO
    };

    // Add optional fields
    if (endTimeISO) {
      requestBody.endTime = endTimeISO;
    }

    if (options.title) {
      requestBody.title = options.title;
    }

    if (options.description) {
      requestBody.description = options.description;
    }

    if (options.assignedUserId) {
      requestBody.assignedUserId = options.assignedUserId;
    }

    if (options.address) {
      requestBody.address = options.address;
    }

    if (options.appointmentStatus) {
      requestBody.appointmentStatus = options.appointmentStatus;
    }

    if (options.toNotify !== undefined) {
      requestBody.toNotify = options.toNotify;
    }

    if (options.ignoreDateRange !== undefined) {
      requestBody.ignoreDateRange = options.ignoreDateRange;
    }

    if (options.ignoreFreeSlotValidation !== undefined) {
      requestBody.ignoreFreeSlotValidation = options.ignoreFreeSlotValidation;
    }

    const response = await axiosInstance.post('/calendars/events/appointments', requestBody);

    // Normalize response
    const responseData = response.data?.appointment ?? response.data;
    
    return {
      id: responseData?.id ?? responseData?._id ?? '',
      calendarId: responseData?.calendarId ?? options.calendarId,
      locationId: responseData?.locationId ?? locationId,
      contactId: responseData?.contactId ?? options.contactId,
      startTime: responseData?.startTime ?? startTimeISO,
      endTime: responseData?.endTime ?? endTimeISO,
      title: responseData?.title ?? options.title,
      description: responseData?.description ?? options.description,
      appointmentStatus: responseData?.appointmentStatus ?? options.appointmentStatus ?? 'confirmed',
      ...responseData
    };
  } catch (error: any) {
    console.error('Error creating calendar event:', error);
    
    // Provide more helpful error message
    if (error.response?.status === 400) {
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error ||
                          'Invalid request. Please check the appointment details.';
      throw new Error(`Failed to create appointment: ${errorMessage}`);
    }
    
    if (error.response?.status === 422) {
      const errorMessage = error.response?.data?.message || 
                          'Validation error. Please check all required fields are provided.';
      throw new Error(`Failed to create appointment: ${errorMessage}`);
    }
    
    throw error;
  }
};

export interface UpdateAppointmentOptions {
  eventId: string;
  calendarId?: string;
  startTime?: Date | string | number;
  endTime?: Date | string | number;
  title?: string;
  description?: string;
  assignedUserId?: string;
  address?: string;
  appointmentStatus?: 'new' | 'confirmed' | 'cancelled' | 'showed' | 'noshow' | 'invalid';
  toNotify?: boolean;
  ignoreDateRange?: boolean;
  ignoreFreeSlotValidation?: boolean;
}

export interface CancelAppointmentOptions {
  eventId: string;
  all?: boolean; // Delete all recurring instances
  following?: boolean; // Delete this and following instances
}

/**
 * Get appointment details by event ID
 * Uses API version 2021-04-15 (default)
 * Endpoint: GET /calendars/events/appointments/{eventId}
 */
export const getAppointmentDetails = async (eventId: string): Promise<CalendarEventResponse> => {
  const axiosInstance = getAuthenticatedAxios();
  const locationId = getLocationId();

  if (!locationId) {
    throw new Error('Location ID not found. Please log in again.');
  }

  if (!eventId) {
    throw new Error('Event ID is required');
  }

  try {
    const response = await axiosInstance.get(`/calendars/events/appointments/${eventId}`, {
      params: {
        locationId: locationId
      }
    });

    const responseData = response.data?.appointment ?? response.data?.event ?? response.data;
    
    return {
      id: responseData?.id ?? responseData?._id ?? eventId,
      calendarId: responseData?.calendarId ?? '',
      locationId: responseData?.locationId ?? locationId,
      contactId: responseData?.contactId ?? '',
      startTime: responseData?.startTime ?? '',
      endTime: responseData?.endTime,
      title: responseData?.title,
      description: responseData?.description,
      appointmentStatus: responseData?.appointmentStatus,
      ...responseData
    };
  } catch (error: any) {
    console.error('Error fetching appointment details:', error);
    
    if (error.response?.status === 404) {
      throw new Error('Appointment not found');
    }
    
    throw error;
  }
};

/**
 * Update an existing appointment
 * Uses API version 2021-04-15 (default)
 * Endpoint: PUT /calendars/events/appointments/{eventId}
 */
export const updateAppointment = async (options: UpdateAppointmentOptions): Promise<CalendarEventResponse> => {
  const axiosInstance = getAuthenticatedAxios();
  const locationId = getLocationId();

  if (!locationId) {
    throw new Error('Location ID not found. Please log in again.');
  }

  if (!options.eventId) {
    throw new Error('Event ID is required');
  }

  try {
    const requestBody: Record<string, unknown> = {};

    // Convert startTime to ISO 8601 string if provided
    if (options.startTime) {
      let startTimeISO: string;
      if (options.startTime instanceof Date) {
        startTimeISO = options.startTime.toISOString();
      } else if (typeof options.startTime === 'number') {
        startTimeISO = new Date(options.startTime).toISOString();
      } else if (typeof options.startTime === 'string') {
        startTimeISO = options.startTime.includes('T') ? options.startTime : new Date(options.startTime).toISOString();
      } else {
        throw new Error('Invalid startTime format');
      }
      requestBody.startTime = startTimeISO;
    }

    // Convert endTime to ISO 8601 string if provided
    if (options.endTime) {
      let endTimeISO: string;
      if (options.endTime instanceof Date) {
        endTimeISO = options.endTime.toISOString();
      } else if (typeof options.endTime === 'number') {
        endTimeISO = new Date(options.endTime).toISOString();
      } else if (typeof options.endTime === 'string') {
        endTimeISO = options.endTime.includes('T') ? options.endTime : new Date(options.endTime).toISOString();
      } else {
        throw new Error('Invalid endTime format');
      }
      requestBody.endTime = endTimeISO;
    }

    // Add optional fields
    if (options.calendarId) {
      requestBody.calendarId = options.calendarId;
    }

    if (options.title) {
      requestBody.title = options.title;
    }

    if (options.description !== undefined) {
      requestBody.description = options.description;
    }

    if (options.assignedUserId) {
      requestBody.assignedUserId = options.assignedUserId;
    }

    if (options.address) {
      requestBody.address = options.address;
    }

    if (options.appointmentStatus) {
      requestBody.appointmentStatus = options.appointmentStatus;
    }

    if (options.toNotify !== undefined) {
      requestBody.toNotify = options.toNotify;
    }

    if (options.ignoreDateRange !== undefined) {
      requestBody.ignoreDateRange = options.ignoreDateRange;
    }

    if (options.ignoreFreeSlotValidation !== undefined) {
      requestBody.ignoreFreeSlotValidation = options.ignoreFreeSlotValidation;
    }

    const response = await axiosInstance.put(
      `/calendars/events/appointments/${options.eventId}`,
      requestBody,
      {
        params: {
          locationId: locationId
        }
      }
    );

    const responseData = response.data?.appointment ?? response.data;
    
    return {
      id: responseData?.id ?? responseData?._id ?? options.eventId,
      calendarId: responseData?.calendarId ?? options.calendarId ?? '',
      locationId: responseData?.locationId ?? locationId,
      contactId: responseData?.contactId ?? '',
      startTime: responseData?.startTime ?? (options.startTime instanceof Date ? options.startTime.toISOString() : String(options.startTime)),
      endTime: responseData?.endTime ?? (options.endTime ? (options.endTime instanceof Date ? options.endTime.toISOString() : String(options.endTime)) : undefined),
      title: responseData?.title ?? options.title,
      description: responseData?.description ?? options.description,
      appointmentStatus: responseData?.appointmentStatus ?? options.appointmentStatus,
      ...responseData
    };
  } catch (error: any) {
    console.error('Error updating appointment:', error);
    
    if (error.response?.status === 400) {
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error ||
                          'Invalid request. Please check the appointment details.';
      throw new Error(`Failed to update appointment: ${errorMessage}`);
    }
    
    if (error.response?.status === 404) {
      throw new Error('Appointment not found');
    }
    
    throw error;
  }
};

/**
 * Cancel/delete an appointment
 * Uses API version 2021-04-15 (default)
 * Endpoint: DELETE /calendars/events/appointments/{eventId}
 */
export const cancelAppointment = async (options: CancelAppointmentOptions): Promise<{ succeeded: boolean }> => {
  const axiosInstance = getAuthenticatedAxios();
  const locationId = getLocationId();

  if (!locationId) {
    throw new Error('Location ID not found. Please log in again.');
  }

  if (!options.eventId) {
    throw new Error('Event ID is required');
  }

  try {
    const requestBody: Record<string, unknown> = {};

    if (options.all !== undefined) {
      requestBody.all = options.all;
    }

    if (options.following !== undefined) {
      requestBody.following = options.following;
    }

    // For DELETE with body, we need to use a workaround since axios.delete doesn't support data directly
    const response = await axiosInstance.request({
      method: 'DELETE',
      url: `/calendars/events/appointments/${options.eventId}`,
      params: {
        locationId: locationId
      },
      data: requestBody
    });

    const responseData = response.data;
    
    return {
      succeeded: responseData?.succeeded ?? true
    };
  } catch (error: any) {
    console.error('Error canceling appointment:', error);
    
    if (error.response?.status === 404) {
      throw new Error('Appointment not found');
    }
    
    if (error.response?.status === 400) {
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error ||
                          'Failed to cancel appointment.';
      throw new Error(`Failed to cancel appointment: ${errorMessage}`);
    }
    
    throw error;
  }
};

// ============================================================================
// Media/Photo Upload Functions
// ============================================================================

export interface UploadMediaFileOptions {
  allowDocuments?: boolean; // If true, allows PDFs and documents in addition to images (default: true)
  name?: string;
  parentId?: string;
  hosted?: boolean;
  fileUrl?: string;
}

export interface UploadMediaFileResponse {
  fileId: string;
  url: string;
}

export interface MediaFile {
  id?: string;
  _id?: string;
  name?: string;
  url?: string;
  path?: string;
  altId?: string;
  altType?: string;
  parentId?: string;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: unknown;
}

export interface GetMediaFilesOptions {
  parentId?: string;
  limit?: number;
  offset?: number;
  query?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface GetMediaFilesResponse {
  files: MediaFile[];
}

const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25 MB in bytes

/**
 * Upload a media file to the GHL media library
 * Uses API version 2021-07-28
 * Endpoint: POST /medias/upload-file
 * Content-Type: multipart/form-data
 * 
 * @param file File to upload (max 25 MB)
 * @param options Optional upload options
 * @returns Uploaded file details
 */
export const uploadMediaFile = async (
  file: File,
  options?: UploadMediaFileOptions
): Promise<UploadMediaFileResponse> => {
  const axiosInstance = getAuthenticatedAxios();
  const locationId = getLocationId();

  if (!locationId) {
    throw new Error('Location ID not found. Please log in again.');
  }

  // Validate file size
  if (file.size > MAX_FILE_SIZE) {
    throw new Error(`File size exceeds 25 MB limit. File size: ${(file.size / 1024 / 1024).toFixed(2)} MB`);
  }

  // Validate file type - support both images and documents
  const validImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
  const validDocumentTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
    'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp' // Images are also valid
  ];
  
  // If options.allowDocuments is true, allow document types; otherwise only images
  const allowedTypes = options?.allowDocuments !== false ? validDocumentTypes : validImageTypes;
  
  if (!allowedTypes.includes(file.type)) {
    const allowedDescription = options?.allowDocuments !== false 
      ? 'image or document files (PDF, DOC, DOCX, images)' 
      : 'image files';
    throw new Error(`Invalid file type. Only ${allowedDescription} are allowed. Received: ${file.type}`);
  }

  try {
    // Create FormData for multipart/form-data request
    const formData = new FormData();
    formData.append('file', file);

    if (options?.name) {
      formData.append('name', options.name);
    }

    if (options?.parentId) {
      formData.append('parentId', options.parentId);
    }

    if (options?.hosted !== undefined) {
      formData.append('hosted', String(options.hosted));
    }

    if (options?.fileUrl) {
      formData.append('fileUrl', options.fileUrl);
    }

    // Note: Do NOT manually set Content-Type header - browser sets it with boundary
    // The http.ts interceptor will handle removing Content-Type for FormData
    const response = await axiosInstance.post('/medias/upload-file', formData);

    const responseData = response.data;
    
    return {
      fileId: responseData?.fileId ?? responseData?.id ?? '',
      url: responseData?.url ?? ''
    };
  } catch (error: any) {
    console.error('Error uploading media file:', error);
    
    if (error.response?.status === 400) {
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error ||
                          'Invalid file or request format.';
      throw new Error(`Failed to upload file: ${errorMessage}`);
    }
    
    if (error.response?.status === 413) {
      throw new Error('File size exceeds the maximum allowed size (25 MB).');
    }
    
    throw error;
  }
};

/**
 * Get list of media files from the GHL media library
 * Uses API version 2021-07-28
 * Endpoint: GET /medias/files
 * 
 * @param options Query options for filtering and pagination
 * @returns List of media files
 */
export const getMediaFiles = async (options?: GetMediaFilesOptions): Promise<GetMediaFilesResponse> => {
  const axiosInstance = getAuthenticatedAxios();
  const locationId = getLocationId();

  if (!locationId) {
    throw new Error('Location ID not found. Please log in again.');
  }

  try {
    const params: Record<string, string> = {
      altId: locationId,
      altType: 'location',
      type: 'file',
      sortBy: options?.sortBy ?? 'createdAt',
      sortOrder: options?.sortOrder ?? 'desc'
    };

    if (options?.parentId) {
      params.parentId = options.parentId;
    }

    if (options?.limit !== undefined) {
      params.limit = String(options.limit);
    }

    if (options?.offset !== undefined) {
      params.offset = String(options.offset);
    }

    if (options?.query) {
      params.query = options.query;
    }

    const response = await axiosInstance.get('/medias/files', { params });

    const files = Array.isArray(response.data?.files)
      ? response.data.files
      : Array.isArray(response.data)
        ? response.data
        : [];

    return {
      files: files.map((file: unknown) => {
        const f = file as Record<string, unknown>;
        return {
          id: typeof f.id === 'string' ? f.id : typeof f._id === 'string' ? f._id : '',
          _id: typeof f._id === 'string' ? f._id : typeof f.id === 'string' ? f.id : '',
          name: typeof f.name === 'string' ? f.name : undefined,
          url: typeof f.url === 'string' ? f.url : undefined,
          path: typeof f.path === 'string' ? f.path : undefined,
          altId: typeof f.altId === 'string' ? f.altId : undefined,
          altType: typeof f.altType === 'string' ? f.altType : undefined,
          parentId: typeof f.parentId === 'string' ? f.parentId : undefined,
          createdAt: typeof f.createdAt === 'string' ? f.createdAt : undefined,
          updatedAt: typeof f.updatedAt === 'string' ? f.updatedAt : undefined,
          ...f
        } as MediaFile;
      })
    };
  } catch (error: any) {
    console.error('Error fetching media files:', error);
    
    if (error.response?.status === 404) {
      return { files: [] };
    }
    
    throw error;
  }
};

/**
 * Delete a media file from the GHL media library
 * Uses API version 2021-07-28
 * Endpoint: DELETE /medias/{id}
 * 
 * @param mediaId ID of the media file to delete
 * @returns Success status
 */
export const deleteMediaFile = async (mediaId: string): Promise<{ succeeded: boolean }> => {
  const axiosInstance = getAuthenticatedAxios();
  const locationId = getLocationId();

  if (!locationId) {
    throw new Error('Location ID not found. Please log in again.');
  }

  if (!mediaId) {
    throw new Error('Media ID is required');
  }

  try {
    const response = await axiosInstance.delete(`/medias/${mediaId}`, {
      params: {
        altType: 'location',
        altId: locationId
      }
    });

    return {
      succeeded: response.status === 200 || response.status === 204
    };
  } catch (error: any) {
    console.error('Error deleting media file:', error);
    
    if (error.response?.status === 404) {
      throw new Error('Media file not found');
    }
    
    if (error.response?.status === 400) {
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error ||
                          'Failed to delete media file.';
      throw new Error(`Failed to delete media file: ${errorMessage}`);
    }
    
    throw error;
  }
};

// ============================================================================
// Pet Record CRUD Functions
// ============================================================================

export interface PetRecordData {
  name: string; // Required
  breed?: string;
  size?: 'Small (Under 25 LBS)' | 'Medium (26-50 LBS)' | 'Large (51-100 LBS)' | 'Extra Large (Over 100 LBS)';
  hairLength?: 'short' | 'medium' | 'long';
  hairThickness?: 'light' | 'medium' | 'heavy';
  notes?: string;
  time?: string;
  boardedPreviously?: 'yes' | 'no';
  profilePicture?: string; // fileId from media upload
  [key: string]: unknown; // Allow additional properties
}

export interface CreatePetRecordResponse {
  record: {
    id: string;
    properties: PetRecordData;
    createdAt: string;
    updatedAt: string;
  };
}

/**
 * Validate that a pet has all required fields for grooming time calculation
 * Required fields: breed, size, hairLength, hairThickness
 */
export const validatePetGroomingFields = (pet: Pet): {
  isValid: boolean;
  missingFields: string[];
} => {
  const missingFields: string[] = [];
  
  if (!pet.breed || !pet.breed.trim()) {
    missingFields.push('breed');
  }
  if (!pet.size) {
    missingFields.push('size');
  }
  if (!pet.hairLength) {
    missingFields.push('hairLength');
  }
  if (!pet.hairThickness) {
    missingFields.push('hairThickness');
  }
  
  return {
    isValid: missingFields.length === 0,
    missingFields
  };
};

/**
 * Calculate grooming time based on pet characteristics
 * Returns: '1', '2', or '3' (hours)
 * This is a simplified version - in production, you may want to use OpenAI API
 * like the client portal does for more accurate predictions
 */
export const calculateGroomingTime = (pet: Pet): string => {
  // If pet already has a calculated time, use it
  if (pet.time && ['1', '2', '3'].includes(pet.time)) {
    return pet.time;
  }
  
  // If pet doesn't have required fields, return default
  const validation = validatePetGroomingFields(pet);
  if (!validation.isValid) {
    return '2'; // Default to 2 hours if info missing
  }
  
  // Simple calculation based on size, hair length, and hair thickness
  // You can enhance this with OpenAI API call for more accuracy
  let timeScore = 0;
  
  // Size factor
  if (pet.size?.includes('Small')) {
    timeScore += 1;
  } else if (pet.size?.includes('Medium')) {
    timeScore += 2;
  } else if (pet.size?.includes('Large')) {
    timeScore += 3;
  } else if (pet.size?.includes('Extra Large')) {
    timeScore += 4;
  }
  
  // Hair length factor
  if (pet.hairLength === 'short') {
    timeScore += 0;
  } else if (pet.hairLength === 'medium') {
    timeScore += 1;
  } else if (pet.hairLength === 'long') {
    timeScore += 2;
  }
  
  // Hair thickness factor
  if (pet.hairThickness === 'light') {
    timeScore += 0;
  } else if (pet.hairThickness === 'medium') {
    timeScore += 1;
  } else if (pet.hairThickness === 'heavy') {
    timeScore += 2;
  }
  
  // Convert score to hours (1, 2, or 3)
  if (timeScore <= 2) {
    return '1';
  } else if (timeScore <= 5) {
    return '2';
  } else {
    return '3';
  }
};

/**
 * Get calendar ID based on grooming time
 * Uses organization config to map grooming time (1, 2, or 3 hours) to specific calendar IDs
 * Falls back gracefully if config mapping is not set:
 * - If specific time slot calendar not configured, uses 1-hour calendar if available
 * - Otherwise falls back to first available calendar
 */
export const getCalendarIdForGroomingTime = (
  groomingTime: string,
  availableCalendars: Calendar[]
): string | null => {
  if (availableCalendars.length === 0) {
    return null;
  }
  
  // Get grooming calendar mapping from config
  const groomingCalendars = config.groomingCalendars;
  
  // Map grooming time to config key
  let configCalendarId: string | undefined;
  if (groomingTime === '1') {
    configCalendarId = groomingCalendars?.oneHour;
  } else if (groomingTime === '2') {
    configCalendarId = groomingCalendars?.twoHours;
  } else if (groomingTime === '3') {
    configCalendarId = groomingCalendars?.threeHours;
  }
  
  // If config has a calendar ID, try to find it in available calendars
  if (configCalendarId) {
    const matchingCalendar = availableCalendars.find(cal => cal.id === configCalendarId);
    if (matchingCalendar) {
      return matchingCalendar.id;
    }
    // If config calendar ID doesn't exist in available calendars, log a warning
    console.warn(
      `Calendar ID "${configCalendarId}" from config not found in available calendars. ` +
      `Falling back to first available calendar.`
    );
  }
  
  // Fallback: If specific time slot calendar not configured, try using 1-hour calendar
  // (useful when only one grooming calendar exists)
  if (!configCalendarId && groomingCalendars?.oneHour) {
    const oneHourCalendar = availableCalendars.find(cal => cal.id === groomingCalendars.oneHour);
    if (oneHourCalendar) {
      return oneHourCalendar.id;
    }
  }
  
  // Final fallback: return first available calendar
  return availableCalendars[0].id;
};

export interface AssociationRelation {
  id: string;
  associationId: string;
  firstRecordId: string;
  secondRecordId: string;
  locationId: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface GetAssociatedPetsResponse {
  relations: AssociationRelation[];
}

/**
 * Create a new pet record
 * Uses API version 2021-07-28
 * Endpoint: POST /objects/custom_objects.pets/records
 */
export const createPetRecord = async (
  petData: PetRecordData,
  locationId?: string
): Promise<CreatePetRecordResponse> => {
  const axiosInstance = getAuthenticatedAxios();
  const resolvedLocationId = locationId ?? getLocationId();

  if (!resolvedLocationId) {
    throw new Error('Location ID not found. Please log in again.');
  }

  if (!petData.name || !petData.name.trim()) {
    throw new Error('Pet name is required');
  }

  try {
    const requestBody = {
      properties: petData,
      locationId: resolvedLocationId
    };

    const response = await axiosInstance.post('/objects/custom_objects.pets/records', requestBody);

    const responseData = response.data?.record ?? response.data;
    
    return {
      record: {
        id: responseData?.id ?? responseData?._id ?? '',
        properties: responseData?.properties ?? petData,
        createdAt: responseData?.createdAt ?? new Date().toISOString(),
        updatedAt: responseData?.updatedAt ?? new Date().toISOString()
      }
    };
  } catch (error: any) {
    console.error('Error creating pet record:', error);
    
    if (error.response?.status === 400) {
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error ||
                          'Invalid pet data. Please check all required fields.';
      throw new Error(`Failed to create pet record: ${errorMessage}`);
    }
    
    if (error.response?.status === 422) {
      const errorMessage = error.response?.data?.message || 
                          'Validation error. Please check all required fields are provided.';
      throw new Error(`Failed to create pet record: ${errorMessage}`);
    }
    
    throw error;
  }
};

/**
 * Update an existing pet record
 * Uses API version 2021-07-28
 * Endpoint: PUT /objects/custom_objects.pets/records/{recordId}
 */
export const updatePetRecord = async (
  recordId: string,
  petData: Partial<PetRecordData>,
  locationId?: string
): Promise<CreatePetRecordResponse> => {
  const axiosInstance = getAuthenticatedAxios();
  const resolvedLocationId = locationId ?? getLocationId();

  if (!resolvedLocationId) {
    throw new Error('Location ID not found. Please log in again.');
  }

  if (!recordId) {
    throw new Error('Pet record ID is required');
  }

  try {
    const requestBody = {
      properties: petData
    };

    const response = await axiosInstance.put(
      `/objects/custom_objects.pets/records/${recordId}`,
      requestBody,
      {
        params: {
          locationId: resolvedLocationId
        }
      }
    );

    const responseData = response.data?.record ?? response.data;
    
    return {
      record: {
        id: responseData?.id ?? responseData?._id ?? recordId,
        properties: responseData?.properties ?? petData as PetRecordData,
        createdAt: responseData?.createdAt ?? new Date().toISOString(),
        updatedAt: responseData?.updatedAt ?? new Date().toISOString()
      }
    };
  } catch (error: any) {
    console.error('Error updating pet record:', error);
    
    if (error.response?.status === 404) {
      throw new Error('Pet record not found');
    }
    
    if (error.response?.status === 400) {
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error ||
                          'Invalid pet data. Please check all fields.';
      throw new Error(`Failed to update pet record: ${errorMessage}`);
    }
    
    throw error;
  }
};

/**
 * Delete a pet record
 * Uses API version 2021-07-28
 * Endpoint: DELETE /objects/custom_objects.pets/records/{recordId}
 */
export const deletePetRecord = async (
  recordId: string,
  locationId?: string
): Promise<{ succeeded: boolean }> => {
  const axiosInstance = getAuthenticatedAxios();
  const resolvedLocationId = locationId ?? getLocationId();

  if (!resolvedLocationId) {
    throw new Error('Location ID not found. Please log in again.');
  }

  if (!recordId) {
    throw new Error('Pet record ID is required');
  }

  try {
    await axiosInstance.delete(`/objects/custom_objects.pets/records/${recordId}`, {
      params: {
        locationId: resolvedLocationId
      }
    });

    return { succeeded: true };
  } catch (error: any) {
    console.error('Error deleting pet record:', error);
    
    if (error.response?.status === 404) {
      throw new Error('Pet record not found');
    }
    
    if (error.response?.status === 400) {
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error ||
                          'Failed to delete pet record.';
      throw new Error(`Failed to delete pet record: ${errorMessage}`);
    }
    
    throw error;
  }
};

/**
 * Get a pet record by ID
 * Uses API version 2021-07-28
 * Endpoint: GET /objects/custom_objects.pets/records/{recordId}
 */
export const getPetRecordById = async (
  recordId: string,
  locationId?: string
): Promise<GetPetRecordResponse> => {
  const axiosInstance = getAuthenticatedAxios();
  const resolvedLocationId = locationId ?? getLocationId();

  if (!resolvedLocationId) {
    throw new Error('Location ID not found. Please log in again.');
  }

  if (!recordId) {
    throw new Error('Pet record ID is required');
  }

  try {
    const response = await axiosInstance.get(`/objects/custom_objects.pets/records/${recordId}`, {
      params: {
        locationId: resolvedLocationId
      }
    });

    const responseData = response.data?.record ?? response.data;
    
    if (!responseData) {
      throw new Error('Pet record not found');
    }

    return {
      record: {
        id: responseData?.id ?? responseData?._id ?? recordId,
        properties: responseData?.properties ?? {},
        createdAt: responseData?.createdAt ?? new Date().toISOString(),
        updatedAt: responseData?.updatedAt ?? new Date().toISOString()
      }
    };
  } catch (error: any) {
    console.error('Error fetching pet record:', error);
    
    if (error.response?.status === 404) {
      throw new Error('Pet record not found');
    }
    
    throw error;
  }
};

/**
 * Create a pet association linking a contact to a pet
 * Uses API version 2021-07-28
 * Endpoint: POST /associations/relations
 */
export const createPetAssociation = async (
  contactId: string,
  petRecordId: string,
  associationId: string,
  locationId?: string
): Promise<AssociationRelation> => {
  const axiosInstance = getAuthenticatedAxios();
  const resolvedLocationId = locationId ?? getLocationId();

  if (!resolvedLocationId) {
    throw new Error('Location ID not found. Please log in again.');
  }

  if (!contactId) {
    throw new Error('Contact ID is required');
  }

  if (!petRecordId) {
    throw new Error('Pet record ID is required');
  }

  if (!associationId) {
    throw new Error('Association ID is required');
  }

  try {
    const requestBody = {
      associationId: associationId,
      firstRecordId: contactId,
      secondRecordId: petRecordId,
      locationId: resolvedLocationId
    };

    const response = await axiosInstance.post('/associations/relations', requestBody);

    const responseData = response.data?.relation ?? response.data;
    
    return {
      id: responseData?.id ?? responseData?._id ?? '',
      associationId: responseData?.associationId ?? associationId,
      firstRecordId: responseData?.firstRecordId ?? contactId,
      secondRecordId: responseData?.secondRecordId ?? petRecordId,
      locationId: responseData?.locationId ?? resolvedLocationId,
      createdAt: responseData?.createdAt,
      updatedAt: responseData?.updatedAt
    };
  } catch (error: any) {
    console.error('Error creating pet association:', error);
    
    if (error.response?.status === 400) {
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error ||
                          'Invalid association data.';
      throw new Error(`Failed to create pet association: ${errorMessage}`);
    }
    
    if (error.response?.status === 422) {
      const errorMessage = error.response?.data?.message || 
                          'Validation error. Please check all required fields.';
      throw new Error(`Failed to create pet association: ${errorMessage}`);
    }
    
    throw error;
  }
};

/**
 * Delete a pet association
 * Uses API version 2021-07-28
 * Endpoint: DELETE /associations/relations/{relationId}
 */
export const deletePetAssociation = async (
  relationId: string,
  locationId?: string
): Promise<{ succeeded: boolean }> => {
  const axiosInstance = getAuthenticatedAxios();
  const resolvedLocationId = locationId ?? getLocationId();

  if (!resolvedLocationId) {
    throw new Error('Location ID not found. Please log in again.');
  }

  if (!relationId) {
    throw new Error('Relation ID is required');
  }

  try {
    await axiosInstance.delete(`/associations/relations/${relationId}`, {
      params: {
        locationId: resolvedLocationId
      }
    });

    return { succeeded: true };
  } catch (error: any) {
    console.error('Error deleting pet association:', error);
    
    if (error.response?.status === 404) {
      throw new Error('Pet association not found');
    }
    
    if (error.response?.status === 400) {
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error ||
                          'Failed to delete pet association.';
      throw new Error(`Failed to delete pet association: ${errorMessage}`);
    }
    
    throw error;
  }
};

export interface VaccineRecord {
  id: string;
  properties?: {
    type?: string; // custom_objects.vaccine_records.type
    status?: string; // custom_objects.vaccine_records.status (e.g., "Pending", "Approved", "Rejected")
    vaccine_date?: string; // custom_objects.vaccine_records.vaccine_date
    expiration_date?: string; // custom_objects.vaccine_records.expiration_date
    document?: string; // custom_objects.vaccine_records.document (file URL)
    notes?: string; // custom_objects.vaccine_records.notes
    vaccineType?: string; // Legacy field
    dateGiven?: string; // Legacy field
    expirationDate?: string; // Legacy field
    veterinarian?: string; // Legacy field
    approved?: boolean | string; // Legacy field
    [key: string]: unknown;
  };
  createdAt?: string;
  updatedAt?: string;
}

export interface GetVaccineRecordsResponse {
  relations: AssociationRelation[];
  records: VaccineRecord[];
}

/**
 * Get vaccine records associated with a pet
 * Uses API version 2021-07-28
 * Endpoint: GET /associations/relations/{petRecordId}
 */
export const getPetVaccineRecords = async (
  petRecordId: string,
  associationId: string | string[],
  locationId?: string
): Promise<GetVaccineRecordsResponse> => {
  const axiosInstance = getAuthenticatedAxios();
  const resolvedLocationId = locationId ?? getLocationId();
  const associationIds = Array.isArray(associationId) ? associationId : [associationId];
  const normalizedAssociationIds = associationIds
    .map((id) => (typeof id === 'string' ? id.trim() : ''))
    .filter(Boolean);

  if (!resolvedLocationId) {
    throw new Error('Location ID not found. Please log in again.');
  }

  if (!petRecordId) {
    throw new Error('Pet record ID is required');
  }

  if (normalizedAssociationIds.length === 0) {
    throw new Error('Association ID is required');
  }

  try {
    // Get vaccine associations for this pet (support multiple association IDs during migrations)
    const relationsBatches = await Promise.all(
      normalizedAssociationIds.map(async (assocId) => {
        try {
          const response = await axiosInstance.get(`/associations/relations/${petRecordId}`, {
            params: {
              locationId: resolvedLocationId,
              associationIds: assocId
            }
          });

          const relations = Array.isArray(response.data?.relations)
            ? response.data.relations
            : Array.isArray(response.data)
              ? response.data
              : [];

          return relations;
        } catch (err: any) {
          // If one association ID is missing/invalid for a tenant, keep going.
          if (err?.response?.status === 404) return [];
          throw err;
        }
      })
    );

    const relations = relationsBatches.flat();

    // Fetch vaccine record details for each relation
    const vaccineIds = Array.from(
      new Set(
        relations
          .map((relation: unknown) => {
            const r = relation as Record<string, unknown>;
            // The vaccine record ID is in secondRecordId (pet is first, vaccine is second)
            return typeof r.secondRecordId === 'string' ? r.secondRecordId : null;
          })
          .filter((id): id is string => Boolean(id))
      )
    );

    // Fetch all vaccine records
    const vaccineRecords = await Promise.all(
      vaccineIds.map(async (vaccineId) => {
        try {
          const vaccineResponse = await getVaccineRecordAnyKey(axiosInstance, vaccineId, resolvedLocationId);
          const record = vaccineResponse?.data?.record ?? vaccineResponse?.data;
          return {
            id: record?.id ?? record?._id ?? vaccineId,
            properties: record?.properties ?? {},
            createdAt: record?.createdAt,
            updatedAt: record?.updatedAt
          } as VaccineRecord;
        } catch (err) {
          console.warn(`Failed to fetch vaccine record ${vaccineId}:`, err);
          return null;
        }
      })
    );

    return {
      relations: relations.map((relation: unknown) => {
        const r = relation as Record<string, unknown>;
        return {
          id: typeof r.id === 'string' ? r.id : typeof r._id === 'string' ? r._id : '',
          associationId: typeof r.associationId === 'string' ? r.associationId : normalizedAssociationIds[0],
          firstRecordId: typeof r.firstRecordId === 'string' ? r.firstRecordId : '',
          secondRecordId: typeof r.secondRecordId === 'string' ? r.secondRecordId : '',
          locationId: typeof r.locationId === 'string' ? r.locationId : resolvedLocationId,
          createdAt: typeof r.createdAt === 'string' ? r.createdAt : undefined,
          updatedAt: typeof r.updatedAt === 'string' ? r.updatedAt : undefined
        } as AssociationRelation;
      }),
      records: vaccineRecords.filter((record): record is VaccineRecord => Boolean(record))
    };
  } catch (error: any) {
    console.error('Error fetching vaccine records:', error);
    
    if (error.response?.status === 404) {
      return { relations: [], records: [] };
    }
    
    throw error;
  }
};

/**
 * Search for vaccine records with pending status
 * Uses API version 2021-07-28
 * Endpoint: POST /objects/{schemaKey}/records/search
 * 
 * Note: Status is not a searchable property (only 'type' is), so we fetch all records
 * and filter client-side for records with status "Pending"
 * 
 * Handles pagination to fetch all records (API limit is 500 per page)
 */
export const searchPendingVaccineRecords = async (
  locationId?: string
): Promise<VaccineRecord[]> => {
  const axiosInstance = getAuthenticatedAxios();
  const resolvedLocationId = locationId ?? getLocationId();

  if (!resolvedLocationId) {
    throw new Error('Location ID not found. Please log in again.');
  }

  const isPendingLike = (value: unknown): boolean => {
    if (typeof value === 'string') {
      const normalized = value.trim().toLowerCase();
      // Common variants we see from automations / human-entered statuses.
      return normalized === 'pending' || normalized.startsWith('pending ') || normalized.includes('pending');
    }

    if (typeof value === 'boolean') {
      return value === false;
    }

    if (typeof value === 'number') {
      return value === 0;
    }

    return false;
  };

  const readProperty = (properties: Record<string, unknown>, simpleKey: string): unknown =>
    getVaccineProperty(properties, simpleKey);

  const normalizeRecord = (record: unknown): VaccineRecord | null => {
    const r = record as Record<string, unknown>;
    const properties = (r.properties ?? {}) as Record<string, unknown>;
    
    // Pending can be represented as `status: "Pending"` or legacy-style `approved: false`.
    const status = readProperty(properties, 'status');
    const approved = readProperty(properties, 'approved');

    if (!isPendingLike(status)) {
      // If status is absent/mismatched, treat "not approved" as pending for legacy records.
      if (!isPendingLike(approved)) {
        return null;
      }
    }

    const statusValue = status === undefined || status === null ? undefined : String(status);
    if (statusValue && !isPendingLike(statusValue)) {
      return null;
    }
    
    // Normalize the properties to use simple field names
    const normalizedProperties: VaccineRecord['properties'] = {
      ...properties,
      status: statusValue,
      type: (readProperty(properties, 'type') ?? readProperty(properties, 'vaccineType')) as string | undefined,
      vaccine_date: (readProperty(properties, 'vaccine_date') ?? readProperty(properties, 'dateGiven')) as string | undefined,
      expiration_date: (readProperty(properties, 'expiration_date') ?? readProperty(properties, 'expirationDate')) as string | undefined,
      document: readProperty(properties, 'document') as string | undefined,
      notes: readProperty(properties, 'notes') as string | undefined,
      approved
    };
    
    const id = typeof r.id === 'string' ? r.id : typeof r._id === 'string' ? r._id : '';
    if (!id) {
      return null;
    }

    return {
      id,
      properties: normalizedProperties,
      createdAt: typeof r.createdAt === 'string' ? r.createdAt : undefined,
      updatedAt: typeof r.updatedAt === 'string' ? r.updatedAt : undefined
    } as VaccineRecord;
  };

  try {
    // Preferred path: list all records, then filter client-side for pending.
    // This avoids the search endpoint limitation where only certain fields (e.g., `type`) are searchable.
    try {
      const allPendingRecords: VaccineRecord[] = [];
      const pageLimit = 500;
      let page = 1;

      while (true) {
        const response = await getVaccineRecordsListAnyKey(axiosInstance, resolvedLocationId, page, pageLimit);
        if (!response) throw new Error('Vaccine object key not found (records list).');

        const records = response.data?.records ?? response.data?.data?.records ?? response.data?.data ?? response.data ?? [];
        const recordArray = Array.isArray(records) ? records : [];

        const batchPending = recordArray
          .map(normalizeRecord)
          .filter((record): record is VaccineRecord => record !== null);

        allPendingRecords.push(...batchPending);

        if (recordArray.length < pageLimit) {
          return allPendingRecords;
        }

        page += 1;

        if (page > 50) {
          console.warn('[Vaccine Search] Reached safety limit of 50 pages on records list endpoint. Stopping pagination.');
          return allPendingRecords;
        }
      }
    } catch (listError: any) {
      // Fall back to the search endpoint if listing isn't supported for this tenant/API version.
      const status = listError?.response?.status;
      if (status !== 404 && status !== 405) {
        console.warn('[Vaccine Search] Records list endpoint failed; falling back to search:', listError?.response?.data ?? listError?.message);
      }
    }

    const allPendingRecords: VaccineRecord[] = [];
    let hasMore = true;
    const pageLimit = 500; // API maximum limit
    // NOTE: GHL's records search uses a cursor array ("searchAfter") returned on each record
    // (typically a tuple like [timestamp, recordId]). Passing only the record ID can trigger 500s.
    let searchAfter: Array<string | number> = [];
    let totalFetched = 0;
    let pageCount = 0;

    console.log('[Vaccine Search] Starting paginated search for pending vaccine records...');

    // Paginate through all records using searchAfter (cursor-based pagination)
    // Try multiple query strategies to get all records
    const queryStrategies = [
      '*',     // Some tenants support wildcard/all search
      'a',      // Single letter to match many types
      'e',
      'i',
      'o',
      'u',
      'test',   // Common vaccine term
      'vaccine', // Another common term
      'shot',   // Another common term
    ];
    
    let queryIndex = 0;
    let currentQuery = queryStrategies[0];

    const postSearch = async (query: string, cursor: Array<string | number>) => {
      const requestBody: Record<string, unknown> = {
        locationId: resolvedLocationId,
        page: 1, // Keep page at 1 when using searchAfter
        pageLimit: pageLimit,
        query
      };

      // Some tenants error when an empty cursor is sent; only send it once we have a real cursor.
      if (cursor.length > 0) {
        requestBody.searchAfter = cursor;
      }

      const response = await postVaccineSearchAnyKey(axiosInstance, requestBody, {
        includeEmptyCursor: cursor.length === 0,
      });
      if (!response) throw new Error('Vaccine object key not found (search).');
      return response;
    };

    while (hasMore) {
      try {
        const response = await postSearch(currentQuery, searchAfter);

        const records = response.data?.records ?? response.data?.data?.records ?? [];
        
        // If no records returned and we haven't tried all query strategies, try next one
        if (records.length === 0 && queryIndex < queryStrategies.length - 1 && searchAfter.length === 0) {
          queryIndex++;
          currentQuery = queryStrategies[queryIndex];
          console.log(`[Vaccine Search] No records with query "${queryStrategies[queryIndex - 1]}", trying "${currentQuery}"...`);
          continue;
        }
        
        totalFetched += records.length;
        pageCount++;

        // Filter and normalize records
        const batchPending = records
          .map(normalizeRecord)
          .filter((record): record is VaccineRecord => record !== null);

        allPendingRecords.push(...batchPending);

        console.log(`[Vaccine Search] Batch ${pageCount} (query: "${currentQuery}"): Fetched ${records.length} records, ${batchPending.length} pending (Total pending so far: ${allPendingRecords.length})`);

        // Check if there are more records to fetch
        // If we got fewer than pageLimit records, we've reached the end
        if (records.length < pageLimit) {
          hasMore = false;
          console.log(`[Vaccine Search] Reached end of records (got ${records.length}, expected ${pageLimit})`);
        } else {
          // Use searchAfter for cursor-based pagination
          // The searchAfter should be taken from the record payload (cursor array), not the record ID.
          const lastRecord = records[records.length - 1] as Record<string, unknown> | undefined;
          const lastCursor = lastRecord?.searchAfter;

          if (Array.isArray(lastCursor) && lastCursor.length > 0) {
            searchAfter = lastCursor as Array<string | number>;
            console.log(`[Vaccine Search] Continuing pagination with searchAfter cursor: ${JSON.stringify(searchAfter)}`);
          } else {
            // Fallback: some responses may not include cursor; try using last ID to avoid hard failure.
            const lastId = typeof lastRecord?.id === 'string'
              ? (lastRecord?.id as string)
              : typeof lastRecord?._id === 'string'
                ? (lastRecord?._id as string)
                : null;

            if (lastId) {
              searchAfter = [lastId];
              console.warn(`[Vaccine Search] Missing cursor on last record; falling back to ID-based searchAfter: ${lastId}`);
            } else {
              console.warn('[Vaccine Search] Could not determine cursor/ID for pagination, stopping');
              hasMore = false;
            }
          }
          
          // Safety limit: stop after 50 batches (25,000 records) to prevent infinite loops
          if (pageCount >= 50) {
            console.warn('[Vaccine Search] Reached safety limit of 50 batches. Stopping pagination.');
            hasMore = false;
          }
        }
      } catch (batchError: any) {
        console.error(`[Vaccine Search] Error in batch ${pageCount + 1}:`, batchError);
        console.error('[Vaccine Search] Error response:', batchError.response?.data);
        
        // If it's a 500 error (API issue with searchAfter), return what we have so far
        if (batchError.response?.status === 500 && allPendingRecords.length > 0) {
          console.warn(`[Vaccine Search] API returned 500 error on pagination. Returning ${allPendingRecords.length} pending records found so far.`);
          console.warn('[Vaccine Search] Note: There may be more pending records beyond the first batch.');
          return allPendingRecords;
        }
        
        // If it's a 400 error and we haven't tried all query strategies, try next one
        if (batchError.response?.status === 400 && queryIndex < queryStrategies.length - 1 && searchAfter.length === 0) {
          queryIndex++;
          currentQuery = queryStrategies[queryIndex];
          console.log(`[Vaccine Search] Query "${queryStrategies[queryIndex - 1]}" failed, trying "${currentQuery}"...`);
          continue;
        }
        
        // If we have some records but got an error, return what we have
        if (allPendingRecords.length > 0) {
          console.warn(`[Vaccine Search] Error occurred but returning ${allPendingRecords.length} pending records found so far.`);
          return allPendingRecords;
        }
        
        // Otherwise, throw the error
        throw batchError;
      }
    }

    console.log(`[Vaccine Search] Completed: Fetched ${totalFetched} total records across ${pageCount} batches, found ${allPendingRecords.length} pending`);
    
    return allPendingRecords;
  } catch (error: any) {
    console.error('Error searching pending vaccine records:', error);
    console.error('Error details:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
      requestUrl: error.config?.url,
      requestData: error.config?.data
    });
    
    if (error.response?.status === 404) {
      return [];
    }
    
    throw error;
  }
};

/**
 * Update vaccine record status
 * Uses API version 2021-07-28
 * Endpoint: PUT /objects/custom_objects.vaccine_records/records/{recordId}
 * 
 * Note: The API requires the full field key format: custom_objects.vaccine_records.status
 */
export const updateVaccineStatus = async (
  vaccineRecordId: string,
  status: string,
  locationId?: string
): Promise<{ succeeded: boolean }> => {
  const axiosInstance = getAuthenticatedAxios();
  const resolvedLocationId = locationId ?? getLocationId();

  if (!resolvedLocationId) {
    throw new Error('Location ID not found. Please log in again.');
  }

  if (!vaccineRecordId) {
    throw new Error('Vaccine record ID is required');
  }

  try {
    // Try both field key formats - API may accept either 'status' or 'custom_objects.vaccine_records.status'
    // Based on pet record patterns, try simple field name first
    const requestBody = {
      properties: {
        status: status
      }
    };

    const response = await putVaccineRecordAnyKey(axiosInstance, vaccineRecordId, requestBody, resolvedLocationId);
    if (!response) throw new Error('Vaccine record not found under any known object key.');

    return { succeeded: true };
  } catch (error: any) {
    console.error('Error updating vaccine status:', error);
    console.error('Error details:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
      vaccineRecordId,
      statusValue: status,
      requestBody: {
        properties: {
          status: status
        }
      }
    });
    
    // If simple field name fails with 400, try full field key format
    if (error.response?.status === 400) {
      try {
        console.log('[Vaccine Update] Retrying with full field key format...');
        const retryBody = {
          properties: {
            [`${VACCINE_FIELD_PREFIXES[0]}.status`]: status
          }
        };
        
        const retryRes = await putVaccineRecordAnyKey(axiosInstance, vaccineRecordId, retryBody, resolvedLocationId);
        if (!retryRes) throw new Error('Vaccine record not found under any known object key.');
        
        return { succeeded: true };
      } catch (retryError: any) {
        console.error('Retry with full field key also failed:', retryError.response?.data);
        const errorMessage = retryError.response?.data?.message || 
                            retryError.response?.data?.error ||
                            'Failed to update vaccine status';
        throw new Error(`Failed to update vaccine status: ${errorMessage}`);
      }
    }
    
    if (error.response?.status === 404) {
      throw new Error('Vaccine record not found');
    }
    
    const errorMessage = error.response?.data?.message || 
                        error.response?.data?.error ||
                        'Failed to update vaccine status';
    throw new Error(`Failed to update vaccine status: ${errorMessage}`);
  }
};

/**
 * Update vaccine record approval status (legacy function, kept for compatibility)
 * Uses API version 2021-07-28
 * Endpoint: PUT /objects/custom_objects.vaccine_records/records/{recordId}
 */
export const updateVaccineApproval = async (
  vaccineRecordId: string,
  approved: boolean,
  locationId?: string
): Promise<{ succeeded: boolean }> => {
  return updateVaccineStatus(vaccineRecordId, approved ? 'Completed' : 'Rejected', locationId);
};

/**
 * Vaccine record data for creating a new vaccine record
 */
export interface CreateVaccineRecordData {
  type: string; // Required: custom_objects.vaccine_records.type
  status?: string; // custom_objects.vaccine_records.status (default: "Pending")
  vaccine_date?: string; // custom_objects.vaccine_records.vaccine_date (ISO date string)
  expiration_date?: string; // custom_objects.vaccine_records.expiration_date (ISO date string)
  document?: string; // custom_objects.vaccine_records.document (file URL from media upload)
  notes?: string; // custom_objects.vaccine_records.notes
}

export interface CreateVaccineRecordResponse {
  record: {
    id: string;
    properties: CreateVaccineRecordData;
    createdAt: string;
    updatedAt: string;
  };
}

/**
 * Create a new vaccine record
 * Uses API version 2021-07-28
 * Endpoint: POST /objects/custom_objects.vaccine_records/records
 */
export const createVaccineRecord = async (
  vaccineData: CreateVaccineRecordData,
  locationId?: string
): Promise<CreateVaccineRecordResponse> => {
  const axiosInstance = getAuthenticatedAxios();
  const resolvedLocationId = locationId ?? getLocationId();

  if (!resolvedLocationId) {
    throw new Error('Location ID not found. Please log in again.');
  }

  if (!vaccineData.type || !vaccineData.type.trim()) {
    throw new Error('Vaccine type is required');
  }

  try {
    const requestBody = {
      properties: {
        type: vaccineData.type.trim(),
        status: vaccineData.status || 'Pending',
        ...(vaccineData.vaccine_date && { vaccine_date: vaccineData.vaccine_date }),
        ...(vaccineData.expiration_date && { expiration_date: vaccineData.expiration_date }),
        ...(vaccineData.document && { document: vaccineData.document }),
        ...(vaccineData.notes && { notes: vaccineData.notes })
      },
      locationId: resolvedLocationId
    };

    const response = await postVaccineRecordAnyKey(axiosInstance, requestBody);
    if (!response) throw new Error('Vaccine object key not found (create).');

    const responseData = response.data?.record ?? response.data;
    
    return {
      record: {
        id: responseData?.id ?? responseData?._id ?? '',
        properties: responseData?.properties ?? vaccineData,
        createdAt: responseData?.createdAt ?? new Date().toISOString(),
        updatedAt: responseData?.updatedAt ?? new Date().toISOString()
      }
    };
  } catch (error: any) {
    console.error('Error creating vaccine record:', error);
    
    if (error.response?.status === 400) {
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error ||
                          'Invalid vaccine data. Please check all fields.';
      throw new Error(`Failed to create vaccine record: ${errorMessage}`);
    }
    
    throw error;
  }
};

/**
 * Create an association linking a pet to a vaccine record
 * Uses API version 2021-07-28
 * Endpoint: POST /associations/relations
 */
export const createPetVaccineAssociation = async (
  petRecordId: string,
  vaccineRecordId: string,
  associationId: string,
  locationId?: string
): Promise<AssociationRelation> => {
  const axiosInstance = getAuthenticatedAxios();
  const resolvedLocationId = locationId ?? getLocationId();

  if (!resolvedLocationId) {
    throw new Error('Location ID not found. Please log in again.');
  }

  if (!petRecordId) {
    throw new Error('Pet record ID is required');
  }

  if (!vaccineRecordId) {
    throw new Error('Vaccine record ID is required');
  }

  if (!associationId) {
    throw new Error('Association ID is required');
  }

  try {
    const requestBody = {
      associationId: associationId,
      firstRecordId: petRecordId,
      secondRecordId: vaccineRecordId,
      locationId: resolvedLocationId
    };

    const response = await axiosInstance.post('/associations/relations', requestBody);

    const responseData = response.data?.relation ?? response.data;
    
    return {
      id: responseData?.id ?? responseData?._id ?? '',
      associationId: responseData?.associationId ?? associationId,
      firstRecordId: responseData?.firstRecordId ?? petRecordId,
      secondRecordId: responseData?.secondRecordId ?? vaccineRecordId,
      locationId: responseData?.locationId ?? resolvedLocationId,
      createdAt: responseData?.createdAt,
      updatedAt: responseData?.updatedAt
    };
  } catch (error: any) {
    console.error('Error creating pet-vaccine association:', error);
    
    if (error.response?.status === 400) {
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error ||
                          'Invalid association data.';
      throw new Error(`Failed to create association: ${errorMessage}`);
    }
    
    if (error.response?.status === 404) {
      throw new Error('Pet record, vaccine record, or association not found.');
    }
    
    throw error;
  }
};

/**
 * Get all pets associated with a contact
 * Uses API version 2021-07-28
 * Endpoint: GET /associations/relations/{contactId}
 */
export const getAssociatedPets = async (
  contactId: string,
  associationId: string,
  locationId?: string
): Promise<GetAssociatedPetsResponse> => {
  const axiosInstance = getAuthenticatedAxios();
  const resolvedLocationId = locationId ?? getLocationId();

  if (!resolvedLocationId) {
    throw new Error('Location ID not found. Please log in again.');
  }

  if (!contactId) {
    throw new Error('Contact ID is required');
  }

  if (!associationId) {
    throw new Error('Association ID is required');
  }

  try {
    const response = await axiosInstance.get(`/associations/relations/${contactId}`, {
      params: {
        locationId: resolvedLocationId,
        associationIds: associationId
      }
    });

    const relations = Array.isArray(response.data?.relations)
      ? response.data.relations
      : Array.isArray(response.data)
        ? response.data
        : [];

    return {
      relations: relations.map((relation: unknown) => {
        const r = relation as Record<string, unknown>;
        return {
          id: typeof r.id === 'string' ? r.id : typeof r._id === 'string' ? r._id : '',
          associationId: typeof r.associationId === 'string' ? r.associationId : associationId,
          firstRecordId: typeof r.firstRecordId === 'string' ? r.firstRecordId : '',
          secondRecordId: typeof r.secondRecordId === 'string' ? r.secondRecordId : '',
          locationId: typeof r.locationId === 'string' ? r.locationId : resolvedLocationId,
          createdAt: typeof r.createdAt === 'string' ? r.createdAt : undefined,
          updatedAt: typeof r.updatedAt === 'string' ? r.updatedAt : undefined
        } as AssociationRelation;
      })
    };
  } catch (error: any) {
    console.error('Error fetching associated pets:', error);
    
    if (error.response?.status === 404) {
      return { relations: [] };
    }
    
    throw error;
  }
};

// Stay / Reservation Custom Object Types and Functions

export interface Stay {
  id: string;
  type?: 'Boarding' | 'Daycare';
  checkInDateTime?: number;
  checkOutDateTime?: number;
  status?: 'Booked' | 'Checked In' | 'Checked Out' | 'Cancelled';
  roomTierUsed?: string;
  webcamEnabled?: boolean;
  dailyUpdateEnabled?: boolean;
  reportCardRequired?: boolean;
  assignedStaff?: string;
  notes?: string;
  contactId?: string;
  petId?: string;
  appointmentId?: string;
  rawProperties?: Record<string, unknown>;
}

export interface CreateStayData {
  type: 'Boarding' | 'Daycare';
  contactId: string;
  petId: string;
  appointmentId?: string;
  checkInDateTime?: number;
  checkOutDateTime?: number;
  roomTierUsed?: string;
  notes?: string;
}

export interface CreateStayResponse {
  record: {
    id: string;
    properties: Record<string, unknown>;
    createdAt: string;
    updatedAt: string;
  };
}

/**
 * Get active stays (checked in or in stay status)
 */
export const getActiveStays = async (locationId: string): Promise<Stay[]> => {
  // ⚠️ TEMPORARY: Mock data for UI development - REMOVE when real API is ready
  if (isFeatureEnabled('enableMockData')) {
    console.warn('⚠️ Using MOCK DATA for getActiveStays - This is temporary for UI development');
    const { getMockActiveStays } = await import('@/utils/mockData');
    return getMockActiveStays();
  }

  const axiosInstance = getAuthenticatedAxios();
  const resolvedLocationId = locationId || getLocationId();

  if (!resolvedLocationId) {
    throw new Error('Location ID not found. Please log in again.');
  }

  try {
    const stayObjectKey = (config as any).stayObjectKey || 'custom_objects.stays';
    
    const response = await axiosInstance.get(`/objects/${stayObjectKey}/records`, {
      params: {
        locationId: resolvedLocationId
      }
    });

    const records = Array.isArray(response.data?.records)
      ? response.data.records
      : Array.isArray(response.data)
        ? response.data
        : [];

    return records
      .map((record: unknown) => {
        const r = record as Record<string, unknown>;
        const properties = (r.properties ?? {}) as Record<string, unknown>;
        
        const status = typeof properties.status === 'string' ? properties.status : undefined;
        const isActive = status === 'Checked In' || status === 'In Stay';

        if (!isActive) {
          return null;
        }

        return {
          id: typeof r.id === 'string' ? r.id : '',
          type: typeof properties.type === 'string' 
            ? (properties.type as 'Boarding' | 'Daycare')
            : undefined,
          checkInDateTime: typeof properties.checkInDateTime === 'number'
            ? properties.checkInDateTime
            : typeof properties.check_in_date_time === 'number'
              ? properties.check_in_date_time
              : undefined,
          checkOutDateTime: typeof properties.checkOutDateTime === 'number'
            ? properties.checkOutDateTime
            : typeof properties.check_out_date_time === 'number'
              ? properties.check_out_date_time
              : undefined,
          status: status as 'Booked' | 'Checked In' | 'Checked Out' | 'Cancelled' | undefined,
          roomTierUsed: typeof properties.roomTierUsed === 'string' 
            ? properties.roomTierUsed
            : typeof properties.room_tier_used === 'string'
              ? properties.room_tier_used
              : undefined,
          webcamEnabled: typeof properties.webcamEnabled === 'boolean'
            ? properties.webcamEnabled
            : typeof properties.webcam_enabled === 'string'
              ? ['yes', 'true', '1'].includes(properties.webcam_enabled.toLowerCase())
              : undefined,
          dailyUpdateEnabled: typeof properties.dailyUpdateEnabled === 'boolean'
            ? properties.dailyUpdateEnabled
            : typeof properties.daily_update_enabled === 'string'
              ? ['yes', 'true', '1'].includes(properties.daily_update_enabled.toLowerCase())
              : undefined,
          reportCardRequired: typeof properties.reportCardRequired === 'boolean'
            ? properties.reportCardRequired
            : typeof properties.report_card_required === 'string'
              ? ['yes', 'true', '1'].includes(properties.report_card_required.toLowerCase())
              : undefined,
          assignedStaff: typeof properties.assignedStaff === 'string'
            ? properties.assignedStaff
            : typeof properties.assigned_staff === 'string'
              ? properties.assigned_staff
              : undefined,
          notes: typeof properties.notes === 'string' ? properties.notes : undefined,
          contactId: typeof properties.contactId === 'string'
            ? properties.contactId
            : typeof properties.contact_id === 'string'
              ? properties.contact_id
              : undefined,
          petId: typeof properties.petId === 'string'
            ? properties.petId
            : typeof properties.pet_id === 'string'
              ? properties.pet_id
              : undefined,
          appointmentId: typeof properties.appointmentId === 'string'
            ? properties.appointmentId
            : typeof properties.appointment_id === 'string'
              ? properties.appointment_id
              : undefined,
          rawProperties: properties
        } as Stay;
      })
      .filter((stay): stay is Stay => Boolean(stay));
  } catch (error: any) {
    console.error('Error fetching active stays:', error);
    
    if (error.response?.status === 404) {
      return [];
    }
    
    throw error;
  }
};

/**
 * Check-in a stay
 */
export const checkInStay = async (
  stayId: string,
  checkInTime: Date,
  locationId: string
): Promise<void> => {
  const axiosInstance = getAuthenticatedAxios();
  const resolvedLocationId = locationId || getLocationId();

  if (!resolvedLocationId) {
    throw new Error('Location ID not found. Please log in again.');
  }

  try {
    const stayObjectKey = (config as any).stayObjectKey || 'custom_objects.stays';
    const checkInTimestamp = checkInTime.getTime();

    await axiosInstance.put(
      `/objects/${stayObjectKey}/records/${stayId}`,
      {
        properties: {
          status: 'Checked In',
          checkInDateTime: checkInTimestamp,
          check_in_date_time: checkInTimestamp,
          webcamEnabled: true,
          webcam_enabled: 'yes',
          dailyUpdateEnabled: true,
          daily_update_enabled: 'yes'
        }
      },
      {
        params: {
          locationId: resolvedLocationId
        }
      }
    );
  } catch (error: any) {
    console.error('Error checking in stay:', error);
    
    if (error.response?.status === 404) {
      throw new Error('Stay record not found');
    }
    
    throw error;
  }
};

/**
 * Check-out a stay
 */
export const checkOutStay = async (
  stayId: string,
  checkOutTime: Date,
  locationId: string
): Promise<void> => {
  const axiosInstance = getAuthenticatedAxios();
  const resolvedLocationId = locationId || getLocationId();

  if (!resolvedLocationId) {
    throw new Error('Location ID not found. Please log in again.');
  }

  try {
    const stayObjectKey = (config as any).stayObjectKey || 'custom_objects.stays';
    const checkOutTimestamp = checkOutTime.getTime();

    await axiosInstance.put(
      `/objects/${stayObjectKey}/records/${stayId}`,
      {
        properties: {
          status: 'Checked Out',
          checkOutDateTime: checkOutTimestamp,
          check_out_date_time: checkOutTimestamp,
          dailyUpdateEnabled: false,
          daily_update_enabled: 'no'
        }
      },
      {
        params: {
          locationId: resolvedLocationId
        }
      }
    );
  } catch (error: any) {
    console.error('Error checking out stay:', error);
    
    if (error.response?.status === 404) {
      throw new Error('Stay record not found');
    }
    
    throw error;
  }
};

/**
 * Get stay by appointment ID
 */
export const getStayByAppointment = async (
  appointmentId: string,
  locationId: string
): Promise<Stay | null> => {
  const axiosInstance = getAuthenticatedAxios();
  const resolvedLocationId = locationId || getLocationId();

  if (!resolvedLocationId) {
    throw new Error('Location ID not found. Please log in again.');
  }

  try {
    const stayObjectKey = (config as any).stayObjectKey || 'custom_objects.stays';
    
    const response = await axiosInstance.get(`/objects/${stayObjectKey}/records`, {
      params: {
        locationId: resolvedLocationId
      }
    });

    const records = Array.isArray(response.data?.records)
      ? response.data.records
      : Array.isArray(response.data)
        ? response.data
        : [];

    const matchingStay = records.find((record: unknown) => {
      const r = record as Record<string, unknown>;
      const properties = (r.properties ?? {}) as Record<string, unknown>;
      const recordAppointmentId = properties.appointmentId || properties.appointment_id;
      return recordAppointmentId === appointmentId;
    });

    if (!matchingStay) {
      return null;
    }

    const r = matchingStay as Record<string, unknown>;
    const properties = (r.properties ?? {}) as Record<string, unknown>;

    return {
      id: typeof r.id === 'string' ? r.id : '',
      type: typeof properties.type === 'string' 
        ? (properties.type as 'Boarding' | 'Daycare')
        : undefined,
      checkInDateTime: typeof properties.checkInDateTime === 'number'
        ? properties.checkInDateTime
        : typeof properties.check_in_date_time === 'number'
          ? properties.check_in_date_time
          : undefined,
      checkOutDateTime: typeof properties.checkOutDateTime === 'number'
        ? properties.checkOutDateTime
        : typeof properties.check_out_date_time === 'number'
          ? properties.check_out_date_time
          : undefined,
      status: typeof properties.status === 'string'
        ? (properties.status as 'Booked' | 'Checked In' | 'Checked Out' | 'Cancelled')
        : undefined,
      roomTierUsed: typeof properties.roomTierUsed === 'string' 
        ? properties.roomTierUsed
        : typeof properties.room_tier_used === 'string'
          ? properties.room_tier_used
          : undefined,
      webcamEnabled: typeof properties.webcamEnabled === 'boolean'
        ? properties.webcamEnabled
        : typeof properties.webcam_enabled === 'string'
          ? ['yes', 'true', '1'].includes(properties.webcam_enabled.toLowerCase())
          : undefined,
      dailyUpdateEnabled: typeof properties.dailyUpdateEnabled === 'boolean'
        ? properties.dailyUpdateEnabled
        : typeof properties.daily_update_enabled === 'string'
          ? ['yes', 'true', '1'].includes(properties.daily_update_enabled.toLowerCase())
          : undefined,
      reportCardRequired: typeof properties.reportCardRequired === 'boolean'
        ? properties.reportCardRequired
        : typeof properties.report_card_required === 'string'
          ? ['yes', 'true', '1'].includes(properties.report_card_required.toLowerCase())
          : undefined,
      assignedStaff: typeof properties.assignedStaff === 'string'
        ? properties.assignedStaff
        : typeof properties.assigned_staff === 'string'
          ? properties.assigned_staff
          : undefined,
      notes: typeof properties.notes === 'string' ? properties.notes : undefined,
      contactId: typeof properties.contactId === 'string'
        ? properties.contactId
        : typeof properties.contact_id === 'string'
          ? properties.contact_id
          : undefined,
      petId: typeof properties.petId === 'string'
        ? properties.petId
        : typeof properties.pet_id === 'string'
          ? properties.pet_id
          : undefined,
      appointmentId: typeof properties.appointmentId === 'string'
        ? properties.appointmentId
        : typeof properties.appointment_id === 'string'
          ? properties.appointment_id
          : undefined,
      rawProperties: properties
    } as Stay;
  } catch (error: any) {
    console.error('Error fetching stay by appointment:', error);
    
    if (error.response?.status === 404) {
      return null;
    }
    
    throw error;
  }
};

/**
 * Create a new stay record
 */
export const createStay = async (
  stayData: CreateStayData,
  locationId: string
): Promise<CreateStayResponse> => {
  const axiosInstance = getAuthenticatedAxios();
  const resolvedLocationId = locationId || getLocationId();

  if (!resolvedLocationId) {
    throw new Error('Location ID not found. Please log in again.');
  }

  try {
    const stayObjectKey = (config as any).stayObjectKey || 'custom_objects.stays';
    
    const response = await axiosInstance.post(
      `/objects/${stayObjectKey}/records`,
      {
        properties: {
          type: stayData.type,
          contactId: stayData.contactId,
          contact_id: stayData.contactId,
          petId: stayData.petId,
          pet_id: stayData.petId,
          appointmentId: stayData.appointmentId,
          appointment_id: stayData.appointmentId,
          status: 'Booked',
          checkInDateTime: stayData.checkInDateTime,
          check_in_date_time: stayData.checkInDateTime,
          checkOutDateTime: stayData.checkOutDateTime,
          check_out_date_time: stayData.checkOutDateTime,
          roomTierUsed: stayData.roomTierUsed,
          room_tier_used: stayData.roomTierUsed,
          notes: stayData.notes
        }
      },
      {
        params: {
          locationId: resolvedLocationId
        }
      }
    );

    const record = response.data?.record ?? response.data;
    
    return {
      record: {
        id: record?.id ?? record?._id ?? '',
        properties: record?.properties ?? {},
        createdAt: record?.createdAt ?? new Date().toISOString(),
        updatedAt: record?.updatedAt ?? new Date().toISOString()
      }
    };
  } catch (error: any) {
    console.error('Error creating stay:', error);
    
    if (error.response?.status === 400) {
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error ||
                          'Invalid stay data.';
      throw new Error(`Failed to create stay: ${errorMessage}`);
    }
    
    throw error;
  }
};


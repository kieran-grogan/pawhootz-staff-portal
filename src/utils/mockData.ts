/**
 * MOCK DATA UTILITIES
 * 
 * ⚠️ TEMPORARY: This file contains mock data for UI development and testing.
 * This will be REMOVED when real API data is available.
 * 
 * To enable mock data, set the feature flag: enableMockData: true
 * To disable, set: enableMockData: false
 * 
 * When removing mock data:
 * 1. Delete this file
 * 2. Remove enableMockData from featureFlags.ts
 * 3. Remove mock data checks from service functions
 */

import type { Pet, Stay } from '@/services/staff-api.service';

// Helper to generate timestamps relative to today
const today = new Date();
const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();

const addHours = (hours: number): number => todayStart + hours * 60 * 60 * 1000;
const addDays = (days: number): number => todayStart + days * 24 * 60 * 60 * 1000;

// Mock Appointments/Events
export const mockAppointments = [
  {
    id: 'mock-appt-1',
    title: 'Grooming - Buddy',
    startTime: addHours(9),
    endTime: addHours(11),
    contactId: 'mock-contact-1',
    contactName: 'Sarah Johnson',
    contactEmail: 'sarah.johnson@example.com',
    contactPhone: '+1 (555) 123-4567',
    calendarId: 'mock-calendar-grooming',
    calendarName: 'Grooming Services',
    calendarColor: '#FF6B6B',
    status: 'scheduled',
    appointmentStatus: 'scheduled',
    contact: {
      name: 'Sarah Johnson',
      email: 'sarah.johnson@example.com',
      phone: '+1 (555) 123-4567'
    }
  },
  {
    id: 'mock-appt-2',
    title: 'Boarding - Max',
    startTime: addHours(10),
    endTime: addHours(18),
    contactId: 'mock-contact-2',
    contactName: 'Michael Chen',
    contactEmail: 'michael.chen@example.com',
    contactPhone: '+1 (555) 234-5678',
    calendarId: 'mock-calendar-boarding',
    calendarName: 'Lodging/Boarding Services',
    calendarColor: '#4ECDC4',
    status: 'scheduled',
    appointmentStatus: 'scheduled',
    contact: {
      name: 'Michael Chen',
      email: 'michael.chen@example.com',
      phone: '+1 (555) 234-5678'
    }
  },
  {
    id: 'mock-appt-3',
    title: 'Daycare - Luna',
    startTime: addHours(8),
    endTime: addHours(17),
    contactId: 'mock-contact-3',
    contactName: 'Emily Rodriguez',
    contactEmail: 'emily.r@example.com',
    contactPhone: '+1 (555) 345-6789',
    calendarId: 'mock-calendar-daycare',
    calendarName: 'Daycare Services',
    calendarColor: '#95E1D3',
    status: 'arrived',
    appointmentStatus: 'arrived',
    contact: {
      name: 'Emily Rodriguez',
      email: 'emily.r@example.com',
      phone: '+1 (555) 345-6789'
    }
  },
  {
    id: 'mock-appt-4',
    title: 'Training - Rocky',
    startTime: addHours(14),
    endTime: addHours(15),
    contactId: 'mock-contact-4',
    contactName: 'David Thompson',
    contactEmail: 'david.t@example.com',
    contactPhone: '+1 (555) 456-7890',
    calendarId: 'mock-calendar-training',
    calendarName: 'Training Services',
    calendarColor: '#F38181',
    status: 'scheduled',
    appointmentStatus: 'scheduled',
    contact: {
      name: 'David Thompson',
      email: 'david.t@example.com',
      phone: '+1 (555) 456-7890'
    }
  },
  {
    id: 'mock-appt-5',
    title: 'Grooming - Bella',
    startTime: addHours(13),
    endTime: addHours(15),
    contactId: 'mock-contact-5',
    contactName: 'Jessica Martinez',
    contactEmail: 'jessica.m@example.com',
    contactPhone: '+1 (555) 567-8901',
    calendarId: 'mock-calendar-grooming',
    calendarName: 'Grooming Services',
    calendarColor: '#FF6B6B',
    status: 'in_service',
    appointmentStatus: 'in_service',
    contact: {
      name: 'Jessica Martinez',
      email: 'jessica.m@example.com',
      phone: '+1 (555) 567-8901'
    }
  },
  // Additional grooming appointments
  {
    id: 'mock-appt-6',
    title: 'Grooming - Charlie',
    startTime: addHours(10),
    endTime: addHours(12),
    contactId: 'mock-contact-1',
    contactName: 'Sarah Johnson',
    contactEmail: 'sarah.johnson@example.com',
    contactPhone: '+1 (555) 123-4567',
    calendarId: 'mock-calendar-grooming',
    calendarName: 'Grooming Services',
    calendarColor: '#FF6B6B',
    status: 'scheduled',
    appointmentStatus: 'scheduled',
    contact: {
      name: 'Sarah Johnson',
      email: 'sarah.johnson@example.com',
      phone: '+1 (555) 123-4567'
    }
  },
  {
    id: 'mock-appt-7',
    title: 'Bath & Nail Trim - Daisy',
    startTime: addHours(11),
    endTime: addHours(12),
    contactId: 'mock-contact-3',
    contactName: 'Emily Rodriguez',
    contactEmail: 'emily.r@example.com',
    contactPhone: '+1 (555) 345-6789',
    calendarId: 'mock-calendar-grooming',
    calendarName: 'Grooming Services',
    calendarColor: '#FF6B6B',
    status: 'scheduled',
    appointmentStatus: 'scheduled',
    contact: {
      name: 'Emily Rodriguez',
      email: 'emily.r@example.com',
      phone: '+1 (555) 345-6789'
    }
  },
  // Additional training appointments
  {
    id: 'mock-appt-8',
    title: 'Training Orientation - Cooper',
    startTime: addHours(15),
    endTime: addHours(16),
    contactId: 'mock-contact-2',
    contactName: 'Michael Chen',
    contactEmail: 'michael.chen@example.com',
    contactPhone: '+1 (555) 234-5678',
    calendarId: 'mock-calendar-training',
    calendarName: 'Training Services',
    calendarColor: '#F38181',
    status: 'scheduled',
    appointmentStatus: 'scheduled',
    contact: {
      name: 'Michael Chen',
      email: 'michael.chen@example.com',
      phone: '+1 (555) 234-5678'
    }
  },
  {
    id: 'mock-appt-9',
    title: 'Training Consultation - Sadie',
    startTime: addHours(16),
    endTime: addHours(17),
    contactId: 'mock-contact-5',
    contactName: 'Jessica Martinez',
    contactEmail: 'jessica.m@example.com',
    contactPhone: '+1 (555) 567-8901',
    calendarId: 'mock-calendar-training',
    calendarName: 'Training Services',
    calendarColor: '#F38181',
    status: 'scheduled',
    appointmentStatus: 'scheduled',
    contact: {
      name: 'Jessica Martinez',
      email: 'jessica.m@example.com',
      phone: '+1 (555) 567-8901'
    }
  },
  // Boarding appointments for different wings (using actual calendar IDs)
  {
    id: 'mock-appt-10',
    title: 'Boarding - Rex',
    startTime: addDays(0),
    endTime: addDays(3),
    contactId: 'mock-contact-1',
    contactName: 'Sarah Johnson',
    contactEmail: 'sarah.johnson@example.com',
    contactPhone: '+1 (555) 123-4567',
    calendarId: 'GmhrXLC9VYsmFNLXWg1x', // North Wing
    calendarName: 'North Wing',
    calendarColor: '#FF9800',
    status: 'scheduled',
    appointmentStatus: 'scheduled',
    contact: {
      name: 'Sarah Johnson',
      email: 'sarah.johnson@example.com',
      phone: '+1 (555) 123-4567'
    }
  },
  {
    id: 'mock-appt-11',
    title: 'Boarding - Zoe',
    startTime: addDays(0),
    endTime: addDays(2),
    contactId: 'mock-contact-3',
    contactName: 'Emily Rodriguez',
    contactEmail: 'emily.r@example.com',
    contactPhone: '+1 (555) 345-6789',
    calendarId: 'Mio0TwZKlZRwXEQIJ1FC', // Central Wing
    calendarName: 'Central Wing',
    calendarColor: '#00BCD4',
    status: 'scheduled',
    appointmentStatus: 'scheduled',
    contact: {
      name: 'Emily Rodriguez',
      email: 'emily.r@example.com',
      phone: '+1 (555) 345-6789'
    }
  },
  {
    id: 'mock-appt-12',
    title: 'Boarding - Milo',
    startTime: addDays(0),
    endTime: addDays(4),
    contactId: 'mock-contact-4',
    contactName: 'David Thompson',
    contactEmail: 'david.t@example.com',
    contactPhone: '+1 (555) 456-7890',
    calendarId: 'RPGNTsMRo8yJpuALjPOM', // South Wing
    calendarName: 'South Wing',
    calendarColor: '#9C27B0',
    status: 'scheduled',
    appointmentStatus: 'scheduled',
    contact: {
      name: 'David Thompson',
      email: 'david.t@example.com',
      phone: '+1 (555) 456-7890'
    }
  }
];

// Mock Pets
export const mockPets: Pet[] = [
  {
    id: 'mock-pet-1',
    name: 'Buddy',
    breed: 'Golden Retriever',
    size: 'Large',
    hairLength: 'Long',
    hairThickness: 'Thick',
    time: '2',
    expectedGroomingTime: '2 Hours',
    profilePicture: undefined,
    trainingActive: false,
    biteHistory: false,
    dogAggressive: false,
    privatePlayRequired: false,
    vaccineReviewStatus: 'Approved',
    waiversComplete: true,
    roomTierAssigned: undefined,
    trainingTier: undefined
  },
  {
    id: 'mock-pet-2',
    name: 'Max',
    breed: 'German Shepherd',
    size: 'Large',
    hairLength: 'Medium',
    hairThickness: 'Medium',
    time: undefined,
    expectedGroomingTime: undefined,
    profilePicture: undefined,
    trainingActive: true,
    biteHistory: false,
    dogAggressive: true,
    privatePlayRequired: true,
    vaccineReviewStatus: 'Approved',
    waiversComplete: true,
    roomTierAssigned: 'Suite',
    trainingTier: 'Intermediate'
  },
  {
    id: 'mock-pet-3',
    name: 'Luna',
    breed: 'Border Collie',
    size: 'Medium',
    hairLength: 'Medium',
    hairThickness: 'Medium',
    time: undefined,
    expectedGroomingTime: undefined,
    profilePicture: undefined,
    trainingActive: false,
    biteHistory: false,
    dogAggressive: false,
    privatePlayRequired: false,
    vaccineReviewStatus: 'Pending Review',
    waiversComplete: false,
    roomTierAssigned: undefined,
    trainingTier: undefined
  },
  {
    id: 'mock-pet-4',
    name: 'Rocky',
    breed: 'Bulldog',
    size: 'Medium',
    hairLength: 'Short',
    hairThickness: 'Thin',
    time: undefined,
    expectedGroomingTime: undefined,
    profilePicture: undefined,
    trainingActive: true,
    biteHistory: true,
    dogAggressive: false,
    privatePlayRequired: false,
    vaccineReviewStatus: 'Approved',
    waiversComplete: true,
    roomTierAssigned: undefined,
    trainingTier: 'Beginner',
    staffSafetyNotes: 'Has history of nipping when startled. Approach slowly and announce presence.'
  },
  {
    id: 'mock-pet-5',
    name: 'Bella',
    breed: 'Poodle',
    size: 'Small',
    hairLength: 'Long',
    hairThickness: 'Thick',
    time: '3',
    expectedGroomingTime: '3 Hours',
    profilePicture: undefined,
    trainingActive: false,
    biteHistory: false,
    dogAggressive: false,
    privatePlayRequired: false,
    vaccineReviewStatus: 'Approved',
    waiversComplete: true,
    roomTierAssigned: undefined,
    trainingTier: undefined
  }
];

// Mock Stays
export const mockStays: Stay[] = [
  {
    id: 'mock-stay-1',
    type: 'Boarding',
    checkInDateTime: addHours(10),
    checkOutDateTime: addDays(3),
    status: 'Checked In',
    roomTierUsed: 'Suite',
    webcamEnabled: true,
    dailyUpdateEnabled: true,
    reportCardRequired: true,
    contactId: 'mock-contact-2',
    petId: 'mock-pet-2',
    appointmentId: 'mock-appt-2',
    notes: 'Max is staying in Suite 3. Owner requested daily updates.'
  },
  {
    id: 'mock-stay-2',
    type: 'Daycare',
    checkInDateTime: addHours(8),
    checkOutDateTime: addHours(17),
    status: 'Checked In',
    roomTierUsed: undefined,
    webcamEnabled: false,
    dailyUpdateEnabled: true,
    reportCardRequired: false,
    contactId: 'mock-contact-3',
    petId: 'mock-pet-3',
    appointmentId: 'mock-appt-3',
    notes: 'Luna is in the large dog play group today.'
  }
];

// Mock Contacts
export const mockContacts = [
  {
    id: 'mock-contact-1',
    name: 'Sarah Johnson',
    email: 'sarah.johnson@example.com',
    phone: '+1 (555) 123-4567',
    tags: ['PORTAL - Active'],
    customFields: []
  },
  {
    id: 'mock-contact-2',
    name: 'Michael Chen',
    email: 'michael.chen@example.com',
    phone: '+1 (555) 234-5678',
    tags: ['PORTAL - Active', 'MEM - Premium'],
    customFields: []
  },
  {
    id: 'mock-contact-3',
    name: 'Emily Rodriguez',
    email: 'emily.r@example.com',
    phone: '+1 (555) 345-6789',
    tags: ['PORTAL - Active'],
    customFields: []
  },
  {
    id: 'mock-contact-4',
    name: 'David Thompson',
    email: 'david.t@example.com',
    phone: '+1 (555) 456-7890',
    tags: ['PORTAL - Active', 'TRAIN - Enrolled'],
    customFields: []
  },
  {
    id: 'mock-contact-5',
    name: 'Jessica Martinez',
    email: 'jessica.m@example.com',
    phone: '+1 (555) 567-8901',
    tags: ['PORTAL - Active'],
    customFields: []
  }
];

// Helper to map appointment to pets (for demonstration)
export const getMockPetsForAppointment = (appointmentId: string): Pet[] => {
  const mapping: Record<string, string[]> = {
    'mock-appt-1': ['mock-pet-1'],
    'mock-appt-2': ['mock-pet-2'],
    'mock-appt-3': ['mock-pet-3'],
    'mock-appt-4': ['mock-pet-4'],
    'mock-appt-5': ['mock-pet-5']
  };
  
  const petIds = mapping[appointmentId] || [];
  return mockPets.filter(pet => petIds.includes(pet.id));
};

// Helper to get mock contact by ID
export const getMockContact = (contactId: string) => {
  return mockContacts.find(c => c.id === contactId);
};

// Helper to get mock stay by ID
export const getMockStay = (stayId: string): Stay | undefined => {
  return mockStays.find(s => s.id === stayId);
};

// Helper to get mock active stays
export const getMockActiveStays = (): Stay[] => {
  return mockStays.filter(s => s.status === 'Checked In');
};

// Helper to get mock boarding calendar events
export const getMockBoardingEvents = (calendarId: string, startDate: Date, endDate: Date) => {
  const startTime = startDate.getTime();
  const endTime = endDate.getTime();
  
  return mockAppointments.filter(event => {
    const matchesDate = event.startTime >= startTime && event.startTime <= endTime;
    const matchesCalendar = event.calendarId === calendarId || 
                           (calendarId.includes('north') && event.calendarId?.includes('north')) ||
                           (calendarId.includes('central') && event.calendarId?.includes('central')) ||
                           (calendarId.includes('south') && event.calendarId?.includes('south')) ||
                           (calendarId.includes('boarding') && event.calendarId?.includes('boarding'));
    return matchesDate && matchesCalendar;
  });
};


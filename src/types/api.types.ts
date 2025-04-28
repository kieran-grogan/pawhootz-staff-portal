export interface CustomFieldValue {
  id: string;
  value: any; // Define more specifically if known, using 'any' for now
}

export interface Pet {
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
}

// Define other types needed by staff-api.service.ts here if necessary 

// Define Task type for pending tasks
export interface Task {
  id: string;
  title: string;
  description?: string;
  dueDate?: number;
  completed: boolean;
  [key: string]: any;
} 
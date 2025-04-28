import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Grid, 
  Paper, 
  Typography, 
  Card, 
  CardContent,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tooltip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Chip,
  CircularProgress,
  Link,
  Checkbox
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import RefreshIcon from '@mui/icons-material/Refresh';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import StaffLayout from '../components/StaffLayout';
import EventTimeline from '../components/EventTimeline';
import { useStaffAuth } from '../contexts/StaffAuthContext';
import { 
  getTodayEvents, 
  getCalendars, 
  getTasks, 
  updateTaskCompletedStatus 
} from '../services/staff-api.service';
import { format } from 'date-fns';
// Additional type definitions
interface Calendar {
  id: string;
  name: string;
}

interface Contact {
  id: string;
  name: string;
  email?: string;
  phone?: string;
}

interface FormattedEvent {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  contactInfo?: {
    id?: string;
    name?: string;
    email?: string;
    phone?: string;
  };
  location?: string;
  isCustomLocation?: boolean;
  notes?: string;
  contactId?: string;
}

// Task type (pending tasks assigned to user)
interface Task {
  _id: string;
  title: string;
  body?: string;
  dueDate?: string;
  completed: boolean;
  contactId: string;
  [key: string]: any;
}

// Function to parse text and render links
const renderTextWithLinks = (text: string) => {
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const parts = text.split(urlRegex);

  return parts.map((part, index) => {
    if (urlRegex.test(part)) {
      // Check if the matched part starts with http (it should based on regex)
      // Basic check to ensure it's likely a URL
      if (part.startsWith('http')) {
        return (
          <Link 
            key={index} 
            href={part} 
            target="_blank" 
            rel="noopener noreferrer"
            sx={{ wordBreak: 'break-all' }} // Prevent long URLs from breaking layout
          >
            {part}
          </Link>
        );
      }
    }
    return part; // Return plain text part
  });
};

const Dashboard: React.FC = () => {
  const { isLoggedIn } = useStaffAuth();
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  const [events, setEvents] = useState<FormattedEvent[]>([]);
  const [calendars, setCalendars] = useState<Calendar[]>([]);
  const [selectedCalendar, setSelectedCalendar] = useState<string>('all');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [tasksExpanded, setTasksExpanded] = useState<boolean>(false);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [tasksLoading, setTasksLoading] = useState<boolean>(false);
  const [tasksError, setTasksError] = useState<string | null>(null);
  const [updatingTaskId, setUpdatingTaskId] = useState<string | null>(null);
  
  useEffect(() => {
    // Fetch calendars when component mounts
    const fetchCalendars = async () => {
      try {
        setLoading(true);
        const data = await getCalendars();
        
        // Handle different response formats
        if (data && Array.isArray(data.calendars)) {
          setCalendars(data.calendars);
        } else if (data && Array.isArray(data)) {
          setCalendars(data);
        } else {
          setError('Unexpected data format received from API');
        }
      } catch (err: any) {
        console.error('Error fetching calendars:', err);
        let message = 'Failed to load calendars';
        
        if (err.response && err.response.data && err.response.data.message) {
          message = err.response.data.message;
        } else if (err.message) {
          message = err.message;
        }
        
        setError(message);
      } finally {
        setLoading(false);
      }
    };
    
    if (isLoggedIn) {
      fetchCalendars();
    }
  }, [isLoggedIn]);
  
  useEffect(() => {
    // Fetch events when date or selected calendar changes
    const fetchEvents = async () => {
      if (!selectedDate || !isLoggedIn) return;
      
      setLoading(true);
      setError(null);
      
      try {
        const calendarId = selectedCalendar !== 'all' ? selectedCalendar : undefined;
        const data = await getTodayEvents(calendarId);
        
        console.log('Events data:', data); // Log full response for debugging
        
        // Format events for display
        const formattedEvents: FormattedEvent[] = [];
        
        // Handle different response formats
        if (data && Array.isArray(data.events)) {
          processEventsArray(data.events, formattedEvents);
        } else if (data && Array.isArray(data)) {
          processEventsArray(data, formattedEvents);
        }
        
        console.log('Formatted events:', formattedEvents); // Log formatted events
        setEvents(formattedEvents);
      } catch (err: any) {
        console.error('Error fetching events:', err);
        let message = 'Failed to load appointments';
        
        if (err.response && err.response.data && err.response.data.message) {
          message = err.response.data.message;
        } else if (err.message) {
          message = err.message;
        }
        
        setError(message);
      } finally {
        setLoading(false);
      }
    };
    
    // Helper function to process events array and convert to formatted events
    const processEventsArray = (eventsArray: any[], formattedEvents: FormattedEvent[]) => {
      eventsArray.forEach((event: any) => {
        console.log('Processing event:', event); // Log each event for debugging
        
        const formattedEvent: FormattedEvent = {
          id: event.id,
          title: event.title,
          startTime: event.startTime,
          endTime: event.endTime,
          notes: event.notes
        };
        
        // Add contact info if available
        if (event.contact) {
          console.log('Contact info:', event.contact); // Log contact info
          formattedEvent.contactInfo = {
            id: event.contact.id, // Include contact ID for note fetching
            name: event.contact.name,
            email: event.contact.email,
            phone: event.contact.phone
          };
        } else if (event.contactId) {
          // Some API responses might only include contactId
          formattedEvent.contactInfo = {
            id: event.contactId,
            name: event.contactName || 'Unknown Client'
          };
          // Also add phone if available
          if (event.contactPhone) {
            formattedEvent.contactInfo.phone = event.contactPhone;
          }
          
          formattedEvent.contactId = event.contactId;
        }
        
        // Add client phone if available in a different format
        if (event.client && event.client.phone && !formattedEvent.contactInfo?.phone) {
          if (!formattedEvent.contactInfo) {
            formattedEvent.contactInfo = { phone: event.client.phone };
          } else {
            formattedEvent.contactInfo.phone = event.client.phone;
          }
        }
        
        // Add location info if available
        if (event.location) {
          formattedEvent.location = event.location;
          formattedEvent.isCustomLocation = event.meetingType === 'custom';
        }
        
        formattedEvents.push(formattedEvent);
      });
    };
    
    fetchEvents();
  }, [selectedDate, selectedCalendar, isLoggedIn]);
  
  // Fetch pending tasks for logged-in user
  const fetchTasks = async () => {
    setTasksLoading(true);
    setTasksError(null);
    try {
      const data = await getTasks();
      console.log('Fetched tasks data:', data); // Log the raw task data
      // Verify if tasks have _id and contactId
      data.forEach((task: any, index: number) => {
        if (!task._id) {
          console.warn(`Task at index ${index} is missing _id:`, task);
        }
        if (!task.contactId) {
          console.warn(`Task at index ${index} (_id: ${task._id || 'N/A'}) is missing contactId:`, task);
        }
      });
      setTasks(data);
    } catch (err: any) {
      console.error('Error fetching tasks:', err);
      setTasksError(err.message || 'Failed to load tasks');
    } finally {
      setTasksLoading(false);
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      fetchTasks();
    }
  }, [isLoggedIn]);
  
  const handleRefresh = () => {
    // Reset the date to trigger a refresh for events
    setSelectedDate(new Date());
    // Also refresh tasks
    if (isLoggedIn) {
      fetchTasks();
    }
  };
  
  // Handler for toggling task completion
  const handleTaskCompleteToggle = async (task: Task) => {
    console.log('Toggling task:', task); 
    
    if (!task.contactId) {
      console.error("Task is missing contactId, cannot update.", task);
      setTasksError(`Cannot update task "${task.title}" - missing contact information.`);
      return;
    }
    if (!task._id) { 
       console.error("Task is missing _id, cannot update.", task);
       setTasksError(`Cannot update task "${task.title}" - missing ID.`);
       return;
    }
    
    setUpdatingTaskId(task._id);
    setTasksError(null); 

    try {
      // Call the API to update the status to completed (always setting to true here)
      // We assume the checkbox is only for completing, not un-completing.
      // If un-completing is needed, the logic needs adjustment.
      await updateTaskCompletedStatus(task.contactId, task._id, true);
      
      // If API call is successful, filter the task out of the local state
      setTasks(prevTasks => 
        prevTasks.filter(t => t._id !== task._id)
      );
      
    } catch (error: any) {
      console.error(`Error updating task ${task._id}:`, error);
      const message = error.response?.data?.message || error.message || `Failed to update task "${task.title}"`;
      setTasksError(message); 
      // Revert optimistic UI update or show persistent error if needed
    } finally {
      setUpdatingTaskId(null); 
    }
  };

  return (
    <StaffLayout>
      {/* Mobile-friendly header */}
      <Typography variant="h5" sx={{ mb: 2, color: '#003087', fontSize: { xs: '1.5rem', sm: '2rem' } }}>
        Staff Dashboard
      </Typography>
      <Accordion
        expanded={tasksExpanded}
        onChange={(e, open) => setTasksExpanded(open)}
        sx={{ mb: 2 }}
      >
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography>Tasks</Typography>
          {tasks.length > 0 && !tasksExpanded && (
            <Chip label={`${tasks.length} Pending`} color="warning" size="small" sx={{ ml: 2 }} />
          )}
        </AccordionSummary>
        <AccordionDetails>
          {tasksLoading && <CircularProgress size={20} />}
          {tasksError && <Typography color="error" sx={{ mb: 1 }}>{tasksError}</Typography>}
          {!tasksLoading && tasks.length === 0 && !tasksError && (
            <Typography>No pending tasks found.</Typography>
          )}
          {!tasksLoading && tasks.map(task => {
            const isValidDate = task.dueDate && typeof task.dueDate === 'string' && !isNaN(new Date(task.dueDate).getTime());
            const isUpdating = updatingTaskId === task._id;

            return (
              <Box
                key={task._id}
                sx={{
                  mb: 1.5,
                  pb: 1.5,
                  borderBottom: '1px solid #eee',
                  display: 'flex',
                  alignItems: 'flex-start',
                  opacity: isUpdating ? 0.6 : 1,
                  transition: 'opacity 0.2s ease-in-out'
                }}
              >
                <Checkbox
                  // Checkbox state doesn't need to reflect task.completed if we remove it on toggle
                  // checked={task.completed} 
                  onChange={() => handleTaskCompleteToggle(task)}
                  disabled={isUpdating || !task.contactId}
                  size="small"
                  sx={{ mt: -0.5, mr: 0.5 }}
                />
                <Box sx={{ flexGrow: 1 }}>
                  <Typography
                    variant="subtitle1"
                    sx={{ 
                      fontWeight: 'medium'
                      // Removed strikethrough and dimming styles
                      // textDecoration: task.completed ? 'line-through' : 'none',
                      // color: task.completed ? 'text.secondary' : 'text.primary'
                    }}
                  >
                    {task.title}
                  </Typography>
                  {task.body && (
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ 
                        mt: 0.5, 
                        whiteSpace: 'pre-wrap'
                        // Removed strikethrough styles
                        // textDecoration: task.completed ? 'line-through' : 'none'
                      }}
                    >
                      {renderTextWithLinks(task.body)}
                    </Typography>
                  )}
                  {isValidDate && (
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ 
                        display: 'block',
                        mt: 0.5
                        // Removed strikethrough styles
                        // textDecoration: task.completed ? 'line-through' : 'none'
                      }}
                    >
                      Due: {format(new Date(task.dueDate as string), 'Pp')}
                    </Typography>
                  )}
                  {!task.contactId && (
                     <Typography variant="caption" color="error" sx={{ display: 'block', mt: 0.5 }}>
                       (Cannot mark complete: Missing contact link)
                     </Typography>
                  )}
                </Box>
                {isUpdating && <CircularProgress size={16} sx={{ ml: 1, mt: 0.5 }} />}
              </Box>
            );
          })}
        </AccordionDetails>
      </Accordion>
      {/* Date Picker and Calendar Selector - mobile-first approach */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12}>
          <Paper 
            elevation={2}
            sx={{ 
              p: { xs: 2, sm: 3 }, 
              mb: 2,
              borderRadius: 2,
              bgcolor: 'white'
            }}
          >
            <Box sx={{ 
              display: 'flex', 
              flexDirection: { xs: 'column', md: 'row' },
              justifyContent: 'space-between', 
              alignItems: { xs: 'flex-start', md: 'center' },
              gap: 2
            }}>
              <Typography 
                variant="h6" 
                sx={{ 
                  fontWeight: 600, 
                  mb: { xs: 1, md: 0 },
                  fontSize: { xs: '1.1rem', sm: '1.25rem' }
                }}
              >
                Appointments
              </Typography>
              
              <Box sx={{ 
                display: 'flex', 
                flexDirection: { xs: 'column', sm: 'row' },
                alignItems: { xs: 'stretch', sm: 'center' },
                width: { xs: '100%', sm: 'auto' },
                gap: 2 
              }}>
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                  <DatePicker
                    label="Select Date"
                    value={selectedDate}
                    onChange={(newDate) => setSelectedDate(newDate)}
                    format="MM/dd/yyyy"
                    sx={{ width: { xs: '100%', sm: 'auto' } }}
                  />
                </LocalizationProvider>
                
                <FormControl sx={{ width: { xs: '100%', sm: 200 } }}>
                  <InputLabel id="calendar-select-label">Calendar</InputLabel>
                  <Select
                    labelId="calendar-select-label"
                    id="calendar-select"
                    value={selectedCalendar}
                    label="Calendar"
                    onChange={(e) => setSelectedCalendar(e.target.value as string)}
                    sx={{ width: '100%' }}
                  >
                    <MenuItem value="all">All Calendars</MenuItem>
                    {calendars.map(calendar => (
                      <MenuItem key={calendar.id} value={calendar.id}>
                        {calendar.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                
                <Tooltip title="Refresh">
                  <IconButton 
                    onClick={handleRefresh} 
                    color="primary"
                    sx={{ 
                      alignSelf: { xs: 'flex-end', sm: 'center' },
                      height: 40,
                      width: 40
                    }}
                  >
                    <RefreshIcon />
                  </IconButton>
                </Tooltip>
              </Box>
            </Box>
          </Paper>
        </Grid>
        
        {/* Dashboard summary cards - mobile-friendly grid */}
        <Grid item xs={12} md={4}>
          <Card sx={{ 
            mb: 2, 
            height: '100%',
            borderRadius: 2,
            boxShadow: 2,
            bgcolor: 'white',
            borderLeft: '4px solid #003087'
          }}>
            <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <CalendarTodayIcon sx={{ mr: 1, color: '#003087' }} />
                <Typography variant="h6" sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                  Today's Appointments
                </Typography>
              </Box>
              <Typography variant="h3" sx={{ 
                fontWeight: 700, 
                color: '#003087', 
                mb: 1,
                fontSize: { xs: '2rem', sm: '3rem' }
              }}>
                {events.length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {selectedDate ? format(selectedDate, 'EEEE, MMMM d, yyyy') : 'No date selected'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Main timeline - mobile-friendly */}
        <Grid item xs={12}>
          <Paper sx={{ 
            p: { xs: 2, sm: 3 },
            borderRadius: 2,
            boxShadow: 2,
            bgcolor: 'white'
          }}>
            <EventTimeline 
              events={events} 
              loading={loading} 
              error={error} 
              date={selectedDate || undefined}
            />
          </Paper>
        </Grid>
      </Grid>
    </StaffLayout>
  );
};

export default Dashboard; 
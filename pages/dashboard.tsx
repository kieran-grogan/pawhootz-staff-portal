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
  Checkbox,
  Avatar,
  Stack,
  Badge,
  Fade,
  Slide,
  Zoom,
  Alert,
  Button,
  Divider,
  useTheme,
  useMediaQuery
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import {
  Refresh,
  CalendarToday,
  ExpandMore,
  Assignment,
  TrendingUp,
  Schedule,
  CheckCircle,
  AccessTime,
  Event,
  Task,
  Notifications,
  Dashboard as DashboardIcon,
  Today,
  FilterList
} from '@mui/icons-material';
import StaffLayout from '../components/StaffLayout';
import EventTimeline from '../components/EventTimeline';
import { useStaffAuth } from '../src/contexts/StaffAuthContext';
import {
  getTodayEvents,
  getCalendars,
  getTasks,
  updateTaskCompletedStatus,
  StaffTask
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

// Function to parse text and render links
const renderTextWithLinks = (text: string) => {
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const parts = text.split(urlRegex);

  return parts.map((part, index) => {
    if (urlRegex.test(part)) {
      if (part.startsWith('http')) {
        return (
          <Link 
            key={index} 
            href={part} 
            target="_blank" 
            rel="noopener noreferrer"
            sx={{ 
              wordBreak: 'break-all',
              color: '#0066cc',
              textDecorationColor: 'rgba(0,102,204,0.3)',
              '&:hover': {
                textDecorationColor: '#0066cc'
              }
            }}
          >
            {part}
          </Link>
        );
      }
    }
    return part;
  });
};

const Dashboard: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { isLoggedIn } = useStaffAuth();
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  const [events, setEvents] = useState<FormattedEvent[]>([]);
  const [calendars, setCalendars] = useState<Calendar[]>([]);
  const [selectedCalendar, setSelectedCalendar] = useState<string>('all');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [tasksExpanded, setTasksExpanded] = useState<boolean>(false);
  const [tasks, setTasks] = useState<StaffTask[]>([]);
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
        
        console.log('Events data:', data);
        
        // Format events for display
        const formattedEvents: FormattedEvent[] = [];
        
        // Handle different response formats
        if (data && Array.isArray(data.events)) {
          processEventsArray(data.events, formattedEvents);
        } else if (data && Array.isArray(data)) {
          processEventsArray(data, formattedEvents);
        }
        
        console.log('Formatted events:', formattedEvents);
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
        console.log('Processing event:', event);
        
        const formattedEvent: FormattedEvent = {
          id: event.id,
          title: event.title,
          startTime: event.startTime,
          endTime: event.endTime,
          notes: event.notes
        };
        
        // Add contact info if available
        if (event.contact) {
          console.log('Contact info:', event.contact);
          formattedEvent.contactInfo = {
            id: event.contact.id,
            name: event.contact.name,
            email: event.contact.email,
            phone: event.contact.phone
          };
        } else if (event.contactId) {
          formattedEvent.contactInfo = {
            id: event.contactId,
            name: event.contactName || 'Unknown Client'
          };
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
      console.log('Fetched tasks data:', data);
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
    setSelectedDate(new Date());
    if (isLoggedIn) {
      fetchTasks();
    }
  };
  
  // Handler for toggling task completion
  const handleTaskCompleteToggle = async (task: StaffTask) => {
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
      await updateTaskCompletedStatus(task.contactId, task._id, true);
      
      setTasks(prevTasks => 
        prevTasks.filter(t => t._id !== task._id)
      );
      
    } catch (error: any) {
      console.error(`Error updating task ${task._id}:`, error);
      const message = error.response?.data?.message || error.message || `Failed to update task "${task.title}"`;
      setTasksError(message); 
    } finally {
      setUpdatingTaskId(null); 
    }
  };

  return (
    <StaffLayout>
      {/* Modern Header */}
      <Fade in timeout={600}>
        <Box sx={{ mb: 4 }}>
          <Typography 
            variant="h3" 
            sx={{ 
              fontWeight: 800,
              background: 'linear-gradient(135deg, #003087 0%, #0066cc 100%)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              fontSize: { xs: '2rem', sm: '2.5rem', md: '3rem' },
              mb: 1
            }}
          >
            Good Morning! 
          </Typography>
          <Typography variant="h6" sx={{ 
            color: '#64748b',
            fontWeight: 500,
            fontSize: { xs: '1rem', sm: '1.125rem' }
          }}>
            Here's your schedule for {format(new Date(), 'EEEE, MMMM d')}
          </Typography>
        </Box>
      </Fade>

      {/* Dashboard Stats Cards */}
      <Grid container spacing={{ xs: 2, sm: 3, md: 4 }} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} lg={3}>
          <Zoom in timeout={400}>
            <Paper
              elevation={0}
              sx={{
                p: { xs: 2.5, sm: 3 },
                borderRadius: 4,
                background: 'linear-gradient(135deg, rgba(16,185,129,0.08) 0%, rgba(5,150,105,0.12) 100%)',
                border: '1px solid rgba(16,185,129,0.2)',
                position: 'relative',
                overflow: 'hidden',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: '0 12px 32px rgba(16,185,129,0.2)'
                }
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                <Avatar sx={{ 
                  bgcolor: '#10b981', 
                  width: { xs: 48, sm: 56 }, 
                  height: { xs: 48, sm: 56 }
                }}>
                  <CalendarToday sx={{ fontSize: { xs: 24, sm: 28 } }} />
                </Avatar>
                <Typography variant="h3" sx={{ 
                  fontWeight: 800, 
                  color: '#10b981',
                  fontSize: { xs: '2rem', sm: '2.5rem' }
                }}>
                  {events.length}
                </Typography>
              </Box>
              <Typography variant="h6" sx={{ 
                fontWeight: 700, 
                color: '#059669',
                mb: 0.5,
                fontSize: { xs: '1rem', sm: '1.125rem' }
              }}>
                Today's Appointments
              </Typography>
              <Typography variant="body2" sx={{ color: '#64748b' }}>
                {selectedDate ? format(selectedDate, 'EEEE, MMMM d') : 'No date selected'}
              </Typography>
            </Paper>
          </Zoom>
        </Grid>

        <Grid item xs={12} sm={6} lg={3}>
          <Zoom in timeout={600}>
            <Paper
              elevation={0}
              sx={{
                p: { xs: 2.5, sm: 3 },
                borderRadius: 4,
                background: 'linear-gradient(135deg, rgba(59,130,246,0.08) 0%, rgba(37,99,235,0.12) 100%)',
                border: '1px solid rgba(59,130,246,0.2)',
                position: 'relative',
                overflow: 'hidden',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: '0 12px 32px rgba(59,130,246,0.2)'
                }
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                <Avatar sx={{ 
                  bgcolor: '#3b82f6', 
                  width: { xs: 48, sm: 56 }, 
                  height: { xs: 48, sm: 56 }
                }}>
                  <Assignment sx={{ fontSize: { xs: 24, sm: 28 } }} />
                </Avatar>
                <Typography variant="h3" sx={{ 
                  fontWeight: 800, 
                  color: '#3b82f6',
                  fontSize: { xs: '2rem', sm: '2.5rem' }
                }}>
                  {tasks.length}
                </Typography>
              </Box>
              <Typography variant="h6" sx={{ 
                fontWeight: 700, 
                color: '#2563eb',
                mb: 0.5,
                fontSize: { xs: '1rem', sm: '1.125rem' }
              }}>
                Pending Tasks
              </Typography>
              <Typography variant="body2" sx={{ color: '#64748b' }}>
                Action items to complete
              </Typography>
            </Paper>
          </Zoom>
        </Grid>

        <Grid item xs={12} sm={6} lg={3}>
          <Zoom in timeout={800}>
            <Paper
              elevation={0}
              sx={{
                p: { xs: 2.5, sm: 3 },
                borderRadius: 4,
                background: 'linear-gradient(135deg, rgba(139,92,246,0.08) 0%, rgba(124,58,237,0.12) 100%)',
                border: '1px solid rgba(139,92,246,0.2)',
                position: 'relative',
                overflow: 'hidden',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: '0 12px 32px rgba(139,92,246,0.2)'
                }
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                <Avatar sx={{ 
                  bgcolor: '#8b5cf6', 
                  width: { xs: 48, sm: 56 }, 
                  height: { xs: 48, sm: 56 }
                }}>
                  <Schedule sx={{ fontSize: { xs: 24, sm: 28 } }} />
                </Avatar>
                <Typography variant="h3" sx={{ 
                  fontWeight: 800, 
                  color: '#8b5cf6',
                  fontSize: { xs: '2rem', sm: '2.5rem' }
                }}>
                  {calendars.length}
                </Typography>
              </Box>
              <Typography variant="h6" sx={{ 
                fontWeight: 700, 
                color: '#7c3aed',
                mb: 0.5,
                fontSize: { xs: '1rem', sm: '1.125rem' }
              }}>
                Active Calendars
              </Typography>
              <Typography variant="body2" sx={{ color: '#64748b' }}>
                Available for viewing
              </Typography>
            </Paper>
          </Zoom>
        </Grid>

        <Grid item xs={12} sm={6} lg={3}>
          <Zoom in timeout={1000}>
            <Paper
              elevation={0}
              sx={{
                p: { xs: 2.5, sm: 3 },
                borderRadius: 4,
                background: 'linear-gradient(135deg, rgba(245,158,11,0.08) 0%, rgba(217,119,6,0.12) 100%)',
                border: '1px solid rgba(245,158,11,0.2)',
                position: 'relative',
                overflow: 'hidden',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: '0 12px 32px rgba(245,158,11,0.2)'
                }
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                <Avatar sx={{ 
                  bgcolor: '#f59e0b', 
                  width: { xs: 48, sm: 56 }, 
                  height: { xs: 48, sm: 56 }
                }}>
                  <TrendingUp sx={{ fontSize: { xs: 24, sm: 28 } }} />
                </Avatar>
                <Typography variant="h3" sx={{ 
                  fontWeight: 800, 
                  color: '#f59e0b',
                  fontSize: { xs: '2rem', sm: '2.5rem' }
                }}>
                  {Math.round((events.length / Math.max(calendars.length, 1)) * 100)}%
                </Typography>
              </Box>
              <Typography variant="h6" sx={{ 
                fontWeight: 700, 
                color: '#d97706',
                mb: 0.5,
                fontSize: { xs: '1rem', sm: '1.125rem' }
              }}>
                Productivity
              </Typography>
              <Typography variant="body2" sx={{ color: '#64748b' }}>
                Daily activity score
      </Typography>
            </Paper>
          </Zoom>
        </Grid>
      </Grid>

      {/* Modern Tasks Section */}
      <Slide direction="up" in timeout={800}>
        <Paper
          elevation={0}
          sx={{
            mb: 4,
            borderRadius: 4,
            background: 'rgba(255,255,255,0.9)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(0,0,0,0.05)',
            overflow: 'hidden'
          }}
        >
      <Accordion
        expanded={tasksExpanded}
        onChange={(e, open) => setTasksExpanded(open)}
            elevation={0}
            sx={{
              '&:before': { display: 'none' },
              background: 'transparent'
            }}
          >
            <AccordionSummary 
              expandIcon={<ExpandMore />}
              sx={{
                p: { xs: 2.5, sm: 3 },
                '&:hover': {
                  background: 'rgba(0,48,135,0.02)'
                }
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                <Avatar sx={{ 
                  bgcolor: 'rgba(59,130,246,0.1)',
                  color: '#3b82f6',
                  width: 48,
                  height: 48
                }}>
                  <Task />
                </Avatar>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="h6" sx={{ 
                    fontWeight: 700,
                    color: '#1e293b',
                    fontSize: { xs: '1.125rem', sm: '1.25rem' }
                  }}>
                    Task Management
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#64748b' }}>
                    {tasks.length > 0 ? `${tasks.length} pending tasks` : 'No pending tasks'}
                  </Typography>
                </Box>
          {tasks.length > 0 && !tasksExpanded && (
                  <Badge 
                    badgeContent={tasks.length} 
                    color="warning"
                    sx={{
                      '& .MuiBadge-badge': {
                        background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                        color: 'white',
                        fontWeight: 700
                      }
                    }}
                  >
                    <Notifications sx={{ color: '#f59e0b' }} />
                  </Badge>
                )}
              </Box>
        </AccordionSummary>
            
            <AccordionDetails sx={{ p: 0 }}>
              <Box sx={{ p: { xs: 2.5, sm: 3 }, pt: 0 }}>
                {tasksLoading && (
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', py: 4 }}>
                    <CircularProgress size={40} sx={{ color: '#3b82f6' }} />
                  </Box>
                )}
                
                {tasksError && (
                  <Alert severity="error" sx={{ mb: 2, borderRadius: 3 }}>
                    {tasksError}
                  </Alert>
                )}
                
          {!tasksLoading && tasks.length === 0 && !tasksError && (
                  <Box sx={{ 
                    textAlign: 'center', 
                    py: 6,
                    background: 'rgba(16,185,129,0.05)',
                    borderRadius: 3,
                    border: '1px solid rgba(16,185,129,0.1)'
                  }}>
                    <Avatar sx={{ 
                      width: 64, 
                      height: 64, 
                      bgcolor: 'rgba(16,185,129,0.1)',
                      color: '#10b981',
                      mx: 'auto',
                      mb: 2
                    }}>
                      <CheckCircle sx={{ fontSize: 32 }} />
                    </Avatar>
                    <Typography variant="h6" sx={{ 
                      color: '#10b981', 
                      fontWeight: 700,
                      mb: 1 
                    }}>
                      All caught up!
                    </Typography>
                    <Typography variant="body1" sx={{ color: '#64748b' }}>
                      No pending tasks at the moment. Great work!
                    </Typography>
                  </Box>
                )}
                
                {!tasksLoading && tasks.map((task, index) => {
            const dueDateValue = typeof task.dueDate === 'number'
              ? task.dueDate
              : typeof task.dueDate === 'string'
                ? Date.parse(task.dueDate)
                : undefined;
            const isValidDate = typeof dueDateValue === 'number' && !Number.isNaN(dueDateValue);
            const isUpdating = updatingTaskId === task._id;

            return (
                    <Fade key={task._id} in timeout={300 + (index * 100)}>
                      <Paper
                        elevation={0}
                sx={{
                          mb: 2,
                          p: { xs: 2, sm: 2.5 },
                          borderRadius: 3,
                          border: '1px solid rgba(0,0,0,0.08)',
                          background: 'rgba(248,250,252,0.8)',
                  opacity: isUpdating ? 0.6 : 1,
                          transition: 'all 0.3s ease',
                          '&:hover': {
                            background: 'rgba(248,250,252,1)',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                            transform: 'translateY(-1px)'
                          },
                          '&:last-child': {
                            mb: 0
                          }
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Checkbox
                  onChange={() => handleTaskCompleteToggle(task)}
                  disabled={isUpdating || !task.contactId}
                              size="medium"
                              sx={{
                                color: '#64748b',
                                '&.Mui-checked': {
                                  color: '#10b981'
                                },
                                '&:hover': {
                                  bgcolor: 'rgba(16,185,129,0.1)'
                                }
                              }}
                            />
                            <Avatar sx={{ 
                              width: 32, 
                              height: 32,
                              bgcolor: 'rgba(59,130,246,0.1)',
                              color: '#3b82f6'
                            }}>
                              <Assignment sx={{ fontSize: 18 }} />
                            </Avatar>
                          </Box>
                          
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography
                    variant="subtitle1"
                    sx={{ 
                                fontWeight: 700,
                                color: '#1e293b',
                                fontSize: { xs: '1rem', sm: '1.125rem' },
                                mb: 0.5
                    }}
                  >
                    {task.title}
                  </Typography>
                            
                  {task.body && (
                    <Typography
                      variant="body2"
                      sx={{ 
                                  color: '#64748b',
                                  whiteSpace: 'pre-wrap',
                                  lineHeight: 1.6,
                                  mb: 1.5
                      }}
                    >
                      {renderTextWithLinks(task.body)}
                    </Typography>
                  )}
                            
                            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                  {isValidDate && dueDateValue && (
                                <Chip
                                  icon={<AccessTime />}
                                  label={`Due: ${format(new Date(dueDateValue), 'MMM d, h:mm a')}`}
                                  size="small"
                      sx={{
                                    background: 'rgba(245,158,11,0.1)',
                                    color: '#d97706',
                                    border: '1px solid rgba(245,158,11,0.2)',
                                    fontWeight: 600,
                                    '& .MuiChip-icon': {
                                      color: '#d97706'
                                    }
                                  }}
                                />
                              )}
                              
                  {!task.contactId && (
                                <Chip
                                  label="Missing contact link"
                                  size="small"
                                  color="error"
                                  variant="outlined"
                                  sx={{ fontWeight: 600 }}
                                />
                              )}
                            </Stack>
                          </Box>
                          
                          {isUpdating && (
                            <CircularProgress 
                              size={24} 
                              sx={{ color: '#3b82f6', mt: 1 }} 
                            />
                  )}
                </Box>
                      </Paper>
                    </Fade>
                  );
                })}
              </Box>
        </AccordionDetails>
      </Accordion>
        </Paper>
      </Slide>

      {/* Appointments Control Panel */}
      <Slide direction="up" in timeout={1000}>
          <Paper 
          elevation={0}
            sx={{ 
            mb: 4,
            borderRadius: 4,
            background: 'rgba(255,255,255,0.9)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(0,0,0,0.05)',
            overflow: 'hidden'
          }}
        >
          <Box sx={{ 
            p: { xs: 2.5, sm: 3 },
            background: 'linear-gradient(135deg, rgba(0,48,135,0.05) 0%, rgba(0,102,204,0.08) 100%)',
            borderBottom: '1px solid rgba(0,0,0,0.05)'
          }}>
            <Box sx={{ 
              display: 'flex', 
              flexDirection: { xs: 'column', lg: 'row' },
              justifyContent: 'space-between', 
              alignItems: { xs: 'flex-start', lg: 'center' },
              gap: { xs: 3, lg: 2 }
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ 
                  bgcolor: 'linear-gradient(135deg, #003087 0%, #0066cc 100%)',
                  width: 56,
                  height: 56
                }}>
                  <Event sx={{ fontSize: 28 }} />
                </Avatar>
                <Box>
              <Typography 
                    variant="h5" 
                    sx={{ 
                      fontWeight: 800, 
                      color: '#1e293b',
                      fontSize: { xs: '1.25rem', sm: '1.5rem' },
                      mb: 0.5
                    }}
                  >
                    Today's Schedule
                  </Typography>
                  <Typography variant="body1" sx={{ 
                    color: '#64748b',
                    fontWeight: 500
                  }}>
                    Manage your appointments and calendar view
                  </Typography>
                </Box>
              </Box>
              
              <Stack 
                direction={{ xs: 'column', sm: 'row' }}
                spacing={2}
                sx={{ 
                  width: { xs: '100%', lg: 'auto' },
                  minWidth: { lg: 400 }
                }}
              >
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                  <DatePicker
                    label="Select Date"
                    value={selectedDate}
                    onChange={(newDate) => setSelectedDate(newDate)}
                    format="MM/dd/yyyy"
                    sx={{ 
                      width: { xs: '100%', sm: 'auto' },
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 3,
                        background: 'rgba(255,255,255,0.9)',
                        backdropFilter: 'blur(10px)'
                      }
                    }}
                  />
                </LocalizationProvider>
                
                <FormControl sx={{ width: { xs: '100%', sm: 200 } }}>
                  <InputLabel>Calendar View</InputLabel>
                  <Select
                    value={selectedCalendar}
                    label="Calendar View"
                    onChange={(e) => setSelectedCalendar(e.target.value as string)}
                    sx={{
                      borderRadius: 3,
                      background: 'rgba(255,255,255,0.9)',
                      backdropFilter: 'blur(10px)',
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'rgba(0,48,135,0.2)'
                      }
                    }}
                  >
                    <MenuItem value="all">
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <DashboardIcon sx={{ fontSize: 18, color: '#10b981' }} />
                        All Calendars
                      </Box>
                    </MenuItem>
                    {calendars.map(calendar => (
                      <MenuItem key={calendar.id} value={calendar.id}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <FilterList sx={{ fontSize: 18, color: '#3b82f6' }} />
                        {calendar.name}
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                
                <Tooltip title="Refresh appointments">
                  <Button 
                    onClick={handleRefresh} 
                    variant="outlined"
                    startIcon={<Refresh />}
                    sx={{ 
                      borderRadius: 3,
                      px: 3,
                      py: 1.5,
                      fontWeight: 600,
                      borderColor: 'rgba(0,48,135,0.3)',
                      color: '#003087',
                      background: 'rgba(255,255,255,0.9)',
                      backdropFilter: 'blur(10px)',
                      '&:hover': {
                        borderColor: 'rgba(0,48,135,0.4)',
                        background: 'rgba(0,48,135,0.05)',
                        transform: 'translateY(-1px)',
                        boxShadow: '0 4px 12px rgba(0,48,135,0.15)'
                      },
                      transition: 'all 0.3s ease'
                    }}
                  >
                    {isMobile ? '' : 'Refresh'}
                  </Button>
                </Tooltip>
              </Stack>
            </Box>
            </Box>
          </Paper>
      </Slide>

      {/* Event Timeline */}
      <Slide direction="up" in timeout={1200}>
          <Paper sx={{ 
          borderRadius: 4,
          background: 'rgba(255,255,255,0.9)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(0,0,0,0.05)',
          overflow: 'hidden',
          minHeight: 400
        }}>
          <Box sx={{ p: { xs: 2.5, sm: 3 } }}>
            <EventTimeline 
              events={events} 
              loading={loading} 
              error={error} 
              date={selectedDate || undefined}
            />
          </Box>
          </Paper>
      </Slide>
    </StaffLayout>
  );
};

export default Dashboard; 
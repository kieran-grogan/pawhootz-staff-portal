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
import { alpha, darken, lighten } from '@mui/material/styles';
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
import { useStaffAuth } from '@/contexts/StaffAuthContext';
import {
  getAllLocationEvents,
  getCalendarEvents,
  getCalendars,
  getTasks,
  updateTaskCompletedStatus,
  StaffTask
} from '@/services/staff-api.service';
import { format } from 'date-fns';
import { clientConfig } from '@/config/clientConfig';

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

  const primaryMain = theme.palette.primary.main;
  const primaryLight = theme.palette.primary.light ?? lighten(primaryMain, 0.15);
  const primaryDark = theme.palette.primary.dark ?? darken(primaryMain, 0.15);
  const primaryGradient =
    theme.customGradients?.primary || `linear-gradient(135deg, ${primaryMain} 0%, ${primaryLight} 100%)`;
  const primarySurface = alpha(primaryMain, 0.12);
  const primarySurfaceGradient = `linear-gradient(135deg, ${alpha(primaryMain, 0.08)} 0%, ${alpha(primaryDark, 0.12)} 100%)`;

  const successMain = theme.palette.success.main;
  const successDark = darken(successMain, 0.15);
  const successSurface = alpha(successMain, 0.12);
  const successSurfaceGradient = `linear-gradient(135deg, ${alpha(successMain, 0.08)} 0%, ${alpha(successDark, 0.12)} 100%)`;

  const warningMain = theme.palette.warning.main;
  const warningDark = theme.palette.warning.dark ?? darken(warningMain, 0.2);
  const warningGradient =
    theme.customGradients?.warning ||
    `linear-gradient(135deg, ${lighten(warningMain, 0.12)} 0%, ${warningDark} 100%)`;
  const warningSurface = alpha(warningMain, 0.12);
  const warningSurfaceGradient = `linear-gradient(135deg, ${alpha(warningMain, 0.08)} 0%, ${alpha(warningDark, 0.12)} 100%)`;

  const accentColors = clientConfig.colors?.accents ?? [];
  const accentTeal = accentColors[0] ?? successMain;
  const accentIndigo = accentColors[3] ?? theme.palette.secondary.main;

  const accentTealDark = darken(accentTeal, 0.12);
  const accentIndigoDark = darken(accentIndigo, 0.12);

  const accentTealSurface = alpha(accentTeal, 0.12);
  const accentIndigoSurface = alpha(accentIndigo, 0.12);

  const accentTealSurfaceGradient = `linear-gradient(135deg, ${alpha(accentTeal, 0.08)} 0%, ${alpha(
    accentTealDark,
    0.12
  )} 100%)`;
  const accentIndigoSurfaceGradient = `linear-gradient(135deg, ${alpha(accentIndigo, 0.08)} 0%, ${alpha(
    accentIndigoDark,
    0.12
  )} 100%)`;

  const textSecondary = theme.palette.text.secondary;
  const textPrimary = theme.palette.text.primary;

  const renderTextWithLinks = (text: string) => {
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const parts = text.split(urlRegex);

    return parts.map((part, index) => {
      if (urlRegex.test(part) && part.startsWith('http')) {
        return (
          <Link
            key={index}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            sx={{
              wordBreak: 'break-all',
              color: primaryMain,
              textDecorationColor: alpha(primaryMain, 0.3),
              '&:hover': {
                textDecorationColor: primaryMain
              }
            }}
          >
            {part}
          </Link>
        );
      }
      return part;
    });
  };
  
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
        const startDate = new Date(selectedDate);
        startDate.setHours(0, 0, 0, 0);
        const endDate = new Date(selectedDate);
        endDate.setHours(23, 59, 59, 999);

        const data =
          selectedCalendar === 'all'
            ? await getAllLocationEvents(startDate, endDate)
            : await getCalendarEvents(selectedCalendar, startDate, endDate);
        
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
              background: primaryGradient,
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
            color: textSecondary,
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
                background: successSurfaceGradient,
                border: `1px solid ${alpha(successMain, 0.2)}`,
                position: 'relative',
                overflow: 'hidden',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: `0 12px 32px ${alpha(successMain, 0.2)}`
                }
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                <Avatar sx={{ 
                  bgcolor: successMain, 
                  width: { xs: 48, sm: 56 }, 
                  height: { xs: 48, sm: 56 }
                }}>
                  <CalendarToday sx={{ fontSize: { xs: 24, sm: 28 } }} />
                </Avatar>
                <Typography variant="h3" sx={{ 
                  fontWeight: 800, 
                  color: successMain,
                  fontSize: { xs: '2rem', sm: '2.5rem' }
                }}>
                  {events.length}
                </Typography>
              </Box>
              <Typography variant="h6" sx={{ 
                fontWeight: 700, 
                color: successMain,
                mb: 0.5,
                fontSize: { xs: '1rem', sm: '1.125rem' }
              }}>
                Today's Appointments
              </Typography>
              <Typography variant="body2" sx={{ color: textSecondary }}>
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
                background: primarySurfaceGradient,
                border: `1px solid ${alpha(primaryMain, 0.2)}`,
                position: 'relative',
                overflow: 'hidden',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: `0 12px 32px ${alpha(primaryMain, 0.2)}`
                }
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                <Avatar sx={{ 
                  bgcolor: primaryMain, 
                  width: { xs: 48, sm: 56 }, 
                  height: { xs: 48, sm: 56 }
                }}>
                  <Assignment sx={{ fontSize: { xs: 24, sm: 28 } }} />
                </Avatar>
                <Typography variant="h3" sx={{ 
                  fontWeight: 800, 
                  color: primaryMain,
                  fontSize: { xs: '2rem', sm: '2.5rem' }
                }}>
                  {tasks.length}
                </Typography>
              </Box>
              <Typography variant="h6" sx={{ 
                fontWeight: 700, 
                color: primaryDark,
                mb: 0.5,
                fontSize: { xs: '1rem', sm: '1.125rem' }
              }}>
                Pending Tasks
              </Typography>
              <Typography variant="body2" sx={{ color: textSecondary }}>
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
                background: accentIndigoSurfaceGradient,
                border: `1px solid ${alpha(accentIndigo, 0.2)}`,
                position: 'relative',
                overflow: 'hidden',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: `0 12px 32px ${alpha(accentIndigo, 0.2)}`
                }
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                <Avatar sx={{ 
                  bgcolor: accentIndigo, 
                  width: { xs: 48, sm: 56 }, 
                  height: { xs: 48, sm: 56 }
                }}>
                  <Schedule sx={{ fontSize: { xs: 24, sm: 28 } }} />
                </Avatar>
                <Typography variant="h3" sx={{ 
                  fontWeight: 800, 
                  color: accentIndigo,
                  fontSize: { xs: '2rem', sm: '2.5rem' }
                }}>
                  {calendars.length}
                </Typography>
              </Box>
              <Typography variant="h6" sx={{ 
                fontWeight: 700, 
                color: accentIndigoDark,
                mb: 0.5,
                fontSize: { xs: '1rem', sm: '1.125rem' }
              }}>
                Active Calendars
              </Typography>
              <Typography variant="body2" sx={{ color: textSecondary }}>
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
                background: warningSurfaceGradient,
                border: `1px solid ${alpha(warningMain, 0.2)}`,
                position: 'relative',
                overflow: 'hidden',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: `0 12px 32px ${alpha(warningMain, 0.2)}`
                }
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                <Avatar sx={{ 
                  bgcolor: warningMain, 
                  width: { xs: 48, sm: 56 }, 
                  height: { xs: 48, sm: 56 }
                }}>
                  <TrendingUp sx={{ fontSize: { xs: 24, sm: 28 } }} />
                </Avatar>
                <Typography variant="h3" sx={{ 
                  fontWeight: 800, 
                  color: warningMain,
                  fontSize: { xs: '2rem', sm: '2.5rem' }
                }}>
                  {Math.round((events.length / Math.max(calendars.length, 1)) * 100)}%
                </Typography>
              </Box>
              <Typography variant="h6" sx={{ 
                fontWeight: 700, 
                color: warningDark,
                mb: 0.5,
                fontSize: { xs: '1rem', sm: '1.125rem' }
              }}>
                Productivity
              </Typography>
              <Typography variant="body2" sx={{ color: textSecondary }}>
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
                  background: alpha(primaryDark, 0.05)
                }
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                <Avatar sx={{ 
                  bgcolor: primarySurface,
                  color: primaryMain,
                  width: 48,
                  height: 48
                }}>
                  <Task />
                </Avatar>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="h6" sx={{ 
                    fontWeight: 700,
                    color: textPrimary,
                    fontSize: { xs: '1.125rem', sm: '1.25rem' }
                  }}>
                    Task Management
                  </Typography>
                  <Typography variant="body2" sx={{ color: textSecondary }}>
                    {tasks.length > 0 ? `${tasks.length} pending tasks` : 'No pending tasks'}
                  </Typography>
                </Box>
          {tasks.length > 0 && !tasksExpanded && (
                <Badge 
                  badgeContent={tasks.length} 
                  color="warning"
                  sx={{
                    '& .MuiBadge-badge': {
                      background: warningGradient,
                      color: 'white',
                      fontWeight: 700
                    }
                  }}
                >
                    <Notifications sx={{ color: warningMain }} />
                  </Badge>
                )}
              </Box>
        </AccordionSummary>
            
            <AccordionDetails sx={{ p: 0 }}>
              <Box sx={{ p: { xs: 2.5, sm: 3 }, pt: 0 }}>
                {tasksLoading && (
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', py: 4 }}>
                    <CircularProgress size={40} sx={{ color: primaryMain }} />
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
                    background: accentTealSurfaceGradient,
                    borderRadius: 3,
                    border: `1px solid ${alpha(accentTeal, 0.1)}`
                  }}>
                    <Avatar sx={{ 
                      width: 64, 
                      height: 64, 
                      bgcolor: accentTealSurface,
                      color: successMain,
                      mx: 'auto',
                      mb: 2
                    }}>
                      <CheckCircle sx={{ fontSize: 32 }} />
                    </Avatar>
                    <Typography variant="h6" sx={{ 
                      color: successMain, 
                      fontWeight: 700,
                      mb: 1 
                    }}>
                      All caught up!
                    </Typography>
                    <Typography variant="body1" sx={{ color: textSecondary }}>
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
                                color: textSecondary,
                                '&.Mui-checked': {
                                  color: successMain
                                },
                                '&:hover': {
                                  bgcolor: accentTealSurface
                                }
                              }}
                            />
                            <Avatar sx={{ 
                              width: 32, 
                              height: 32,
                              bgcolor: primarySurface,
                              color: primaryMain
                            }}>
                              <Assignment sx={{ fontSize: 18 }} />
                            </Avatar>
                          </Box>
                          
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography
                    variant="subtitle1"
                    sx={{ 
                                fontWeight: 700,
                                color: textPrimary,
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
                                  color: textSecondary,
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
                                    background: warningSurface,
                                    color: warningDark,
                                    border: `1px solid ${alpha(warningMain, 0.2)}`,
                                    fontWeight: 600,
                                    '& .MuiChip-icon': {
                                      color: warningDark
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
                              sx={{ color: primaryMain, mt: 1 }} 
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
          background: primarySurfaceGradient,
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
                  background: primaryGradient,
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
                      color: textPrimary,
                      fontSize: { xs: '1.25rem', sm: '1.5rem' },
                      mb: 0.5
                    }}
                  >
                    Today's Schedule
                  </Typography>
                  <Typography variant="body1" sx={{ 
                    color: textSecondary,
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
                        borderColor: alpha(primaryDark, 0.2)
                      }
                    }}
                  >
                    <MenuItem value="all">
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <DashboardIcon sx={{ fontSize: 18, color: successMain }} />
                        All Calendars
                      </Box>
                    </MenuItem>
                    {calendars.map(calendar => (
                      <MenuItem key={calendar.id} value={calendar.id}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <FilterList sx={{ fontSize: 18, color: primaryMain }} />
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
                      borderColor: alpha(primaryDark, 0.3),
                      color: primaryMain,
                      background: 'rgba(255,255,255,0.9)',
                      backdropFilter: 'blur(10px)',
                      '&:hover': {
                        borderColor: alpha(primaryDark, 0.4),
                        background: alpha(primaryMain, 0.08),
                        transform: 'translateY(-1px)',
                        boxShadow: `0 4px 12px ${alpha(primaryDark, 0.15)}`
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

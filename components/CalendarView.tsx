import React, { useState, useEffect } from 'react';
import { alpha, darken, PaletteColor } from '@mui/material/styles';
import {
  Box,
  Card,
  CardContent,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Grid,
  Button,
  ButtonGroup,
  CircularProgress,
  Alert,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  Avatar,
  Stack,
  Fade,
  Slide,
  Zoom,
  Paper,
  useTheme,
  useMediaQuery
} from '@mui/material';
import {
  ChevronLeft,
  ChevronRight,
  Today,
  CalendarToday,
  AccessTime,
  Person,
  Phone,
  Email,
  Pets,
  FilterList,
  ViewModule,
  ViewDay,
  ViewWeek,
  Event,
  Schedule
} from '@mui/icons-material';
import { format, addDays, startOfWeek, endOfWeek, startOfMonth, endOfMonth, isSameDay, isToday, startOfDay, endOfDay } from 'date-fns';
import {
  getCalendars,
  getCalendarGroups,
  getAllLocationEvents,
  getCalendarEvents,
  getGroupEvents,
  getUserEvents,
  getContact,
  getPetDetailsFromContact
} from '@/services/staff-api.service';
import PetIcons from './PetIcons';
import { findMatchingPetForAppointment, petHasActiveIcons, PetForAppointment } from '@/services/pet-icons.service';

// Types
interface CalendarEvent {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  contactId?: string;
  calendarId: string;
  calendarName?: string;
  calendarColor?: string;
  appointmentStatus: string;
  assignedUserId?: string;
  notes?: string;
}

interface Calendar {
  id: string;
  name: string;
  description?: string;
  eventColor?: string;
  isActive: boolean;
  calendarType: string;
}

interface CalendarGroup {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
}

type ViewType = 'month' | 'week' | 'day';
type FilterType = 'all' | 'calendar' | 'group' | 'user';

const CalendarView: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const primaryGradient = theme.customGradients?.primary || `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.light ?? theme.palette.primary.main} 100%)`;
  const primaryLight = theme.palette.primary.light ?? theme.palette.primary.main;
  const primaryGradientSubtle = `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.05)} 0%, ${alpha(primaryLight, 0.08)} 100%)`;
  const primaryGradientHover = theme.customGradients?.primaryHover || `linear-gradient(135deg, ${darken(theme.palette.primary.main, 0.1)} 0%, ${darken(primaryLight, 0.05)} 100%)`;
  const neutralCardShadow = `0 2px 4px ${alpha(theme.palette.common.black, 0.05)}`;
  const accentShadowStrong = `0 8px 24px ${alpha(theme.palette.primary.main, 0.3)}`;
  const accentShadowSoft = `0 4px 12px ${alpha(theme.palette.primary.main, 0.1)}`;
  const neutralGradient = `linear-gradient(135deg, ${alpha(theme.palette.text.secondary, 0.2)} 0%, ${alpha(theme.palette.text.secondary, 0.4)} 100%)`;
  const isTablet = useMediaQuery(theme.breakpoints.down('lg'));

  // State
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewType, setViewType] = useState<ViewType>('month');
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [selectedCalendarId, setSelectedCalendarId] = useState<string>('');
  const [selectedGroupId, setSelectedGroupId] = useState<string>('');
  
  const [calendars, setCalendars] = useState<Calendar[]>([]);
  const [groups, setGroups] = useState<CalendarGroup[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [eventDialogOpen, setEventDialogOpen] = useState(false);
  const [contactDetails, setContactDetails] = useState<any>(null);
  const [petDetails, setPetDetails] = useState<any>(null);

  // New state for pet icons
  const [petDataMap, setPetDataMap] = useState<Map<string, PetForAppointment | null>>(new Map());

  // Load initial data
  useEffect(() => {
    loadCalendarsAndGroups();
  }, []);

  // Load events when filter or date changes
  useEffect(() => {
    loadEvents();
  }, [currentDate, viewType, filterType, selectedCalendarId, selectedGroupId]);

  // Load pet data for all events when events change
  useEffect(() => {
    loadPetDataForEvents();
  }, [events]);

  const loadCalendarsAndGroups = async () => {
    try {
      setLoading(true);
      const [calendarsResponse, groupsResponse] = await Promise.all([
        getCalendars(),
        getCalendarGroups()
      ]);
      
      setCalendars(calendarsResponse.calendars || []);
      setGroups(groupsResponse.groups || []);
      setError(null);
    } catch (err: any) {
      console.error('Error loading calendars and groups:', err);
      setError('Failed to load calendars and groups. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const loadEvents = async () => {
    try {
      setLoading(true);
      
      // Calculate date range based on view type
      let startDate: Date;
      let endDate: Date;
      
      switch (viewType) {
        case 'day':
          startDate = startOfDay(currentDate);
          endDate = endOfDay(currentDate);
          break;
        case 'week':
          startDate = startOfWeek(currentDate, { weekStartsOn: 0 });
          endDate = endOfWeek(currentDate, { weekStartsOn: 0 });
          break;
        case 'month':
        default:
          startDate = startOfMonth(currentDate);
          endDate = endOfMonth(currentDate);
          break;
      }
      
      let eventsResponse;
      
      // Fetch events based on filter type
      switch (filterType) {
        case 'calendar':
          if (selectedCalendarId) {
            eventsResponse = await getCalendarEvents(selectedCalendarId, startDate, endDate);
          } else {
            eventsResponse = { events: [] };
          }
          break;
        case 'group':
          if (selectedGroupId) {
            eventsResponse = await getGroupEvents(selectedGroupId, startDate, endDate);
          } else {
            eventsResponse = { events: [] };
          }
          break;
        case 'user':
          eventsResponse = await getUserEvents(startDate, endDate);
          break;
        case 'all':
        default:
          eventsResponse = await getAllLocationEvents(startDate, endDate);
          break;
      }
      
      setEvents(eventsResponse.events || []);
      setError(null);
    } catch (err: any) {
      console.error('Error loading events:', err);
      setError('Failed to load events. Please try again.');
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  const loadPetDataForEvents = async () => {
    const newPetDataMap = new Map<string, PetForAppointment | null>();
    
    // Load pet data for each event with a contactId
    for (const event of events) {
      if (event.contactId) {
        try {
          const petMatch = await findMatchingPetForAppointment(event.contactId, event.title);
          newPetDataMap.set(event.id, petMatch);
        } catch (error) {
          console.error(`Error fetching pet data for event ${event.id}:`, error);
          newPetDataMap.set(event.id, null);
        }
      }
    }
    
    setPetDataMap(newPetDataMap);
  };

  const handleEventClick = async (event: CalendarEvent) => {
    setSelectedEvent(event);
    setEventDialogOpen(true);
    
    // Load contact and pet details
    if (event.contactId) {
      try {
        const [contact, petInfo] = await Promise.all([
          getContact(event.contactId),
          getPetDetailsFromContact(event.contactId, event.id)
        ]);
        setContactDetails(contact);
        setPetDetails(petInfo);
      } catch (error) {
        console.error('Error loading contact details:', error);
      }
    }
  };

  const navigateDate = (direction: 'prev' | 'next' | 'today') => {
    if (direction === 'today') {
      setCurrentDate(new Date());
      return;
    }
    
    const increment = direction === 'next' ? 1 : -1;
    
    switch (viewType) {
      case 'day':
        setCurrentDate(addDays(currentDate, increment));
        break;
      case 'week':
        setCurrentDate(addDays(currentDate, increment * 7));
        break;
      case 'month':
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + increment, 1));
        break;
    }
  };

  const getViewIcon = (view: ViewType) => {
    switch (view) {
      case 'day': return ViewDay;
      case 'week': return ViewWeek;
      case 'month': return ViewModule;
    }
  };

  const renderCalendarHeader = () => {
    let title = '';
    
    switch (viewType) {
      case 'day':
        title = format(currentDate, 'EEEE, MMMM d, yyyy');
        break;
      case 'week':
        const weekStart = startOfWeek(currentDate, { weekStartsOn: 0 });
        const weekEnd = endOfWeek(currentDate, { weekStartsOn: 0 });
        title = `${format(weekStart, 'MMM d')} - ${format(weekEnd, 'MMM d, yyyy')}`;
        break;
      case 'month':
        title = format(currentDate, 'MMMM yyyy');
        break;
    }
    
    return (
      <Fade in timeout={600}>
        <Paper 
          elevation={0}
          sx={{ 
            mb: 3,
            background: primaryGradientSubtle,
            border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
            borderRadius: 4,
            overflow: 'hidden'
          }}
        >
          <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
            <Box sx={{ 
              display: 'flex', 
              flexDirection: { xs: 'column', sm: 'row' },
              justifyContent: 'space-between', 
              alignItems: { xs: 'stretch', sm: 'center' },
              gap: { xs: 2, sm: 1 }
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ 
                  bgcolor: primaryGradient,
                  width: { xs: 40, sm: 48 },
                  height: { xs: 40, sm: 48 }
                }}>
                  <Event />
                </Avatar>
                <Box>
                  <Typography 
                    variant="h4" 
                    sx={{ 
                      fontWeight: 800,
                      fontSize: { xs: '1.5rem', sm: '2rem', md: '2.25rem' },
                      background: primaryGradient,
                      backgroundClip: 'text',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      mb: 0.5
                    }}
                  >
                    {title}
                  </Typography>
                  <Typography variant="body2" sx={{ 
                    color: 'text.secondary',
                    fontSize: '0.9rem',
                    fontWeight: 500
                  }}>
                    {events.length} appointment{events.length !== 1 ? 's' : ''} scheduled
                  </Typography>
                </Box>
              </Box>
              
              <Box sx={{ 
                display: 'flex', 
                alignItems: 'center',
                gap: 1,
                flexWrap: 'wrap'
              }}>
                <ButtonGroup 
                  variant="outlined" 
                  size={isMobile ? "small" : "medium"}
                  sx={{
                    '& .MuiButton-root': {
                      borderColor: alpha(theme.palette.primary.main, 0.2),
                      borderRadius: 2,
                      '&:hover': {
                        borderColor: alpha(theme.palette.primary.main, 0.4),
                        background: alpha(theme.palette.primary.main, 0.05)
                      }
                    }
                  }}
                >
                  <IconButton 
                    onClick={() => navigateDate('prev')}
                    sx={{ 
                      color: theme.palette.text.secondary,
                      '&:hover': { 
                        bgcolor: alpha(theme.palette.primary.main, 0.1),
                        transform: 'scale(1.05)'
                      },
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <ChevronLeft />
                  </IconButton>
                  
                  <Button
                    variant="outlined"
                    onClick={() => navigateDate('today')}
                    startIcon={<Today />}
                    sx={{
                      px: { xs: 2, sm: 3 },
                      py: 1,
                      fontWeight: 600,
                      color: theme.palette.primary.main,
                      borderColor: alpha(theme.palette.primary.main, 0.3),
                      background: alpha(theme.palette.common.white, 0.8),
                      '&:hover': {
                        background: alpha(theme.palette.primary.main, 0.1),
                        borderColor: alpha(theme.palette.primary.main, 0.4),
                        transform: 'translateY(-1px)',
                        boxShadow: accentShadowStrong
                      },
                      transition: 'all 0.3s ease'
                    }}
                  >
                    Today
                  </Button>
                  
                  <IconButton 
                    onClick={() => navigateDate('next')}
                    sx={{ 
                      color: theme.palette.text.secondary,
                      '&:hover': { 
                        bgcolor: alpha(theme.palette.primary.main, 0.1),
                        transform: 'scale(1.05)'
                      },
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <ChevronRight />
                  </IconButton>
                </ButtonGroup>
              </Box>
            </Box>
          </CardContent>
        </Paper>
      </Fade>
    );
  };

  const renderFilters = () => (
    <Slide direction="up" in timeout={800}>
      <Paper 
        elevation={0}
        sx={{ 
          mb: 3,
          background: alpha(theme.palette.common.white, 0.9),
          backdropFilter: 'blur(20px)',
          border: `1px solid ${alpha(theme.palette.common.black, 0.05)}`,
          borderRadius: 4,
          overflow: 'hidden'
        }}
      >
        <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: 2, 
            mb: 3 
          }}>
            <Avatar sx={{ 
              bgcolor: alpha(theme.palette.info.light || theme.palette.info.main, 0.1),
              color: theme.palette.info.light || theme.palette.info.main,
              width: 40,
              height: 40
            }}>
              <FilterList />
            </Avatar>
            <Box>
              <Typography variant="h6" sx={{ 
                fontWeight: 700,
                color: theme.palette.text.primary,
                fontSize: { xs: '1.1rem', sm: '1.25rem' }
              }}>
                Calendar Filters
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                Customize your calendar view
              </Typography>
            </Box>
          </Box>
          
          <Grid container spacing={{ xs: 2, sm: 3 }}>
            {/* View Type */}
            <Grid item xs={12} sm={6} lg={3}>
              <Typography variant="overline" sx={{ 
                color: 'text.secondary',
                fontSize: '0.7rem',
                fontWeight: 700,
                letterSpacing: '1px',
                mb: 1,
                display: 'block'
              }}>
                View Mode
              </Typography>
              <ButtonGroup variant="outlined" size="small" fullWidth>
                {(['day', 'week', 'month'] as ViewType[]).map((view) => {
                  const IconComponent = getViewIcon(view);
                  return (
                    <Button
                      key={view}
                      variant={viewType === view ? 'contained' : 'outlined'}
                      onClick={() => setViewType(view)}
                      startIcon={<IconComponent />}
                      sx={{
                        textTransform: 'capitalize',
                        fontWeight: 600,
                        borderRadius: 2,
                        py: 1.5,
                        background: viewType === view 
                          ? primaryGradient
                          : alpha(theme.palette.common.white, 0.9),
                        borderColor: viewType === view ? 'transparent' : alpha(theme.palette.primary.main, 0.2),
                        color: viewType === view ? theme.palette.common.white : theme.palette.text.secondary,
                        '&:hover': {
                          background: viewType === view 
                            ? primaryGradientHover
                            : alpha(theme.palette.primary.main, 0.05),
                          transform: 'translateY(-1px)',
                          boxShadow: viewType === view 
                            ? accentShadowStrong
                            : accentShadowSoft
                        },
                        transition: 'all 0.3s ease'
                      }}
                    >
                      {view}
                    </Button>
                  );
                })}
              </ButtonGroup>
            </Grid>
            
            {/* Filter Type */}
            <Grid item xs={12} sm={6} lg={3}>
              <FormControl fullWidth>
                <InputLabel>Filter by</InputLabel>
                <Select
                  value={filterType}
                  label="Filter by"
                  onChange={(e) => setFilterType(e.target.value as FilterType)}
                  sx={{ borderRadius: 2 }}
                >
                  <MenuItem value="all">All Events</MenuItem>
                  <MenuItem value="calendar">Specific Calendar</MenuItem>
                  <MenuItem value="group">Calendar Group</MenuItem>
                  <MenuItem value="user">My Events Only</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            {/* Conditional Calendar/Group Selection */}
            {filterType === 'calendar' && (
              <Grid item xs={12} sm={6} lg={3}>
                <FormControl fullWidth>
                  <InputLabel>Calendar</InputLabel>
                  <Select
                    value={selectedCalendarId}
                    label="Calendar"
                    onChange={(e) => setSelectedCalendarId(e.target.value)}
                    sx={{ borderRadius: 2 }}
                  >
                    {calendars.map((calendar) => (
                      <MenuItem key={calendar.id} value={calendar.id}>
                        {calendar.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            )}
            
            {filterType === 'group' && (
              <Grid item xs={12} sm={6} lg={3}>
                <FormControl fullWidth>
                  <InputLabel>Group</InputLabel>
                  <Select
                    value={selectedGroupId}
                    label="Group"
                    onChange={(e) => setSelectedGroupId(e.target.value)}
                    sx={{ borderRadius: 2 }}
                  >
                    {groups.map((group) => (
                      <MenuItem key={group.id} value={group.id}>
                        {group.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            )}
          </Grid>
        </CardContent>
      </Paper>
    </Slide>
  );

  const getStatusColor = (status: string | undefined | null) => {
    const statusLower = (status || '').toLowerCase();

    const makeColor = (paletteColor: PaletteColor) => ({
      bg: paletteColor.main,
      text: paletteColor.contrastText ?? theme.palette.common.white
    });

    if (statusLower.includes('confirmed')) {
      return makeColor(theme.palette.success);
    } else if (statusLower.includes('pending')) {
      return makeColor(theme.palette.warning);
    } else if (statusLower.includes('cancelled')) {
      return makeColor(theme.palette.error);
    } else if (statusLower.includes('completed')) {
      return makeColor(theme.palette.info);
    } else {
      return {
        bg: theme.palette.grey[600],
        text: theme.palette.getContrastText(theme.palette.grey[600])
      };
    }
  };

  const renderEvents = () => {
    if (loading) {
      return (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress size={40} sx={{ color: theme.palette.primary.main }} />
        </Box>
      );
    }

    if (error) {
      return (
        <Alert severity="error" sx={{ borderRadius: 3 }}>
          {error}
        </Alert>
      );
    }

    if (events.length === 0) {
      return (
        <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 4 }}>
          <Avatar sx={{ 
            width: 80, 
            height: 80, 
            bgcolor: alpha(theme.palette.primary.main, 0.1),
            color: theme.palette.primary.main,
            mx: 'auto',
            mb: 2
          }}>
            <CalendarToday sx={{ fontSize: 40 }} />
          </Avatar>
          <Typography variant="h5" sx={{ color: theme.palette.text.primary, fontWeight: 700, mb: 1 }}>
            No appointments found
          </Typography>
          <Typography variant="body1" sx={{ color: 'text.secondary' }}>
            Try adjusting your filters or selecting a different date range.
          </Typography>
        </Paper>
      );
    }

    // Group events by date
    const eventsByDate: Record<string, CalendarEvent[]> = {};
    events.forEach(event => {
      const dateKey = format(new Date(event.startTime), 'yyyy-MM-dd');
      if (!eventsByDate[dateKey]) {
        eventsByDate[dateKey] = [];
      }
      eventsByDate[dateKey].push(event);
    });

    // Sort dates
    const sortedDates = Object.keys(eventsByDate).sort();

    return (
      <Box>
        {sortedDates.map((date, dateIndex) => {
          const dayEvents = eventsByDate[date];
          return (
            <Fade key={date} in timeout={400 + (dateIndex * 100)}>
              <Paper
                elevation={0}
                sx={{
                  mb: 4,
                  borderRadius: 4,
                  background: alpha(theme.palette.common.white, 0.9),
                  backdropFilter: 'blur(20px)',
                  border: `1px solid ${alpha(theme.palette.common.black, 0.05)}`,
                  overflow: 'hidden'
                }}
              >
                <Box sx={{
                  p: { xs: 2, sm: 3 },
                  background: isToday(new Date(date))
                    ? primaryGradientSubtle
                    : alpha(theme.palette.background.paper, 0.8),
                  borderBottom: `1px solid ${alpha(theme.palette.common.black, 0.05)}`
                }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar sx={{ 
                      bgcolor: isToday(new Date(date)) 
                        ? primaryGradient
                        : alpha(theme.palette.text.secondary, 0.1),
                      color: isToday(new Date(date)) ? theme.palette.common.white : theme.palette.text.secondary,
                      width: 48,
                      height: 48
                    }}>
                      <CalendarToday />
                    </Avatar>
                    <Box sx={{ flex: 1 }}>
                      <Typography
                        variant="h6"
                        sx={{
                          fontWeight: 700,
                          color: isToday(new Date(date)) ? theme.palette.primary.main : theme.palette.text.primary,
                          fontSize: { xs: '1.1rem', sm: '1.25rem' },
                          mb: 0.5
                        }}
                      >
                        {format(new Date(date), 'EEEE, MMMM d')}
                        {isToday(new Date(date)) && (
                          <Chip 
                            label="Today" 
                            size="small" 
                            sx={{ 
                              ml: 2, 
                              background: primaryGradient,
                              color: 'white',
                              fontWeight: 700,
                              fontSize: '0.7rem'
                            }} 
                          />
                        )}
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                        {dayEvents.length} appointment{dayEvents.length !== 1 ? 's' : ''} scheduled
                      </Typography>
                    </Box>
                  </Box>
                </Box>
                
                <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                  <Grid container spacing={{ xs: 2, sm: 3 }}>
                    {dayEvents.map((event, eventIndex) => {
                      const statusColors = getStatusColor(event.appointmentStatus || 'scheduled');
                      const petData = petDataMap.get(event.id);
                      const shouldShowPetIcons = petData && petData.petData && petHasActiveIcons(petData.petData);
                      
                      return (
                        <Grid item xs={12} sm={6} lg={4} key={event.id}>
                          <Zoom in timeout={400 + (eventIndex * 50)}>
                            <Paper
                              elevation={0}
                              sx={{
                                cursor: 'pointer',
                                borderRadius: 3,
                                border: `2px solid ${event.calendarColor || theme.palette.info.main}33`,
                                background: `linear-gradient(135deg, ${event.calendarColor || theme.palette.info.main}08, ${event.calendarColor || theme.palette.info.main}15)`,
                                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                position: 'relative',
                                overflow: 'hidden',
                                '&:hover': {
                                  transform: 'translateY(-4px) scale(1.02)',
                                  boxShadow: `0 12px 32px ${event.calendarColor || theme.palette.info.main}25`,
                                  border: `2px solid ${event.calendarColor || theme.palette.info.main}66`,
                                },
                                '&::before': {
                                  content: '""',
                                  position: 'absolute',
                                  top: 0,
                                  left: 0,
                                  right: 0,
                                  height: 4,
                                  background: `linear-gradient(90deg, ${event.calendarColor || theme.palette.info.main}, ${event.calendarColor || theme.palette.info.main}CC)`
                                }
                              }}
                              onClick={() => handleEventClick(event)}
                            >
                              <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
                                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, mb: 2 }}>
                                  <Avatar sx={{ 
                                    width: 32, 
                                    height: 32,
                                    bgcolor: event.calendarColor || theme.palette.info.main,
                                    fontSize: 14
                                  }}>
                                    <AccessTime sx={{ fontSize: 16 }} />
                                  </Avatar>
                                  <Box sx={{ flex: 1, minWidth: 0 }}>
                                    <Typography variant="body2" sx={{ 
                                      color: 'text.secondary',
                                      fontWeight: 600,
                                      fontSize: '0.8rem'
                                    }}>
                                      {format(new Date(event.startTime), 'h:mm a')} - {format(new Date(event.endTime), 'h:mm a')}
                                    </Typography>
                                    <Typography variant="subtitle1" sx={{ 
                                      fontWeight: 700,
                                      color: theme.palette.text.primary,
                                      fontSize: '1rem',
                                      lineHeight: 1.3,
                                      mb: 1
                                    }}>
                                      {event.title}
                                    </Typography>
                                  </Box>
                                </Box>
                                
                                {/* Pet Icons Section */}
                                {shouldShowPetIcons && (
                                  <Box sx={{ mb: 2 }}>
                                    <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap">
                                      {petData.isMatched && petData.petData && (
                                        <Chip
                                          label={`🐕 ${petData.petData.name || petData.petData.pet_name || 'Pet'}`}
                                          size="small"
                                          sx={{
                                            backgroundColor: alpha(theme.palette.success.main, 0.1),
                                            color: theme.palette.success.main,
                                            border: `1px solid ${alpha(theme.palette.success.main, 0.3)}`,
                                            fontWeight: 600,
                                            fontSize: '0.65rem',
                                            height: 20
                                          }}
                                        />
                                      )}
                                      <PetIcons 
                                        petData={petData.petData} 
                                        size="small"
                                        maxIcons={3}
                                        variant="minimal"
                                      />
                                    </Stack>
                                  </Box>
                                )}
                                
                                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                                  <Chip
                                    label={event.appointmentStatus}
                                    size="small"
                                    sx={{
                                      background: `linear-gradient(135deg, ${statusColors.bg}, ${statusColors.bg}CC)`,
                                      color: statusColors.text,
                                      fontSize: '0.7rem',
                                      fontWeight: 700,
                                      height: 24,
                                      '& .MuiChip-label': {
                                        px: 1
                                      }
                                    }}
                                  />
                                  {event.calendarName && (
                                    <Chip
                                      label={event.calendarName}
                                      size="small"
                                      variant="outlined"
                                      sx={{ 
                                        fontSize: '0.7rem',
                                        height: 24,
                                        borderColor: alpha(theme.palette.primary.main, 0.2),
                                        color: theme.palette.text.secondary,
                                        fontWeight: 500
                                      }}
                                    />
                                  )}
                                </Box>
                                
                                {event.notes && (
                                  <Typography variant="body2" sx={{ 
                                    color: 'text.secondary',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    display: '-webkit-box',
                                    WebkitLineClamp: 2,
                                    WebkitBoxOrient: 'vertical',
                                    lineHeight: 1.4,
                                    fontSize: '0.85rem'
                                  }}>
                                    {event.notes}
                                  </Typography>
                                )}
                              </CardContent>
                            </Paper>
                          </Zoom>
                        </Grid>
                      );
                    })}
                  </Grid>
                </CardContent>
              </Paper>
            </Fade>
          )
        })}
      </Box>
    );
  };

  const renderEventDialog = () => (
    <Dialog
      open={eventDialogOpen}
      onClose={() => {
        setEventDialogOpen(false);
        setSelectedEvent(null);
        setContactDetails(null);
        setPetDetails(null);
      }}
      maxWidth="md"
      fullWidth
      sx={{
        '& .MuiDialog-paper': {
          borderRadius: 4,
          border: `1px solid ${alpha(theme.palette.common.black, 0.05)}`,
          background: alpha(theme.palette.common.white, 0.95),
          backdropFilter: 'blur(20px)'
        }
      }}
    >
      {selectedEvent && (
        <>
          <DialogTitle sx={{ p: 0 }}>
            <Box sx={{ 
              p: 3,
              background: `linear-gradient(135deg, ${selectedEvent.calendarColor || theme.palette.info.main}15, ${selectedEvent.calendarColor || theme.palette.info.main}08)`,
              borderBottom: `1px solid ${alpha(theme.palette.common.black, 0.05)}`
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ 
                  bgcolor: selectedEvent.calendarColor || theme.palette.info.main,
                  width: 56,
                  height: 56
                }}>
                  <CalendarToday sx={{ fontSize: 28 }} />
                </Avatar>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="h5" sx={{ 
                    fontWeight: 700,
                    color: theme.palette.text.primary,
                    mb: 0.5
                  }}>
                    {selectedEvent.title}
                  </Typography>
                  <Typography variant="body1" sx={{ 
                    color: 'text.secondary',
                    fontWeight: 500
                  }}>
                    {format(new Date(selectedEvent.startTime), 'EEEE, MMMM d, yyyy')}
                    {' • '}
                    {format(new Date(selectedEvent.startTime), 'h:mm a')} - {format(new Date(selectedEvent.endTime), 'h:mm a')}
                  </Typography>
                </Box>
              </Box>
            </Box>
          </DialogTitle>
          
          <DialogContent sx={{ p: 3 }}>
            <Stack spacing={3}>
              {/* Appointment Details */}
              <Box>
                <Typography variant="h6" sx={{ 
                  mb: 2, 
                  color: theme.palette.primary.main,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1
                }}>
                  <Event /> Appointment Details
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="body2" sx={{ 
                      color: 'text.secondary',
                      fontWeight: 600,
                      mb: 0.5
                    }}>
                      Status
                    </Typography>
                    <Chip
                      label={selectedEvent.appointmentStatus}
                      sx={{
                        background: `linear-gradient(135deg, ${getStatusColor(selectedEvent.appointmentStatus || 'scheduled').bg}, ${getStatusColor(selectedEvent.appointmentStatus || 'scheduled').bg}CC)`,
                        color: getStatusColor(selectedEvent.appointmentStatus || 'scheduled').text,
                        fontWeight: 700
                      }}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" sx={{ 
                      color: 'text.secondary',
                      fontWeight: 600,
                      mb: 0.5
                    }}>
                      Calendar
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 500 }}>
                      {selectedEvent.calendarName || 'Unknown'}
                    </Typography>
                  </Grid>
                </Grid>
                
                {selectedEvent.notes && (
                  <Box sx={{ mt: 3 }}>
                    <Typography variant="body2" sx={{ 
                      color: 'text.secondary',
                      fontWeight: 600,
                      mb: 1
                    }}>
                      Notes
                    </Typography>
                    <Paper sx={{ 
                      p: 2, 
                      bgcolor: alpha(theme.palette.background.paper, 0.8),
                      border: `1px solid ${alpha(theme.palette.common.black, 0.05)}`,
                      borderRadius: 2
                    }}>
                      <Typography variant="body1">{selectedEvent.notes}</Typography>
                    </Paper>
                  </Box>
                )}
              </Box>
              
              <Divider />
              
              {/* Contact Details */}
              {contactDetails && (
                <Box>
                  <Typography variant="h6" sx={{ 
                    mb: 2, 
                    color: theme.palette.primary.main,
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1
                  }}>
                    <Person /> Customer Information
                  </Typography>
                  <Paper sx={{ 
                    p: 2, 
                    bgcolor: alpha(theme.palette.background.paper, 0.8),
                    border: `1px solid ${alpha(theme.palette.common.black, 0.05)}`,
                    borderRadius: 2
                  }}>
                    <Grid container spacing={2}>
                      <Grid item xs={12}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                          <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), color: theme.palette.primary.main }}>
                            <Person />
                          </Avatar>
                          <Typography variant="h6" sx={{ fontWeight: 600 }}>
                            {contactDetails.contact?.firstName} {contactDetails.contact?.lastName}
                          </Typography>
                        </Box>
                        
                        {contactDetails.contact?.phone && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                            <Phone sx={{ fontSize: 20, color: 'text.secondary' }} />
                            <Typography variant="body1">{contactDetails.contact.phone}</Typography>
                          </Box>
                        )}
                        
                        {contactDetails.contact?.email && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Email sx={{ fontSize: 20, color: 'text.secondary' }} />
                            <Typography variant="body1">{contactDetails.contact.email}</Typography>
                          </Box>
                        )}
                      </Grid>
                    </Grid>
                  </Paper>
                </Box>
              )}
              
              {/* Pet Details */}
              {petDetails && petDetails.pets && petDetails.pets.length > 0 && (
                <Box>
                  <Typography variant="h6" sx={{ 
                    mb: 2, 
                    color: theme.palette.primary.main,
                    fontWeight: 700,
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: 1 
                  }}>
                    <Pets /> Pet Information
                  </Typography>
                  {petDetails.pets.map((pet: any, index: number) => (
                    <Paper 
                      key={index} 
                      sx={{ 
                        mb: 2,
                        p: 2.5,
                        border: pet.isCurrentlyBooked ? `2px solid ${theme.palette.success.main}` : `1px solid ${alpha(theme.palette.common.black, 0.05)}`,
                        borderRadius: 3,
                        bgcolor: pet.isCurrentlyBooked ? alpha(theme.palette.success.main, 0.05) : alpha(theme.palette.background.paper, 0.8)
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                        <Avatar sx={{ 
                          bgcolor: pet.isCurrentlyBooked ? theme.palette.success.main : alpha(theme.palette.primary.main, 0.1),
                          color: 'white'
                        }}>
                          <Pets />
                        </Avatar>
                        <Box>
                          <Typography variant="subtitle1" sx={{ 
                            fontWeight: 700,
                            color: theme.palette.text.primary
                          }}>
                            {pet.name}
                          </Typography>
                          {pet.isCurrentlyBooked && (
                            <Chip 
                              label="Booked for this appointment" 
                              size="small" 
                              sx={{ 
                                mt: 0.5,
                                bgcolor: theme.palette.success.main, 
                                color: 'white',
                                fontWeight: 600,
                                fontSize: '0.7rem'
                              }} 
                            />
                          )}
                        </Box>
                      </Box>
                      
                      <Grid container spacing={2}>
                        {pet.breed && (
                          <Grid item xs={6} sm={4}>
                            <Typography variant="body2" sx={{ 
                              color: 'text.secondary',
                              fontWeight: 600,
                              mb: 0.5
                            }}>
                              Breed
                            </Typography>
                            <Typography variant="body1">{pet.breed}</Typography>
                          </Grid>
                        )}
                        {pet.size && (
                          <Grid item xs={6} sm={4}>
                            <Typography variant="body2" sx={{ 
                              color: 'text.secondary',
                              fontWeight: 600,
                              mb: 0.5
                            }}>
                              Size
                            </Typography>
                            <Typography variant="body1">{pet.size}</Typography>
                          </Grid>
                        )}
                        {pet.hairLength && (
                          <Grid item xs={6} sm={4}>
                            <Typography variant="body2" sx={{ 
                              color: 'text.secondary',
                              fontWeight: 600,
                              mb: 0.5
                            }}>
                              Hair Length
                            </Typography>
                            <Typography variant="body1">{pet.hairLength}</Typography>
                          </Grid>
                        )}
                      </Grid>
                      
                      {(pet.notes || pet.bookingNotes || pet.eventNotes) && (
                        <Box sx={{ mt: 2 }}>
                          <Typography variant="body2" sx={{ 
                            color: 'text.secondary',
                            fontWeight: 600,
                            mb: 1
                          }}>
                            Notes
                          </Typography>
                          <Typography variant="body1" sx={{ 
                            fontStyle: 'italic',
                            color: theme.palette.text.secondary
                          }}>
                            {pet.notes || pet.bookingNotes || pet.eventNotes}
                          </Typography>
                        </Box>
                      )}
                    </Paper>
                  ))}
                </Box>
              )}
            </Stack>
          </DialogContent>
          
          <DialogActions sx={{ p: 3, pt: 0 }}>
            <Button 
              onClick={() => setEventDialogOpen(false)}
              variant="contained"
              sx={{
                borderRadius: 3,
                px: 4,
                py: 1.5,
                fontWeight: 600,
                background: neutralGradient,
                '&:hover': {
                  background: neutralGradient,
                  transform: 'translateY(-1px)',
                  boxShadow: `0 8px 24px ${alpha(theme.palette.info.dark || theme.palette.info.main, 0.3)}`
                },
                transition: 'all 0.3s ease'
              }}
            >
              Close
            </Button>
          </DialogActions>
        </>
      )}
    </Dialog>
  );

  return (
    <Box>
      {renderCalendarHeader()}
      {renderFilters()}
      {renderEvents()}
      {renderEventDialog()}
    </Box>
  );
};

export default CalendarView; 
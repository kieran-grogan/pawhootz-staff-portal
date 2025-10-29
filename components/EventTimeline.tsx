import React from 'react';
import { 
  Box, 
  Typography, 
  Alert, 
  CircularProgress, 
  Avatar,
  Fade,
  Slide,
  Paper,
  useTheme,
  useMediaQuery
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import {
  Schedule,
  EventAvailable,
  AccessTime,
  TrendingUp
} from '@mui/icons-material';
import EventCard from './EventCard';
import { format } from 'date-fns';

interface Event {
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
}

interface EventTimelineProps {
  events: Event[];
  loading: boolean;
  error: string | null;
  date?: Date;
}

const EventTimeline: React.FC<EventTimelineProps> = ({ 
  events, 
  loading, 
  error, 
  date = new Date() 
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const primaryLight = theme.palette.primary.light ?? theme.palette.primary.main;
  const primaryGradient =
    theme.customGradients.primary || `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${primaryLight} 100%)`;
  const timelineLineGradient = `linear-gradient(to bottom, ${alpha(theme.palette.primary.main, 0.3)}, ${alpha(primaryLight, 0.1)})`;

  // Sort events by start time
  const sortedEvents = [...events].sort((a, b) => {
    return new Date(a.startTime).getTime() - new Date(b.startTime).getTime();
  });
  
  // Format date display
  const dateDisplay = format(date, 'EEEE, MMMM d, yyyy');
  
  // Group events by hour for the timeline
  const groupedEvents: Record<string, Event[]> = {};
  
  sortedEvents.forEach(event => {
    const hour = format(new Date(event.startTime), 'h a');
    if (!groupedEvents[hour]) {
      groupedEvents[hour] = [];
    }
    groupedEvents[hour].push(event);
  });
  
  // Generate all hours of the business day (8 AM to 6 PM)
  const businessHours = [];
  for (let i = 8; i <= 18; i++) {
    const hour = i > 12 ? i - 12 : i;
    const period = i >= 12 ? 'PM' : 'AM';
    businessHours.push(`${hour} ${period}`);
  }
  
  if (loading) {
    return (
      <Fade in timeout={300}>
        <Box sx={{ 
          display: 'flex', 
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          py: 8,
          textAlign: 'center'
        }}>
          <Avatar sx={{
            width: 64,
            height: 64,
            bgcolor: alpha(theme.palette.primary.main, 0.1),
            color: theme.palette.primary.main,
            mb: 3
          }}>
            <CircularProgress 
              size={32} 
              thickness={4}
              sx={{ color: theme.palette.primary.main }} 
            />
          </Avatar>
          <Typography variant="h6" sx={{ 
            color: theme.palette.text.secondary,
            fontWeight: 600,
            mb: 1
          }}>
            Loading your schedule...
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Please wait while we fetch your appointments
          </Typography>
        </Box>
      </Fade>
    );
  }
  
  if (error) {
    return (
      <Slide direction="up" in timeout={400}>
        <Alert 
          severity="error" 
          sx={{ 
            borderRadius: 3,
            border: '1px solid rgba(239,68,68,0.2)',
            background: 'rgba(239,68,68,0.05)',
            '& .MuiAlert-icon': {
              fontSize: 28
            }
          }}
        >
          <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
            Failed to load appointments
          </Typography>
          {error}
        </Alert>
      </Slide>
    );
  }

  return (
    <Box>
      {/* Modern Header */}
      <Fade in timeout={600}>
        <Box sx={{ 
          mb: 4,
          p: { xs: 2.5, sm: 3 },
          background: 'linear-gradient(135deg, rgba(0,48,135,0.05) 0%, rgba(0,102,204,0.08) 100%)',
          borderRadius: 3,
          border: '1px solid rgba(0,48,135,0.1)'
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
            <Avatar sx={{ 
              bgcolor: primaryGradient,
              width: { xs: 48, sm: 56 },
              height: { xs: 48, sm: 56 }
            }}>
              <Schedule sx={{ fontSize: { xs: 24, sm: 28 } }} />
            </Avatar>
            <Box sx={{ flex: 1 }}>
              <Typography 
                variant="h4" 
                sx={{ 
                  fontWeight: 800,
                  background: primaryGradient,
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  fontSize: { xs: '1.5rem', sm: '2rem' },
                  mb: 0.5
                }}
              >
                {dateDisplay}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <EventAvailable sx={{ fontSize: 18, color: theme.palette.success.main }} />
                <Typography variant="body1" sx={{ 
                  color: theme.palette.text.secondary,
                  fontWeight: 600
                }}>
                  {sortedEvents.length} appointment{sortedEvents.length !== 1 ? 's' : ''} scheduled
                </Typography>
              </Box>
            </Box>
          </Box>
          
          {/* Stats */}
          {sortedEvents.length > 0 && (
            <Box sx={{ 
              display: 'flex', 
              gap: 2, 
              flexWrap: 'wrap',
              mt: 2
            }}>
              <Paper sx={{
                px: 2,
                py: 1,
                borderRadius: 2,
                background: 'rgba(16,185,129,0.1)',
                border: '1px solid rgba(16,185,129,0.2)',
                display: 'flex',
                alignItems: 'center',
                gap: 1
              }}>
                <AccessTime sx={{ fontSize: 16, color: theme.palette.success.main }} />
                <Typography variant="caption" sx={{ 
                  color: theme.palette.success.dark || theme.palette.success.main,
                  fontWeight: 700
                }}>
                  {format(new Date(sortedEvents[0].startTime), 'h:mm a')} - {format(new Date(sortedEvents[sortedEvents.length - 1].endTime), 'h:mm a')}
                </Typography>
              </Paper>
              
              <Paper sx={{
                px: 2,
                py: 1,
                borderRadius: 2,
                background: 'rgba(59,130,246,0.1)',
                border: '1px solid rgba(59,130,246,0.2)',
                display: 'flex',
                alignItems: 'center',
                gap: 1
              }}>
                <TrendingUp sx={{ fontSize: 16, color: theme.palette.info.main }} />
                <Typography variant="caption" sx={{ 
                  color: theme.palette.info.dark || theme.palette.info.main,
                  fontWeight: 700
                }}>
                  {Math.round((sortedEvents.length / businessHours.length) * 100)}% capacity
                </Typography>
              </Paper>
            </Box>
          )}
        </Box>
      </Fade>
      
      {sortedEvents.length === 0 ? (
        <Fade in timeout={800}>
          <Paper 
            elevation={0}
            sx={{ 
              p: { xs: 4, sm: 6 },
              textAlign: 'center',
              background: 'rgba(255,255,255,0.9)',
              borderRadius: 4,
              border: '1px solid rgba(0,0,0,0.05)'
            }}
          >
            <Avatar sx={{ 
              width: 80, 
              height: 80, 
              bgcolor: 'rgba(16,185,129,0.1)',
              color: theme.palette.success.main,
              mx: 'auto',
              mb: 3
            }}>
              <EventAvailable sx={{ fontSize: 40 }} />
            </Avatar>
            <Typography variant="h5" sx={{ 
              color: theme.palette.text.primary,
              fontWeight: 700,
              mb: 2
            }}>
              No appointments today
            </Typography>
            <Typography variant="body1" sx={{ 
              color: theme.palette.text.secondary,
              maxWidth: 400,
              mx: 'auto',
              lineHeight: 1.6
            }}>
              Your schedule is clear for today. Time to catch up on other tasks or take a well-deserved break!
            </Typography>
          </Paper>
        </Fade>
      ) : (
        <Slide direction="up" in timeout={800}>
          <Box sx={{ position: 'relative' }}>
            {/* Modern Timeline */}
            <Box 
              sx={{ 
                position: 'absolute', 
                left: { xs: '64px', sm: '104px' }, 
                top: 0, 
                bottom: 0, 
                width: '3px', 
                background: timelineLineGradient,
                borderRadius: '2px',
                zIndex: 0 
              }} 
            />
            
            {/* Timeline hours and events */}
            {businessHours.map((hour, index) => {
              const hasEvents = groupedEvents[hour];
              
              return (
                <Fade key={hour} in timeout={600 + (index * 50)}>
                  <Box>
                    <Box 
                      sx={{ 
                        display: 'flex', 
                        mb: { xs: 3, sm: 4 },
                        position: 'relative',
                        alignItems: 'flex-start'
                      }}
                    >
                      {/* Time label */}
                      <Box 
                        sx={{ 
                          width: { xs: '60px', sm: '80px' }, 
                          pr: { xs: 1, sm: 3 }, 
                          pt: 1,
                          textAlign: 'right',
                          position: 'sticky',
                          top: 80,
                          zIndex: 1
                        }}
                      >
                        <Paper 
                          elevation={0}
                          sx={{
                            px: { xs: 1, sm: 1.5 },
                            py: { xs: 0.5, sm: 0.75 },
                            borderRadius: 2,
                            background: hasEvents 
                              ? primaryGradient
                              : 'rgba(248,250,252,0.9)',
                            border: hasEvents 
                              ? 'none'
                              : '1px solid rgba(0,0,0,0.1)',
                            backdropFilter: 'blur(10px)',
                            display: 'inline-block'
                          }}
                        >
                          <Typography 
                            variant="body2" 
                            sx={{ 
                              fontWeight: 700, 
                              color: hasEvents ? theme.palette.common.white : theme.palette.text.secondary,
                              fontSize: { xs: '0.75rem', sm: '0.875rem' }
                            }}
                          >
                            {hour}
                          </Typography>
                        </Paper>
                      </Box>
                      
                      {/* Timeline dot */}
                      <Box 
                        sx={{ 
                          width: { xs: '16px', sm: '20px' }, 
                          height: { xs: '16px', sm: '20px' }, 
                          borderRadius: '50%', 
                          background: hasEvents 
                            ? primaryGradient
                            : 'rgba(203,213,225,0.8)',
                          border: '3px solid white',
                          boxShadow: hasEvents 
                            ? `0 4px 12px ${alpha(theme.palette.primary.main, 0.3)}`
                            : '0 2px 8px rgba(0,0,0,0.1)',
                          zIndex: 2,
                          mt: 1,
                          mx: { xs: 1, sm: 2 },
                          transform: hasEvents ? 'scale(1.1)' : 'scale(1)',
                          transition: 'all 0.3s ease'
                        }} 
                      />
                      
                      {/* Events for this hour */}
                      <Box sx={{ 
                        flex: 1,
                        minHeight: hasEvents ? 'auto' : { xs: '20px', sm: '24px' }
                      }}>
                        {hasEvents?.map((event, eventIndex) => (
                          <Fade key={event.id} in timeout={800 + (eventIndex * 100)}>
                            <Box sx={{ mb: 2 }}>
                              <EventCard event={event} />
                            </Box>
                          </Fade>
                        ))}
                      </Box>
                    </Box>
                  </Box>
                </Fade>
              );
            })}
          </Box>
        </Slide>
      )}
    </Box>
  );
};

export default EventTimeline; 

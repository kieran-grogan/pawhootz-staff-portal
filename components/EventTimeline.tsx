import React from 'react';
import { Box, Typography, Divider, Alert, CircularProgress } from '@mui/material';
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
  // Sort events by start time
  const sortedEvents = [...events].sort((a, b) => {
    return new Date(a.startTime).getTime() - new Date(b.startTime).getTime();
  });
  
  // Format date display
  const dateDisplay = format(date, 'EEEE, MMMM d, yyyy');
  
  // Group events by hour for the timeline
  const groupedEvents: Record<string, Event[]> = {};
  
  sortedEvents.forEach(event => {
    const hour = format(new Date(event.startTime), 'h a'); // e.g., "9 AM"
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
      <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
        <CircularProgress sx={{ color: '#003087' }} />
      </Box>
    );
  }
  
  if (error) {
    return (
      <Alert severity="error" sx={{ my: 2 }}>
        {error}
      </Alert>
    );
  }

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 600, color: '#003087' }}>
          Appointments for {dateDisplay}
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary', mt: 0.5 }}>
          {sortedEvents.length} appointments scheduled
        </Typography>
      </Box>
      
      {sortedEvents.length === 0 ? (
        <Alert severity="info" sx={{ mb: 2 }}>
          No appointments scheduled for this day.
        </Alert>
      ) : (
        <Box sx={{ position: 'relative' }}>
          {/* Timeline vertical line */}
          <Box 
            sx={{ 
              position: 'absolute', 
              left: '104px', 
              top: 0, 
              bottom: 0, 
              width: '2px', 
              bgcolor: '#e0e0e0', 
              zIndex: 0 
            }} 
          />
          
          {/* Timeline hours and events */}
          {businessHours.map(hour => (
            <Box key={hour}>
              <Box 
                sx={{ 
                  display: 'flex', 
                  mb: 2,
                  position: 'relative'
                }}
              >
                {/* Time label */}
                <Box 
                  sx={{ 
                    width: '80px', 
                    pr: 3, 
                    pt: 0.5,
                    textAlign: 'right',
                    position: 'sticky',
                    top: 0,
                  }}
                >
                  <Typography 
                    variant="body2" 
                    sx={{ 
                      fontWeight: 600, 
                      color: 'text.secondary' 
                    }}
                  >
                    {hour}
                  </Typography>
                </Box>
                
                {/* Timeline dot */}
                <Box 
                  sx={{ 
                    width: '12px', 
                    height: '12px', 
                    borderRadius: '50%', 
                    bgcolor: groupedEvents[hour] ? '#003087' : '#e0e0e0',
                    border: '2px solid white',
                    zIndex: 1,
                    mt: 0.5,
                    mx: 2
                  }} 
                />
                
                {/* Events for this hour */}
                <Box sx={{ flex: 1 }}>
                  {groupedEvents[hour]?.map(event => (
                    <EventCard key={event.id} event={event} />
                  ))}
                  
                  {!groupedEvents[hour] && (
                    <Box 
                      sx={{ 
                        height: '12px', 
                        mb: 2 
                      }} 
                    />
                  )}
                </Box>
              </Box>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
};

export default EventTimeline; 
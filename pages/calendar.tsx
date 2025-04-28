import React from 'react';
import StaffLayout from '../components/StaffLayout';
import { Typography } from '@mui/material';

// Placeholder for the calendar view component
const CalendarViewPlaceholder: React.FC = () => (
  <Typography variant="h4" sx={{ mt: 4, textAlign: 'center' }}>
    Calendar View Component - Coming Soon!
  </Typography>
);

const CalendarPage: React.FC = () => {
  return (
    <StaffLayout>
      <Typography variant="h5" sx={{ mb: 2, color: '#003087' }}>
        Staff Calendar
      </Typography>
      {/* TODO: Replace with actual CalendarView component (Task T-07) */}
      <CalendarViewPlaceholder />
    </StaffLayout>
  );
};

export default CalendarPage; 
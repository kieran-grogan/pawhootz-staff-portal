import React from 'react';
import StaffLayout from '../components/StaffLayout';
import CalendarView from '../components/CalendarView';
import { Typography } from '@mui/material';

const CalendarPage: React.FC = () => {
  return (
    <StaffLayout>
      <Typography variant="h5" sx={{ mb: 2, color: '#003087' }}>
        Staff Calendar
      </Typography>
      <CalendarView />
    </StaffLayout>
  );
};

export default CalendarPage; 
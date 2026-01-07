import React, { useEffect, useState, useMemo } from 'react';
import {
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Typography
} from '@mui/material';
import { format } from 'date-fns';
import { useStaffAuth } from '@/contexts/StaffAuthContext';
import { getAllLocationEvents } from '@/services/staff-api.service';
import { startOfDay, endOfDay } from 'date-fns';
import SchoolIcon from '@mui/icons-material/School';

const TrainingSchedule: React.FC = () => {
  const { locationId } = useStaffAuth();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dateFilter, setDateFilter] = useState<'today' | 'week' | 'month'>('today');

  useEffect(() => {
    if (!locationId) {
      setError('Location ID not found. Please log in again.');
      setLoading(false);
      return;
    }

    const loadAppointments = async () => {
      setLoading(true);
      setError(null);
      try {
        const today = new Date();
        let start: Date;
        let end: Date;

        switch (dateFilter) {
          case 'today':
            start = startOfDay(today);
            end = endOfDay(today);
            break;
          case 'week':
            start = startOfDay(today);
            end = endOfDay(new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000));
            break;
          case 'month':
            start = startOfDay(today);
            end = endOfDay(new Date(today.getFullYear(), today.getMonth() + 1, 0));
            break;
        }

        const { events } = await getAllLocationEvents(start, end);
        
        // Filter for training appointments
        const trainingEvents = events.filter((event: any) => {
          const title = (event.title || '').toLowerCase();
          const calendarName = (event.calendarName || '').toLowerCase();
          return title.includes('train') || title.includes('orientation') || title.includes('consultation') ||
                 calendarName.includes('train');
        });

        setAppointments(trainingEvents);
      } catch (err: any) {
        console.error('Error loading training schedule:', err);
        setError(err.message || 'Failed to load training schedule.');
      } finally {
        setLoading(false);
      }
    };

    loadAppointments();
  }, [locationId, dateFilter]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Stack spacing={3}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 900, mb: 1 }}>
              Training Schedule
            </Typography>
            <Typography variant="body2" color="text.secondary">
              View and manage training appointments and sessions
            </Typography>
          </Box>
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Time Period</InputLabel>
            <Select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value as typeof dateFilter)}
              label="Time Period"
            >
              <MenuItem value="today">Today</MenuItem>
              <MenuItem value="week">This Week</MenuItem>
              <MenuItem value="month">This Month</MenuItem>
            </Select>
          </FormControl>
        </Box>

        {error && (
          <Alert severity="error" onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {appointments.length === 0 ? (
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <SchoolIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="text.secondary">
              No training appointments
            </Typography>
          </Paper>
        ) : (
          <Stack spacing={2}>
            {appointments.map((appointment) => (
              <Card key={appointment.id} variant="outlined">
                <CardContent>
                  <Stack spacing={1}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="h6" sx={{ fontWeight: 700 }}>
                        {appointment.title || 'Untitled Appointment'}
                      </Typography>
                      {appointment.startTime && (
                        <Chip
                          label={format(new Date(appointment.startTime), 'h:mm a')}
                          size="small"
                          color="primary"
                        />
                      )}
                    </Box>
                    {appointment.contactName && (
                      <Typography variant="body2" color="text.secondary">
                        Client: {appointment.contactName}
                      </Typography>
                    )}
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </Stack>
        )}
      </Stack>
    </Box>
  );
};

export default TrainingSchedule;


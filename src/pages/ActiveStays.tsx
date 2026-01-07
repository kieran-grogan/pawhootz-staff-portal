import React, { useEffect, useState, useMemo } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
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
import { getActiveStays, checkOutStay, type Stay } from '@/services/staff-api.service';
import { getPetRecord, getContact } from '@/services/staff-api.service';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PetsIcon from '@mui/icons-material/Pets';
import PersonIcon from '@mui/icons-material/Person';

interface StayWithDetails extends Stay {
  petName?: string;
  contactName?: string;
}

const ActiveStays: React.FC = () => {
  const { locationId } = useStaffAuth();
  const [stays, setStays] = useState<StayWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState<'all' | 'Boarding' | 'Daycare'>('all');
  const [checkingOut, setCheckingOut] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!locationId) {
      setError('Location ID not found. Please log in again.');
      setLoading(false);
      return;
    }

    const loadStays = async () => {
      setLoading(true);
      setError(null);
      try {
        const activeStays = await getActiveStays(locationId);
        
        // Enrich with pet and contact names
        const enrichedStays = await Promise.all(
          activeStays.map(async (stay) => {
            const details: StayWithDetails = { ...stay };
            
            if (stay.petId) {
              try {
                const pet = await getPetRecord(stay.petId);
                details.petName = pet.name;
              } catch (err) {
                console.warn(`Failed to load pet ${stay.petId}:`, err);
              }
            }
            
            if (stay.contactId) {
              try {
                const contact = await getContact(stay.contactId);
                const contactName = contact?.contact?.name || contact?.name || 'Unknown';
                details.contactName = contactName;
              } catch (err) {
                console.warn(`Failed to load contact ${stay.contactId}:`, err);
              }
            }
            
            return details;
          })
        );
        
        setStays(enrichedStays);
      } catch (err: any) {
        console.error('Error loading active stays:', err);
        setError(err.message || 'Failed to load active stays.');
      } finally {
        setLoading(false);
      }
    };

    loadStays();
    
    // Refresh every 30 seconds
    const interval = setInterval(loadStays, 30000);
    return () => clearInterval(interval);
  }, [locationId]);

  const filteredStays = useMemo(() => {
    if (typeFilter === 'all') {
      return stays;
    }
    return stays.filter((stay) => stay.type === typeFilter);
  }, [stays, typeFilter]);

  const handleCheckOut = async (stay: StayWithDetails) => {
    if (!locationId || !stay.id) {
      return;
    }

    setCheckingOut((prev) => new Set(prev).add(stay.id));
    
    try {
      await checkOutStay(stay.id, new Date(), locationId);
      
      // Remove from list
      setStays((prev) => prev.filter((s) => s.id !== stay.id));
    } catch (err: any) {
      console.error('Error checking out stay:', err);
      alert(err.message || 'Failed to check out stay.');
    } finally {
      setCheckingOut((prev) => {
        const next = new Set(prev);
        next.delete(stay.id);
        return next;
      });
    }
  };

  const formatDateTime = (timestamp?: number): string => {
    if (!timestamp) return 'Not set';
    return format(new Date(timestamp), 'MMM d, yyyy h:mm a');
  };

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
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 900, mb: 1 }}>
            Active Stays
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage boarding and daycare stays currently checked in
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <FormControl size="small" sx={{ minWidth: 200 }}>
            <InputLabel>Filter by Type</InputLabel>
            <Select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as typeof typeFilter)}
              label="Filter by Type"
            >
              <MenuItem value="all">All Types</MenuItem>
              <MenuItem value="Boarding">Boarding</MenuItem>
              <MenuItem value="Daycare">Daycare</MenuItem>
            </Select>
          </FormControl>

          <Typography variant="body2" color="text.secondary">
            {filteredStays.length} active stay{filteredStays.length !== 1 ? 's' : ''}
          </Typography>
        </Box>

        {filteredStays.length === 0 ? (
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <PetsIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="text.secondary">
              No active stays
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              {typeFilter === 'all'
                ? 'There are no active boarding or daycare stays at this time.'
                : `There are no active ${typeFilter.toLowerCase()} stays at this time.`}
            </Typography>
          </Paper>
        ) : (
          <Stack spacing={2}>
            {filteredStays.map((stay) => (
              <Card key={stay.id} variant="outlined">
                <CardContent>
                  <Stack spacing={2}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <Stack spacing={1}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <PetsIcon fontSize="small" color="primary" />
                          <Typography variant="h6" sx={{ fontWeight: 700 }}>
                            {stay.petName || 'Unknown Pet'}
                          </Typography>
                          {stay.type && (
                            <Chip
                              label={stay.type}
                              size="small"
                              color={stay.type === 'Boarding' ? 'primary' : 'secondary'}
                              variant="outlined"
                            />
                          )}
                          {stay.status && (
                            <Chip
                              label={stay.status}
                              size="small"
                              color="success"
                              variant="filled"
                            />
                          )}
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <PersonIcon fontSize="small" color="action" />
                          <Typography variant="body2" color="text.secondary">
                            {stay.contactName || 'Unknown Contact'}
                          </Typography>
                        </Box>
                      </Stack>
                      <Button
                        variant="contained"
                        color="primary"
                        startIcon={<CheckCircleIcon />}
                        onClick={() => handleCheckOut(stay)}
                        disabled={checkingOut.has(stay.id)}
                        size="small"
                      >
                        {checkingOut.has(stay.id) ? 'Checking Out...' : 'Check Out'}
                      </Button>
                    </Box>

                    <Divider />

                    <Box
                      sx={{
                        display: 'grid',
                        gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                        gap: 2
                      }}
                    >
                      <Box>
                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                          CHECK-IN TIME
                        </Typography>
                        <Typography variant="body2" sx={{ mt: 0.5 }}>
                          {formatDateTime(stay.checkInDateTime)}
                        </Typography>
                      </Box>
                      <Box>
                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                          EXPECTED CHECK-OUT
                        </Typography>
                        <Typography variant="body2" sx={{ mt: 0.5 }}>
                          {stay.checkOutDateTime ? formatDateTime(stay.checkOutDateTime) : 'Not set'}
                        </Typography>
                      </Box>
                      {stay.roomTierUsed && (
                        <Box>
                          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                            ROOM TIER
                          </Typography>
                          <Typography variant="body2" sx={{ mt: 0.5 }}>
                            {stay.roomTierUsed}
                          </Typography>
                        </Box>
                      )}
                      {stay.webcamEnabled && (
                        <Box>
                          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                            WEBCAM
                          </Typography>
                          <Typography variant="body2" sx={{ mt: 0.5 }}>
                            Enabled
                          </Typography>
                        </Box>
                      )}
                    </Box>

                    {stay.notes && (
                      <>
                        <Divider />
                        <Box>
                          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                            NOTES
                          </Typography>
                          <Typography variant="body2" sx={{ mt: 0.5, whiteSpace: 'pre-wrap' }}>
                            {stay.notes}
                          </Typography>
                        </Box>
                      </>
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

export default ActiveStays;


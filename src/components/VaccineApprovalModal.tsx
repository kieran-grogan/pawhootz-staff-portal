import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  CircularProgress,
  Alert,
  Card,
  CardContent,
  Stack,
  Chip,
  Divider,
  IconButton,
  Link
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import DescriptionIcon from '@mui/icons-material/Description';
import { format } from 'date-fns';
import { VaccineRecord, searchPendingVaccineRecords, updateVaccineStatus } from '@/services/staff-api.service';
import { useStaffAuth } from '@/contexts/StaffAuthContext';

interface VaccineApprovalModalProps {
  open: boolean;
  onClose: () => void;
  onVaccineUpdated?: () => void;
}

const VaccineApprovalModal: React.FC<VaccineApprovalModalProps> = ({
  open,
  onClose,
  onVaccineUpdated
}) => {
  const { locationId } = useStaffAuth();
  const [vaccines, setVaccines] = useState<VaccineRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadPendingVaccines = async () => {
    if (!locationId) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const pendingVaccines = await searchPendingVaccineRecords(locationId);
      setVaccines(pendingVaccines);
    } catch (err: any) {
      console.error('Error loading pending vaccines:', err);
      setError(err.message || 'Failed to load pending vaccines');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && locationId) {
      loadPendingVaccines();
    }
  }, [open, locationId]);

  const handleApprove = async (vaccineId: string) => {
    if (!locationId) {
      return;
    }

    setUpdatingId(vaccineId);
    try {
      await updateVaccineStatus(vaccineId, 'Completed', locationId);
      setVaccines((prev) => prev.filter((v) => v.id !== vaccineId));
      if (onVaccineUpdated) {
        onVaccineUpdated();
      }
    } catch (err: any) {
      console.error('Error approving vaccine:', err);
      setError(err.message || 'Failed to approve vaccine');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleReject = async (vaccineId: string) => {
    if (!locationId) {
      return;
    }

    setUpdatingId(vaccineId);
    try {
      await updateVaccineStatus(vaccineId, 'Rejected', locationId);
      setVaccines((prev) => prev.filter((v) => v.id !== vaccineId));
      if (onVaccineUpdated) {
        onVaccineUpdated();
      }
    } catch (err: any) {
      console.error('Error rejecting vaccine:', err);
      setError(err.message || 'Failed to reject vaccine');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleClose = () => {
    setVaccines([]);
    setError(null);
    onClose();
  };

  const formatDate = (dateString?: string): string => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return format(date, 'MMM d, yyyy');
    } catch {
      return dateString;
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="md"
      aria-labelledby="vaccine-approval-title"
    >
      <DialogTitle
        id="vaccine-approval-title"
        sx={{
          bgcolor: (theme) => theme.palette.primary.main,
          color: (theme) => theme.palette.primary.contrastText
        }}
      >
        <Box>
          <Typography variant="h6" component="div">Vaccine Approval</Typography>
          <Typography variant="body2" component="div" sx={{ opacity: 0.9, mt: 0.5 }}>
            Review and approve pending vaccine records
          </Typography>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ bgcolor: 'background.paper', pt: 3 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
              Couldn't load vaccines
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Please try again. If this persists, check the GoHighLevel connection/token.
            </Typography>
            <Button variant="outlined" onClick={loadPendingVaccines} size="small">
              Retry
            </Button>
          </Box>
        ) : vaccines.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <CheckCircleIcon sx={{ fontSize: 64, color: 'success.main', mb: 2 }} />
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
              All caught up!
            </Typography>
            <Typography variant="body2" color="text.secondary">
              There are no pending vaccine records to review.
            </Typography>
          </Box>
        ) : (
          <Stack spacing={2}>
            {vaccines.map((vaccine) => (
              <Card key={vaccine.id} variant="outlined">
                <CardContent>
                  <Stack spacing={2}>
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="flex-start"
                      spacing={2}
                    >
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                          {vaccine.properties?.type || 'Unknown Vaccine Type'}
                        </Typography>
                        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                          <Chip
                            label="Pending"
                            color="warning"
                            size="small"
                            sx={{ fontWeight: 600 }}
                          />
                          {vaccine.properties?.vaccine_date && (
                            <Chip
                              label={`Date: ${formatDate(vaccine.properties.vaccine_date)}`}
                              variant="outlined"
                              size="small"
                            />
                          )}
                          {vaccine.properties?.expiration_date && (
                            <Chip
                              label={`Expires: ${formatDate(vaccine.properties.expiration_date)}`}
                              variant="outlined"
                              size="small"
                            />
                          )}
                        </Stack>
                      </Box>
                    </Stack>

                    {vaccine.properties?.notes && (
                      <>
                        <Divider />
                        <Typography variant="body2" color="text.secondary">
                          <strong>Notes:</strong> {vaccine.properties.notes}
                        </Typography>
                      </>
                    )}

                    {vaccine.properties?.document && (
                      <>
                        <Divider />
                        <Stack direction="row" spacing={1} alignItems="center">
                          <DescriptionIcon fontSize="small" color="action" />
                          <Link
                            href={vaccine.properties.document as string}
                            target="_blank"
                            rel="noopener noreferrer"
                            underline="hover"
                          >
                            View Document
                          </Link>
                        </Stack>
                      </>
                    )}

                    <Divider />

                    <Stack direction="row" spacing={1} justifyContent="flex-end">
                      <Button
                        variant="outlined"
                        color="error"
                        startIcon={<CancelIcon />}
                        onClick={() => handleReject(vaccine.id)}
                        disabled={updatingId === vaccine.id}
                        size="small"
                      >
                        {updatingId === vaccine.id ? 'Rejecting...' : 'Reject'}
                      </Button>
                      <Button
                        variant="contained"
                        color="success"
                        startIcon={<CheckCircleIcon />}
                        onClick={() => handleApprove(vaccine.id)}
                        disabled={updatingId === vaccine.id}
                        size="small"
                      >
                        {updatingId === vaccine.id ? 'Approving...' : 'Approve'}
                      </Button>
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </Stack>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={handleClose} color="inherit">
          Close
        </Button>
        {!loading && vaccines.length > 0 && (
          <Button onClick={loadPendingVaccines} variant="outlined" color="primary">
            Refresh
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default VaccineApprovalModal;


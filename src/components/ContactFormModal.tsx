import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  Box,
  CircularProgress,
  Alert,
  Stack,
  Grid
} from '@mui/material';
import {
  createContact,
  CreateContactData,
  CreateContactResponse
} from '@/services/staff-api.service';
import { getLocationId } from '@/services/oauth.service';

interface ContactFormModalProps {
  open: boolean;
  onClose: () => void;
  onContactCreated?: (contact: CreateContactResponse['contact']) => void;
}

const ContactFormModal: React.FC<ContactFormModalProps> = ({
  open,
  onClose,
  onContactCreated
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Form fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address1, setAddress1] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [postalCode, setPostalCode] = useState('');

  const locationId = getLocationId();

  const handleClose = () => {
    // Reset form state
    setFirstName('');
    setLastName('');
    setEmail('');
    setPhone('');
    setAddress1('');
    setCity('');
    setState('');
    setPostalCode('');
    setError(null);
    setSuccess(false);
    onClose();
  };

  const validateForm = (): boolean => {
    if (!firstName.trim() && !lastName.trim()) {
      setError('First name or last name is required');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    if (!locationId) {
      setError('Location ID not found. Please log in again.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const contactData: CreateContactData = {
        firstName: firstName.trim() || undefined,
        lastName: lastName.trim() || undefined,
        email: email.trim() || undefined,
        phone: phone.trim() || undefined,
        address1: address1.trim() || undefined,
        city: city.trim() || undefined,
        state: state.trim() || undefined,
        postalCode: postalCode.trim() || undefined
      };

      const response = await createContact(contactData, locationId);
      
      setSuccess(true);
      
      // Call callback and auto-close after 1.5 seconds
      if (onContactCreated) {
        onContactCreated(response.contact);
      }
      setTimeout(() => {
        handleClose();
      }, 1500);
    } catch (err: any) {
      console.error('Error creating contact:', err);
      setError(err.message || 'Failed to create contact. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="sm"
      aria-labelledby="contact-form-modal-title"
    >
      <DialogTitle
        id="contact-form-modal-title"
        sx={{
          bgcolor: (theme) => theme.palette.primary.main,
          color: (theme) => theme.palette.primary.contrastText
        }}
      >
        <Typography variant="h6">Add New Contact</Typography>
      </DialogTitle>

      <DialogContent sx={{ pt: 3 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            Contact created successfully!
          </Alert>
        )}

        <Stack spacing={3}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="First Name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                disabled={loading}
                error={!firstName.trim() && !lastName.trim() && firstName !== ''}
                helperText={!firstName.trim() && !lastName.trim() && firstName !== '' ? 'First or last name required' : ''}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Last Name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                disabled={loading}
                error={!firstName.trim() && !lastName.trim() && lastName !== ''}
              />
            </Grid>
          </Grid>

          <TextField
            fullWidth
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
          />

          <TextField
            fullWidth
            label="Phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            disabled={loading}
            placeholder="(555) 123-4567"
          />

          <TextField
            fullWidth
            label="Address"
            value={address1}
            onChange={(e) => setAddress1(e.target.value)}
            disabled={loading}
          />

          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="City"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                disabled={loading}
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <TextField
                fullWidth
                label="State"
                value={state}
                onChange={(e) => setState(e.target.value)}
                disabled={loading}
                inputProps={{ maxLength: 2 }}
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <TextField
                fullWidth
                label="ZIP Code"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                disabled={loading}
              />
            </Grid>
          </Grid>
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={handleClose} color="inherit" disabled={loading}>
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          color="primary"
          disabled={loading || success}
          startIcon={loading ? <CircularProgress size={20} /> : null}
        >
          {loading ? 'Creating...' : success ? 'Created!' : 'Create Contact'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ContactFormModal;




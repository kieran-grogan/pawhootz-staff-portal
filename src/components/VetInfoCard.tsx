import React from 'react';
import { Card, CardContent, Divider, Grid, Skeleton, Stack, Typography } from '@mui/material';
import BusinessIcon from '@mui/icons-material/Business';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import type { VetInfo } from '@/utils/petCard';

interface VetInfoCardProps {
  vetInfo: VetInfo | null;
  loading?: boolean;
}

const FieldRow: React.FC<{ icon: React.ReactNode; label: string; value?: string; loading?: boolean }> = ({
  icon,
  label,
  value,
  loading
}) => (
  <Stack direction="row" spacing={1.25} alignItems="flex-start">
    <Stack sx={{ pt: 0.25, color: 'text.secondary' }}>{icon}</Stack>
    <Stack spacing={0.25} sx={{ minWidth: 0 }}>
      <Typography variant="caption" sx={{ fontWeight: 700, letterSpacing: '0.08em', color: 'text.secondary' }}>
        {label}
      </Typography>
      {loading ? (
        <Skeleton variant="text" width="60%" />
      ) : (
        <Typography variant="body2" sx={{ fontWeight: value ? 600 : 400 }} noWrap>
          {value || 'Not provided'}
        </Typography>
      )}
    </Stack>
  </Stack>
);

const VetInfoCard: React.FC<VetInfoCardProps> = ({ vetInfo, loading = false }) => {
  return (
    <Card sx={{ borderRadius: 3 }}>
      <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
        <Stack spacing={2}>
          <Stack>
            <Typography variant="h6" sx={{ fontWeight: 800 }}>
              Veterinarian Information
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Primary clinic details for this client.
            </Typography>
          </Stack>

          <Divider />

          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <FieldRow
                icon={<BusinessIcon fontSize="small" />}
                label="Business Name"
                value={vetInfo?.businessName}
                loading={loading}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FieldRow
                icon={<PhoneIcon fontSize="small" />}
                label="Phone Number"
                value={vetInfo?.phone}
                loading={loading}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FieldRow icon={<EmailIcon fontSize="small" />} label="Email" value={vetInfo?.email} loading={loading} />
            </Grid>
            <Grid item xs={12} md={6}>
              <FieldRow
                icon={<LocationOnIcon fontSize="small" />}
                label="Address"
                value={vetInfo?.address}
                loading={loading}
              />
            </Grid>
          </Grid>
        </Stack>
      </CardContent>
    </Card>
  );
};

export default VetInfoCard;


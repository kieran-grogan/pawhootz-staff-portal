import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Checkbox,
  FormControlLabel,
  Stack,
  Typography
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import FrontDeskIcon from '@mui/icons-material/Storefront';
import GroomerIcon from '@mui/icons-material/ContentCut';
import { StaffRole, useStaffAuth } from '../contexts/StaffAuthContext';

const roleRouteMap: Record<StaffRole, string> = {
  frontdesk: '/frontdesk',
  groomer: '/dashboard'
};

const roleCopy: Record<StaffRole, { title: string; subtitle: string; description: string }> = {
  frontdesk: {
    title: 'Front Desk',
    subtitle: 'Check-in/out, today’s appointments, quick notes & follow-ups.',
    description: 'Mobile-first · Fast actions'
  },
  groomer: {
    title: 'Groomer',
    subtitle: 'Today’s queue, pet profiles, service progress & quick actions.',
    description: 'Mobile-first · Fast actions'
  }
};

const iconByRole: Record<StaffRole, React.ReactNode> = {
  frontdesk: <FrontDeskIcon fontSize="large" color="primary" />,
  groomer: <GroomerIcon fontSize="large" color="primary" />
};

const STORAGE_KEY = 'staff_role';

const RoleChooser: React.FC = () => {
  const navigate = useNavigate();
  const { role, setRole } = useStaffAuth();
  const [selectedRole, setSelectedRole] = useState<StaffRole | null>(role ?? null);
  const [rememberChoice, setRememberChoice] = useState<boolean>(() => {
    if (typeof window === 'undefined') {
      return false;
    }
    return localStorage.getItem(STORAGE_KEY) !== null;
  });

  useEffect(() => {
    if (role) {
      navigate(roleRouteMap[role], { replace: true });
    }
  }, [navigate, role]);

  const handleSelect = useCallback((nextRole: StaffRole) => {
    setSelectedRole(nextRole);
  }, []);

  const handleContinue = useCallback(() => {
    if (!selectedRole) {
      return;
    }

    setRole(selectedRole, { remember: rememberChoice });
    navigate(roleRouteMap[selectedRole], { replace: true });
  }, [navigate, rememberChoice, selectedRole, setRole]);

  const cards = useMemo(() => (['frontdesk', 'groomer'] as StaffRole[]).map((option) => {
    const copy = roleCopy[option];
    const isSelected = selectedRole === option;

    return (
      <Card
        key={option}
        elevation={isSelected ? 4 : 2}
        sx={{
          flex: 1,
          border: (theme) => `2px solid ${isSelected ? theme.palette.primary.main : theme.palette.divider}`,
          transition: (theme) => theme.transitions.create(['box-shadow', 'transform'], {
            duration: theme.transitions.duration.shorter
          })
        }}
      >
        <CardActionArea
          onClick={() => handleSelect(option)}
          sx={{
            height: '100%',
            alignItems: 'stretch'
          }}
        >
          <CardContent sx={{ p: 4 }}>
            <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
              <Box
                sx={{
                  bgcolor: (theme) => theme.palette.primary.light,
                  color: (theme) => theme.palette.primary.contrastText,
                  width: 48,
                  height: 48,
                  borderRadius: (theme) => theme.shape.borderRadius,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                {iconByRole[option]}
              </Box>
              <Typography variant="subtitle2" color="text.secondary">
                {copy.description}
              </Typography>
            </Stack>
            <Typography variant="h5" component="h2" sx={{ fontWeight: 700, mb: 1 }}>
              {copy.title}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {copy.subtitle}
            </Typography>
          </CardContent>
        </CardActionArea>
      </Card>
    );
  }), [handleSelect, selectedRole]);

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: (theme) => theme.palette.grey[50],
        px: 3,
        py: 6
      }}
    >
      <Box
        sx={{
          width: '100%',
          maxWidth: 720,
          bgcolor: 'background.paper',
          borderRadius: (theme) => theme.shape.borderRadius * 1.5,
          boxShadow: (theme) => theme.shadows[4],
          p: { xs: 3, md: 5 }
        }}
      >
        <Stack spacing={3}>
          <Box>
            <Typography variant="overline" sx={{ letterSpacing: '0.2em', color: 'text.secondary' }}>
              Staff Portal
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 700, mt: 1 }}>
              Choose your job to continue
            </Typography>
          </Box>

          <Stack spacing={2} direction={{ xs: 'column', md: 'row' }}>
            {cards}
          </Stack>

          <FormControlLabel
            control={
              <Checkbox
                color="primary"
                checked={rememberChoice}
                onChange={(event) => setRememberChoice(event.target.checked)}
              />
            }
            label="Remember my choice on this device"
          />

          <Box display="flex" justifyContent="flex-end">
            <Button
              variant="contained"
              color="primary"
              size="large"
              onClick={handleContinue}
              disabled={!selectedRole}
            >
              Continue
            </Button>
          </Box>
        </Stack>
      </Box>
    </Box>
  );
};

export default RoleChooser;

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Container,
  Fade,
  FormControlLabel,
  Grow,
  Paper,
  Stack,
  Switch,
  Typography,
  useTheme
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import FrontDeskIcon from '@mui/icons-material/Storefront';
import GroomerIcon from '@mui/icons-material/ContentCut';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { StaffRole, useStaffAuth } from '@/contexts/StaffAuthContext';
import { clientConfig, type RoleCopy } from '@/config/clientConfig';

const roleRouteMap: Record<StaffRole, string> = {
  frontdesk: '/frontdesk/queue',
  groomer: '/dashboard'
};

const iconByRole: Record<StaffRole, React.ReactNode> = {
  frontdesk: <FrontDeskIcon fontSize="large" color="primary" />,
  groomer: <GroomerIcon fontSize="large" color="primary" />
};

const defaultRoleCopy: Record<StaffRole, RoleCopy> = {
  frontdesk: {
    title: 'Front Desk',
    subtitle: 'Run arrivals, check-ins, and client updates from one command screen.',
    description: 'Live appointments | Notes & follow-ups | Optimized for tablets',
    segmentLabel: 'Client Operations'
  },
  groomer: {
    title: 'Grooming',
    subtitle: 'Stay on top of today\'s queue, pet profiles, and grooming progress.',
    description: 'Service statuses | Pet details | Back-of-house friendly',
    segmentLabel: 'Service Operations'
  }
};

const STORAGE_KEY = 'staff_role';

const RoleChooser: React.FC = () => {
  const navigate = useNavigate();
  const { role, setRole } = useStaffAuth();
  const theme = useTheme();
  const roleCopy = clientConfig.copy.roleCards as Partial<Record<StaffRole, RoleCopy>>;
  const [selectedRole, setSelectedRole] = useState<StaffRole | null>(role ?? null);
  const [rememberChoice, setRememberChoice] = useState<boolean>(() => {
    if (typeof window === 'undefined') {
      return false;
    }
    return localStorage.getItem(STORAGE_KEY) !== null;
  });
  const [hydrated, setHydrated] = useState<boolean>(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  // Removed auto-redirect - always show role selection page after OAuth
  // Users should explicitly choose their station even if a role is stored
  // useEffect(() => {
  //   if (role) {
  //     setSelectedRole(role);
  //     navigate(roleRouteMap[role], { replace: true });
  //   }
  // }, [navigate, role]);

  const backgroundGradient = useMemo(
    () =>
      `linear-gradient(165deg, ${theme.palette.grey?.[100] || '#f5f5f5'} 0%, ${
        theme.palette.background?.default || '#fafafa'
      } 55%, #ffffff 100%)`,
    [theme]
  );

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

  const cards = useMemo(
    () =>
      (['frontdesk', 'groomer'] as StaffRole[]).map((option, index) => {
        const copy = roleCopy[option] ?? defaultRoleCopy[option];
        const isSelected = selectedRole === option;

        return (
          <Grow key={option} in={hydrated} timeout={400 + index * 120}>
            <Card
              elevation={isSelected ? 6 : 1}
              sx={{
                flex: 1,
                position: 'relative',
                borderRadius: 3,
                overflow: 'hidden',
                border: (muiTheme) =>
                  `2px solid ${isSelected ? muiTheme.palette.primary.main : muiTheme.palette.divider}`,
                transition: (muiTheme) =>
                  muiTheme.transitions.create(['box-shadow', 'transform', 'border-color'], {
                    duration: muiTheme.transitions.duration.shorter
                  }),
                transform: isSelected ? 'translateY(-4px)' : 'none'
              }}
            >
              <CardActionArea onClick={() => handleSelect(option)} sx={{ height: '100%' }}>
                <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
                  <Stack spacing={2}>
                    <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between">
                      <Stack direction="row" spacing={2} alignItems="center">
                        <Box
                          sx={{
                            bgcolor: (muiTheme) => muiTheme.palette.primary.light,
                            color: (muiTheme) => muiTheme.palette.primary.contrastText,
                            width: 52,
                            height: 52,
                            borderRadius: 2,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: (muiTheme) => muiTheme.shadows[2]
                          }}
                        >
                          {iconByRole[option]}
                        </Box>
                        <Box>
                          {copy.segmentLabel && (
                            <Typography variant="overline" color="primary" sx={{ letterSpacing: '0.12em' }}>
                              {copy.segmentLabel}
                            </Typography>
                          )}
                          <Typography variant="h5" sx={{ fontWeight: 700 }}>
                            {copy.title}
                          </Typography>
                        </Box>
                      </Stack>
                      {isSelected && (
                        <Chip
                          color="primary"
                          variant="outlined"
                          size="small"
                          icon={<CheckCircleIcon fontSize="small" />}
                          label="Selected"
                        />
                      )}
                    </Stack>
                    <Typography variant="body1" color="text.secondary">
                      {copy.subtitle}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {copy.description}
                    </Typography>
                  </Stack>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grow>
        );
      }),
    [handleSelect, hydrated, roleCopy, selectedRole]
  );

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        bgcolor: backgroundGradient,
        py: { xs: 4, md: 6 }
      }}
    >
      <Container maxWidth="md">
        <Fade in={hydrated} timeout={500}>
          <Paper
            elevation={8}
            sx={{
              borderRadius: 4,
              overflow: 'hidden',
              backdropFilter: 'blur(8px)'
            }}
          >
            <Box sx={{ p: { xs: 3, sm: 5 } }}>
              <Stack spacing={4}>
                <Stack spacing={1}>
                  <Typography variant="overline" color="text.secondary" sx={{ letterSpacing: '0.2em' }}>
                    {clientConfig.appName}
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 800 }}>
                    Choose your station
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    Pick the workspace that matches what you're doing right now.
                  </Typography>
                </Stack>

                <Stack spacing={2} direction={{ xs: 'column', md: 'row' }}>
                  {cards}
                </Stack>

                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  spacing={2}
                  alignItems={{ xs: 'flex-start', sm: 'center' }}
                  justifyContent="space-between"
                >
                  <FormControlLabel
                    control={
                      <Switch
                        color="primary"
                        checked={rememberChoice}
                        onChange={(event) => setRememberChoice(event.target.checked)}
                      />
                    }
                    label="Remember my choice on this device"
                  />
                  <Button
                    variant="contained"
                    size="large"
                    endIcon={<ArrowForwardIcon />}
                    onClick={handleContinue}
                    disabled={!selectedRole}
                    sx={{ px: 4, py: 1.5, fontWeight: 600, width: { xs: '100%', sm: 'auto' } }}
                  >
                    Continue
                  </Button>
                </Stack>
              </Stack>
            </Box>
          </Paper>
        </Fade>
      </Container>
    </Box>
  );
};

export default RoleChooser;

/**
 * Appointment Pet Summary Component
 *
 * Enhanced pet display showing breed, size, service time, and flags in compact format
 */

import React from 'react';
import { Box, Typography, Chip, Tooltip, Stack } from '@mui/material';
import PetsIcon from '@mui/icons-material/Pets';
import WarningIcon from '@mui/icons-material/Warning';
import { Pet } from '@/services/staff-api.service';

export interface AppointmentPetSummaryProps {
  pets: Pet[];
  compact?: boolean;
  showTime?: boolean;
  showFlags?: boolean;
  primaryPetName?: string; // Name of the pet booked for this service
}

const getTimeChipColor = (time?: string): 'success' | 'warning' | 'error' => {
  if (time === '1') return 'success';
  if (time === '2') return 'warning';
  return 'error'; // 3+ hours
};

const getSizeLabel = (size?: string): string => {
  if (!size) return '';
  // Extract first word from size strings like "Small (Under 25 LBS)"
  return size.split(' ')[0];
};

const PetSummaryLine: React.FC<{ pet: Pet; showTime?: boolean; showFlags?: boolean }> = ({
  pet,
  showTime = true,
  showFlags = true,
}) => {
  const hasWarnings = pet.flags && pet.flags.length > 0;
  const flagsText = pet.flags?.join(', ');

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        flexWrap: 'wrap',
        py: 0.5,
      }}
    >
      <PetsIcon fontSize="small" color="action" />

      <Typography variant="body2" fontWeight={600} sx={{ minWidth: 'fit-content' }}>
        {pet.name}
      </Typography>

      {pet.breed && (
        <>
          <Typography variant="body2" color="text.secondary">•</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ minWidth: 'fit-content' }}>
            {pet.breed}
          </Typography>
        </>
      )}

      {pet.size && (
        <Chip
          label={getSizeLabel(pet.size)}
          size="small"
          variant="outlined"
          color="default"
          sx={{
            height: 20,
            fontSize: '0.7rem',
            fontWeight: 500,
            '& .MuiChip-label': { px: 1 },
          }}
        />
      )}

      {showTime && pet.time && (
        <Chip
          label={`${pet.time}h`}
          size="small"
          color={getTimeChipColor(pet.time)}
          sx={{
            height: 20,
            fontSize: '0.7rem',
            fontWeight: 600,
            '& .MuiChip-label': { px: 1 },
          }}
        />
      )}

      {showFlags && hasWarnings && (
        <Tooltip title={flagsText} arrow placement="top">
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
              cursor: 'help',
            }}
          >
            <WarningIcon fontSize="small" color="warning" />
            <Typography variant="caption" color="warning.main" fontWeight={600}>
              {pet.flags!.length > 1 ? `${pet.flags!.length} flags` : pet.flags![0]}
            </Typography>
          </Box>
        </Tooltip>
      )}
    </Box>
  );
};

const AppointmentPetSummary: React.FC<AppointmentPetSummaryProps> = ({
  pets,
  compact = false,
  showTime = true,
  showFlags = true,
  primaryPetName,
}) => {
  if (pets.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary" sx={{ py: 1 }}>
        No pets linked
      </Typography>
    );
  }

  if (compact) {
    // Compact view: Show ALL pets with highlighting for primary pet
    return (
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))',
          gap: 0.75,
        }}
      >
        {pets.map((pet, idx) => {
          const isPrimaryPet = primaryPetName && pet.name.toLowerCase() === primaryPetName.toLowerCase();

          return (
            <Tooltip
              key={idx}
              title={
                <Box sx={{ p: 0.5 }}>
                  <Typography variant="caption" display="block" fontWeight={600} sx={{ mb: 0.5 }}>
                    {pet.name}
                    {isPrimaryPet && ' (Booked)'}
                  </Typography>
                  {pet.breed && (
                    <Typography variant="caption" display="block">
                      Breed: {pet.breed}
                    </Typography>
                  )}
                  {pet.size && (
                    <Typography variant="caption" display="block">
                      Size: {getSizeLabel(pet.size)}
                    </Typography>
                  )}
                  {pet.time && (
                    <Typography variant="caption" display="block">
                      Service Time: {pet.time}h
                    </Typography>
                  )}
                  {pet.flags && pet.flags.length > 0 && (
                    <Typography variant="caption" display="block" color="warning.light" sx={{ mt: 0.5 }}>
                      ⚠️ {pet.flags.join(', ')}
                    </Typography>
                  )}
                </Box>
              }
              arrow
              placement="top"
            >
              <Chip
                icon={<PetsIcon fontSize="small" />}
                label={pet.name}
                size="small"
                variant={isPrimaryPet ? 'filled' : 'outlined'}
                color={isPrimaryPet ? 'primary' : (pet.flags && pet.flags.length > 0 ? 'warning' : 'default')}
                sx={{
                  height: 26,
                  fontWeight: isPrimaryPet ? 700 : 500,
                  borderWidth: isPrimaryPet ? 2 : 1.5,
                  width: '100%',
                  justifyContent: 'flex-start',
                  '& .MuiChip-label': {
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  },
                  '&:hover': {
                    bgcolor: isPrimaryPet
                      ? 'primary.dark'
                      : pet.flags && pet.flags.length > 0
                      ? 'warning.50'
                      : 'action.hover',
                    borderColor: isPrimaryPet
                      ? 'primary.dark'
                      : pet.flags && pet.flags.length > 0
                      ? 'warning.main'
                      : 'primary.main',
                  }
                }}
              />
            </Tooltip>
          );
        })}
      </Box>
    );
  }

  // Full view: Show detailed pet info per line
  return (
    <Stack spacing={0.5}>
      {pets.map((pet, idx) => (
        <PetSummaryLine key={idx} pet={pet} showTime={showTime} showFlags={showFlags} />
      ))}
    </Stack>
  );
};

export default AppointmentPetSummary;

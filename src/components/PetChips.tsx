import React from 'react';
import { Chip, Skeleton, Stack, Tooltip } from '@mui/material';
import type { Pet } from '../../services/staff-api.service';

interface PetChipsProps {
  pets: Pet[];
  loading?: boolean;
}

const PetChips: React.FC<PetChipsProps> = ({ pets, loading = false }) => {
  if (loading) {
    return (
      <Stack direction="row" spacing={1} flexWrap="wrap">
        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton key={index} variant="rounded" width={72} height={28} />
        ))}
      </Stack>
    );
  }

  if (pets.length === 0) {
    return <Chip label="No pets linked" size="small" variant="outlined" color="default" />;
  }

  return (
    <Stack direction="row" spacing={1} flexWrap="wrap">
      {pets.map((pet) => {
        const flags = pet.flags?.join(', ');
        const chip = (
          <Chip
            label={pet.name}
            size="small"
            color="primary"
            variant="outlined"
          />
        );

        if (!flags) {
          return (
            <React.Fragment key={pet.id}>
              {chip}
            </React.Fragment>
          );
        }

        return (
          <Tooltip key={pet.id} title={flags} arrow>
            {chip}
          </Tooltip>
        );
      })}
    </Stack>
  );
};

export default PetChips;

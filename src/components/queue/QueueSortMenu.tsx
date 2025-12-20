/**
 * Queue Sort Menu Component
 *
 * Dropdown menu for selecting sort order
 */

import React from 'react';
import {
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  SelectChangeEvent,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import SortIcon from '@mui/icons-material/Sort';
import ScheduleIcon from '@mui/icons-material/Schedule';
import SortByAlphaIcon from '@mui/icons-material/SortByAlpha';
import TimelineIcon from '@mui/icons-material/Timeline';
import TimerIcon from '@mui/icons-material/Timer';
import { SortOption } from '@/utils/appointmentFilters';

export interface QueueSortMenuProps {
  value: SortOption;
  onChange: (value: SortOption) => void;
}

interface SortOptionConfig {
  value: SortOption;
  label: string;
  icon: React.ReactNode;
  description: string;
}

const sortOptions: SortOptionConfig[] = [
  {
    value: 'time_asc',
    label: 'Time (Earliest First)',
    icon: <ScheduleIcon fontSize="small" />,
    description: 'Default - earliest appointments first',
  },
  {
    value: 'time_desc',
    label: 'Time (Latest First)',
    icon: <ScheduleIcon fontSize="small" />,
    description: 'Latest appointments first',
  },
  {
    value: 'name_asc',
    label: 'Name (A-Z)',
    icon: <SortByAlphaIcon fontSize="small" />,
    description: 'Alphabetical by client name',
  },
  {
    value: 'status_progress',
    label: 'Status Progress',
    icon: <TimelineIcon fontSize="small" />,
    description: 'Group by status, then by time',
  },
  {
    value: 'duration_desc',
    label: 'Duration (Longest First)',
    icon: <TimerIcon fontSize="small" />,
    description: 'Longest appointments first',
  },
];

const QueueSortMenu: React.FC<QueueSortMenuProps> = ({ value, onChange }) => {
  const handleChange = (event: SelectChangeEvent<SortOption>) => {
    onChange(event.target.value as SortOption);
  };

  const currentOption = sortOptions.find((opt) => opt.value === value);

  return (
    <FormControl size="small" sx={{ minWidth: 220 }}>
      <InputLabel id="sort-select-label">Sort By</InputLabel>
      <Select
        labelId="sort-select-label"
        value={value}
        onChange={handleChange}
        label="Sort By"
        renderValue={() => (
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {currentOption?.icon}
            {currentOption?.label}
          </span>
        )}
      >
        {sortOptions.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            <ListItemIcon sx={{ minWidth: 36 }}>{option.icon}</ListItemIcon>
            <ListItemText
              primary={option.label}
              secondary={option.description}
              secondaryTypographyProps={{ variant: 'caption' }}
            />
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
};

export default QueueSortMenu;

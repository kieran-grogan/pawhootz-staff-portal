/**
 * Queue Filter Bar Component
 *
 * Multi-dimensional filtering: service/calendar type and time blocks
 */

import React from 'react';
import {
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  OutlinedInput,
  SelectChangeEvent,
  Button,
  Tooltip,
} from '@mui/material';
import FilterListIcon from '@mui/icons-material/FilterList';
import ClearIcon from '@mui/icons-material/Clear';
import { QueueFilters } from '@/utils/appointmentFilters';

export interface Calendar {
  id: string;
  name: string;
  type: string;
}

export interface QueueFilterBarProps {
  filters: QueueFilters;
  onFiltersChange: (filters: QueueFilters) => void;
  calendars: Calendar[];
  hasActiveFilters: boolean;
  onReset: () => void;
}

const QueueFilterBar: React.FC<QueueFilterBarProps> = ({
  filters,
  onFiltersChange,
  calendars,
  hasActiveFilters,
  onReset,
}) => {
  const handleCalendarChange = (event: SelectChangeEvent<string[]>) => {
    const {
      target: { value },
    } = event;
    onFiltersChange({
      ...filters,
      calendarIds: typeof value === 'string' ? value.split(',') : value,
    });
  };

  const handleTimeBlockChange = (
    _event: React.MouseEvent<HTMLElement>,
    newTimeBlock: 'all' | 'morning' | 'afternoon' | 'evening' | null
  ) => {
    if (newTimeBlock !== null) {
      onFiltersChange({
        ...filters,
        timeBlock: newTimeBlock,
      });
    }
  };

  const getSelectedCalendarNames = (): string => {
    if (filters.calendarIds.length === 0) {
      return 'All Services';
    }
    if (filters.calendarIds.length === 1) {
      const calendar = calendars.find((c) => c.id === filters.calendarIds[0]);
      return calendar?.name || 'Unknown';
    }
    return `${filters.calendarIds.length} selected`;
  };

  return (
    <Box>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ md: 'center' }}>
        {/* Service/Calendar Filter */}
        <FormControl sx={{ minWidth: 200, maxWidth: 300 }} size="small">
          <InputLabel id="calendar-filter-label">Service Type</InputLabel>
          <Select
            labelId="calendar-filter-label"
            multiple
            value={filters.calendarIds}
            onChange={handleCalendarChange}
            input={<OutlinedInput label="Service Type" />}
            renderValue={() => getSelectedCalendarNames()}
          >
            <MenuItem value="" disabled>
              <em>Select services to filter</em>
            </MenuItem>
            {calendars.map((calendar) => (
              <MenuItem key={calendar.id} value={calendar.id}>
                <Chip
                  label={calendar.name}
                  size="small"
                  color={filters.calendarIds.includes(calendar.id) ? 'primary' : 'default'}
                  sx={{ mr: 1 }}
                />
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {/* Time Block Filter */}
        <Box>
          <ToggleButtonGroup
            value={filters.timeBlock}
            exclusive
            onChange={handleTimeBlockChange}
            size="small"
            aria-label="time block filter"
          >
            <ToggleButton value="all" aria-label="all day">
              All Day
            </ToggleButton>
            <ToggleButton value="morning" aria-label="morning">
              Morning
            </ToggleButton>
            <ToggleButton value="afternoon" aria-label="afternoon">
              Afternoon
            </ToggleButton>
            <ToggleButton value="evening" aria-label="evening">
              Evening
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>

        {/* Active Filters Indicator & Reset */}
        {hasActiveFilters && (
          <Tooltip title="Clear all filters">
            <Button
              variant="outlined"
              size="small"
              startIcon={<ClearIcon />}
              onClick={onReset}
              sx={{ whiteSpace: 'nowrap' }}
            >
              Clear Filters
            </Button>
          </Tooltip>
        )}

        {/* Filter Icon Indicator */}
        {hasActiveFilters && (
          <Chip
            icon={<FilterListIcon />}
            label={`${getActiveFilterCount(filters)} active`}
            color="primary"
            size="small"
            variant="filled"
          />
        )}
      </Stack>

      {/* Time Block Descriptions */}
      <Stack direction="row" spacing={1} sx={{ mt: 1, ml: 1 }}>
        {filters.timeBlock !== 'all' && (
          <Chip
            label={getTimeBlockDescription(filters.timeBlock)}
            size="small"
            variant="outlined"
            color="info"
          />
        )}
      </Stack>
    </Box>
  );
};

// Helper functions
const getActiveFilterCount = (filters: QueueFilters): number => {
  let count = 0;
  if (filters.calendarIds.length > 0) count++;
  if (filters.timeBlock !== 'all') count++;
  return count;
};

const getTimeBlockDescription = (
  timeBlock: 'all' | 'morning' | 'afternoon' | 'evening'
): string => {
  switch (timeBlock) {
    case 'morning':
      return 'Before 12:00 PM';
    case 'afternoon':
      return '12:00 PM - 5:00 PM';
    case 'evening':
      return 'After 5:00 PM';
    default:
      return '';
  }
};

export default QueueFilterBar;

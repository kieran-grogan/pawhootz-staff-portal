/**
 * Consolidated Queue Control Toolbar
 *
 * All-in-one toolbar combining search, filters, sort, and status in a single row
 */

import React from 'react';
import {
  Box,
  Paper,
  TextField,
  InputAdornment,
  IconButton,
  FormControl,
  Select,
  MenuItem,
  ToggleButton,
  ToggleButtonGroup,
  Chip,
  Stack,
  SelectChangeEvent,
  Tooltip,
  OutlinedInput,
  InputLabel,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import FilterListIcon from '@mui/icons-material/FilterList';
import SortIcon from '@mui/icons-material/Sort';
import ViewListIcon from '@mui/icons-material/ViewList';
import TimelineIcon from '@mui/icons-material/Timeline';
import { AppointmentStatus } from '@/components/StatusBadge';
import { QueueFilters, SortOption } from '@/utils/appointmentFilters';

export type QueueView = 'list' | 'timeline';

export interface Calendar {
  id: string;
  name: string;
  type: string;
}

export interface QueueControlToolbarProps {
  // Search
  searchQuery: string;
  onSearchChange: (value: string) => void;

  // Filters
  filters: QueueFilters;
  onFiltersChange: (filters: QueueFilters) => void;
  calendars: Calendar[];

  // Sort
  sortOption: SortOption;
  onSortChange: (value: SortOption) => void;

  // Status
  statusFilter: 'all' | AppointmentStatus;
  onStatusFilterChange: (event: React.MouseEvent<HTMLElement>, value: 'all' | AppointmentStatus | null) => void;
  statusOptions: Array<{ value: 'all' | AppointmentStatus; label: string; count: number }>;

  // View toggle (optional - for timeline feature)
  view?: QueueView;
  onViewChange?: (view: QueueView) => void;
  showViewToggle?: boolean;

  // Stats
  totalResults: number;
  totalAppointments: number;
}

const SORT_OPTIONS: Array<{ value: SortOption; label: string }> = [
  { value: 'time_asc', label: 'Time ↑' },
  { value: 'time_desc', label: 'Time ↓' },
  { value: 'name_asc', label: 'Name A-Z' },
  { value: 'status_progress', label: 'Status' },
  { value: 'duration_desc', label: 'Duration' },
];

const QueueControlToolbar: React.FC<QueueControlToolbarProps> = ({
  searchQuery,
  onSearchChange,
  filters,
  onFiltersChange,
  calendars,
  sortOption,
  onSortChange,
  statusFilter,
  onStatusFilterChange,
  statusOptions,
  view,
  onViewChange,
  showViewToggle = false,
  totalResults,
  totalAppointments,
}) => {
  const handleCalendarChange = (event: SelectChangeEvent<string[]>) => {
    const { target: { value } } = event;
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

  const handleClearSearch = () => {
    onSearchChange('');
  };

  const getSelectedCalendarNames = (): string => {
    if (filters.calendarIds.length === 0) return 'All Services';
    if (filters.calendarIds.length === 1) {
      const calendar = calendars.find((c) => c.id === filters.calendarIds[0]);
      return calendar?.name || 'Unknown';
    }
    return `${filters.calendarIds.length} selected`;
  };

  const hasActiveFilters = filters.calendarIds.length > 0 || filters.timeBlock !== 'all';
  const showResults = searchQuery.trim().length > 0;

  return (
    <Paper
      elevation={1}
      sx={{
        p: 2,
        borderRadius: 2,
        bgcolor: 'background.paper',
        border: (theme) => `1px solid ${theme.palette.divider}`,
      }}
    >
      <Stack spacing={2}>
        {/* Main Controls Row */}
        <Stack
          direction={{ xs: 'column', lg: 'row' }}
          spacing={2}
          alignItems={{ lg: 'center' }}
          flexWrap="wrap"
        >
          {/* Queue Search */}
          <Box sx={{ flex: { lg: '0 1 300px' }, width: { xs: '100%', lg: 'auto' } }}>
            <TextField
              fullWidth
              size="small"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search queue by name, pet, phone..."
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
                endAdornment: searchQuery && (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={handleClearSearch} edge="end">
                      <ClearIcon fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              sx={{ bgcolor: 'background.default' }}
            />
          </Box>

          {/* Service Type Filter */}
          <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 180 } }}>
            <InputLabel id="service-type-label">Service</InputLabel>
            <Select
              labelId="service-type-label"
              multiple
              value={filters.calendarIds}
              onChange={handleCalendarChange}
              input={<OutlinedInput label="Service" />}
              renderValue={() => getSelectedCalendarNames()}
              sx={{ bgcolor: 'background.default' }}
            >
              {calendars.map((calendar) => (
                <MenuItem key={calendar.id} value={calendar.id}>
                  {calendar.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Time Block Filter */}
          <ToggleButtonGroup
            value={filters.timeBlock}
            exclusive
            onChange={handleTimeBlockChange}
            size="small"
            sx={{ flexShrink: 0 }}
          >
            <ToggleButton value="all">All Day</ToggleButton>
            <ToggleButton value="morning">AM</ToggleButton>
            <ToggleButton value="afternoon">PM</ToggleButton>
            <ToggleButton value="evening">Eve</ToggleButton>
          </ToggleButtonGroup>

          {/* Sort */}
          <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 140 } }}>
            <InputLabel id="sort-label">
              <Stack direction="row" spacing={0.5} alignItems="center">
                <SortIcon fontSize="small" />
                <span>Sort</span>
              </Stack>
            </InputLabel>
            <Select
              labelId="sort-label"
              value={sortOption}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              label="Sort"
              sx={{ bgcolor: 'background.default' }}
            >
              {SORT_OPTIONS.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Spacer to push status to the right on large screens */}
          <Box sx={{ flex: 1, display: { xs: 'none', lg: 'block' } }} />

          {/* View Toggle (Timeline Feature) */}
          {showViewToggle && view && onViewChange && (
            <ToggleButtonGroup
              value={view}
              exclusive
              onChange={(_, newView) => newView && onViewChange(newView)}
              size="small"
              sx={{ flexShrink: 0 }}
            >
              <ToggleButton value="list">
                <Tooltip title="List View">
                  <ViewListIcon fontSize="small" />
                </Tooltip>
              </ToggleButton>
              <ToggleButton value="timeline">
                <Tooltip title="Timeline View">
                  <TimelineIcon fontSize="small" />
                </Tooltip>
              </ToggleButton>
            </ToggleButtonGroup>
          )}

          {/* Status Filter */}
          <ToggleButtonGroup
            value={statusFilter}
            exclusive
            onChange={onStatusFilterChange}
            size="small"
            color="primary"
            sx={{ flexShrink: 0 }}
          >
            {statusOptions.map((option) => (
              <ToggleButton
                key={option.value}
                value={option.value}
                sx={{ textTransform: 'none', px: { xs: 1.5, sm: 2 } }}
              >
                {option.label} ({option.count})
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Stack>

        {/* Info Row - Results count & active filters */}
        {(showResults || hasActiveFilters) && (
          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
            flexWrap="wrap"
            sx={{ pt: 0.5 }}
          >
            {showResults && (
              <Chip
                label={`${totalResults} of ${totalAppointments} appointments`}
                size="small"
                color="primary"
                variant="outlined"
              />
            )}

            {hasActiveFilters && (
              <Tooltip title="Click to clear filters">
                <Chip
                  icon={<FilterListIcon fontSize="small" />}
                  label={`${
                    (filters.calendarIds.length > 0 ? 1 : 0) +
                    (filters.timeBlock !== 'all' ? 1 : 0)
                  } filter${
                    (filters.calendarIds.length > 0 ? 1 : 0) +
                    (filters.timeBlock !== 'all' ? 1 : 0) > 1 ? 's' : ''
                  } active`}
                  size="small"
                  color="info"
                  onDelete={() => onFiltersChange({ status: 'all', calendarIds: [], timeBlock: 'all' })}
                  sx={{ cursor: 'pointer' }}
                />
              </Tooltip>
            )}

            {filters.timeBlock !== 'all' && (
              <Chip
                label={
                  filters.timeBlock === 'morning' ? 'Before 12pm' :
                  filters.timeBlock === 'afternoon' ? '12pm-5pm' :
                  'After 5pm'
                }
                size="small"
                variant="outlined"
              />
            )}
          </Stack>
        )}
      </Stack>
    </Paper>
  );
};

export default QueueControlToolbar;

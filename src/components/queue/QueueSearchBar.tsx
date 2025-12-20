/**
 * Queue Search Bar Component
 *
 * Real-time search for appointments by client name, pet name, phone, email, or appointment title
 */

import React, { useEffect, useRef } from 'react';
import {
  Box,
  TextField,
  InputAdornment,
  IconButton,
  Typography,
  Chip,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';

export interface QueueSearchBarProps {
  value: string;
  onChange: (value: string) => void;
  totalResults: number;
  totalAppointments: number;
  placeholder?: string;
}

const QueueSearchBar: React.FC<QueueSearchBarProps> = ({
  value,
  onChange,
  totalResults,
  totalAppointments,
  placeholder = 'Search by client name, pet name, phone, or email...',
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  // Keyboard shortcut: Cmd/Ctrl+K to focus search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleClear = () => {
    onChange('');
    inputRef.current?.focus();
  };

  const showResults = value.trim().length > 0;
  const resultsText = showResults
    ? `Showing ${totalResults} of ${totalAppointments} appointments`
    : `${totalAppointments} appointments`;

  return (
    <Box sx={{ width: '100%' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <TextField
          inputRef={inputRef}
          fullWidth
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          variant="outlined"
          size="medium"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" />
              </InputAdornment>
            ),
            endAdornment: value && (
              <InputAdornment position="end">
                <IconButton
                  size="small"
                  onClick={handleClear}
                  edge="end"
                  aria-label="Clear search"
                >
                  <ClearIcon />
                </IconButton>
              </InputAdornment>
            ),
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              backgroundColor: 'background.paper',
            },
          }}
        />
        <Chip
          label={resultsText}
          color={showResults ? 'primary' : 'default'}
          variant={showResults ? 'filled' : 'outlined'}
          sx={{ minWidth: 200, fontWeight: showResults ? 600 : 400 }}
        />
      </Box>
      {showResults && totalResults === 0 && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1, ml: 1 }}>
          No appointments found matching "{value}"
        </Typography>
      )}
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ mt: 0.5, ml: 1, display: 'block' }}
      >
        Press <Box component="kbd" sx={{ fontWeight: 600 }}>Cmd+K</Box> or <Box component="kbd" sx={{ fontWeight: 600 }}>Ctrl+K</Box> to focus search
      </Typography>
    </Box>
  );
};

export default QueueSearchBar;

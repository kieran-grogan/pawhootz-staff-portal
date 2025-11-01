import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Box,
  TextField,
  Paper,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  CircularProgress,
  Typography,
  InputAdornment,
  IconButton,
  Chip,
  alpha,
  useTheme
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import PersonIcon from '@mui/icons-material/Person';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import { searchContacts, ContactSearchResult } from '@/services/staff-api.service';

interface ContactSearchProps {
  onContactSelect: (contact: ContactSearchResult) => void;
  placeholder?: string;
  maxResults?: number;
}

const RECENT_SEARCHES_KEY = 'pawhootz_recent_contacts';
const MAX_RECENT_SEARCHES = 5;
const DEBOUNCE_MS = 300;
const MIN_SEARCH_LENGTH = 2;

const getInitials = (name: string): string => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return '?';
  }
  const initials = parts.slice(0, 2).map((part) => part[0]?.toUpperCase() ?? '').join('');
  return initials || '?';
};

const formatPhoneNumber = (phone: string): string => {
  // Remove all non-digits
  const cleaned = phone.replace(/\D/g, '');
  
  // Format as (XXX) XXX-XXXX if 10 digits
  if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  }
  
  // Format as +X (XXX) XXX-XXXX if 11 digits (with country code)
  if (cleaned.length === 11 && cleaned[0] === '1') {
    return `+1 (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(7)}`;
  }
  
  // Return original if can't format
  return phone;
};

const ContactSearch: React.FC<ContactSearchProps> = ({
  onContactSelect,
  placeholder = 'Search customers by name, phone, or email...',
  maxResults = 10
}) => {
  const theme = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState<ContactSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [recentContacts, setRecentContacts] = useState<ContactSearchResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Load recent searches from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(RECENT_SEARCHES_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as ContactSearchResult[];
        setRecentContacts(parsed.slice(0, MAX_RECENT_SEARCHES));
      }
    } catch (error) {
      console.warn('Failed to load recent searches:', error);
    }
  }, []);

  // Save contact to recent searches
  const saveToRecentSearches = useCallback((contact: ContactSearchResult) => {
    try {
      const existing = recentContacts.filter(c => c.id !== contact.id);
      const updated = [contact, ...existing].slice(0, MAX_RECENT_SEARCHES);
      setRecentContacts(updated);
      localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
    } catch (error) {
      console.warn('Failed to save recent search:', error);
    }
  }, [recentContacts]);

  // Perform search
  const performSearch = useCallback(async (query: string) => {
    if (query.length < MIN_SEARCH_LENGTH) {
      setResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    setError(null);

    try {
      // Determine search type based on input
      const trimmedQuery = query.trim();
      const isPhone = /^[\d\s\-\+\(\)]+$/.test(trimmedQuery.replace(/\s/g, ''));
      const isEmail = trimmedQuery.includes('@');

      const searchOptions: Parameters<typeof searchContacts>[0] = {
        limit: maxResults
      };

      if (isEmail) {
        searchOptions.email = trimmedQuery;
      } else if (isPhone) {
        // Remove common phone formatting characters
        searchOptions.phone = trimmedQuery.replace(/[\s\-\(\)]/g, '');
      } else {
        searchOptions.name = trimmedQuery;
      }

      const response = await searchContacts(searchOptions);
      setResults(response.contacts);
      setShowResults(true);
    } catch (err) {
      console.error('Search error:', err);
      setError('Failed to search contacts. Please try again.');
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  }, [maxResults]);

  // Debounced search
  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (searchQuery.length >= MIN_SEARCH_LENGTH) {
      searchTimeoutRef.current = setTimeout(() => {
        performSearch(searchQuery);
      }, DEBOUNCE_MS);
    } else {
      setResults([]);
      setShowResults(false);
      setIsSearching(false);
    }

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchQuery, performSearch]);

  // Handle contact selection
  const handleContactSelect = useCallback((contact: ContactSearchResult) => {
    saveToRecentSearches(contact);
    onContactSelect(contact);
    setSearchQuery('');
    setShowResults(false);
    setSelectedIndex(-1);
    inputRef.current?.blur();
  }, [onContactSelect, saveToRecentSearches]);

  // Keyboard navigation
  const handleKeyDown = useCallback((event: React.KeyboardEvent) => {
    const totalItems = showResults && searchQuery.length >= MIN_SEARCH_LENGTH
      ? results.length
      : recentContacts.length;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setSelectedIndex(prev => (prev < totalItems - 1 ? prev + 1 : prev));
      setShowResults(true);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setSelectedIndex(prev => (prev > 0 ? prev - 1 : -1));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (selectedIndex >= 0) {
        const contact = showResults && searchQuery.length >= MIN_SEARCH_LENGTH
          ? results[selectedIndex]
          : recentContacts[selectedIndex];
        if (contact) {
          handleContactSelect(contact);
        }
      }
    } else if (event.key === 'Escape') {
      setShowResults(false);
      setSelectedIndex(-1);
      inputRef.current?.blur();
    }
  }, [selectedIndex, results, recentContacts, showResults, searchQuery, handleContactSelect]);

  // Clear search
  const handleClear = useCallback(() => {
    setSearchQuery('');
    setResults([]);
    setShowResults(false);
    setSelectedIndex(-1);
    inputRef.current?.focus();
  }, []);

  // Display items (results or recent)
  const displayItems = showResults && searchQuery.length >= MIN_SEARCH_LENGTH
    ? results
    : recentContacts;

  const displayTitle = showResults && searchQuery.length >= MIN_SEARCH_LENGTH
    ? 'Search Results'
    : 'Recent Searches';

  return (
    <Box sx={{ position: 'relative', width: '100%' }}>
      <TextField
        inputRef={inputRef}
        fullWidth
        placeholder={placeholder}
        value={searchQuery}
        onChange={(e) => {
          setSearchQuery(e.target.value);
          setSelectedIndex(-1);
        }}
        onFocus={() => {
          if (recentContacts.length > 0 || results.length > 0) {
            setShowResults(true);
          }
        }}
        onKeyDown={handleKeyDown}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon color="action" />
            </InputAdornment>
          ),
          endAdornment: (
            <InputAdornment position="end">
              {isSearching && <CircularProgress size={20} />}
              {searchQuery && !isSearching && (
                <IconButton
                  size="small"
                  onClick={handleClear}
                  edge="end"
                >
                  <ClearIcon fontSize="small" />
                </IconButton>
              )}
            </InputAdornment>
          )
        }}
        sx={{
          '& .MuiOutlinedInput-root': {
            backgroundColor: theme.palette.mode === 'dark' 
              ? alpha(theme.palette.background.paper, 0.8)
              : theme.palette.background.paper,
            '&:hover': {
              backgroundColor: theme.palette.mode === 'dark'
                ? alpha(theme.palette.background.paper, 0.9)
                : theme.palette.background.paper,
            },
            '&.Mui-focused': {
              backgroundColor: theme.palette.background.paper,
            }
          }
        }}
      />

      {(showResults && (displayItems.length > 0 || error)) && (
        <Paper
          ref={resultsRef}
          elevation={8}
          sx={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            mt: 1,
            maxHeight: 400,
            overflow: 'auto',
            zIndex: 1300,
            border: `1px solid ${theme.palette.divider}`
          }}
        >
          {error && (
            <Box sx={{ p: 2 }}>
              <Typography color="error" variant="body2">{error}</Typography>
            </Box>
          )}

          {!error && displayItems.length > 0 && (
            <>
              <Box sx={{ px: 2, py: 1, borderBottom: `1px solid ${theme.palette.divider}` }}>
                <Typography variant="caption" color="text.secondary" fontWeight={600}>
                  {displayTitle}
                </Typography>
              </Box>
              <List dense sx={{ py: 0 }}>
                {displayItems.map((contact, index) => {
                  const displayName = contact.name || 
                    [contact.firstName, contact.lastName].filter(Boolean).join(' ') ||
                    'Unknown';
                  const isSelected = index === selectedIndex;

                  return (
                    <ListItem
                      key={contact.id}
                      button
                      onClick={() => handleContactSelect(contact)}
                      selected={isSelected}
                      sx={{
                        '&:hover': {
                          backgroundColor: alpha(theme.palette.primary.main, 0.08)
                        },
                        '&.Mui-selected': {
                          backgroundColor: alpha(theme.palette.primary.main, 0.12),
                          '&:hover': {
                            backgroundColor: alpha(theme.palette.primary.main, 0.16)
                          }
                        }
                      }}
                    >
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: theme.palette.primary.main }}>
                          {getInitials(displayName)}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                            <Typography variant="body2" fontWeight={500}>
                              {displayName}
                            </Typography>
                            {contact.tags && contact.tags.length > 0 && (
                              <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                                {contact.tags.slice(0, 3).map((tag) => (
                                  <Chip
                                    key={tag}
                                    label={tag}
                                    size="small"
                                    sx={{ height: 20, fontSize: '0.7rem' }}
                                  />
                                ))}
                              </Box>
                            )}
                          </Box>
                        }
                        secondary={
                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, mt: 0.5 }}>
                            {contact.phone && (
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                <PhoneIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                                <Typography variant="caption" color="text.secondary">
                                  {formatPhoneNumber(contact.phone)}
                                </Typography>
                              </Box>
                            )}
                            {contact.email && (
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                <EmailIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                                <Typography variant="caption" color="text.secondary">
                                  {contact.email}
                                </Typography>
                              </Box>
                            )}
                          </Box>
                        }
                      />
                    </ListItem>
                  );
                })}
              </List>
            </>
          )}
        </Paper>
      )}

      {showResults && displayItems.length === 0 && !error && searchQuery.length >= MIN_SEARCH_LENGTH && !isSearching && (
        <Paper
          elevation={8}
          sx={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            mt: 1,
            p: 3,
            zIndex: 1300,
            textAlign: 'center',
            border: `1px solid ${theme.palette.divider}`
          }}
        >
          <Typography variant="body2" color="text.secondary">
            No customers found
          </Typography>
        </Paper>
      )}
    </Box>
  );
};

export default ContactSearch;


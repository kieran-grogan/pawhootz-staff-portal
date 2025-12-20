/**
 * Custom hook for managing queue search state
 */

import { useState } from 'react';

export const useQueueSearch = () => {
  const [searchQuery, setSearchQuery] = useState<string>('');

  const clearSearch = () => {
    setSearchQuery('');
  };

  const hasSearch = searchQuery.trim().length > 0;

  return {
    searchQuery,
    setSearchQuery,
    clearSearch,
    hasSearch,
  };
};

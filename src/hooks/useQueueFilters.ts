/**
 * Custom hook for managing queue filter state
 */

import { useState, useEffect } from 'react';
import {
  QueueFilters,
  getDefaultFilters,
  loadFiltersFromStorage,
  saveFiltersToStorage,
} from '@/utils/appointmentFilters';

export const useQueueFilters = () => {
  const [filters, setFiltersState] = useState<QueueFilters>(() => loadFiltersFromStorage());

  const setFilters = (newFilters: QueueFilters | ((prev: QueueFilters) => QueueFilters)) => {
    setFiltersState((prev) => {
      const updated = typeof newFilters === 'function' ? newFilters(prev) : newFilters;
      saveFiltersToStorage(updated);
      return updated;
    });
  };

  const resetFilters = () => {
    const defaults = getDefaultFilters();
    setFilters(defaults);
  };

  const hasActiveFilters = (): boolean => {
    return (
      filters.status !== 'all' ||
      filters.calendarIds.length > 0 ||
      filters.timeBlock !== 'all'
    );
  };

  return {
    filters,
    setFilters,
    resetFilters,
    hasActiveFilters: hasActiveFilters(),
  };
};

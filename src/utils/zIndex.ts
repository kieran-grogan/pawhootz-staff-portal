/**
 * Z-Index Constants
 * 
 * Centralized z-index values for consistent layering across the application.
 * Higher values appear on top.
 * 
 * Layering Strategy:
 * - Base layers: 1000-1399 (app content, cards, etc.)
 * - Modals: 1400-1599 (dialogs, modals)
 * - Nested modals: 1600-1799 (modals opened from other modals)
 * - Toasts/Notifications: 1800+ (always on top)
 */

export const Z_INDEX = {
  // Base layers
  BASE: 1000,
  
  // Contact Profile Card (card overlay)
  CONTACT_PROFILE_BACKDROP: 1399,
  CONTACT_PROFILE_CARD: 1400,
  
  // Standard modals (PetRecordModal, etc.)
  MODAL_BACKDROP: 1499,
  MODAL: 1500,
  
  // Pet Profile Modal (opened from ContactProfileCard) - highest priority
  PET_PROFILE_MODAL_BACKDROP: 1599,
  PET_PROFILE_MODAL: 1600,
  
  // Nested modals (modals opened from PetProfileModal)
  NESTED_MODAL_BACKDROP: 1699,
  NESTED_MODAL: 1700,
  
  // Toast/Notifications (always on top)
  TOAST: 1800,
  TOOLTIP: 1900
} as const;

/**
 * Get z-index value by key
 */
export const getZIndex = (key: keyof typeof Z_INDEX): number => {
  return Z_INDEX[key];
};




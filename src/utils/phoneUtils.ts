/**
 * Normalizes and formats phone numbers for display
 * @param phone - The phone number string (can be in any format)
 * @returns Formatted phone number string
 */
export const formatPhoneNumber = (phone: string): string => {
  if (!phone || typeof phone !== 'string') {
    return phone || '';
  }

  // Remove all non-digits
  const cleaned = phone.replace(/\D/g, '');
  
  // Format as (XXX) XXX-XXXX if 10 digits
  if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  }
  
  // Format as +X (XXX) XXX-XXXX if 11 digits (with country code 1)
  if (cleaned.length === 11 && cleaned[0] === '1') {
    return `+1 (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(7)}`;
  }
  
  // Format as +XX (XXX) XXX-XXXX for other 11+ digit numbers (international)
  if (cleaned.length > 11) {
    return `+${cleaned}`;
  }
  
  // Return original if can't format (preserves international formats, etc.)
  return phone;
};


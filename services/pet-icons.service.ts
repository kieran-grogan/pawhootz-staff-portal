import { getContactPetAssociations, getPetRecord, getContact } from './staff-api.service';
import { getLocationId } from './oauth.service';

// Cache to avoid repeated API calls for the same data
const petDataCache = new Map<string, any>();
const contactPetsCache = new Map<string, any[]>();

export interface PetForAppointment {
  petId: string;
  petData: any;
  isMatched: boolean; // Whether this pet matches the appointment title
  matchConfidence: number; // 0-1 score of how well it matches
}

/**
 * Extract pet name from appointment title
 * Handles common title formats like "Grooming - Buddy", "Buddy - Daycare", etc.
 */
export const extractPetNameFromTitle = (title: string): string | null => {
  if (!title) return null;
  
  // Common patterns for pet names in appointment titles
  const patterns = [
    // "Service - PetName" or "PetName - Service"
    /^(.+?)\s*-\s*(.+)$/,
    // "Service: PetName" or "PetName: Service"
    /^(.+?)\s*:\s*(.+)$/,
    // "Service for PetName"
    /^.+?\s+for\s+(.+)$/i,
    // "PetName's Service"
    /^(.+?)'s\s+.+$/,
    // Just the title itself if no separators
    /^(.+)$/
  ];

  for (const pattern of patterns) {
    const match = title.match(pattern);
    if (match) {
      // For patterns with two groups, we need to determine which is the pet name
      if (match.length === 3) {
        const [, part1, part2] = match;
        
        // Common service keywords that help identify which part is NOT the pet name
        const serviceKeywords = [
          'grooming', 'groom', 'daycare', 'boarding', 'board', 'training', 'train',
          'bath', 'nail', 'trim', 'cut', 'wash', 'appointment', 'visit', 'checkup',
          'consultation', 'evaluation', 'assessment', 'pickup', 'drop', 'off'
        ];
        
        const part1Lower = part1.toLowerCase().trim();
        const part2Lower = part2.toLowerCase().trim();
        
        // If part1 contains service keywords, part2 is likely the pet name
        if (serviceKeywords.some(keyword => part1Lower.includes(keyword))) {
          return part2.trim();
        }
        
        // If part2 contains service keywords, part1 is likely the pet name
        if (serviceKeywords.some(keyword => part2Lower.includes(keyword))) {
          return part1.trim();
        }
        
        // If neither contains obvious service keywords, assume the first part is the pet name
        // This is a common pattern like "Buddy - Grooming"
        return part1.trim();
      } else {
        // Single group pattern
        return match[1].trim();
      }
    }
  }
  
  return null;
};

/**
 * Calculate how well a pet name matches the extracted name from appointment title
 */
export const calculateNameMatchScore = (petName: string, extractedName: string): number => {
  if (!petName || !extractedName) return 0;
  
  const petNameLower = petName.toLowerCase().trim();
  const extractedNameLower = extractedName.toLowerCase().trim();
  
  // Exact match
  if (petNameLower === extractedNameLower) return 1.0;
  
  // One contains the other
  if (petNameLower.includes(extractedNameLower) || extractedNameLower.includes(petNameLower)) {
    return 0.8;
  }
  
  // Similar length and some character overlap
  const shorter = petNameLower.length < extractedNameLower.length ? petNameLower : extractedNameLower;
  const longer = petNameLower.length >= extractedNameLower.length ? petNameLower : extractedNameLower;
  
  let matchingChars = 0;
  for (let i = 0; i < shorter.length; i++) {
    if (longer.includes(shorter[i])) {
      matchingChars++;
    }
  }
  
  const overlapRatio = matchingChars / Math.max(petNameLower.length, extractedNameLower.length);
  
  // Apply length similarity bonus
  const lengthSimilarity = 1 - Math.abs(petNameLower.length - extractedNameLower.length) / 
                          Math.max(petNameLower.length, extractedNameLower.length);
  
  return (overlapRatio * 0.7) + (lengthSimilarity * 0.3);
};

/**
 * Get all pets associated with a contact
 */
export const getPetsForContact = async (contactId: string): Promise<any[]> => {
  if (!contactId) return [];
  
  // Check cache first
  if (contactPetsCache.has(contactId)) {
    return contactPetsCache.get(contactId) || [];
  }
  
  try {
    const locationId = getLocationId();
    if (!locationId) {
      return [];
    }

    const petIds = await getContactPetAssociations(contactId, { locationId });
    const pets = [];
    
    for (const petId of petIds) {
      const petData = await getPetRecord(petId);
      if (petData) {
        pets.push({ ...petData, petId });
      }
    }
    
    // Cache the result
    contactPetsCache.set(contactId, pets);
    return pets;
  } catch (error) {
    console.error(`Error fetching pets for contact ${contactId}:`, error);
    return [];
  }
};

/**
 * Find the best matching pet for an appointment
 */
export const findMatchingPetForAppointment = async (
  contactId: string,
  appointmentTitle: string
): Promise<PetForAppointment | null> => {
  if (!contactId) return null;
  
  const pets = await getPetsForContact(contactId);
  if (pets.length === 0) return null;
  
  const extractedName = extractPetNameFromTitle(appointmentTitle);
  if (!extractedName) {
    // No name extracted, return the first pet with a low confidence
    return {
      petId: pets[0].petId,
      petData: pets[0],
      isMatched: false,
      matchConfidence: 0.1
    };
  }
  
  let bestMatch: PetForAppointment | null = null;
  let bestScore = 0;
  
  for (const pet of pets) {
    const petName = pet.name || pet.pet_name || pet.properties?.name;
    if (!petName) continue;
    
    const score = calculateNameMatchScore(petName, extractedName);
    
    if (score > bestScore) {
      bestScore = score;
      bestMatch = {
        petId: pet.petId,
        petData: pet,
        isMatched: score > 0.6, // Consider it a match if score > 60%
        matchConfidence: score
      };
    }
  }
  
  return bestMatch;
};

/**
 * Get all pets for a contact with match information for a specific appointment
 */
export const getAllPetsWithMatchInfo = async (
  contactId: string,
  appointmentTitle: string
): Promise<PetForAppointment[]> => {
  if (!contactId) return [];
  
  const pets = await getPetsForContact(contactId);
  if (pets.length === 0) return [];
  
  const extractedName = extractPetNameFromTitle(appointmentTitle);
  
  return pets.map(pet => {
    const petName = pet.name || pet.pet_name || pet.properties?.name;
    let matchConfidence = 0;
    let isMatched = false;
    
    if (extractedName && petName) {
      matchConfidence = calculateNameMatchScore(petName, extractedName);
      isMatched = matchConfidence > 0.6;
    }
    
    return {
      petId: pet.petId,
      petData: pet,
      isMatched,
      matchConfidence
    };
  });
};

/**
 * Clear caches (useful for testing or when data changes)
 */
export const clearPetCaches = (): void => {
  petDataCache.clear();
  contactPetsCache.clear();
};

/**
 * Get pet data with caching
 */
export const getCachedPetData = async (petId: string): Promise<any> => {
  if (petDataCache.has(petId)) {
    return petDataCache.get(petId);
  }
  
  try {
    const petData = await getPetRecord(petId);
    if (petData) {
      petDataCache.set(petId, petData);
    }
    return petData;
  } catch (error) {
    console.error(`Error fetching pet data for ${petId}:`, error);
    return null;
  }
};

/**
 * Utility function to check if a pet has any active icons
 */
export const petHasActiveIcons = (petData: any): boolean => {
  if (!petData || typeof petData !== 'object') return false;
  
  // List of possible icon field patterns (adjust based on your actual field names)
  const iconFields = [
    'two_hour_dog', 'one_hour_dog', 'three_hour_dog', 'four_hour_dog',
    'fighter', 'small_dog_play_group', 'large_dog_playgroup', 'humper_status',
    'first_time_grooming', 'training_client', 'board_and_train', 'yellow_training',
    'needs_to_be_muzzled', 'needs_meds', 'needs_to_be_cage_dry', 'injury',
    'upper_respiratory', 'gastrointestinal_gi', 'papilloma',
    'bark_collar_approved', 'e_collar', 'reintegration', 'behavior_action_plan',
    'yellow_flagged', 'red_flagged_dnr', 'late_to_appointments', 'no_call_no_show',
    'eye_of_the_storm', 'discount', 'one_time_no_charge_fee', 'gets_a_kong',
    'gets_a_treat', 'poop_eater', 'no_bed_blanket', 'grooming_waitlist',
    'mobile_waitlist', 'first_time_daycare', 'first_time_boarder', 'former_ootw',
    'under_6_months', 'rewards_member', 'need_mgmt_approval'
  ];
  
  return iconFields.some(field => {
    const value = petData[field] || petData.properties?.[field];
    return value === 'yes' || value === true || value === 'true';
  });
};

export default {
  extractPetNameFromTitle,
  calculateNameMatchScore,
  getPetsForContact,
  findMatchingPetForAppointment,
  getAllPetsWithMatchInfo,
  clearPetCaches,
  getCachedPetData,
  petHasActiveIcons
}; 
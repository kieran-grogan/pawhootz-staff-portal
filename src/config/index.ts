/**
 * Configuration Loader
 * 
 * Loads organization-specific configuration based on ORG_ID environment variable.
 * Falls back to default configuration if ORG_ID is not set or organization config not found.
 * 
 * Usage:
 *   import config from '@/config';
 *   const associationId = config.contactPetAssociationId;
 */

import { OrganizationConfig } from './types';
import defaultConfig from './organization/default';

const getOptionalEnvString = (key: string): string | null => {
  if (typeof window !== 'undefined') {
    return ((import.meta as any)?.env?.[key] as string | undefined) || null;
  }
  return (process.env[key] as string | undefined) || null;
};

/**
 * Get the organization ID from environment variables
 */
const getOrgId = (): string | null => {
  if (typeof window !== 'undefined') {
    // Browser environment - check import.meta.env (Vite)
    return (import.meta.env?.VITE_ORG_ID as string) || null;
  }
  // Node environment
  return process.env.ORG_ID || process.env.VITE_ORG_ID || null;
};

/**
 * Load organization-specific configuration
 */
const loadOrganizationConfig = async (orgId: string): Promise<OrganizationConfig | null> => {
  try {
    // Dynamic import based on orgId
    const configModule = await import(`./organization/${orgId}.ts`);
    return configModule.default || null;
  } catch (error) {
    console.warn(`Failed to load config for organization ${orgId}, falling back to default:`, error);
    return null;
  }
};

/**
 * Validate that required configuration values are present
 */
const validateConfig = (config: OrganizationConfig): void => {
  const requiredFields: Array<keyof OrganizationConfig> = [
    'petObjectKey',
    'contactPetAssociationId'
  ];

  const missingFields: string[] = [];

  for (const field of requiredFields) {
    if (!config[field]) {
      missingFields.push(field);
    }
  }

  if (missingFields.length > 0) {
    console.warn(`Configuration validation warning: Missing required fields: ${missingFields.join(', ')}`);
  }
};

/**
 * Initialize and return the configuration
 * This function is called once on module load
 */
let cachedConfig: OrganizationConfig | null = null;

const initializeConfig = async (): Promise<OrganizationConfig> => {
  if (cachedConfig) {
    return cachedConfig;
  }

  const orgId = getOrgId();
  let config: OrganizationConfig;

  if (orgId) {
    const orgConfig = await loadOrganizationConfig(orgId);
    if (orgConfig) {
      config = orgConfig;
      console.log(`Loaded configuration for organization: ${orgId}`);
    } else {
      console.log(`Using default configuration (organization ${orgId} config not found)`);
      config = defaultConfig;
    }
  } else {
    console.log('Using default configuration (ORG_ID not set)');
    config = defaultConfig;
  }

  // Optional env overrides (useful for aligning multiple portals without code changes)
  const envPetVaccineAssociationId = getOptionalEnvString('VITE_GHL_PET_VACCINE_ASSOCIATION_ID');
  if (envPetVaccineAssociationId) {
    const trimmed = envPetVaccineAssociationId.trim();
    if (trimmed) {
      const existing = Array.isArray(config.petVaccineAssociationIds) ? config.petVaccineAssociationIds : [];
      const merged = [trimmed, ...existing.filter((id) => id && id !== trimmed)];
      config = {
        ...config,
        petVaccineAssociationId: trimmed,
        petVaccineAssociationIds: merged
      };
    }
  }

  // Validate configuration
  validateConfig(config);

  // Cache the config
  cachedConfig = config;

  return config;
};

// Initialize config synchronously for immediate use
// In a real application, you might want to await this or use a React context
const configPromise = initializeConfig();

// Export a getter function that returns the config
// This ensures config is always initialized
export const getConfig = async (): Promise<OrganizationConfig> => {
  if (cachedConfig) {
    return cachedConfig;
  }
  return await configPromise;
};

// For synchronous access (will use cached config if available, otherwise default)
// WARNING: This may return default config if config hasn't loaded yet
let syncConfig: OrganizationConfig = defaultConfig;
configPromise.then((config) => {
  syncConfig = config;
});

/**
 * Synchronous config accessor
 * 
 * Note: This returns the default config until async initialization completes.
 * For guaranteed up-to-date config, use getConfig() instead.
 */
const config: OrganizationConfig = new Proxy(defaultConfig, {
  get(target, prop) {
    return syncConfig[prop as keyof OrganizationConfig] ?? target[prop as keyof OrganizationConfig];
  }
});

export default config;




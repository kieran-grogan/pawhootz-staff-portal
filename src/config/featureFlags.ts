/**
 * Feature Flags Configuration
 *
 * Toggle experimental features on/off for testing
 */

export interface FeatureFlags {
  // Phase 3: Timeline View (experimental)
  enableTimelineView: boolean;
}

const featureFlags: FeatureFlags = {
  // Phase 3: Timeline View (disabled by default - enable for testing)
  enableTimelineView: false,
};

/**
 * Get the current value of a feature flag
 */
export const isFeatureEnabled = (flag: keyof FeatureFlags): boolean => {
  return featureFlags[flag];
};

/**
 * Get all feature flags
 */
export const getFeatureFlags = (): FeatureFlags => {
  return { ...featureFlags };
};

/**
 * Override feature flags (useful for testing)
 * Can be called from browser console: window.setFeatureFlag('enableTimelineView', true)
 */
if (typeof window !== 'undefined') {
  (window as any).setFeatureFlag = (flag: keyof FeatureFlags, value: boolean) => {
    featureFlags[flag] = value;
    console.log(`Feature flag '${flag}' set to:`, value);
    console.log('Reload the page to see changes.');
  };

  (window as any).getFeatureFlags = () => {
    console.table(featureFlags);
    return featureFlags;
  };
}

export default featureFlags;

import axios from 'axios';

const DEFAULT_DEV_LOCATION_ID = 'dSMazNc3NkiqdkOVHX1x';

const parseBooleanEnv = (value: unknown): boolean => {
  if (typeof value !== 'string') {
    return false;
  }
  const normalized = value.trim().toLowerCase();
  return normalized === '1' || normalized === 'true' || normalized === 'yes' || normalized === 'on';
};

export const isDevBypassOAuthEnabled = (): boolean => {
  // Always enable in development mode on localhost
  if (typeof window !== 'undefined') {
    const isLocalhost = window.location.hostname === 'localhost' || 
                        window.location.hostname === '127.0.0.1';
    if (isLocalhost && import.meta.env.DEV) {
      return true;
    }
  }
  
  // Also check env var for explicit control
  return Boolean(import.meta.env.DEV) && (
    parseBooleanEnv(import.meta.env.VITE_DEV_BYPASS_OAUTH) ||
    parseBooleanEnv(import.meta.env.VITE_SKIP_OAUTH)
  );
};

export type DevBypassBootstrapOptions = {
  allowMockToken?: boolean;
  force?: boolean;
};

export const bootstrapDevBypassSession = (options?: DevBypassBootstrapOptions): boolean => {
  if (!isDevBypassOAuthEnabled() || typeof window === 'undefined') {
    return false;
  }

  const allowMockToken = options?.allowMockToken ?? true; // Default to true in dev mode
  const force = options?.force ?? false;

  if (!force && isAuthenticated()) {
    return true;
  }

  const accessToken = (import.meta.env.VITE_DEV_GHL_ACCESS_TOKEN as string | undefined)?.trim();
  // In dev mode, always allow mock tokens if no real token is provided
  if (!accessToken && !allowMockToken) {
    return false;
  }

  const refreshToken = (import.meta.env.VITE_DEV_GHL_REFRESH_TOKEN as string | undefined)?.trim();
  const locationId =
    (import.meta.env.VITE_DEV_GHL_LOCATION_ID as string | undefined)?.trim() || DEFAULT_DEV_LOCATION_ID;
  const companyId = (import.meta.env.VITE_DEV_GHL_COMPANY_ID as string | undefined)?.trim();
  const userId = (import.meta.env.VITE_DEV_GHL_USER_ID as string | undefined)?.trim();

  localStorage.setItem('ghl_access_token', accessToken || 'dev-bypass-access-token');
  localStorage.setItem('ghl_refresh_token', refreshToken || 'dev-bypass-refresh-token');
  localStorage.setItem('ghl_token_expiry', (Date.now() + 1000 * 60 * 60 * 24 * 365 * 10).toString());
  localStorage.setItem('ghl_location_id', locationId);

  if (companyId) {
    localStorage.setItem('ghl_company_id', companyId);
  }

  if (userId) {
    localStorage.setItem('ghl_user_id', userId);
  }

  return true;
};

const getRedirectUri = (): string => {
  const envRedirectUri = (import.meta.env.VITE_APP_REDIRECT_URI as string | undefined)?.trim();
  if (envRedirectUri) {
    return envRedirectUri;
  }

  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}/callback`;
  }

  return 'http://localhost:3001/callback';
};

// Constants from environment variables using Vite's import.meta.env
const CLIENT_ID = import.meta.env.VITE_GHL_CLIENT_ID || '';
const CLIENT_SECRET = import.meta.env.VITE_GHL_CLIENT_SECRET || '';

// Full scope list (as provided) so we won't need to revisit when features expand
const REQUIRED_SCOPES = [
  'calendars.readonly',
  'calendars.write',
  'calendars/events.readonly',
  'calendars/events.write',
  'calendars/groups.readonly',
  'calendars/groups.write',
  'calendars/resources.readonly',
  'calendars/resources.write',
  'conversations.readonly',
  'conversations.write',
  'conversations/message.readonly',
  'conversations/message.write',
  'conversations/reports.readonly',
  'conversations/livechat.write',
  'contacts.readonly',
  'contacts.write',
  'objects/schema.readonly',
  'objects/schema.write',
  'objects/record.readonly',
  'objects/record.write',
  'associations.write',
  'associations.readonly',
  'associations/relation.readonly',
  'associations/relation.write',
  'courses.write',
  'courses.readonly',
  'forms.readonly',
  'forms.write',
  'invoices.readonly',
  'invoices.write',
  'invoices/schedule.readonly',
  'invoices/schedule.write',
  'invoices/template.readonly',
  'invoices/template.write',
  'invoices/estimate.readonly',
  'invoices/estimate.write',
  'links.readonly',
  'lc-email.readonly',
  'links.write',
  // 'locations.readonly', // Removed: not enabled in current GHL app
  'locations/customValues.readonly',
  'locations/customValues.write',
  'locations/customFields.readonly',
  'locations/customFields.write',
  'locations/tasks.readonly',
  'locations/tasks.write',
  'locations/tags.readonly',
  'locations/tags.write',
  // 'locations/templates.readonly', // Removed: not enabled in current GHL app
  'medias.readonly',
  'medias.write',
  'funnels/redirect.readonly',
  'funnels/page.readonly',
  'funnels/funnel.readonly',
  'funnels/pagecount.readonly',
  'funnels/redirect.write',
  'opportunities.readonly',
  'opportunities.write',
  'payments/orders.readonly',
  'payments/orders.write',
  'payments/integration.readonly',
  'payments/integration.write',
  'payments/transactions.readonly',
  'payments/subscriptions.readonly',
  'payments/custom-provider.readonly',
  'products.readonly',
  'payments/custom-provider.write',
  'products.write',
  'products/prices.readonly',
  'products/prices.write',
  'products/collection.readonly',
  'products/collection.write',
  'socialplanner/oauth.write',
  'socialplanner/post.readonly',
  'socialplanner/post.write',
  'socialplanner/account.readonly',
  'socialplanner/account.write',
  'socialplanner/csv.readonly',
  'socialplanner/csv.write',
  'socialplanner/category.readonly',
  'socialplanner/tag.readonly',
  'store/shipping.readonly',
  'store/shipping.write',
  'store/setting.readonly',
  'store/setting.write',
  'surveys.readonly',
  // 'users.readonly', // Removed: not enabled in current GHL app
  'workflows.readonly',
  'emails/builder.write',
  'emails/builder.readonly',
  'emails/schedule.readonly',
  'wordpress.site.readonly',
  'blogs/post.write',
  'blogs/post-update.write',
  'blogs/check-slug.readonly',
  'blogs/category.readonly',
  'blogs/author.readonly',
  'socialplanner/category.write',
  'socialplanner/tag.write',
  'blogs/posts.readonly',
  'blogs/list.readonly',
  'businesses.write'
].join(' ');

// Optional: allow overriding scopes via environment for different tenants/environments
const ENV_SCOPES = import.meta.env.VITE_GHL_SCOPES as string | undefined;
const EFFECTIVE_SCOPES = (ENV_SCOPES && ENV_SCOPES.trim().length > 0)
  ? ENV_SCOPES.trim()
  : REQUIRED_SCOPES;

// GoHighLevel OAuth endpoints
const AUTH_URL = 'https://marketplace.gohighlevel.com/oauth/chooselocation';
const TOKEN_URL = 'https://services.leadconnectorhq.com/oauth/token';

// Track used authorization codes to prevent duplicate requests
const usedCodes = new Set<string>();

/**
 * Generate the OAuth authorization URL
 */
export const getAuthorizationUrl = (): string => {
  const redirectUri = getRedirectUri();
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: CLIENT_ID,
    redirect_uri: redirectUri,
    scope: EFFECTIVE_SCOPES
  });

  return `${AUTH_URL}?${params.toString()}`;
};

/**
 * Exchange authorization code for access token
 */
export const exchangeCodeForToken = async (code: string): Promise<any> => {
  try {
    // Check if this code has already been used
    if (usedCodes.has(code)) {
      throw new Error('Authorization code has already been used');
    }
    
    // Mark the code as used
    usedCodes.add(code);

    // Use URLSearchParams to create form-encoded data rather than JSON
    const params = new URLSearchParams();
    params.append('client_id', CLIENT_ID);
    params.append('client_secret', CLIENT_SECRET);
    params.append('grant_type', 'authorization_code');
    params.append('code', code);
    params.append('redirect_uri', getRedirectUri());
    params.append('user_type', 'Location'); // This parameter is required for GoHighLevel

    console.log('Exchanging code for token with params:', {
      client_id: CLIENT_ID,
      redirect_uri: getRedirectUri(),
      user_type: 'Location',
      code: code.substring(0, 10) + '...' // Log only part of the code for security
    });

    const response = await axios.post(TOKEN_URL, params, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    });

    console.log('Token exchange successful');
    
    // Clean up the used code after successful exchange (optional cleanup after delay)
    setTimeout(() => {
      usedCodes.delete(code);
    }, 60000); // Remove after 1 minute
    
    return response.data;
  } catch (error: any) {
    console.error('Error exchanging code for token:', error);
    
    // Remove from used codes if the error indicates it can be retried
    // (but not for 400 errors which typically mean the code is invalid/expired)
    if (error.response?.status !== 400) {
      usedCodes.delete(code);
    }
    
    if (error.response) {
      console.error('Response data:', error.response.data);
      console.error('Response status:', error.response.status);
    }
    throw error;
  }
};

/**
 * Refresh access token using refresh token
 */
export const refreshAccessToken = async (refreshToken: string): Promise<any> => {
  try {
    // Use URLSearchParams to create form-encoded data rather than JSON
    const params = new URLSearchParams();
    params.append('client_id', CLIENT_ID);
    params.append('client_secret', CLIENT_SECRET);
    params.append('grant_type', 'refresh_token');
    params.append('refresh_token', refreshToken);
    params.append('user_type', 'Location'); // This parameter is required for GoHighLevel

    const response = await axios.post(TOKEN_URL, params, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    });

    return response.data;
  } catch (error: any) {
    console.error('Error refreshing token:', error);
    if (error.response) {
      console.error('Response data:', error.response.data);
      console.error('Response status:', error.response.status);
    }
    throw error;
  }
};

/**
 * Save tokens to localStorage
 */
export const saveTokens = (tokens: any): void => {
  localStorage.setItem('ghl_access_token', tokens.access_token);
  localStorage.setItem('ghl_refresh_token', tokens.refresh_token);
  localStorage.setItem('ghl_token_expiry', (Date.now() + (tokens.expires_in * 1000)).toString());
  
  // Handle both camelCase and snake_case versions of these fields
  const locationId = tokens.locationId || tokens.location_id;
  const companyId = tokens.companyId || tokens.company_id;
  const userId = tokens.userId || tokens.user_id;
  
  if (locationId) {
    localStorage.setItem('ghl_location_id', locationId);
  }
  
  if (companyId) {
    localStorage.setItem('ghl_company_id', companyId);
  }
  
  if (userId) {
    localStorage.setItem('ghl_user_id', userId);
  }
  
  console.log('Tokens saved successfully with locationId:', locationId, 'and companyId:', companyId, 'and userId:', userId);
};

/**
 * Get tokens from localStorage
 */
export const getTokens = (): { 
  accessToken: string | null; 
  refreshToken: string | null; 
  expiresAt: number | null;
  locationId: string | null;
  companyId: string | null;
  userId: string | null;
} => {
  return {
    accessToken: localStorage.getItem('ghl_access_token'),
    refreshToken: localStorage.getItem('ghl_refresh_token'),
    expiresAt: localStorage.getItem('ghl_token_expiry') ? parseInt(localStorage.getItem('ghl_token_expiry') || '0') : null,
    locationId: localStorage.getItem('ghl_location_id'),
    companyId: localStorage.getItem('ghl_company_id'),
    userId: localStorage.getItem('ghl_user_id')
  };
};

/**
 * Clear tokens from localStorage (logout)
 */
export const clearTokens = (): void => {
  localStorage.removeItem('ghl_access_token');
  localStorage.removeItem('ghl_refresh_token');
  localStorage.removeItem('ghl_token_expiry');
  localStorage.removeItem('ghl_location_id');
  localStorage.removeItem('ghl_company_id');
  localStorage.removeItem('ghl_user_id');
};

/**
 * Check if the user is authenticated
 */
export const isAuthenticated = (): boolean => {
  const { accessToken, expiresAt } = getTokens();
  return !!accessToken && !!expiresAt && expiresAt > Date.now();
};

/**
 * Get a valid access token (refresh if necessary)
 */
export const getValidAccessToken = async (): Promise<string> => {
  const { accessToken, refreshToken, expiresAt } = getTokens();
  
  // If token is missing or expired, refresh it
  if (!accessToken || !refreshToken || !expiresAt || expiresAt <= Date.now()) {
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }
    
    const newTokens = await refreshAccessToken(refreshToken);
    saveTokens(newTokens);
    return newTokens.access_token;
  }
  
  return accessToken;
};

/**
 * Get the current user token
 */
export const getUserToken = (): string | null => {
  const tokens = getTokens();
  return tokens ? tokens.accessToken : null;
};

/**
 * Get the location ID of the authenticated user
 */
export const getLocationId = (): string | null => {
  const tokens = getTokens();
  return tokens ? tokens.locationId : null;
}; 

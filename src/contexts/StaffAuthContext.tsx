import React, {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from 'react';
import { bootstrapDevBypassSession, clearTokens, getTokens, isAuthenticated } from '@/services/oauth.service';

export type StaffRole = 'frontdesk' | 'groomer';

interface StaffAuthContextValue {
  isLoggedIn: boolean;
  locationId: string | null;
  companyId: string | null;
  role: StaffRole | null;
  setAuth: (loggedIn: boolean) => void;
  setRole: (role: StaffRole | null, options?: { remember?: boolean }) => void;
  logout: () => void;
}

const STORAGE_KEY = 'staff_role';

const StaffAuthContext = createContext<StaffAuthContextValue | undefined>(undefined);

const readStoredRole = (): StaffRole | null => {
  if (typeof window === 'undefined') {
    return null;
  }
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === 'frontdesk' || stored === 'groomer') {
    return stored;
  }
  return null;
};

export const StaffAuthProvider = ({ children }: { children: ReactNode }) => {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [locationId, setLocationId] = useState<string | null>(null);
  const [companyId, setCompanyId] = useState<string | null>(null);
  const [role, setRoleState] = useState<StaffRole | null>(() => readStoredRole());

  useEffect(() => {
    bootstrapDevBypassSession();
    const auth = isAuthenticated();
    setIsLoggedIn(auth);

    if (auth) {
      const { locationId: storedLocationId, companyId: storedCompanyId } = getTokens();
      setLocationId(storedLocationId);
      setCompanyId(storedCompanyId);
    }
  }, []);

  const persistRole = useCallback((nextRole: StaffRole | null, remember: boolean) => {
    if (typeof window === 'undefined') {
      return;
    }
    if (nextRole && remember) {
      localStorage.setItem(STORAGE_KEY, nextRole);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const setRole = useCallback<StaffAuthContextValue['setRole']>((nextRole, options) => {
    const remember = options?.remember ?? true;
    setRoleState(nextRole);
    persistRole(nextRole, remember);
  }, [persistRole]);

  const logout = useCallback(() => {
    clearTokens();
    setIsLoggedIn(false);
    setLocationId(null);
    setCompanyId(null);
    setRoleState(null);
    persistRole(null, false);
  }, [persistRole]);

  const setAuth = useCallback<StaffAuthContextValue['setAuth']>((authState) => {
    setIsLoggedIn(authState);
    if (authState) {
      const { locationId: storedLocationId, companyId: storedCompanyId } = getTokens();
      setLocationId(storedLocationId);
      setCompanyId(storedCompanyId);
      setRoleState((current) => current ?? readStoredRole());
    } else {
      setLocationId(null);
      setCompanyId(null);
      setRoleState(null);
      persistRole(null, false);
    }
  }, [persistRole]);

  const value = useMemo<StaffAuthContextValue>(() => ({
    isLoggedIn,
    locationId,
    companyId,
    role,
    setAuth,
    setRole,
    logout
  }), [companyId, isLoggedIn, locationId, logout, role, setAuth, setRole]);

  return (
    <StaffAuthContext.Provider value={value}>
      {children}
    </StaffAuthContext.Provider>
  );
};

export const useStaffAuth = (): StaffAuthContextValue => {
  const context = useContext(StaffAuthContext);
  if (!context) {
    throw new Error('useStaffAuth must be used within StaffAuthProvider');
  }
  return context;
};

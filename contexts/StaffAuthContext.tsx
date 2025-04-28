import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { isAuthenticated, clearTokens, getTokens } from '../services/oauth.service';

interface StaffAuthContextType {
  isLoggedIn: boolean;
  locationId: string | null;
  companyId: string | null;
  logout: () => void;
  setAuth: (isLoggedIn: boolean) => void;
}

const StaffAuthContext = createContext<StaffAuthContextType>({
  isLoggedIn: false,
  locationId: null,
  companyId: null,
  logout: () => {},
  setAuth: () => {}
});

export const useStaffAuth = () => useContext(StaffAuthContext);

interface StaffAuthProviderProps {
  children: ReactNode;
}

export const StaffAuthProvider: React.FC<StaffAuthProviderProps> = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [locationId, setLocationId] = useState<string | null>(null);
  const [companyId, setCompanyId] = useState<string | null>(null);

  useEffect(() => {
    // Check if the user is authenticated when the component mounts
    const checkAuth = () => {
      const auth = isAuthenticated();
      setIsLoggedIn(auth);
      
      // If authenticated, set the location and company IDs
      if (auth) {
        const { locationId: locId, companyId: compId } = getTokens();
        setLocationId(locId);
        setCompanyId(compId);
      }
    };

    checkAuth();
  }, []);

  const logout = () => {
    clearTokens();
    setIsLoggedIn(false);
    setLocationId(null);
    setCompanyId(null);
  };

  const setAuth = (auth: boolean) => {
    setIsLoggedIn(auth);
    
    // If authenticated, update the location and company IDs
    if (auth) {
      const { locationId: locId, companyId: compId } = getTokens();
      setLocationId(locId);
      setCompanyId(compId);
    }
  };

  const value = {
    isLoggedIn,
    locationId,
    companyId,
    logout,
    setAuth
  };

  return (
    <StaffAuthContext.Provider value={value}>
      {children}
    </StaffAuthContext.Provider>
  );
}; 
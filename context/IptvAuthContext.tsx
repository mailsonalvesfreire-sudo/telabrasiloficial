
import React, { createContext, useState, ReactNode, useEffect } from 'react';
import { useIptvUser } from '../hooks/useIptvUser';
import type { IptvUser } from './IptvUserContext';

interface IptvAuthContextType {
  currentUser: IptvUser | null;
  login: (username: string, password: string) => boolean;
  logout: () => void;
  isAuthenticated: boolean;
}

export const IptvAuthContext = createContext<IptvAuthContextType | null>(null);

const STORAGE_KEY = 'fortune_play_iptv_user';

interface IptvAuthProviderProps {
  children: ReactNode;
}

export const IptvAuthProvider: React.FC<IptvAuthProviderProps> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<IptvUser | null>(null);
  const { iptvUsers } = useIptvUser();

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem(STORAGE_KEY);
      if (storedUser) {
        const user: IptvUser = JSON.parse(storedUser);
        // Re-validate user against the main list on load
        const foundUser = iptvUsers.find(u => u.id === user.id);
        if (foundUser) {
             setCurrentUser(foundUser);
        } else {
            localStorage.removeItem(STORAGE_KEY);
        }
      }
    } catch (error) {
      console.error("Failed to parse IPTV user from localStorage", error);
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [iptvUsers]);

  const login = (username: string, password: string): boolean => {
    const user = iptvUsers.find(
      (u) => u.username.toLowerCase() === username.toLowerCase() && u.password === password
    );

    if (user) {
        const today = new Date();
        today.setHours(0,0,0,0);
        const expiryDate = new Date(user.accessEndDate);
        
        if (expiryDate >= today) {
            setCurrentUser(user);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
            return true;
        }
    }
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <IptvAuthContext.Provider value={{ currentUser, login, logout, isAuthenticated: !!currentUser }}>
      {children}
    </IptvAuthContext.Provider>
  );
};

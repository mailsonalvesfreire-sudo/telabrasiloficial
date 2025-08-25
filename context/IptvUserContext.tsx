
import React, { createContext, useState, ReactNode } from 'react';

export interface ContinueWatchingItem {
  mediaId: string;
  seasonIndex?: number;
  episodeIndex?: number;
  progress: number; // in seconds
  duration: number; // in seconds
  updatedAt: string;
}

export interface WatchHistoryItem {
    mediaId: string;
    watchedAt: string;
}

export interface IptvUser {
  id: string;
  username: string;
  password: string;
  email: string;
  startDate: string;
  accessEndDate: string;
  notices: string[];
  continueWatching?: ContinueWatchingItem[];
  watchHistory?: WatchHistoryItem[];
  favorites?: string[]; // Array of mediaIds
}

interface IptvUserContextType {
  iptvUsers: IptvUser[];
  addIptvUser: (user: Omit<IptvUser, 'id'>) => void;
  updateIptvUser: (user: IptvUser) => void;
  deleteIptvUser: (userId: string) => void;
  addNoticeToUser: (userId: string, notice: string) => void;
  clearUserNotices: (userId: string) => void;
  updateContinueWatching: (userId: string, item: ContinueWatchingItem) => void;
  removeFromContinueWatching: (userId: string, mediaId: string, seasonIndex?: number, episodeIndex?: number) => void;
  addToWatchHistory: (userId: string, mediaId: string) => void;
  toggleFavorite: (userId: string, mediaId: string) => void;
}

export const IptvUserContext = createContext<IptvUserContextType | null>(null);

const STORAGE_KEY = 'fortune_play_iptv_users';

const defaultUsers: IptvUser[] = [
    { id: 'user1', username: 'cliente', password: '123', email: 'cliente@email.com', startDate: '2024-01-01', accessEndDate: '2099-12-31', notices: ['Bem-vindo ao nosso serviço de IPTV! Aproveite.'], continueWatching: [], watchHistory: [], favorites: ['filme1'] },
    { id: 'user2', username: 'expirado', password: '123', email: 'expirado@email.com', startDate: '2024-01-01', accessEndDate: '2024-01-02', notices: [], continueWatching: [], watchHistory: [], favorites: [] },
];

interface IptvUserProviderProps {
  children: ReactNode;
}

export const IptvUserProvider: React.FC<IptvUserProviderProps> = ({ children }) => {
  const [iptvUsers, setIptvUsers] = useState<IptvUser[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
         const parsed = JSON.parse(stored);
         // Backward compatibility for users without a 'notices' field and remove obsolete fields
         return parsed.map((user: any) => {
            const { associatedPlaylistIds, ...rest } = user;
            return {
              ...rest,
              notices: user.notices || [],
              continueWatching: user.continueWatching || [],
              watchHistory: user.watchHistory || [],
              favorites: user.favorites || [],
            };
         });
      }
    } catch (error) {
      console.error("Failed to parse IPTV users from localStorage", error);
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultUsers));
    return defaultUsers;
  });

  const saveToStorage = (items: IptvUser[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.error("Failed to save IPTV users to localStorage", error);
    }
  };

  const addIptvUser = (userData: Omit<IptvUser, 'id'>) => {
    const newUser = { ...userData, id: crypto.randomUUID(), notices: userData.notices || [], continueWatching: [], watchHistory: [], favorites: [] };
    const updated = [...iptvUsers, newUser];
    setIptvUsers(updated);
    saveToStorage(updated);
  };
  
  const updateIptvUser = (updatedUser: IptvUser) => {
    const updated = iptvUsers.map(u => u.id === updatedUser.id ? { ...updatedUser, notices: updatedUser.notices || [] } : u);
    setIptvUsers(updated);
    saveToStorage(updated);
  };

  const deleteIptvUser = (userId: string) => {
    const updated = iptvUsers.filter(u => u.id !== userId);
    setIptvUsers(updated);
    saveToStorage(updated);
  };
  
  const addNoticeToUser = (userId: string, notice: string) => {
      const updated = iptvUsers.map(u => {
          if (u.id === userId) {
              return { ...u, notices: [...u.notices, notice] };
          }
          return u;
      });
      setIptvUsers(updated);
      saveToStorage(updated);
  };

  const clearUserNotices = (userId: string) => {
      const updated = iptvUsers.map(u => {
          if (u.id === userId) {
              return { ...u, notices: [] };
          }
          return u;
      });
      setIptvUsers(updated);
      saveToStorage(updated);
  };

  const updateContinueWatching = (userId: string, item: ContinueWatchingItem) => {
    const updated = iptvUsers.map(u => {
        if (u.id === userId) {
            const history = u.continueWatching || [];
            const itemIdentifier = `${item.mediaId}-${item.seasonIndex ?? ''}-${item.episodeIndex ?? ''}`;
            const existingIndex = history.findIndex(h => `${h.mediaId}-${h.seasonIndex ?? ''}-${h.episodeIndex ?? ''}` === itemIdentifier);
            
            let newHistory: ContinueWatchingItem[];
            if (existingIndex > -1) {
                newHistory = [...history];
                newHistory[existingIndex] = item;
            } else {
                newHistory = [item, ...history];
            }
            // Sort by most recently updated and limit
            newHistory.sort((a,b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
            if(newHistory.length > 20) newHistory = newHistory.slice(0, 20);

            return { ...u, continueWatching: newHistory };
        }
        return u;
    });
    setIptvUsers(updated);
    saveToStorage(updated);
  };

  const removeFromContinueWatching = (userId: string, mediaId: string, seasonIndex?: number, episodeIndex?: number) => {
      const updated = iptvUsers.map(u => {
          if (u.id === userId) {
              const history = u.continueWatching || [];
              const itemIdentifier = `${mediaId}-${seasonIndex ?? ''}-${episodeIndex ?? ''}`;
              const newHistory = history.filter(h => `${h.mediaId}-${h.seasonIndex ?? ''}-${h.episodeIndex ?? ''}` !== itemIdentifier);
              return { ...u, continueWatching: newHistory };
          }
          return u;
      });
      setIptvUsers(updated);
      saveToStorage(updated);
  };

  const addToWatchHistory = (userId: string, mediaId: string) => {
      const updated = iptvUsers.map(u => {
          if (u.id === userId) {
              const history = u.watchHistory || [];
              // Avoid duplicates, just update timestamp by removing old and adding new
              const newHistory = [{ mediaId, watchedAt: new Date().toISOString() }, ...history.filter(h => h.mediaId !== mediaId)];
              if (newHistory.length > 20) newHistory.length = 20; // Cap at 20 items
              return { ...u, watchHistory: newHistory };
          }
          return u;
      });
      setIptvUsers(updated);
      saveToStorage(updated);
  };

  const toggleFavorite = (userId: string, mediaId: string) => {
    const updated = iptvUsers.map(u => {
      if (u.id === userId) {
        const favorites = u.favorites || [];
        const isFavorite = favorites.includes(mediaId);
        const newFavorites = isFavorite
          ? favorites.filter(id => id !== mediaId)
          : [...favorites, mediaId];
        return { ...u, favorites: newFavorites };
      }
      return u;
    });
    setIptvUsers(updated);
    saveToStorage(updated);
  };

  return (
    <IptvUserContext.Provider value={{ iptvUsers, addIptvUser, updateIptvUser, deleteIptvUser, addNoticeToUser, clearUserNotices, updateContinueWatching, removeFromContinueWatching, addToWatchHistory, toggleFavorite }}>
      {children}
    </IptvUserContext.Provider>
  );
};

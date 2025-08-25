
import React, { createContext, useState, ReactNode } from 'react';

export interface Server {
  id: string;
  name: string;
  url: string;
  status: 'Online' | 'Offline';
}

interface ServerContextType {
  servers: Server[];
  addServer: (server: Omit<Server, 'id' | 'status'>) => void;
  deleteServer: (serverId: string) => void;
}

export const ServerContext = createContext<ServerContextType | null>(null);

const STORAGE_KEY = 'fortune_play_servers';

const defaultServers: Server[] = [
    { id: 'server1', name: 'Servidor Principal (BR)', url: 'http://br.servidor.com', status: 'Online' },
    { id: 'server2', name: 'Servidor de Backup (EUA)', url: 'http://us.servidor.com', status: 'Online' },
];


interface ServerProviderProps {
  children: ReactNode;
}

export const ServerProvider: React.FC<ServerProviderProps> = ({ children }) => {
  const [servers, setServers] = useState<Server[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) return JSON.parse(stored);
    } catch (error) {
      console.error("Failed to parse servers from localStorage", error);
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultServers));
    return defaultServers;
  });

  const saveToStorage = (items: Server[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.error("Failed to save servers to localStorage", error);
    }
  };

  const addServer = (data: Omit<Server, 'id' | 'status'>) => {
    const newItem = { ...data, id: new Date().toISOString(), status: 'Online' as const };
    const updated = [...servers, newItem];
    setServers(updated);
    saveToStorage(updated);
  };
  
  const deleteServer = (itemId: string) => {
    const updated = servers.filter(s => s.id !== itemId);
    setServers(updated);
    saveToStorage(updated);
  };

  return (
    <ServerContext.Provider value={{ servers, addServer, deleteServer }}>
      {children}
    </ServerContext.Provider>
  );
};

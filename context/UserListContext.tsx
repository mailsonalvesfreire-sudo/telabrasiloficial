
import React, { createContext, useState, ReactNode } from 'react';
import { notificationService } from '../services/notificationService';

export interface PlatformUser {
  id: string;
  username: string;
  email: string;
  password: string; // In a real app, this would be a hash
  role: 'player' | 'admin';
  planId: string | null;
  subscriptionEndDate: string | null;
}

interface UserListContextType {
  users: PlatformUser[];
  addUser: (user: Omit<PlatformUser, 'id'>) => void;
  updateUser: (userId: string, data: Partial<Omit<PlatformUser, 'id'>>) => void;
  deleteUser: (userId: string) => void;
  getUserById: (userId: string) => PlatformUser | undefined;
}

export const UserListContext = createContext<UserListContextType | null>(null);

const STORAGE_KEY = 'fortune_play_users_list';

// Default users to ensure the app has some initial data
const defaultUsers: PlatformUser[] = [
    {
        id: 'user-001',
        username: 'demo_player',
        email: 'player@example.com',
        password: '123',
        role: 'player',
        planId: '2', // Corresponds to 'Plano Premium' in PlansContext
        subscriptionEndDate: '2099-12-31'
    }
];

interface UserListProviderProps {
  children: ReactNode;
}

export const UserListProvider: React.FC<UserListProviderProps> = ({ children }) => {
  const [users, setUsers] = useState<PlatformUser[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) return JSON.parse(stored);
    } catch (error) {
      console.error("Failed to parse users from localStorage", error);
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultUsers));
    return defaultUsers;
  });

  const saveToStorage = (updatedUsers: PlatformUser[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedUsers));
    } catch (error) {
      console.error("Failed to save users to localStorage", error);
    }
  };

  const addUser = (userData: Omit<PlatformUser, 'id'>) => {
    const newUser = { ...userData, id: crypto.randomUUID() };
    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    saveToStorage(updatedUsers);
    // Simulate sending welcome emails
    notificationService.sendRegistrationConfirmation(newUser);
  };

  const updateUser = (userId: string, data: Partial<Omit<PlatformUser, 'id'>>) => {
    const updatedUsers = users.map(u => 
        u.id === userId ? { ...u, ...data } : u
    );
    setUsers(updatedUsers);
    saveToStorage(updatedUsers);
  };

  const deleteUser = (userId: string) => {
    const updatedUsers = users.filter(u => u.id !== userId);
    setUsers(updatedUsers);
    saveToStorage(updatedUsers);
  };
  
  const getUserById = (userId: string): PlatformUser | undefined => {
      return users.find(u => u.id === userId);
  };

  return (
    <UserListContext.Provider value={{ users, addUser, updateUser, deleteUser, getUserById }}>
      {children}
    </UserListContext.Provider>
  );
};

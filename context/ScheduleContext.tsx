import React, { createContext, useState, ReactNode, useEffect } from 'react';

export interface Program {
  id: string;
  channelName: string;
  title: string;
  startTime: string; // "HH:mm"
  endTime: string;   // "HH:mm"
  days: string[];    // e.g., ["Mon", "Wed", "Fri"]
}

interface ScheduleContextType {
  programs: Program[];
  addProgram: (program: Omit<Program, 'id'>) => void;
  deleteProgram: (programId: string) => void;
}

export const ScheduleContext = createContext<ScheduleContextType | null>(null);

const STORAGE_KEY = 'fortune_play_schedule';

const defaultPrograms: Program[] = [
    { id: '1', channelName: 'Tela Brasil TV', title: 'Manhã de Notícias', startTime: '08:00', endTime: '10:00', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] },
    { id: '2', channelName: 'Tela Brasil TV', title: 'Sessão da Tarde: Aventura', startTime: '15:00', endTime: '17:00', days: ['Mon', 'Wed'] },
    { id: '3', channelName: 'Reviva TV', title: 'Clássicos da TV', startTime: '20:00', endTime: '22:00', days: ['Tue', 'Thu', 'Sat'] },
];

interface ScheduleProviderProps {
  children: ReactNode;
}

export const ScheduleProvider: React.FC<ScheduleProviderProps> = ({ children }) => {
  const [programs, setPrograms] = useState<Program[]>(() => {
    try {
      const storedSchedule = localStorage.getItem(STORAGE_KEY);
      if (storedSchedule) {
        return JSON.parse(storedSchedule);
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultPrograms));
      return defaultPrograms;
    } catch (error) {
      console.error("Failed to parse schedule from localStorage", error);
      return defaultPrograms;
    }
  });

  const saveToStorage = (updatedPrograms: Program[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedPrograms));
    } catch (error) {
      console.error("Failed to save schedule to localStorage", error);
    }
  };

  const addProgram = (programData: Omit<Program, 'id'>) => {
    const newProgram = { ...programData, id: new Date().toISOString() };
    const updatedPrograms = [...programs, newProgram];
    setPrograms(updatedPrograms);
    saveToStorage(updatedPrograms);
  };
  
  const deleteProgram = (programId: string) => {
    const updatedPrograms = programs.filter(p => p.id !== programId);
    setPrograms(updatedPrograms);
    saveToStorage(updatedPrograms);
  };


  return (
    <ScheduleContext.Provider value={{ programs, addProgram, deleteProgram }}>
      {children}
    </ScheduleContext.Provider>
  );
};

import React, { createContext, useState, ReactNode } from 'react';

export interface Plan {
  id: string;
  name: string;
  price: string;
  benefits: string[];
  buttonLink: string;
  isHighlighted: boolean;
}

interface PlansContextType {
  plans: Plan[];
  addPlan: (plan: Omit<Plan, 'id'>) => void;
  updatePlan: (plan: Plan) => void;
  deletePlan: (planId: string) => void;
  getPlanById: (planId: string) => Plan | undefined;
}

export const PlansContext = createContext<PlansContextType | null>(null);

const STORAGE_KEY = 'fortune_play_plans';

const defaultPlans: Plan[] = [
  { id: '1', name: 'Plano Básico', price: 'R$ 29,90/mês', benefits: ['Acesso a todos os canais', 'Qualidade SD', '1 Tela simultânea'], buttonLink: '#', isHighlighted: false },
  { id: '2', name: 'Plano Premium', price: 'R$ 49,90/mês', benefits: ['Acesso a todos os canais', 'Qualidade Full HD e 4K', '4 Telas simultâneas', 'Conteúdo Premium incluso'], buttonLink: '#', isHighlighted: true },
  { id: '3', name: 'Plano Anual', price: 'R$ 299,90/ano', benefits: ['Acesso a todos os canais', 'Qualidade Full HD', '2 Telas simultâneas', 'Desconto de 2 meses'], buttonLink: '#', isHighlighted: false },
];

interface PlansProviderProps {
  children: ReactNode;
}

export const PlansProvider: React.FC<PlansProviderProps> = ({ children }) => {
  const [plans, setPlans] = useState<Plan[]>(() => {
    try {
      const storedPlans = localStorage.getItem(STORAGE_KEY);
      if (storedPlans) return JSON.parse(storedPlans);
    } catch (error) {
      console.error("Failed to parse plans from localStorage", error);
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultPlans));
    return defaultPlans;
  });

  const saveToStorage = (items: Plan[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.error("Failed to save plans to localStorage", error);
    }
  };

  const addPlan = (planData: Omit<Plan, 'id'>) => {
    const newPlan = { ...planData, id: new Date().toISOString() };
    const updatedPlans = [...plans, newPlan];
    setPlans(updatedPlans);
    saveToStorage(updatedPlans);
  };

  const updatePlan = (updatedPlan: Plan) => {
    const updatedPlans = plans.map(p => p.id === updatedPlan.id ? updatedPlan : p);
    setPlans(updatedPlans);
    saveToStorage(updatedPlans);
  };

  const deletePlan = (planId: string) => {
    const updatedPlans = plans.filter(p => p.id !== planId);
    setPlans(updatedPlans);
    saveToStorage(updatedPlans);
  };

  const getPlanById = (planId: string): Plan | undefined => {
    return plans.find(p => p.id === planId);
  };

  return (
    <PlansContext.Provider value={{ plans, addPlan, updatePlan, deletePlan, getPlanById }}>
      {children}
    </PlansContext.Provider>
  );
};

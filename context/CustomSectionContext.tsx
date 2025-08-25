
import React, { createContext, useState, ReactNode } from 'react';

export type ContentBlockType = 'heading' | 'text' | 'image' | 'video' | 'button';
export const blockTypes: { value: ContentBlockType; label: string }[] = [
    { value: 'heading', label: 'Título' },
    { value: 'text', label: 'Parágrafo' },
    { value: 'image', label: 'Imagem' },
    { value: 'video', label: 'Vídeo (Link)' },
    { value: 'button', label: 'Botão' },
];

export interface ContentBlock {
  id: string;
  type: ContentBlockType;
  content: string;
  link?: string;
  align?: 'left' | 'center' | 'right';
}

export interface CustomSection {
  id: string;
  title: string;
  blocks: ContentBlock[];
  isEnabled: boolean;
}

interface CustomSectionContextType {
  sections: CustomSection[];
  addSection: (section: Omit<CustomSection, 'id'>) => void;
  updateSection: (updatedSection: CustomSection) => void;
  deleteSection: (sectionId: string) => void;
  moveSection: (index: number, direction: 'up' | 'down') => void;
}

export const CustomSectionContext = createContext<CustomSectionContextType | null>(null);

const STORAGE_KEY = 'fortune_play_custom_section';

const defaultSections: CustomSection[] = [
    { 
        id: 'default-section-1',
        title: 'Nossa Seção Especial',
        isEnabled: true,
        blocks: [
            { id: '1', type: 'heading', content: 'Bem-vindo à Nossa Nova Seção!', align: 'center' },
            { id: '2', type: 'text', content: 'Este é um espaço totalmente customizável que você pode editar no painel de administração. Adicione textos, imagens, vídeos e botões para criar a sua própria experiência.', align: 'center' },
            { id: '3', type: 'image', content: 'https://picsum.photos/seed/custom/800/400', align: 'center' },
            { id: '4', type: 'button', content: 'Saiba Mais', link: '#', align: 'center' },
        ],
    }
];

interface CustomSectionProviderProps {
  children: ReactNode;
}

export const CustomSectionProvider: React.FC<CustomSectionProviderProps> = ({ children }) => {
  const [sections, setSections] = useState<CustomSection[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Migration: if old format (object) exists, convert to array
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            const migratedSection = { ...parsed, id: 'default-section-1' };
            return [migratedSection];
        }
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
      return defaultSections;
    } catch (error) {
      console.error("Failed to parse custom section from localStorage", error);
      return defaultSections;
    }
  });

  const saveToStorage = (updatedSections: CustomSection[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedSections));
    } catch (error) {
      console.error("Failed to save custom section to localStorage", error);
    }
  };

  const addSection = (sectionData: Omit<CustomSection, 'id'>) => {
    const newSection = { ...sectionData, id: crypto.randomUUID() };
    const updated = [...sections, newSection];
    setSections(updated);
    saveToStorage(updated);
  };

  const updateSection = (updatedSection: CustomSection) => {
    const updated = sections.map(s => s.id === updatedSection.id ? updatedSection : s);
    setSections(updated);
    saveToStorage(updated);
  };

  const deleteSection = (sectionId: string) => {
    const updated = sections.filter(s => s.id !== sectionId);
    setSections(updated);
    saveToStorage(updated);
  };

  const moveSection = (index: number, direction: 'up' | 'down') => {
    const newSections = [...sections];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newSections.length) return;
    [newSections[index], newSections[targetIndex]] = [newSections[targetIndex], newSections[index]];
    setSections(newSections);
    saveToStorage(newSections);
  };

  return (
    <CustomSectionContext.Provider value={{ sections, addSection, updateSection, deleteSection, moveSection }}>
      {children}
    </CustomSectionContext.Provider>
  );
};

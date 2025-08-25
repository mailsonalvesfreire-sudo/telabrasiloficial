
import React, { createContext, useState, ReactNode, useEffect } from 'react';

export interface NewsItem {
  id: string;
  category: 'Novidades' | 'Novelas' | 'Filmes' | 'Séries';
  imageUrl: string;
}

interface NewsContextType {
  newsItems: NewsItem[];
  addNewsItem: (item: Omit<NewsItem, 'id'>) => void;
  updateNewsItem: (item: NewsItem) => void;
  deleteNewsItem: (itemId: string) => void;
}

export const NewsContext = createContext<NewsContextType | null>(null);

const STORAGE_KEY = 'fortune_play_news';

const defaultNews: NewsItem[] = [
  { id: '1', category: 'Novidades', imageUrl: 'https://picsum.photos/seed/news1/400/600' },
  { id: '2', category: 'Novidades', imageUrl: 'https://picsum.photos/seed/news2/400/600' },
  { id: '3', category: 'Filmes', imageUrl: 'https://picsum.photos/seed/movie1/400/600' },
  { id: '4', category: 'Filmes', imageUrl: 'https://picsum.photos/seed/movie2/400/600' },
  { id: '5', category: 'Séries', imageUrl: 'https://picsum.photos/seed/series1/400/600' },
  { id: '6', category: 'Novelas', imageUrl: 'https://picsum.photos/seed/novela1/400/600' },
];

interface NewsProviderProps {
  children: ReactNode;
}

export const NewsProvider: React.FC<NewsProviderProps> = ({ children }) => {
  const [newsItems, setNewsItems] = useState<NewsItem[]>(() => {
    try {
      const storedNews = localStorage.getItem(STORAGE_KEY);
      if (storedNews) return JSON.parse(storedNews).map((item: any) => ({ // remove ribbonText on load for older data
          id: item.id,
          category: item.category,
          imageUrl: item.imageUrl
      }));
    } catch (error) {
      console.error("Failed to parse news from localStorage", error);
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultNews));
    return defaultNews;
  });
  
  const saveToStorage = (items: NewsItem[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.error("Failed to save news to localStorage", error);
    }
  };

  const addNewsItem = (itemData: Omit<NewsItem, 'id'>) => {
    const newItem = { ...itemData, id: new Date().toISOString() };
    const updatedItems = [...newsItems, newItem];
    setNewsItems(updatedItems);
    saveToStorage(updatedItems);
  };
  
  const updateNewsItem = (updatedItem: NewsItem) => {
    const updatedItems = newsItems.map(item => item.id === updatedItem.id ? updatedItem : item);
    setNewsItems(updatedItems);
    saveToStorage(updatedItems);
  };

  const deleteNewsItem = (itemId: string) => {
    const updatedItems = newsItems.filter(p => p.id !== itemId);
    setNewsItems(updatedItems);
    saveToStorage(updatedItems);
  };

  return (
    <NewsContext.Provider value={{ newsItems, addNewsItem, updateNewsItem, deleteNewsItem }}>
      {children}
    </NewsContext.Provider>
  );
};

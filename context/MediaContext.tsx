
import React, { createContext, useState, ReactNode } from 'react';

// Data Structures
export interface Episode {
  id: string;
  title: string;
  videoUrl: string;
  watched?: boolean;
}

export interface Season {
  id: string;
  title: string;
  episodes: Episode[];
}

export type MediaCategory = 'Novelas' | 'Filmes' | 'Séries';
export const mediaCategories: MediaCategory[] = ['Novelas', 'Filmes', 'Séries'];

export interface MediaItem {
  id: string;
  title: string;
  description: string;
  category: MediaCategory;
  bannerImageUrl: string; // For carousels
  heroImageUrl: string;   // For details page
  ribbonText?: string;    // e.g., "Lançamento"
  isFeatured?: boolean;   // To show in featured carousel
  seasons?: Season[];     // For series/novelas
  movieVideoUrl?: string; // For movies
}

// Context Type
interface MediaContextType {
  mediaItems: MediaItem[];
  addMediaItem: (item: Omit<MediaItem, 'id'>) => void;
  updateMediaItem: (item: MediaItem) => void;
  deleteMediaItem: (itemId: string) => void;
  getMediaItemById: (itemId: string) => MediaItem | undefined;
  toggleEpisodeWatched: (mediaId: string, seasonIndex: number, episodeIndex: number) => void;
}

export const MediaContext = createContext<MediaContextType | null>(null);

const STORAGE_KEY = 'telabrasil_iptv_media';

const defaultMedia: MediaItem[] = [
    {
        id: 'serie1',
        title: 'Cybernetic Echoes',
        description: 'Em um futuro distópico, uma equipe de rebeldes luta contra uma IA onipotente que controla o mundo. Cada episódio desvenda mais um segredo sobre a criação da IA.',
        category: 'Séries',
        bannerImageUrl: 'https://picsum.photos/seed/cyber1/400/600',
        heroImageUrl: 'https://picsum.photos/seed/cyber1-hero/1280/720',
        ribbonText: 'Nova Temporada',
        isFeatured: true,
        seasons: [
            {
                id: 's1', title: 'Temporada 1', episodes: [
                    { id: 's1e1', title: 'Episódio 01: O Despertar', videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4' },
                    { id: 's1e2', title: 'Episódio 02: A Resistência', videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4' },
                ]
            }
        ]
    },
    {
        id: 'filme1',
        title: 'O Último Guardião',
        description: 'Um guerreiro solitário deve proteger a última fonte de magia do mundo de um exército sombrio determinado a consumi-la.',
        category: 'Filmes',
        bannerImageUrl: 'https://picsum.photos/seed/guardian/400/600',
        heroImageUrl: 'https://picsum.photos/seed/guardian-hero/1280/720',
        ribbonText: 'Lançamento',
        isFeatured: true,
        movieVideoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4'
    },
    {
        id: 'novela1',
        title: 'Avenida das Paixões',
        description: 'Uma saga familiar cheia de intrigas, romances proibidos e segredos revelados no coração do Rio de Janeiro.',
        category: 'Novelas',
        bannerImageUrl: 'https://picsum.photos/seed/passion/400/600',
        heroImageUrl: 'https://picsum.photos/seed/passion-hero/1280/720',
        seasons: [
            {
                id: 'ns1', title: 'Capítulos', episodes: [
                    { id: 'ns1e1', title: 'Capítulo 01', videoUrl: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8' },
                    { id: 'ns1e2', title: 'Capítulo 02', videoUrl: 'https://bitdash-a.akamaihd.net/content/sintel/hls/playlist.m3u8' },
                ]
            }
        ]
    },
     {
        id: 'filme2',
        title: 'Submarine',
        description: 'A 15-year-old boy with a prodigious vocabulary is determined to lose his virginity before his next birthday and to stop his mother from leaving his father for her dance instructor.',
        category: 'Filmes',
        bannerImageUrl: 'https://picsum.photos/seed/submarine/400/600',
        heroImageUrl: 'https://picsum.photos/seed/submarine-hero/1280/720',
        movieVideoUrl: 'https://www.youtube.com/embed/PjDw3s7EK1w'
    },
];

interface MediaProviderProps {
  children: ReactNode;
}

export const MediaProvider: React.FC<MediaProviderProps> = ({ children }) => {
    const [mediaItems, setMediaItems] = useState<MediaItem[]>(() => {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            return stored ? JSON.parse(stored) : defaultMedia;
        } catch {
            return defaultMedia;
        }
    });

    const saveToStorage = (items: MediaItem[]) => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    };
    
    const addMediaItem = (itemData: Omit<MediaItem, 'id'>) => {
        const newItem = { ...itemData, id: crypto.randomUUID() };
        const updated = [...mediaItems, newItem];
        setMediaItems(updated);
        saveToStorage(updated);
    };

    const updateMediaItem = (updatedItem: MediaItem) => {
        const updated = mediaItems.map(item => item.id === updatedItem.id ? updatedItem : item);
        setMediaItems(updated);
        saveToStorage(updated);
    };

    const deleteMediaItem = (itemId: string) => {
        const updated = mediaItems.filter(item => item.id !== itemId);
        setMediaItems(updated);
        saveToStorage(updated);
    };
    
    const getMediaItemById = (itemId: string) => {
        return mediaItems.find(item => item.id === itemId);
    };

    const toggleEpisodeWatched = (mediaId: string, seasonIndex: number, episodeIndex: number) => {
        const updatedItems = mediaItems.map(item => {
            if (item.id === mediaId) {
                const newItem = { ...item };
                if (newItem.seasons && newItem.seasons[seasonIndex] && newItem.seasons[seasonIndex].episodes[episodeIndex]) {
                    const currentStatus = newItem.seasons[seasonIndex].episodes[episodeIndex].watched;
                    newItem.seasons[seasonIndex].episodes[episodeIndex].watched = !currentStatus;
                }
                return newItem;
            }
            return item;
        });
        setMediaItems(updatedItems);
        saveToStorage(updatedItems);
    };

    return (
        <MediaContext.Provider value={{ mediaItems, addMediaItem, updateMediaItem, deleteMediaItem, getMediaItemById, toggleEpisodeWatched }}>
            {children}
        </MediaContext.Provider>
    );
};


import React, { createContext, useState, ReactNode } from 'react';

export type PlaylistCategory = 'Canais de TV' | 'Novelas' | 'Filmes' | 'Séries';
export const playlistCategories: PlaylistCategory[] = ['Canais de TV', 'Novelas', 'Filmes', 'Séries'];

export interface Playlist {
  id: string;
  name: string;
  category: PlaylistCategory;
  m3uContent: string;
}

interface PlaylistContextType {
  playlists: Playlist[];
  addPlaylist: (playlist: Omit<Playlist, 'id'>) => void;
  updatePlaylist: (playlist: Playlist) => void;
  deletePlaylist: (playlistId: string) => void;
}

export const PlaylistContext = createContext<PlaylistContextType | null>(null);

const STORAGE_KEY = 'fortune_play_playlists';

// Default playlists using reliable, public test streams to prevent load errors.
const defaultPlaylists: Playlist[] = [
    { 
        id: 'playlist1', 
        name: 'Test Streams (HLS)', 
        category: 'Canais de TV', 
        m3uContent: `#EXTM3U
#EXTINF:-1 tvg-id="" tvg-name="Big Buck Bunny" tvg-logo="https://peach.blender.org/wp-content/uploads/title_anouncement.jpg?x11217" group-title="Test Streams",Big Buck Bunny
https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
#EXTINF:-1 tvg-id="" tvg-name="Sintel" tvg-logo="https://durian.blender.org/wp-content/uploads/2010/06/sintel-poster-small.jpg" group-title="Test Streams",Sintel
https://bitdash-a.akamaihd.net/content/sintel/hls/playlist.m3u8`
    },
    { 
        id: 'playlist2', 
        name: 'Test Streams 2 (HLS)', 
        category: 'Séries', 
        m3uContent: `#EXTM3U
#EXTINF:-1 tvg-id="" tvg-name="Tears of Steel" tvg-logo="https://mango.blender.org/wp-content/uploads/2012/05/poster-tears-of-steel-640x360.jpg" group-title="Test Streams",Tears of Steel
https://bitmovin-a.akamaihd.net/content/art-of-motion_drm/m3u8s/11331.m3u8` 
    },
    { 
        id: 'playlist3', 
        name: 'Test Videos (MP4)', 
        category: 'Filmes', 
        m3uContent: `#EXTM3U
#EXTINF:-1 tvg-id="" tvg-name="Big Buck Bunny (MP4)" tvg-logo="https://peach.blender.org/wp-content/uploads/title_anouncement.jpg?x11217" group-title="Animação",Big Buck Bunny (MP4)
https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4
#EXTINF:-1 tvg-id="" tvg-name="Elephants Dream (MP4)" tvg-logo="https://orange.blender.org/wp-content/themes/orange/images/header.jpg" group-title="Animação",Elephants Dream (MP4)
https://storage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4`
    },
];

interface PlaylistProviderProps {
  children: ReactNode;
}

export const PlaylistProvider: React.FC<PlaylistProviderProps> = ({ children }) => {
  const [playlists, setPlaylists] = useState<Playlist[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
         const parsed = JSON.parse(stored);
         // Backward compatibility for playlists without a category
         return parsed.map((p: any) => ({ ...p, category: p.category || 'Canais de TV' }));
      }
    } catch (error) {
      console.error("Failed to parse playlists from localStorage", error);
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultPlaylists));
    return defaultPlaylists;
  });

  const saveToStorage = (items: Playlist[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.error("Failed to save playlists to localStorage", error);
    }
  };

  const addPlaylist = (data: Omit<Playlist, 'id'>) => {
    const newItem = { ...data, id: crypto.randomUUID() };
    const updated = [...playlists, newItem];
    setPlaylists(updated);
    saveToStorage(updated);
  };
  
  const updatePlaylist = (updatedItem: Playlist) => {
    const updated = playlists.map(p => p.id === updatedItem.id ? updatedItem : p);
    setPlaylists(updated);
    saveToStorage(updated);
  };

  const deletePlaylist = (itemId: string) => {
    const updated = playlists.filter(p => p.id !== itemId);
    setPlaylists(updated);
    saveToStorage(updated);
  };

  return (
    <PlaylistContext.Provider value={{ playlists, addPlaylist, updatePlaylist, deletePlaylist }}>
      {children}
    </PlaylistContext.Provider>
  );
};

import { create } from 'zustand';
import { logStatus, getLatestLog } from '../services/api';

type Emotion = 'calm' | 'energy' | 'love' | 'focus' | 'sadness' | null;
type ThemeMode = 'light' | 'dark';

interface UserState {
  name: string;
  currentEmotion: Emotion;
  themeMode: ThemeMode;
  energyLevel: 'low' | 'medium' | 'high';
  setEmotion: (emotion: Emotion) => Promise<void>;
  setEnergyLevel: (level: 'low' | 'medium' | 'high') => void;
  setThemeMode: (mode: ThemeMode) => void;
  initializeUser: () => Promise<void>;
}

export const useUserStore = create<UserState>((set, get) => ({
  name: 'Alex', // Mock name
  currentEmotion: null,
  themeMode: 'light',
  energyLevel: 'medium',
  
  setEmotion: async (emotion) => {
    set({ currentEmotion: emotion });
    // Optimistic update done, now sync with backend
    try {
        const { energyLevel } = get();
        await logStatus(emotion, energyLevel);
    } catch (e) {
        console.error("Failed to sync emotion", e);
    }
  },

  setEnergyLevel: (level) => {
    set({ energyLevel: level });
    // Sync with backend
    const { currentEmotion } = get();
    logStatus(currentEmotion, level).catch(console.error);
  },

  setThemeMode: (mode) => set({ themeMode: mode }),

  initializeUser: async () => {
      try {
          const log = await getLatestLog();
          if (log) {
              set({ 
                  currentEmotion: log.emotion as Emotion,
                  energyLevel: log.energy_level as any || 'medium'
              });
          }
      } catch (e) {
          console.error("Failed to initialize user", e);
      }
  }
}));

import { create } from 'zustand';

type Emotion = 'calm' | 'energy' | 'love' | 'focus' | 'sadness' | null;
type ThemeMode = 'light' | 'dark';

interface UserState {
  name: string;
  currentEmotion: Emotion;
  themeMode: ThemeMode;
  energyLevel: 'low' | 'medium' | 'high';
  setEmotion: (emotion: Emotion) => void;
  setEnergyLevel: (level: 'low' | 'medium' | 'high') => void;
  setThemeMode: (mode: ThemeMode) => void;
}

export const useUserStore = create<UserState>((set) => ({
  name: 'Alex', // Mock name
  currentEmotion: null,
  themeMode: 'light',
  energyLevel: 'medium',
  setEmotion: (emotion) => set({ currentEmotion: emotion }),
  setEnergyLevel: (level) => set({ energyLevel: level }),
  setThemeMode: (mode) => set({ themeMode: mode }),
}));

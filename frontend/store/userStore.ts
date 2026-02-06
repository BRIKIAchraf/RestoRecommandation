import { create } from 'zustand';
import { auth } from '../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Emotion = 'calm' | 'energy' | 'love' | 'focus' | 'sadness' | null;
type ThemeMode = 'light' | 'dark';

interface UserState {
  token: string | null;
  user: any | null;
  isAuthenticated: boolean;
  currentEmotion: Emotion;
  themeMode: ThemeMode;
  
  setToken: (token: string | null) => Promise<void>;
  setUser: (user: any) => void;
  setEmotion: (emotion: Emotion) => void;
  setThemeMode: (mode: ThemeMode) => void;
  logout: () => Promise<void>;
  loadUser: () => Promise<void>;
}

export const useUserStore = create<UserState>((set, get) => ({
  token: null,
  user: null,
  isAuthenticated: false,
  currentEmotion: null,
  themeMode: 'light',

  setToken: async (token) => {
    if (token) {
      await AsyncStorage.setItem('userToken', token);
    } else {
      await AsyncStorage.removeItem('userToken');
    }
    set({ token, isAuthenticated: !!token });
  },

  setUser: (user) => set({ user }),

  setEmotion: (emotion) => set({ currentEmotion: emotion }),

  setThemeMode: (mode) => set({ themeMode: mode }),

  logout: async () => {
    await AsyncStorage.removeItem('userToken');
    set({ token: null, user: null, isAuthenticated: false });
  },

  loadUser: async () => {
    const token = await AsyncStorage.getItem('userToken');
    if (token) {
      set({ token, isAuthenticated: true });
      try {
        const userData = await auth.getMe();
        set({ user: userData });
      } catch (e) {
        console.error("Failed to load user profile", e);
        // If token is invalid, maybe logout? For now just log error.
        if (e.response?.status === 401) {
            get().logout();
        }
      }
    }
  }
}));

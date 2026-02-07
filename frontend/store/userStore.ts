import { create } from 'zustand';
import { auth, health } from '../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Emotion = 'calm' | 'energy' | 'love' | 'focus' | 'sadness' | null;
type ThemeMode = 'light' | 'dark';

interface CartItem {
    id: string; // menu item id
    name: string;
    price: number;
    kitchen_id: string;
    quantity: number;
}

interface UserState {
  token: string | null;
  user: any | null;
  isAuthenticated: boolean;
  currentEmotion: Emotion;
  themeMode: ThemeMode;
  cart: CartItem[];
  
  setToken: (token: string | null) => Promise<void>;
  setUser: (user: any) => void;
  setEmotion: (emotion: Emotion) => Promise<void>;
  setThemeMode: (mode: ThemeMode) => void;
  logout: () => Promise<void>;
  loadUser: () => Promise<void>;
  initializeUser: () => Promise<void>;
  
  addToCart: (item: any) => void;
  removeFromCart: (itemId: string) => void;
  clearCart: () => void;
}

export const useUserStore = create<UserState>((set, get) => ({
  token: null,
  user: null,
  isAuthenticated: false,
  currentEmotion: null,
  themeMode: 'light',
  cart: [],

  setToken: async (token) => {
    if (token) {
      await AsyncStorage.setItem('userToken', token);
    } else {
      await AsyncStorage.removeItem('userToken');
    }
    set({ token, isAuthenticated: !!token });
  },

  setUser: (user) => set({ user }),

  setEmotion: async (emotion) => {
      set({ currentEmotion: emotion });
      const { isAuthenticated } = get();
      if (isAuthenticated && emotion) {
          try {
              await health.log({ mood: emotion });
          } catch (e) {
              console.error("Failed to log mood", e);
          }
      }
  },

  setThemeMode: (mode) => set({ themeMode: mode }),

  logout: async () => {
    await AsyncStorage.removeItem('userToken');
    set({ token: null, user: null, isAuthenticated: false, cart: [] });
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
        if ((e as any).response?.status === 401) {
            get().logout();
        }
      }
    }
  },

  initializeUser: async () => {
      const { isAuthenticated, loadUser } = get();
      if (!isAuthenticated) {
          await loadUser();
      }
      
      const { isAuthenticated: isAuthNow } = get();
      if (isAuthNow) {
          try {
              const todayLog = await health.getToday();
              if (todayLog && todayLog.mood) {
                  set({ currentEmotion: todayLog.mood as Emotion });
              }
          } catch (e) {
              console.log("Could not fetch today's log");
          }
      }
  },

  addToCart: (item) => {
      set((state) => {
          // Simple logic: Only allow items from same kitchen for MVP or clear cart if different
          if (state.cart.length > 0 && state.cart[0].kitchen_id !== item.restaurant_id) {
             // For now just alert logic would be in UI, here we just append or replace?
             // Let's replace for simplicity if kitchen differs, or maybe just append and let UI handle splitting
             // Actually let's just append and assume UI handles "One order per kitchen" logic
          }
          
          const existing = state.cart.find(i => i.id === item.id);
          if (existing) {
              return {
                  cart: state.cart.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i)
              };
          }
          return {
              cart: [...state.cart, { 
                  id: item.id, 
                  name: item.name, 
                  price: item.price, 
                  kitchen_id: item.restaurant_id, 
                  quantity: 1 
                }]
          };
      });
  },

  removeFromCart: (itemId) => {
      set((state) => ({
          cart: state.cart.filter(i => i.id !== itemId)
      }));
  },

  clearCart: () => set({ cart: [] })
}));

import axios from 'axios';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BACKEND_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || process.env.EXPO_PUBLIC_BACKEND_URL || 'http://localhost:8001';

const api = axios.create({
  baseURL: `${BACKEND_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to add token
api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('userToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const auth = {
  login: async (email, password) => {
    // Form data for OAuth2
    const formData = new URLSearchParams();
    formData.append('username', email);
    formData.append('password', password);
    
    const response = await api.post('/auth/login', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    });
    return response.data;
  },
  register: async (email, fullName, password) => {
    const response = await api.post('/auth/register', { email, full_name: fullName, password });
    return response.data;
  },
  getMe: async () => {
    const response = await api.get('/users/me');
    return response.data;
  }
};

export const health = {
  log: async (data: { hydration_ml?: number, sleep_hours?: number, weight_kg?: number, steps?: number }) => {
    const response = await api.post('/health/log', data);
    return response.data;
  },
  getToday: async () => {
    const response = await api.get('/health/today');
    return response.data;
  }
};

export const budget = {
  addTransaction: async (data: { amount: number, category: string, description: string, type: 'income' | 'expense' }) => {
    const response = await api.post('/budget/transaction', data);
    return response.data;
  },
  getSummary: async () => {
    const response = await api.get('/budget/summary');
    return response.data;
  }
};

export const kitchen = {
    create: async (data: { name: string, cuisine_type: string }) => {
        const response = await api.post('/kitchen/create', data);
        return response.data;
    },
    getMyKitchens: async () => {
        const response = await api.get('/kitchen/my');
        return response.data;
    }
}

export const getFoodRecommendations = async (emotion: string | null) => {
  try {
    const params = emotion ? { emotion } : {};
    const response = await api.get('/recommendations', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching recommendations:', error);
    return [];
  }
};

export default api;

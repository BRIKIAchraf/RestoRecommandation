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

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('userToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const auth = {
  login: async (email, password) => {
    const formData = new URLSearchParams();
    formData.append('username', email);
    formData.append('password', password);
    const response = await api.post('/auth/login', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    });
    return response.data;
  },
  register: async (email, fullName, password, role = 'client') => {
    const response = await api.post('/auth/register', { email, full_name: fullName, password, role });
    return response.data;
  },
  getMe: async () => {
    const response = await api.get('/users/me');
    return response.data;
  },
  updatePushToken: async (token: string) => {
      const response = await api.post('/users/push-token', { token });
      return response.data;
  }
};

export const chat = {
    sendMessage: async (message: string, context?: any) => {
        const response = await api.post('/chat', { message, context });
        return response.data;
    }
}

export const health = {
  log: async (data: any) => {
    const response = await api.post('/health/log', data);
    return response.data;
  },
  getToday: async () => {
    const response = await api.get('/health/today');
    return response.data;
  }
};

export const budget = {
  addTransaction: async (data: any) => {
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
    },
    addMenuItem: async (kitchenId: string, item: any) => {
        const response = await api.post(`/kitchen/${kitchenId}/menu`, item);
        return response.data;
    }
}

export const orders = {
    create: async (data: { kitchen_id: string, items: any[] }) => {
        const response = await api.post('/orders', data);
        return response.data;
    },
    getMyOrders: async () => {
        const response = await api.get('/orders/my');
        return response.data;
    },
    getBusinessOrders: async () => {
        const response = await api.get('/orders/business');
        return response.data;
    },
    updateStatus: async (orderId: string, status: string) => {
        const response = await api.patch(`/orders/${orderId}/status`, { status });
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

import axios from 'axios';
import Constants from 'expo-constants';

// Get backend URL from Expo config
const BACKEND_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || process.env.EXPO_PUBLIC_BACKEND_URL || 'http://localhost:8001';

const api = axios.create({
  baseURL: `${BACKEND_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const logStatus = async (emotion: string | null, energyLevel: string | null) => {
  try {
    const response = await api.post('/log', { emotion, energy_level: energyLevel });
    return response.data;
  } catch (error) {
    console.error('Error logging status:', error);
    throw error;
  }
};

export const getLatestLog = async () => {
  try {
    const response = await api.get('/log/latest');
    return response.data;
  } catch (error) {
    console.error('Error fetching latest log:', error);
    return null;
  }
};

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

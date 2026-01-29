import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// CHANGE THIS TO YOUR BACKEND URL
const API_BASE_URL = 'http://192.168.1.14:8080/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
apiClient.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (err) {
      console.error('Token error:', err);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    console.error('API Error:', error.message);
    
    // If 401 Unauthorized, clear auth and token
    if (error.response?.status === 401) {
      console.log('Unauthorized - clearing auth token');
      await AsyncStorage.removeItem('authToken');
      // Optionally trigger a navigation event or state update
      // You might want to emit an event or use a callback
    }
    
    return Promise.reject(error);
  }
);

export default apiClient;
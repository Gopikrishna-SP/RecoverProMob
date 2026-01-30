import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ===== CHANGE THIS TO YOUR BACKEND URL =====
// Examples:
// - Local: 'http://192.168.1.14:8080/api'
// - Production: 'https://your-domain.com/api'
// - Emulator (Android): 'http://10.0.2.2:8080/api'
const API_BASE_URL = 'http://192.168.1.14:8080/api';

console.log('🔌 API Client initialized with base URL:', API_BASE_URL);

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // Increased timeout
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
        console.log('✅ Token attached to request');
      } else {
        console.log('⚠️  No auth token found');
      }
    } catch (err) {
      console.error('❌ Token error:', err);
    }
    
    console.log(`📤 API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('❌ Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => {
    console.log(`✅ API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  async (error) => {
    console.error('❌ API Error Details:', {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data,
      url: error.config?.url,
    });

    // If 401 Unauthorized, clear auth and token
    if (error.response?.status === 401) {
      console.log('🔐 Unauthorized (401) - clearing auth token');
      await AsyncStorage.removeItem('authToken');
    }

    // If 500, backend error
    if (error.response?.status === 500) {
      console.error('🔥 Server Error (500) - Backend issue:', error.response.data);
    }

    // Network error (no response)
    if (!error.response) {
      console.error('🌐 Network Error - Backend unreachable at:', API_BASE_URL);
      console.error('   Make sure backend is running and URL is correct');
    }

    return Promise.reject(error);
  }
);

export default apiClient;
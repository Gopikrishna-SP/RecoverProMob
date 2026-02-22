import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

// ===== BACKEND URL =====
const API_BASE_URL = 'http://192.168.1.133:8080/api';

console.log('📌 API Client initialized with base URL:', API_BASE_URL);

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Request Interceptor: Attach JWT token to all requests
 */
apiClient.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('authToken');

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
        console.log(`✅ Token attached | ${config.method?.toUpperCase()} ${config.url}`);
      } else {
        console.log(`⚠️ No token | ${config.method?.toUpperCase()} ${config.url}`);
      }
    } catch (err) {
      console.error('❌ Token retrieval error:', err.message);
    }

    return config;
  },
  (error) => {
    console.error('❌ Request interceptor error:', error.message);
    return Promise.reject(error);
  }
);

/**
 * Response Interceptor: Handle errors and auto-logout on 401
 */
apiClient.interceptors.response.use(
  (response) => {
    console.log(`✅ Response ${response.status} | ${response.config.url}`);
    return response;
  },
  async (error) => {
    const config = error.config;
    const status = error.response?.status;
    const message = error.response?.data?.message || error.message;

    // Suppress logging for logout endpoint errors
    if (!config?.url?.includes('/logout')) {
      console.error(`❌ API Error [${status}]:`, {
        url: config?.url,
        method: config?.method?.toUpperCase(),
        message: message,
      });
    }

    /**
     * Handle 401 Unauthorized
     * Token is invalid, expired, or rejected by server
     */
    if (status === 401) {
      console.warn('⚠️ Unauthorized (401) - Token rejected or expired');

      try {
        // Clear invalid token
        await AsyncStorage.removeItem('authToken');
        console.log('✅ Token cleared from storage');

        // Force re-authentication by clearing auth state
        // This will trigger navigation to SignIn in RootNavigator
        if (global.forceReauth) {
          global.forceReauth();
        }
      } catch (err) {
        console.error('❌ Error clearing token:', err.message);
      }
    }

    /**
     * Handle 403 Forbidden
     * User doesn't have permission for this resource
     */
    if (status === 403) {
      console.error('❌ Forbidden (403) - User lacks permissions for:', config?.url);
      // Don't logout, just show error to user
    }

    /**
     * Handle 404 Not Found
     * Resource doesn't exist (e.g., loan not found)
     */
    if (status === 404) {
      console.error('❌ Not Found (404):', config?.url);
    }

    /**
     * Handle 500 Server Error
     */
    if (status === 500) {
      // Suppress 500 errors for logout endpoint
      if (!config?.url?.includes('/logout')) {
        console.error('❌ Server Error (500) - Backend issue');
      }
    }

    /**
     * Handle Network Error (no response from server)
     */
    if (!error.response) {
      console.error('❌ Network Error - Backend unreachable');
      console.error('   Backend URL:', API_BASE_URL);
      console.error('   Make sure backend is running');

      // Create custom error for network issues
      error.message = 'Network error: Cannot reach backend at ' + API_BASE_URL + '. Check connection and ensure backend is running.';
    }

    return Promise.reject(error);
  }
);

export default apiClient;
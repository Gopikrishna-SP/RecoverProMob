import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import logger from '../utils/logger';
import { getErrorMessage } from '../utils/errorHandler';

// ===== ENVIRONMENT CONFIGURATION =====
const API_BASE_URL = 'http://15.206.94.6:8080/api';

const REQUEST_TIMEOUT = 30000; // 30 seconds

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: REQUEST_TIMEOUT,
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
      }
    } catch (err) {
      logger.error('Token retrieval error', { message: err.message });
    }

    return config;
  },
  (error) => {
    logger.error('Request interceptor error', { message: error.message });
    return Promise.reject(error);
  }
);

/**
 * Response Interceptor: Handle errors and auto-logout on 401
 */
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const config = error.config;
    const status = error.response?.status;

    // Log errors appropriately (sanitized)
    if (!config?.url?.includes('/logout')) {
      logger.error('API error', {
        status,
        url: config?.url,
        method: config?.method?.toUpperCase(),
      });
    }

    /**
     * Handle 401 Unauthorized
     * Token is invalid, expired, or rejected by server
     */
    if (status === 401) {
      logger.warn('Unauthorized - token rejected or expired');

      try {
        // Clear invalid token
        await AsyncStorage.removeItem('authToken');

        // Force re-authentication
        if (global.forceReauth) {
          global.forceReauth();
        }
      } catch (err) {
        logger.error('Error clearing token', { message: err.message });
      }
    }

    /**
     * Handle 403 Forbidden
     * User doesn't have permission for this resource
     */
    if (status === 403) {
      logger.error('Forbidden - insufficient permissions');
    }

    /**
     * Handle 404 Not Found
     */
    if (status === 404) {
      logger.error('Resource not found');
    }

    /**
     * Handle 500 Server Error
     */
    if (status === 500) {
      if (!config?.url?.includes('/logout')) {
        logger.error('Server error');
      }
    }

    /**
     * Handle Network Error (no response from server)
     */
    if (!error.response) {
      logger.error('Network error - backend unreachable');
      error.message = 'Network error';
      error.isNetworkError = true;
    }

    return Promise.reject(error);
  }
);

export default apiClient;
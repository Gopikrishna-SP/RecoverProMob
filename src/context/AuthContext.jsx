import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import apiClient from './ApiClient';
import logger from '../utils/logger';
import { getErrorMessage } from '../utils/errorHandler';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    // FIX: isMounted is now properly scoped inside useEffect so the
    // cleanup function can set it to false when the component unmounts.
    let isMounted = true;

    const bootstrap = async () => {
      try {
        setLoading(true);
        const token = await AsyncStorage.getItem('authToken');

        if (!token) {
          logger.debug('No cached token found');
          if (isMounted) {
            setIsAuthenticated(false);
            setUser(null);
            setLoading(false);
          }
          return;
        }

        logger.debug('Found cached token, validating');

        if (!validateToken(token)) {
          logger.debug('Token invalid or expired, clearing auth');
          await clearAuth();
          if (isMounted) setLoading(false);
          return;
        }

        logger.debug('Token structure valid');

        const isValid = await verifyTokenWithBackend(token);
        if (!isValid) {
          logger.debug('Token verification failed, clearing auth');
          await clearAuth();
          if (isMounted) setLoading(false);
          return;
        }

        const userData = decodeToken(token);
        if (userData) {
          if (isMounted) {
            setUser(userData);
            setIsAuthenticated(true);
            logger.debug('User authenticated');
          }
        } else {
          logger.debug('Failed to decode token');
          await clearAuth();
        }
      } catch (err) {
        logger.error('Bootstrap error', { message: err.message });
        await clearAuth();
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    bootstrap();

    // FIX: Proper cleanup — this now actually runs on unmount
    return () => {
      isMounted = false;
    };
  }, []);

  /**
   * Validate JWT token structure and expiry
   */
  const validateToken = (token) => {
    try {
      if (!token || typeof token !== 'string') {
        logger.warn('Invalid token format');
        return false;
      }

      const parts = token.split('.');
      if (parts.length !== 3) {
        logger.warn('Invalid JWT structure');
        return false;
      }

      const payload = parts[1];
      const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
      let decoded;

      try {
        decoded = JSON.parse(atob(base64));
      } catch (parseErr) {
        logger.warn('Token decode failed');
        return false;
      }

      if (decoded.exp) {
        const expiryTime = decoded.exp * 1000;
        const now = Date.now();

        if (now >= expiryTime) {
          logger.warn('Token expired');
          return false;
        }

        const timeUntilExpiry = expiryTime - now;
        if (timeUntilExpiry < 5 * 60 * 1000) {
          logger.warn('Token expiring soon');
        }
      }

      return true;
    } catch (err) {
      logger.error('Token validation error', { message: err.message });
      return false;
    }
  };

  /**
   * Decode JWT token and extract user info
   */
  const decodeToken = (token) => {
    try {
      if (!token || typeof token !== 'string') {
        return null;
      }

      const payload = token.split('.')[1];
      if (!payload) return null;

      const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
      const decoded = JSON.parse(atob(base64));

      return {
        id: decoded.sub,
        email: decoded.email,
        username: decoded.username,
        role: decoded.roles?.[0],
        roles: decoded.roles || [],
        exp: decoded.exp,
      };
    } catch (err) {
      logger.error('Token decode error', { message: err.message });
      return null;
    }
  };

  /**
   * Verify token with backend on app startup
   */
  const verifyTokenWithBackend = async (token) => {
    try {
      const response = await apiClient.get('/profile', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response && response.status === 200) {
        logger.debug('Token verified with backend');
        return true;
      }
    } catch (err) {
      if (err.response?.status === 401) {
        logger.warn('Token rejected by backend');
      } else if (err.response?.status === 403) {
        logger.warn('Token forbidden by backend');
      } else {
        logger.error('Backend verification failed', { message: err.message });
      }
      return false;
    }
  };

  /**
   * Clear all auth data
   */
  const clearAuth = async () => {
    try {
      await AsyncStorage.removeItem('authToken');
      await AsyncStorage.removeItem('userEmail');
      setUser(null);
      setIsAuthenticated(false);
      setError(null);
      logger.debug('Auth cleared from storage');
    } catch (err) {
      logger.error('Clear auth error', { message: err.message });
    }
  };

  /**
   * Login with email and password
   */
  const login = async (email, password) => {
    try {
      setLoading(true);
      setError(null);

      if (!email || !password) {
        const userMessage = 'Please enter both email and password';
        setError(userMessage);
        throw new Error(userMessage);
      }

      logger.debug('Login attempt');

      const response = await apiClient.post('/auth/signin', {
        email,
        password,
      });

      if (!response || !response.data) {
        throw new Error('Invalid response from server');
      }

      const { token } = response.data;

      if (!token) {
        throw new Error('No token in response');
      }

      if (!validateToken(token)) {
        throw new Error('Invalid token received from server');
      }

      await AsyncStorage.setItem('authToken', token);
      await AsyncStorage.setItem('userEmail', email);

      const userData = decodeToken(token);
      if (userData) {
        setUser(userData);
        setIsAuthenticated(true);
        logger.debug('Login successful');
      } else {
        throw new Error('Failed to decode token');
      }
    } catch (err) {
      const userMessage = getErrorMessage(err);
      setError(userMessage);
      logger.error('Login error', { message: err.message });
      throw err;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Logout
   */
  const logout = async () => {
    try {
      try {
        await apiClient.post('/auth/logout');
        logger.debug('Logout API call successful');
      } catch (err) {
        logger.warn('Logout API call failed (non-critical)');
      }

      await clearAuth();
      logger.debug('Logout completed');
    } catch (err) {
      logger.error('Logout error', { message: err.message });
      await clearAuth();
    }
  };

  /**
   * Force re-authentication
   */
  const forceReauth = async () => {
    logger.debug('Forcing re-authentication');
    await clearAuth();
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        loading,
        user,
        error,
        login,
        logout,
        forceReauth,
        apiClient,
        validateToken,
        decodeToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import apiClient from './ApiClient';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    bootstrapAsync();
  }, []);

  /**
   * Validate JWT token structure and expiry
   */
  const validateToken = (token) => {
    try {
      if (!token || typeof token !== 'string') {
        console.warn('⚠️ Invalid token format');
        return false;
      }

      const parts = token.split('.');
      if (parts.length !== 3) {
        console.warn('⚠️ Invalid JWT structure');
        return false;
      }

      const payload = parts[1];
      const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
      const decoded = JSON.parse(atob(base64));

      // Check expiry
      if (decoded.exp) {
        const expiryTime = decoded.exp * 1000;
        const now = Date.now();

        if (now >= expiryTime) {
          console.warn('⚠️ Token expired:', new Date(expiryTime).toISOString());
          return false;
        }

        // Warn if token expiring soon (within 5 minutes)
        const timeUntilExpiry = expiryTime - now;
        if (timeUntilExpiry < 5 * 60 * 1000) {
          console.warn('⚠️ Token expiring soon in:', Math.round(timeUntilExpiry / 1000), 'seconds');
        }
      }

      return true;
    } catch (err) {
      console.error('❌ Token validation error:', err.message);
      return false;
    }
  };

  /**
   * Decode JWT token and extract user info
   */
  const decodeToken = (token) => {
    try {
      const payload = token.split('.')[1];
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
      console.error('❌ Token decode error:', err.message);
      return null;
    }
  };

  /**
   * Verify token with backend on app startup
   */
  const verifyTokenWithBackend = async (token) => {
    try {
      // Test if token is valid by making a simple API call
      const response = await apiClient.get('/profile', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.status === 200) {
        console.log('✅ Token verified with backend');
        return true;
      }
    } catch (err) {
      if (err.response?.status === 401) {
        console.warn('⚠️ Token rejected by backend (401 Unauthorized)');
      } else if (err.response?.status === 403) {
        console.warn('⚠️ Token forbidden by backend (403 Forbidden)');
      } else {
        console.error('❌ Backend verification error:', err.message);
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
      console.log('✅ Auth cleared from storage');
    } catch (err) {
      console.error('❌ Clear auth error:', err);
    }
  };

  /**
   * Bootstrap: Check if user was previously logged in
   */
  const bootstrapAsync = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('authToken');

      if (!token) {
        console.log('ℹ️ No cached token found');
        setIsAuthenticated(false);
        setUser(null);
        setLoading(false);
        return;
      }

      console.log('🔍 Found cached token, validating...');

      // Step 1: Validate token structure and expiry
      if (!validateToken(token)) {
        console.log('❌ Token invalid or expired, clearing auth');
        await clearAuth();
        setLoading(false);
        return;
      }

      console.log('✅ Token structure valid');

      // Step 2: Verify token with backend
      const isValid = await verifyTokenWithBackend(token);
      if (!isValid) {
        console.log('❌ Token verification failed, clearing auth');
        await clearAuth();
        setLoading(false);
        return;
      }

      // Step 3: Decode and set user
      const userData = decodeToken(token);
      if (userData) {
        setUser(userData);
        setIsAuthenticated(true);
        console.log('✅ User authenticated:', userData.email);
      } else {
        console.log('❌ Failed to decode token');
        await clearAuth();
      }
    } catch (err) {
      console.error('❌ Bootstrap error:', err.message);
      await clearAuth();
    } finally {
      setLoading(false);
    }
  };

  /**
   * Login with email and password
   */
  const login = async (email, password) => {
    try {
      setLoading(true);
      setError(null);

      console.log('🔐 Attempting login for:', email);

      // API: POST /auth/signin
      const response = await apiClient.post('/auth/signin', { 
        email, 
        password,
      });

      console.log('📦 Login response:', response.data);

      const { token } = response.data;

      if (!token) {
        throw new Error('No token in response');
      }

      // Validate token before storing
      if (!validateToken(token)) {
        throw new Error('Invalid token received from server');
      }

      // Store token
      await AsyncStorage.setItem('authToken', token);
      await AsyncStorage.setItem('userEmail', email);

      // Decode and set user
      const userData = decodeToken(token);
      if (userData) {
        setUser(userData);
        setIsAuthenticated(true);
        console.log('✅ Login successful:', email);
      } else {
        throw new Error('Failed to decode token');
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'Login failed';
      setError(errorMsg);
      console.error('❌ Login error:', errorMsg);
      console.error('❌ Full error:', err);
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
      // API: POST /auth/logout (non-critical - errors are suppressed)
      try {
        await apiClient.post('/auth/logout');
        console.log('✅ Logout API call successful');
      } catch (err) {
        // Suppress error - logout should succeed even if API fails
        console.warn('⚠️ Logout API call failed (non-critical):', err.message);
      }

      // Always clear auth regardless of API response
      await clearAuth();
      console.log('✅ Logout successful');
    } catch (err) {
      console.error('❌ Logout error:', err.message);
      // Force clear even if error occurs
      await clearAuth();
    }
  };

  /**
   * Force re-authentication
   */
  const forceReauth = async () => {
    console.log('🔄 Forcing re-authentication...');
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
        apiClient, // ✅ Exported for use in components (e.g., AddressListModal)
        bootstrapAsync,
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
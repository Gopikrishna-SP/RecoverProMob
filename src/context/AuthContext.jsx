import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient from './ApiClient';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    bootstrapAsync();
  }, []);

  const isTokenExpired = (token) => {
    try {
      const payload = token.split('.')[1];
      const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
      const decoded = JSON.parse(atob(base64));
      
      // Check if token has exp claim
      if (decoded.exp) {
        const expiryTime = decoded.exp * 1000; // Convert to milliseconds
        return Date.now() >= expiryTime;
      }
      return false;
    } catch (err) {
      console.error('Token expiry check error:', err);
      return true; // Assume expired if we can't decode
    }
  };

  const bootstrapAsync = async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      
      if (token) {
        // Check if token is expired
        if (isTokenExpired(token)) {
          console.log('Token expired, clearing auth');
          await AsyncStorage.removeItem('authToken');
          setIsAuthenticated(false);
          setUser(null);
          setLoading(false);
          return;
        }

        // Decode JWT to get user info
        const payload = token.split('.')[1];
        const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
        const decoded = JSON.parse(atob(base64));
        
        setUser({
          id: decoded.sub,
          email: decoded.email,
          role: decoded.roles?.[0],
          roles: decoded.roles || [],
        });
        setIsAuthenticated(true);
      } else {
        setIsAuthenticated(false);
        setUser(null);
      }
    } catch (err) {
      console.error('Bootstrap error:', err);
      await AsyncStorage.removeItem('authToken');
      setIsAuthenticated(false);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      const response = await apiClient.post('/auth/signin', { email, password });
      const { token } = response.data;

      if (!token) {
        throw new Error('No token in response');
      }

      // Store token
      await AsyncStorage.setItem('authToken', token);

      // Decode token to get user info
      const payload = token.split('.')[1];
      const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
      const decoded = JSON.parse(atob(base64));

      setUser({
        id: decoded.sub,
        email: decoded.email,
        role: decoded.roles?.[0],
        roles: decoded.roles || [],
      });
      setIsAuthenticated(true);
    } catch (err) {
      console.error('Login error:', err);
      throw err;
    }
  };

  const logout = async () => {
    try {
      // Optional: call logout endpoint if backend requires it
      await apiClient.post('/auth/logout');
    } catch (err) {
      console.warn('Logout API call failed:', err);
    } finally {
      await AsyncStorage.removeItem('authToken');
      setUser(null);
      setIsAuthenticated(false);
    }
  };

  return (
    <AuthContext.Provider 
      value={{ 
        isAuthenticated, 
        loading, 
        user, 
        login, 
        logout, 
        apiClient,
        bootstrapAsync, // Expose this for manual refresh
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
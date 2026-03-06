/**
 * Secure Storage Utility
 * Uses expo-secure-store for encrypted token storage
 * Falls back to AsyncStorage for non-sensitive data (with warning)
 */

import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import logger from './logger';

const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  REFRESH_TOKEN: 'refresh_token',
  USER_ID: 'user_id',
  USER_ROLE: 'user_role',
};

/**
 * Store sensitive auth token securely
 */
async function setAuthToken(token) {
  try {
    if (!token) {
      await removeAuthToken();
      return;
    }
    
    await SecureStore.setItemAsync(STORAGE_KEYS.AUTH_TOKEN, token);
    logger.debug('Auth token stored securely');
  } catch (error) {
    logger.error('Failed to store auth token', {
      error: error.message,
    });
    throw error;
  }
}

/**
 * Retrieve auth token securely
 */
async function getAuthToken() {
  try {
    const token = await SecureStore.getItemAsync(STORAGE_KEYS.AUTH_TOKEN);
    return token;
  } catch (error) {
    logger.error('Failed to retrieve auth token', {
      error: error.message,
    });
    return null;
  }
}

/**
 * Remove auth token
 */
async function removeAuthToken() {
  try {
    await SecureStore.deleteItemAsync(STORAGE_KEYS.AUTH_TOKEN);
    logger.debug('Auth token removed');
  } catch (error) {
    logger.error('Failed to remove auth token', {
      error: error.message,
    });
  }
}

/**
 * Store refresh token securely
 */
async function setRefreshToken(token) {
  try {
    if (!token) {
      await removeRefreshToken();
      return;
    }
    
    await SecureStore.setItemAsync(STORAGE_KEYS.REFRESH_TOKEN, token);
    logger.debug('Refresh token stored securely');
  } catch (error) {
    logger.error('Failed to store refresh token', {
      error: error.message,
    });
    throw error;
  }
}

/**
 * Retrieve refresh token securely
 */
async function getRefreshToken() {
  try {
    const token = await SecureStore.getItemAsync(STORAGE_KEYS.REFRESH_TOKEN);
    return token;
  } catch (error) {
    logger.error('Failed to retrieve refresh token', {
      error: error.message,
    });
    return null;
  }
}

/**
 * Remove refresh token
 */
async function removeRefreshToken() {
  try {
    await SecureStore.deleteItemAsync(STORAGE_KEYS.REFRESH_TOKEN);
    logger.debug('Refresh token removed');
  } catch (error) {
    logger.error('Failed to remove refresh token', {
      error: error.message,
    });
  }
}

/**
 * Store non-sensitive user data
 * WARNING: Only use for non-sensitive data
 */
async function setUserData(userId, role) {
  try {
    if (userId) {
      await AsyncStorage.setItem(STORAGE_KEYS.USER_ID, String(userId));
    }
    if (role) {
      await AsyncStorage.setItem(STORAGE_KEYS.USER_ROLE, role);
    }
    logger.debug('User data stored');
  } catch (error) {
    logger.error('Failed to store user data', {
      error: error.message,
    });
  }
}

/**
 * Retrieve non-sensitive user data
 */
async function getUserData() {
  try {
    const [userId, role] = await Promise.all([
      AsyncStorage.getItem(STORAGE_KEYS.USER_ID),
      AsyncStorage.getItem(STORAGE_KEYS.USER_ROLE),
    ]);

    return {
      userId: userId ? parseInt(userId, 10) : null,
      role,
    };
  } catch (error) {
    logger.error('Failed to retrieve user data', {
      error: error.message,
    });
    return { userId: null, role: null };
  }
}

/**
 * Clear all stored data
 */
async function clearAll() {
  try {
    await Promise.all([
      removeAuthToken(),
      removeRefreshToken(),
      AsyncStorage.removeItem(STORAGE_KEYS.USER_ID),
      AsyncStorage.removeItem(STORAGE_KEYS.USER_ROLE),
    ]);
    logger.debug('All storage cleared');
  } catch (error) {
    logger.error('Failed to clear storage', {
      error: error.message,
    });
  }
}

const secureStorage = {
  setAuthToken,
  getAuthToken,
  removeAuthToken,
  setRefreshToken,
  getRefreshToken,
  removeRefreshToken,
  setUserData,
  getUserData,
  clearAll,
  KEYS: STORAGE_KEYS,
};

export default secureStorage;
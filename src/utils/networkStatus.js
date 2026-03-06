/**
 * Network Status Detector
 * Detects online/offline state and provides hooks for components
 */

import { useState, useEffect } from 'react';
import NetInfo from '@react-native-community/netinfo';
import logger from './logger';

let isOnlineState = true;
let listeners = [];

/**
 * Initialize network listener
 */
function initNetworkListener() {
  return NetInfo.addEventListener(state => {
    const wasOnline = isOnlineState;
    isOnlineState = !!state.isConnected;

    // Log state changes
    if (wasOnline && !isOnlineState) {
      logger.warn('Network went offline');
    } else if (!wasOnline && isOnlineState) {
      logger.info('Network is back online');
    }

    // Notify all subscribers
    listeners.forEach(callback => {
      try {
        callback(isOnlineState);
      } catch (error) {
        logger.error('Error in network listener callback', {
          error: error.message,
        });
      }
    });
  });
}

/**
 * Get current network status
 */
function isOnline() {
  return isOnlineState;
}

/**
 * Subscribe to network status changes
 */
function subscribe(callback) {
  listeners.push(callback);

  // Return unsubscribe function
  return () => {
    listeners = listeners.filter(listener => listener !== callback);
  };
}

/**
 * React hook for network status
 */
function useNetworkStatus() {
  const [isConnected, setIsConnected] = useState(isOnlineState);

  useEffect(() => {
    // Set initial state
    setIsConnected(isOnlineState);

    // Subscribe to changes
    const unsubscribe = subscribe(setIsConnected);

    return () => {
      unsubscribe();
    };
  }, []);

  return isConnected;
}

/**
 * Initialize on app start
 */
let initialized = false;
if (!initialized) {
  initNetworkListener();
  initialized = true;
}

const networkStatus = {
  isOnline,
  subscribe,
  useNetworkStatus,
};

export default networkStatus;
export { useNetworkStatus };
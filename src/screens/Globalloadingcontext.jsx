/**
 * Global Loading Context
 * Manages app-wide loading state for coordinated loading screens
 * Prevents multiple loading states from conflicting
 */

import React, { createContext, useContext, useCallback, useState } from 'react';
import logger from '../utils/logger';

const GlobalLoadingContext = createContext();

export function GlobalLoadingProvider({ children }) {
  // Stack of loading operations
  const [loadingStack, setLoadingStack] = useState([]);

  /**
   * Start loading operation
   * Each operation has a unique ID to prevent conflicts
   */
  const startLoading = useCallback((operationId = 'default', message = null) => {
    logger.debug('Starting loading operation', { operationId, message });

    setLoadingStack((prev) => {
      // Check if operation already in stack
      if (prev.some((op) => op.id === operationId)) {
        return prev;
      }

      return [
        ...prev,
        {
          id: operationId,
          message,
          startTime: Date.now(),
        },
      ];
    });
  }, []);

  /**
   * Stop loading operation
   */
  const stopLoading = useCallback((operationId = 'default') => {
    logger.debug('Stopping loading operation', { operationId });

    setLoadingStack((prev) =>
      prev.filter((op) => op.id !== operationId)
    );
  }, []);

  /**
   * Stop all loading operations
   */
  const stopAllLoading = useCallback(() => {
    logger.debug('Stopping all loading operations');
    setLoadingStack([]);
  }, []);

  /**
   * Update loading message for operation
   */
  const updateLoadingMessage = useCallback((operationId = 'default', message) => {
    setLoadingStack((prev) =>
      prev.map((op) =>
        op.id === operationId
          ? { ...op, message }
          : op
      )
    );
  }, []);

  /**
   * Get current loading state
   */
  const isLoading = loadingStack.length > 0;

  /**
   * Get current loading message (from newest operation)
   */
  const loadingMessage = loadingStack.length > 0
    ? loadingStack[loadingStack.length - 1].message
    : null;

  const value = {
    isLoading,
    loadingMessage,
    loadingStack,
    startLoading,
    stopLoading,
    stopAllLoading,
    updateLoadingMessage,
  };

  return (
    <GlobalLoadingContext.Provider value={value}>
      {children}
    </GlobalLoadingContext.Provider>
  );
}

/**
 * Hook to use global loading context
 */
export function useGlobalLoading() {
  const context = useContext(GlobalLoadingContext);

  if (!context) {
    throw new Error(
      'useGlobalLoading must be used within GlobalLoadingProvider'
    );
  }

  return context;
}

export default GlobalLoadingContext;
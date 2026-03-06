/**
 * Global Error Context
 * Manages app-wide error state and displays error notifications
 * Handles auth errors specially to trigger logout
 */

import React, { createContext, useContext, useCallback, useState } from 'react';
import logger from '../utils/logger';
import errorHandler from '../utils/errorHandler';

const GlobalErrorContext = createContext();

export function GlobalErrorProvider({ children, onAuthError }) {
  const [error, setError] = useState(null);
  const [errorHistory, setErrorHistory] = useState([]);

  /**
   * Show error notification
   */
  const showError = useCallback((error, autoHideDuration = 5000) => {
    const safeError = errorHandler.handle(error);

    const errorObj = {
      id: `${Date.now()}-${Math.random()}`,
      message: safeError,
      timestamp: new Date().toISOString(),
      type: error?.type || errorHandler.ERROR_TYPES.UNKNOWN,
      originalError: error,
    };

    logger.error('Error displayed to user', {
      message: safeError,
      type: errorObj.type,
    });

    // Set current error
    setError(errorObj);

    // Add to history
    setErrorHistory((prev) => [errorObj, ...prev].slice(0, 10)); // Keep last 10

    // Handle auth errors specially
    if (errorHandler.isAuthError(error)) {
      logger.warn('Auth error detected, triggering logout');
      if (onAuthError) {
        onAuthError();
      }
    }

    // Auto-hide error after duration
    if (autoHideDuration > 0) {
      const timer = setTimeout(() => {
        setError(null);
      }, autoHideDuration);

      return () => clearTimeout(timer);
    }
  }, [onAuthError]);

  /**
   * Hide current error
   */
  const hideError = useCallback((errorId = null) => {
    if (!errorId) {
      setError(null);
    } else if (error?.id === errorId) {
      setError(null);
    }
  }, [error]);

  /**
   * Clear all errors
   */
  const clearErrors = useCallback(() => {
    setError(null);
    setErrorHistory([]);
  }, []);

  const value = {
    error,
    errorHistory,
    showError,
    hideError,
    clearErrors,
  };

  return (
    <GlobalErrorContext.Provider value={value}>
      {children}
    </GlobalErrorContext.Provider>
  );
}

/**
 * Hook to use global error context
 */
export function useGlobalError() {
  const context = useContext(GlobalErrorContext);

  if (!context) {
    throw new Error(
      'useGlobalError must be used within GlobalErrorProvider'
    );
  }

  return context;
}

export default GlobalErrorContext;
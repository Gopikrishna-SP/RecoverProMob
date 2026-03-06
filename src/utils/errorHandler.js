/**
 * Unified Error Handler
 * - Never shows stack traces to users
 * - Converts API errors to safe messages
 * - Tracks error types for debugging
 * - Prevents sensitive data leaks
 */

import logger from './logger';

const ERROR_TYPES = {
  NETWORK: 'NETWORK',
  AUTH: 'AUTH',
  VALIDATION: 'VALIDATION',
  NOT_FOUND: 'NOT_FOUND',
  PERMISSION: 'PERMISSION',
  SERVER: 'SERVER',
  UNKNOWN: 'UNKNOWN',
};

const SAFE_ERROR_MESSAGES = {
  NETWORK: 'Connection lost. Please check your internet and try again.',
  AUTH: 'Session expired. Please sign in again.',
  VALIDATION: 'Invalid input. Please check and try again.',
  NOT_FOUND: 'Resource not found.',
  PERMISSION: 'You do not have permission to access this.',
  SERVER: 'Server error. Please try again later.',
  UNKNOWN: 'Something went wrong. Please try again.',
};

/**
 * Create a safe error object
 */
function createError(message, type = ERROR_TYPES.UNKNOWN, originalError = null) {
  const error = {
    userMessage: message || SAFE_ERROR_MESSAGES[type],
    type: type,
    timestamp: new Date().toISOString(),
  };

  // Log error for debugging (without exposing to user)
  if (originalError) {
    logger.error(message, {
      type,
      originalError: originalError.message,
    });
  } else {
    logger.error(message, { type });
  }

  return error;
}

/**
 * Handle and normalize API errors
 */
function handleApiError(error) {
  // Network error
  if (!error.response) {
    return createError(
      SAFE_ERROR_MESSAGES.NETWORK,
      ERROR_TYPES.NETWORK,
      error
    );
  }

  const status = error.response?.status;
  const data = error.response?.data;

  // 401 Unauthorized
  if (status === 401) {
    return createError(
      SAFE_ERROR_MESSAGES.AUTH,
      ERROR_TYPES.AUTH,
      error
    );
  }

  // 403 Forbidden
  if (status === 403) {
    return createError(
      SAFE_ERROR_MESSAGES.PERMISSION,
      ERROR_TYPES.PERMISSION,
      error
    );
  }

  // 404 Not Found
  if (status === 404) {
    return createError(
      SAFE_ERROR_MESSAGES.NOT_FOUND,
      ERROR_TYPES.NOT_FOUND,
      error
    );
  }

  // 400 Bad Request / Validation Error
  if (status === 400) {
    return createError(
      SAFE_ERROR_MESSAGES.VALIDATION,
      ERROR_TYPES.VALIDATION,
      error
    );
  }

  // 5xx Server Error
  if (status >= 500) {
    return createError(
      SAFE_ERROR_MESSAGES.SERVER,
      ERROR_TYPES.SERVER,
      error
    );
  }

  // Unknown error
  return createError(
    SAFE_ERROR_MESSAGES.UNKNOWN,
    ERROR_TYPES.UNKNOWN,
    error
  );
}

/**
 * Handle any error type and return safe message
 */
function handle(error, fallbackMessage = SAFE_ERROR_MESSAGES.UNKNOWN) {
  if (!error) return fallbackMessage;

  // Already a safe error object
  if (error.userMessage) {
    return error.userMessage;
  }

  // Error has response (axios error)
  if (error.response) {
    const safeError = handleApiError(error);
    return safeError.userMessage;
  }

  // String error
  if (typeof error === 'string') {
    return fallbackMessage;
  }

  // Error object
  if (error instanceof Error) {
    logger.error('Unhandled error', { message: error.message });
    return fallbackMessage;
  }

  return fallbackMessage;
}

/**
 * Get error type
 */
function getErrorType(error) {
  if (!error.response) return ERROR_TYPES.NETWORK;

  const status = error.response?.status;

  if (status === 401) return ERROR_TYPES.AUTH;
  if (status === 403) return ERROR_TYPES.PERMISSION;
  if (status === 404) return ERROR_TYPES.NOT_FOUND;
  if (status === 400) return ERROR_TYPES.VALIDATION;
  if (status >= 500) return ERROR_TYPES.SERVER;

  return ERROR_TYPES.UNKNOWN;
}

/**
 * Check if error is auth error (401)
 */
function isAuthError(error) {
  return error?.response?.status === 401;
}

/**
 * Check if error is network error
 */
function isNetworkError(error) {
  return !error?.response;
}

const errorHandler = {
  ERROR_TYPES,
  SAFE_ERROR_MESSAGES,
  createError,
  handleApiError,
  handle,
  getErrorType,
  isAuthError,
  isNetworkError,
};

export default errorHandler;
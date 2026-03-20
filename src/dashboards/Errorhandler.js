/**
 * Error Handler Utility
 * Converts raw API/network errors into user-friendly messages
 * Ensures no sensitive information is exposed to users
 */

import logger from './logger';

const ERROR_MESSAGES = {
  // Network errors
  'Network Error': 'Network connection failed. Please check your internet and try again.',
  'ECONNABORTED': 'Connection timeout. Please check your internet and try again.',
  'ENOTFOUND': 'Unable to reach server. Please check your connection.',
  'ECONNREFUSED': 'Cannot connect to server. Please try again later.',
  
  // HTTP Status errors
  400: 'Invalid request. Please check your input and try again.',
  401: 'Session expired. Please log in again.',
  403: 'You do not have permission to perform this action.',
  404: 'Resource not found. Please try again.',
  408: 'Request timeout. Please try again.',
  409: 'This resource already exists or there is a conflict.',
  422: 'Invalid data provided. Please check your input.',
  429: 'Too many requests. Please wait a moment and try again.',
  500: 'Server error. Please try again later.',
  502: 'Server temporarily unavailable. Please try again later.',
  503: 'Service temporarily unavailable. Please try again later.',
  504: 'Gateway timeout. Please try again later.',
};

/**
 * Get user-friendly error message from error object
 * @param {Error|AxiosError|any} error
 * @returns {string} Safe, user-friendly error message
 */
export const getErrorMessage = (error) => {
  if (!error) {
    return 'An unexpected error occurred. Please try again.';
  }

  // Axios error with response status
  if (error.response?.status) {
    const status = error.response.status;
    
    // Check for backend error message first
    if (error.response?.data?.message && typeof error.response.data.message === 'string') {
      const backendMsg = error.response.data.message.trim();
      // Only use if it's not too technical (doesn't contain stack traces, SQL, etc)
      if (!backendMsg.includes('stack') && !backendMsg.includes('SQL') && !backendMsg.includes('at ')) {
        return backendMsg;
      }
    }
    
    return ERROR_MESSAGES[status] || `Error: ${status}. Please try again.`;
  }

  // Network error codes
  if (error.code) {
    return ERROR_MESSAGES[error.code] || 'Network error. Please check your connection.';
  }

  // Network error (no response)
  if (error.message === 'Network Error' || !error.response) {
    return 'Network error. Please check your internet connection.';
  }

  // Error message string
  if (error.message && typeof error.message === 'string') {
    const msg = error.message.trim();
    
    // Filter out technical messages
    if (msg.includes('stack') || msg.includes('SQL') || msg.includes('at ') || msg.includes('TypeError')) {
      return 'An error occurred. Please try again.';
    }
    
    return msg;
  }

  // Default fallback
  return 'An unexpected error occurred. Please try again.';
};

/**
 * Safely handle API errors with logging and user feedback
 * @param {Error} error
 * @param {string} context - Where the error occurred (e.g., 'Login', 'Fetch Data')
 * @param {function} onError - Callback to show error to user
 */
export const handleApiError = (error, context = 'Operation', onError = null) => {
  const userMessage = getErrorMessage(error);
  
  // Log for debugging (sanitized)
  logger.error(`${context} Error`, {
    status: error.response?.status,
    code: error.code,
    message: error.message,
  });

  // Show to user if callback provided
  if (onError && typeof onError === 'function') {
    onError(userMessage);
  }

  return userMessage;
};

/**
 * Validate API response to ensure data structure
 * @param {any} response - API response
 * @param {string} expectedDataType - Expected type of response.data
 * @returns {boolean} Whether response is valid
 */
export const isValidApiResponse = (response, expectedDataType = 'object') => {
  if (!response) return false;
  if (response.status < 200 || response.status >= 300) return false;
  
  if (expectedDataType === 'array') {
    return Array.isArray(response.data);
  } else if (expectedDataType === 'object') {
    return response.data && typeof response.data === 'object';
  }
  
  return true;
};

/**
 * Safe data extraction from API response
 * @param {any} response
 * @param {string} path - Dot notation path (e.g., 'user.profile.name')
 * @param {any} defaultValue - Default if path doesn't exist
 * @returns {any} Safe value or default
 */
export const safeGet = (response, path, defaultValue = null) => {
  if (!response) return defaultValue;
  
  const keys = path.split('.');
  let current = response;
  
  for (const key of keys) {
    if (current && typeof current === 'object' && key in current) {
      current = current[key];
    } else {
      return defaultValue;
    }
  }
  
  return current;
};

export default {
  getErrorMessage,
  handleApiError,
  isValidApiResponse,
  safeGet,
};
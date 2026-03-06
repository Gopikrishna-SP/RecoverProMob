// Centralized API client wrapper for React Native Expo
import logger from './logger';
import errorHandler from './errorHandler';
import networkStatus from './networkStatus';

const DEFAULT_TIMEOUT = 15000;
const MAX_RETRIES = 2;

async function fetchWithTimeout(resource, options = {}, timeout = DEFAULT_TIMEOUT) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(resource, { ...options, signal: controller.signal });
    clearTimeout(id);
    return response;
  } catch (error) {
    clearTimeout(id);
    throw error;
  }
}

async function apiRequest({ url, method = 'GET', headers = {}, body, retries = MAX_RETRIES }) {
  if (!networkStatus.isOnline()) {
    logger.warn('Network offline', { url });
    throw errorHandler.create('Network connection lost.', 'network');
  }
  let attempt = 0;
  let lastError;
  while (attempt <= retries) {
    try {
      const response = await fetchWithTimeout(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...headers,
        },
        body: body ? JSON.stringify(body) : undefined,
      });
      if (response.status === 401) {
        logger.warn('Unauthorized response', { url });
        throw errorHandler.create('Session expired. Please sign in again.', 'auth');
      }
      const json = await response.json();
      // Sanitize response
      if (json && typeof json === 'object') {
        delete json.token;
        delete json.password;
      }
      if (!response.ok) {
        logger.error('API error', { url, status: response.status, json });
        throw errorHandler.create('Unable to load data. Please try again.', 'api');
      }
      return json;
    } catch (err) {
      lastError = err;
      logger.error('API request failed', { url, attempt, err });
      if (attempt === retries) throw errorHandler.create(err.userMessage || 'Something went wrong. Please try again.', 'api');
      attempt++;
    }
  }
  throw lastError;
}

export default {
  get: (url, headers) => apiRequest({ url, method: 'GET', headers }),
  post: (url, body, headers) => apiRequest({ url, method: 'POST', body, headers }),
  put: (url, body, headers) => apiRequest({ url, method: 'PUT', body, headers }),
  delete: (url, headers) => apiRequest({ url, method: 'DELETE', headers }),
};

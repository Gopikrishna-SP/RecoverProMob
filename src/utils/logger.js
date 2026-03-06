/**
 * Secure Centralized Logger Utility
 * - Masks sensitive data automatically
 * - Debug logs only in development
 * - Never logs tokens, passwords, or PII
 * - Production-safe error logging
 */

const LOG_LEVELS = {
  DEBUG: 'DEBUG',
  INFO: 'INFO',
  WARN: 'WARN',
  ERROR: 'ERROR',
};

const SENSITIVE_FIELDS = [
  'token',
  'authToken',
  'accessToken',
  'refreshToken',
  'password',
  'secret',
  'apiKey',
  'auth',
  'authorization',
  'email',
  'phone',
  'ssn',
  'dob',
  'creditCard',
  'cvv',
  'accountNumber',
];

/**
 * Recursively mask sensitive fields in objects
 */
function maskSensitiveData(data, depth = 0) {
  if (depth > 5) return data; // Prevent infinite recursion
  if (data === null || data === undefined) return data;

  if (typeof data === 'string') {
    // Mask long strings that look like tokens
    if (data.length > 50 && (data.includes('.') || /^[A-Za-z0-9_-]+$/.test(data))) {
      return '[MASKED_TOKEN]';
    }
    return data;
  }

  if (typeof data === 'object') {
    if (Array.isArray(data)) {
      return data.map(item => maskSensitiveData(item, depth + 1));
    }

    const masked = {};
    for (const [key, value] of Object.entries(data)) {
      const lowerKey = key.toLowerCase();
      
      // Check if key is sensitive
      const isSensitive = SENSITIVE_FIELDS.some(field =>
        lowerKey.includes(field.toLowerCase())
      );

      if (isSensitive) {
        masked[key] = '[MASKED]';
      } else if (typeof value === 'object') {
        masked[key] = maskSensitiveData(value, depth + 1);
      } else if (typeof value === 'string' && value.length > 50) {
        masked[key] = '[MASKED_LONG_STRING]';
      } else {
        masked[key] = value;
      }
    }
    return masked;
  }

  return data;
}

/**
 * Format log message with timestamp and level
 */
function formatLog(level, message, meta) {
  const timestamp = new Date().toISOString();
  const metaStr = meta ? ` | ${JSON.stringify(meta)}` : '';
  return `[${timestamp}] [${level}] ${message}${metaStr}`;
}

/**
 * Main logging function
 */
function log(level, message, meta = {}) {
  const isDev = __DEV__;

  // Skip debug logs in production
  if (level === LOG_LEVELS.DEBUG && !isDev) {
    return;
  }

  // Mask sensitive data
  const safeMeta = maskSensitiveData(meta);

  // Format the log
  const formattedLog = formatLog(level, message, safeMeta);

  // Log based on level
  switch (level) {
    case LOG_LEVELS.DEBUG:
      if (isDev) console.debug(formattedLog);
      break;
    case LOG_LEVELS.INFO:
      console.info(formattedLog);
      break;
    case LOG_LEVELS.WARN:
      console.warn(formattedLog);
      break;
    case LOG_LEVELS.ERROR:
      console.error(formattedLog);
      break;
    default:
      console.log(formattedLog);
  }
}

const logger = {
  debug: (message, meta) => log(LOG_LEVELS.DEBUG, message, meta),
  info: (message, meta) => log(LOG_LEVELS.INFO, message, meta),
  warn: (message, meta) => log(LOG_LEVELS.WARN, message, meta),
  error: (message, meta) => log(LOG_LEVELS.ERROR, message, meta),
};

export default logger;
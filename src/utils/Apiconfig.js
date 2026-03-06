/**
 * API Configuration
 * Centralized API endpoint definitions and configuration
 * Environment-aware settings
 */

// Determine environment
const isDev = __DEV__;

// API Configuration based on environment
const API_CONFIG = {
  // Production backend URL (from Railway or other deployment)
  PRODUCTION: 'https://spectacular-light-production-e117.up.railway.app/api',
  
  // Development local backend URL
  DEVELOPMENT: 'http://192.168.1.12:8080/api',
  
  // Fallback URLs
  FALLBACK: 'https://api.recoverpro.local/api',
};

// Select base URL based on environment
const API_BASE_URL = isDev 
  ? API_CONFIG.DEVELOPMENT 
  : API_CONFIG.PRODUCTION;

// Default request timeout (15 seconds)
const REQUEST_TIMEOUT = 15000;

// Maximum retry attempts
const MAX_RETRIES = 2;

// Retry delay in milliseconds
const RETRY_DELAY = 1000;

/**
 * API Endpoints - Auth
 */
const ENDPOINTS = {
  // Auth
  AUTH_SIGNIN: '/auth/signin',
  AUTH_LOGOUT: '/auth/logout',
  AUTH_REFRESH: '/auth/refresh',

  // Profile
  PROFILE_GET: '/profile',
  PROFILE_UPDATE: '/profile',

  // Notifications
  NOTIFICATIONS_GET: '/notifications/me',
  NOTIFICATIONS_UNREAD_COUNT: '/notifications/me/unread-count',
  NOTIFICATIONS_MARK_READ: '/notifications/me/read/{notificationId}',
  NOTIFICATIONS_MARK_ALL_READ: '/notifications/me/read-all',
  NOTIFICATIONS_BROADCAST: '/notifications/broadcast',

  // Admin Dashboard
  ADMIN_DASHBOARD_STATS: '/admin/dashboard/stats',

  // Field Executive
  FE_DASHBOARD_STATS: '/fe/dashboard/stats',
  FE_DASHBOARD_CASES: '/fe/dashboard/cases',
  FE_CASES: '/fe/cases',
  FE_CASE_ADDRESSES: '/fe/cases/{loanNumber}/addresses',

  // Vendor
  VENDOR_DASHBOARD_STATS: '/vendor/dashboard/stats',
  VENDOR_DASHBOARD_CASES: '/vendor/dashboard/dashboard/cases',
  VENDOR_MY_CASES: '/vendor/dashboard/my-cases',
  VENDOR_CASE_ADDRESSES: '/vendor/dashboard/cases/{loanNumber}/addresses',
  VENDOR_VISITS_TODAY: '/vendor/dashboard/visits/today',
  VENDOR_COLLECTIONS_TODAY: '/vendor/dashboard/collections/today',
  VENDOR_FIELD_OFFICERS: '/vendor/dashboard/field-officers',
  VENDOR_TOP_FIELD_OFFICERS: '/vendor/dashboard/field-officers/top/{limit}',
  VENDOR_RECENT_ALLOCATIONS: '/vendor/dashboard/allocations/recent/{limit}',
  VENDOR_CASES: '/vendor/dashboard/cases',
  VENDOR_OFFICER_PERFORMANCE: '/vendor/dashboard/officer/{userId}/performance',
  VENDOR_OFFICER_CASES: '/vendor/dashboard/officer/{userId}/cases',

  // Visit Logs
  VISIT_LOGS_CREATE: '/visit-logs',
  VISIT_LOGS_BY_ALLOCATION: '/visit-logs/allocation/{allocationId}',
  VISIT_LOGS_MY: '/visit-logs/my-visits',
  VISIT_LOGS_ALL: '/visit-logs/allocation/get-all',

  // Allocations
  ALLOCATION_UPLOAD: '/allocations/upload',
  ALLOCATION_BY_LOAN: '/allocations/{loanNumber}',
  ALLOCATION_BY_ID: '/allocations/id/{allocationId}',
  ALLOCATION_BY_USER: '/allocations/user/{userId}',
  ALLOCATION_ALL: '/allocations',

  // Case Assignment
  USERS_ALL: '/users',
  CASE_ASSIGN: '/manager/assign',
};

/**
 * HTTP Headers
 */
const DEFAULT_HEADERS = {
  'Content-Type': 'application/json',
  'Accept': 'application/json',
};

/**
 * Error Messages - Shown to Users
 */
const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Connection lost. Please check your internet and try again.',
  TIMEOUT: 'Request took too long. Please try again.',
  SERVER_ERROR: 'Server error. Please try again later.',
  VALIDATION_ERROR: 'Invalid input. Please check and try again.',
  AUTH_ERROR: 'Session expired. Please sign in again.',
  PERMISSION_ERROR: 'You do not have permission to access this.',
  NOT_FOUND: 'Resource not found.',
  UNKNOWN_ERROR: 'Something went wrong. Please try again.',
};

const apiConfig = {
  API_BASE_URL,
  API_CONFIG,
  REQUEST_TIMEOUT,
  MAX_RETRIES,
  RETRY_DELAY,
  ENDPOINTS,
  DEFAULT_HEADERS,
  ERROR_MESSAGES,
};

export default apiConfig;
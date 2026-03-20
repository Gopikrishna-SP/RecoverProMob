/**
 * API Service Layer
 * Centralized API endpoint definitions and service methods
 * All endpoints mapped from Spring Boot controllers
 */

import apiClient from './ApiClient';
import logger from '../utils/logger';

// ============================================================================
// AUTH ENDPOINTS
// ============================================================================
export const authService = {
  /**
   * POST /api/auth/signin
   * Login with email and password
   * @param {string} email
   * @param {string} password
   * @returns {Promise<{token, username, email, id, roles}>}
   */
  signin: (email, password) => {
    if (!email || !password) {
      return Promise.reject(new Error('Email and password are required'));
    }
    return apiClient.post('/auth/signin', { email, password });
  },
};

// ============================================================================
// PROFILE ENDPOINTS
// ============================================================================
export const profileService = {
  /**
   * GET /api/profile
   * Get current user profile
   * @returns {Promise<UserProfileResponse>}
   */
  getProfile: () => apiClient.get('/profile'),

  /**
   * PUT /api/profile
   * Update user profile (SUPER_ADMIN only)
   * @param {UserProfileRequest} data
   * @returns {Promise<UserProfileResponse>}
   */
  updateProfile: (data) => {
    if (!data || typeof data !== 'object') {
      return Promise.reject(new Error('Profile data is required'));
    }
    return apiClient.put('/profile', data);
  },
};

// ============================================================================
// NOTIFICATION ENDPOINTS
// ============================================================================
export const notificationService = {
  /**
   * GET /api/notifications/me
   * Get all notifications for current user
   * @returns {Promise<Notification[]>}
   */
  getMyNotifications: () => apiClient.get('/notifications/me'),

  /**
   * GET /api/notifications/me/unread-count
   * Get unread notification count
   * @returns {Promise<number>}
   */
  getUnreadCount: () => apiClient.get('/notifications/me/unread-count'),

  /**
   * PATCH /api/notifications/me/read/{notificationId}
   * Mark a notification as read
   * @param {number} notificationId
   * @returns {Promise<void>}
   */
  markAsRead: (notificationId) => {
    if (!notificationId || typeof notificationId !== 'number') {
      return Promise.reject(new Error('Valid notification ID is required'));
    }
    return apiClient.patch(`/notifications/me/read/${notificationId}`);
  },

  /**
   * PATCH /api/notifications/me/read-all
   * Mark all notifications as read
   * @returns {Promise<void>}
   */
  markAllAsRead: () => apiClient.patch('/notifications/me/read-all'),

  /**
   * POST /api/notifications/broadcast
   * Broadcast notification to all users
   * @param {string} title
   * @param {string} message
   * @returns {Promise<{message}>}
   */
  sendBroadcast: (title, message) => {
    if (!title || typeof title !== 'string' || !title.trim()) {
      return Promise.reject(new Error('Notification title is required'));
    }
    if (!message || typeof message !== 'string' || !message.trim()) {
      return Promise.reject(new Error('Notification message is required'));
    }
    return apiClient.post('/notifications/broadcast', null, {
      params: { title: title.trim(), message: message.trim() },
    });
  },
};

// ============================================================================
// SUPER ADMIN ENDPOINTS
// ============================================================================
export const superAdminService = {
  /**
   * GET /api/admin/dashboard/stats
   * Get super admin dashboard statistics
   * @returns {Promise<SuperAdminDashboardResponse>}
   */
  getDashboardStats: () => apiClient.get('/admin/dashboard/stats'),
};

// ============================================================================
// FIELD EXECUTIVE (FO) ENDPOINTS
// ============================================================================
export const fieldExecutiveService = {
  /**
   * GET /api/fe/dashboard/stats
   * Get FO dashboard statistics
   * @returns {Promise<Map<string, number>>}
   */
  getDashboardStats: () => apiClient.get('/fe/dashboard/stats'),

  /**
   * GET /api/fe/dashboard/cases
   * Get FO dashboard cases
   * @returns {Promise<FieldExecutiveDashboardCaseResponse[]>}
   */
  getDashboardCases: () => apiClient.get('/fe/dashboard/cases'),

  /**
   * GET /api/fe/cases
   * Get all cases assigned to FO
   * @returns {Promise<FieldExecutiveCaseResponse[]>}
   */
  getMyCases: () => apiClient.get('/fe/cases'),

  /**
   * GET /api/fe/cases/{loanNumber}/addresses
   * Get visit addresses for a specific loan
   * @param {string} loanNumber - The loan number (required)
   * @returns {Promise<string[]>} Array of address strings
   */
  getVisitAddresses: (loanNumber) => {
    if (!loanNumber || typeof loanNumber !== 'string' || loanNumber.trim().length === 0) {
      return Promise.reject(new Error('Valid loan number is required'));
    }
    
    return apiClient.get(`/fe/cases/${loanNumber.trim()}/addresses`);
  },

  /**
   * GET /api/allocations/{loanNumber}
   * Get allocation by loan number
   * @param {string} loanNumber - The loan number (required)
   * @returns {Promise<Allocation>}
   */
  getAddressesWithAllocationId: (loanNumber) => {
    if (!loanNumber || typeof loanNumber !== 'string' || loanNumber.trim().length === 0) {
      return Promise.reject(new Error('Valid loan number is required'));
    }
    return allocationService.getByLoanNumber(loanNumber.trim());
  },
};

// ============================================================================
// VENDOR ADMIN ENDPOINTS
// ============================================================================
export const vendorService = {
  /**
   * GET /api/vendor/dashboard/stats
   * Get vendor dashboard statistics
   * @returns {Promise<Map<string, object>>}
   */
  getDashboardStats: () => apiClient.get('/vendor/dashboard/stats'),

  /**
   * GET /api/vendor/dashboard/dashboard/cases
   * Get vendor dashboard cases
   * @returns {Promise<FieldExecutiveDashboardCaseResponse[]>}
   */
  getDashboardCases: () => apiClient.get('/vendor/dashboard/dashboard/cases'),

  /**
   * GET /api/vendor/dashboard/my-cases
   * Get all cases for vendor
   * @returns {Promise<FieldExecutiveCaseResponse[]>}
   */
  getMyCases: () => apiClient.get('/vendor/dashboard/my-cases'),

  /**
   * GET /api/vendor/dashboard/cases/{loanNumber}/addresses
   * Get visit addresses for a loan
   * @param {string} loanNumber
   * @returns {Promise<string[]>}
   */
  getVisitAddresses: (loanNumber) => {
    if (!loanNumber || typeof loanNumber !== 'string' || loanNumber.trim().length === 0) {
      return Promise.reject(new Error('Valid loan number is required'));
    }
    return apiClient.get(`/vendor/dashboard/cases/${loanNumber.trim()}/addresses`);
  },

  /**
   * GET /api/vendor/dashboard/visits/today
   * Get today's visit statistics
   * @returns {Promise<Map<string, object>>}
   */
  getTodayVisitStats: () => apiClient.get('/vendor/dashboard/visits/today'),

  /**
   * GET /api/vendor/dashboard/collections/today
   * Get today's collection statistics
   * @returns {Promise<Map<string, object>>}
   */
  getTodayCollectionStats: () =>
    apiClient.get('/vendor/dashboard/collections/today'),

  /**
   * GET /api/vendor/dashboard/field-officers
   * Get all field officers
   * @returns {Promise<Object>}
   */
  getAllFieldOfficers: () => apiClient.get('/vendor/dashboard/field-officers'),

  /**
   * GET /api/vendor/dashboard/field-officers/top/{limit}
   * Get top field officers by number of cases
   * @param {number} limit
   * @returns {Promise<Object>}
   */
  getTopFieldOfficers: (limit) => {
    if (!limit || typeof limit !== 'number' || limit <= 0) {
      return Promise.reject(new Error('Limit must be a positive number'));
    }
    return apiClient.get(`/vendor/dashboard/field-officers/top/${limit}`);
  },

  /**
   * GET /api/vendor/dashboard/allocations/recent/{limit}
   * Get recent allocations
   * @param {number} limit
   * @returns {Promise<Object>}
   */
  getRecentAllocations: (limit) => {
    if (!limit || typeof limit !== 'number' || limit <= 0) {
      return Promise.reject(new Error('Limit must be a positive number'));
    }
    return apiClient.get(`/vendor/dashboard/allocations/recent/${limit}`);
  },

  /**
   * GET /api/vendor/dashboard/cases
   * Get all ASSIGNED cases
   * @param {string[]} statuses - Optional status filter
   * @returns {Promise<Object>}
   */
  getCasesForVendor: (statuses = null) =>
    apiClient.get('/vendor/dashboard/cases', {
      params: statuses ? { statuses } : {},
    }),

  /**
   * GET /api/vendor/dashboard/officer/{userId}/performance
   * Get field officer performance
   * @param {number} userId
   * @returns {Promise<Map<string, object>>}
   */
  getOfficerPerformance: (userId) => {
    if (!userId || typeof userId !== 'number') {
      return Promise.reject(new Error('Valid user ID is required'));
    }
    return apiClient.get(`/vendor/dashboard/officer/${userId}/performance`);
  },

  /**
   * GET /api/vendor/dashboard/officer/{userId}/cases
   * Get cases assigned to a field officer
   * @param {number} userId
   * @param {string[]} statuses - Optional status filter
   * @returns {Promise<Object>}
   */
  getOfficerCases: (userId, statuses = null) => {
    if (!userId || typeof userId !== 'number') {
      return Promise.reject(new Error('Valid user ID is required'));
    }
    return apiClient.get(`/vendor/dashboard/officer/${userId}/cases`, {
      params: statuses ? { statuses } : {},
    });
  },
};

// ============================================================================
// VISIT LOG ENDPOINTS
// ============================================================================
export const visitLogService = {
  /**
   * POST /api/visit-logs
   * Create a new visit log
   * @param {FormData} formData - Contains all visit log data including image
   * @returns {Promise<VisitLogResponseDTO>}
   */
  createVisitLog: (formData) => {
    if (!formData || !(formData instanceof FormData)) {
      return Promise.reject(new Error('Valid form data is required'));
    }
    return apiClient.post('/visit-logs', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  /**
   * GET /api/visit-logs/allocation/{allocationId}
   * Get visit logs for an allocation
   * @param {number} allocationId
   * @returns {Promise<VisitLogResponseDTO[]>}
   */
  getByAllocationId: (allocationId) => {
    if (!allocationId || typeof allocationId !== 'number') {
      return Promise.reject(new Error('Valid allocation ID is required'));
    }
    return apiClient.get(`/visit-logs/allocation/${allocationId}`);
  },

  /**
   * GET /api/visit-logs/my-visits
   * Get visit logs created by current user
   * @returns {Promise<VisitLogResponseDTO[]>}
   */
  getMyVisits: () => apiClient.get('/visit-logs/my-visits'),

  /**
   * GET /api/visit-logs/allocation/get-all
   * Get all visit logs
   * @returns {Promise<VisitLogResponseDTO[]>}
   */
  getAllVisitLogs: () => apiClient.get('/visit-logs/allocation/get-all'),
};

// ============================================================================
// ALLOCATION UPLOAD ENDPOINTS
// ============================================================================
export const allocationService = {
  /**
   * POST /api/allocations/upload
   * Upload allocation file (CSV, XLSX, XLS)
   * @param {FormData} formData - Contains file
   * @returns {Promise<{success, message, recordsInserted}>}
   */
  uploadFile: (formData) => {
    if (!formData || !(formData instanceof FormData)) {
      return Promise.reject(new Error('Valid file data is required'));
    }
    return apiClient.post('/allocations/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  /**
   * GET /api/allocations/{loanNumber}
   * Get allocation by loan number
   * @param {string} loanNumber
   * @returns {Promise<Allocation>}
   */
  getByLoanNumber: (loanNumber) => {
    if (!loanNumber || typeof loanNumber !== 'string' || loanNumber.trim().length === 0) {
      return Promise.reject(new Error('Valid loan number is required'));
    }
    return apiClient.get(`/allocations/${loanNumber.trim()}`);
  },

  /**
   * GET /api/allocations/id/{allocationId}
   * Get allocation by ID
   * @param {number} allocationId
   * @returns {Promise<Allocation>}
   */
  getById: (allocationId) => {
    if (!allocationId || typeof allocationId !== 'number') {
      return Promise.reject(new Error('Valid allocation ID is required'));
    }
    return apiClient.get(`/allocations/id/${allocationId}`);
  },

  /**
   * GET /api/allocations/user/{userId}
   * Get allocations for a user
   * @param {string} userId
   * @returns {Promise<Allocation[]>}
   */
  getByUserId: (userId) => {
    if (!userId || (typeof userId !== 'string' && typeof userId !== 'number')) {
      return Promise.reject(new Error('Valid user ID is required'));
    }
    return apiClient.get(`/allocations/user/${userId}`);
  },

  /**
   * GET /api/allocations
   * Get all allocations
   * @returns {Promise<Allocation[]>}
   */
  getAll: () => apiClient.get('/allocations'),
};

// ============================================================================
// CASE ASSIGNMENT ENDPOINTS
// ============================================================================
export const caseAssignService = {
  /**
   * GET /api/users
   * Get all users
   * @returns {Promise<User[]>}
   */
  getAllUsers: () => apiClient.get('/users'),

  /**
   * POST /api/manager/assign
   * Assign multiple cases to a field officer
   * @param {number} userId - The field officer user ID
   * @param {number[]} allocationIds - Array of allocation IDs to assign
   * @returns {Promise<{success, message}>}
   */
  assignCase: (userId, allocationIds) => {
    if (!userId || typeof userId !== 'number') {
      return Promise.reject(new Error('Valid user ID is required'));
    }
    if (!Array.isArray(allocationIds) || allocationIds.length === 0) {
      return Promise.reject(new Error('At least one allocation must be selected'));
    }
    return apiClient.post('/manager/assign', allocationIds, { params: { userId } });
  },
};

export default {
  authService,
  profileService,
  notificationService,
  superAdminService,
  fieldExecutiveService,
  vendorService,
  visitLogService,
  allocationService,
  caseAssignService,
};
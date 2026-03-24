/**
 * API Service
 * Handles all API calls to backend and blockchain interactions
 */

import axios from 'axios';
import Cookies from 'js-cookie';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = Cookies.get('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor to handle token expiration
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If 401 and not a retry, attempt to refresh token
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = Cookies.get('refreshToken');
        const response = await axios.post(`${API_URL}/api/auth/refresh-token`, {
          refreshToken,
        });

        const { accessToken } = response.data.data;
        Cookies.set('accessToken', accessToken);

        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        // Refresh failed, user needs to login again
        Cookies.remove('accessToken');
        Cookies.remove('refreshToken');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

/**
 * Will Operations
 */
export const willAPI = {
  // Create a new will
  createWill: (willData) => apiClient.post('/api/wills/create', willData),

  // Get user's wills
  getUserWills: () => apiClient.get('/api/wills/my-wills'),

  // Get specific will
  getWill: (willId) => apiClient.get(`/api/wills/${willId}`),

  // Update will
  updateWill: (willId, willData) => apiClient.put(`/api/wills/${willId}`, willData),

  // Delete will
  deleteWill: (willId) => apiClient.delete(`/api/wills/${willId}`),

  // Publish will
  publishWill: (willId) => apiClient.post(`/api/wills/${willId}/publish`, {}),

  // Execute will
  executeWill: (willId) => apiClient.post(`/api/wills/${willId}/execute`, {}),

  // Revoke will
  revokeWill: (willId) => apiClient.post(`/api/wills/${willId}/revoke`, {}),

  // Add signers
  addSigners: (willId, signers) => apiClient.post(`/api/wills/${willId}/signers`, { signers }),

  // Sign will
  signWill: (willId, signature) => apiClient.post(`/api/wills/${willId}/sign`, { signature }),

  // Get execution status
  getExecutionStatus: (willId) => apiClient.get(`/api/wills/${willId}/execution-status`),
};

/**
 * Asset Operations
 */
export const assetAPI = {
  // Create asset
  createAsset: (assetData) => apiClient.post('/api/assets/create', assetData),

  // Get user's assets
  getUserAssets: () => apiClient.get('/api/assets/my-assets'),

  // Get asset details
  getAsset: (assetId) => apiClient.get(`/api/assets/${assetId}`),

  // Update asset
  updateAsset: (assetId, assetData) => apiClient.put(`/api/assets/${assetId}`, assetData),

  // Delete asset
  deleteAsset: (assetId) => apiClient.delete(`/api/assets/${assetId}`),

  // Encrypt sensitive asset data
  encryptAssetData: (assetData) => apiClient.post('/api/assets/encrypt', assetData),
};

/**
 * Blockchain Operations
 */
export const blockchainAPI = {
  // Deploy smart contract
  deployContract: (willData) => apiClient.post('/api/blockchain/deploy', willData),

  // Get contract address
  getContractAddress: () => apiClient.get('/api/blockchain/contract-address'),

  // Verify death certificate
  verifyDeathCertificate: (willId, certificateHash) =>
    apiClient.post('/api/blockchain/verify-death', { willId, certificateHash }),

  // Get blockchain events
  getBlockchainEvents: (willId) => apiClient.get(`/api/blockchain/events/${willId}`),

  // Get transaction status
  getTransactionStatus: (txHash) => apiClient.get(`/api/blockchain/tx-status/${txHash}`),
};

/**
 * Audit Log Operations
 */
export const auditAPI = {
  // Get user activity log
  getUserActivityLog: () => apiClient.get('/api/audit/logs'),

  // Get will audit log
  getWillAuditLog: (willId) => apiClient.get(`/api/audit/will/${willId}`),

  // Detect anomalies
  detectAnomalies: () => apiClient.get('/api/audit/anomalies'),
};

/**
 * User Operations
 */
export const userAPI = {
  // Get user profile
  getProfile: () => apiClient.get('/api/users/profile'),

  // Update profile
  updateProfile: (profileData) => apiClient.put('/api/users/profile', profileData),

  // Upload profile image
  uploadProfileImage: (formData) =>
    apiClient.post('/api/users/upload-image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  // Change password
  changePassword: (oldPassword, newPassword) =>
    apiClient.post('/api/users/change-password', { oldPassword, newPassword }),

  // Update security settings
  updateSecuritySettings: (settings) =>
    apiClient.put('/api/users/security-settings', settings),
};

/**
 * Admin Operations
 */
export const adminAPI = {
  // Get all users
  getAllUsers: () => apiClient.get('/api/admin/users'),

  // Get audit logs
  getAllAuditLogs: () => apiClient.get('/api/admin/logs'),

  // Detect anomalies system-wide
  detectSystemAnomalies: () => apiClient.get('/api/admin/anomalies'),

  // Get system statistics
  getSystemStats: () => apiClient.get('/api/admin/stats'),

  // Ban user
  banUser: (userId) => apiClient.post(`/api/admin/users/${userId}/ban`, {}),

  // Unban user
  unbanUser: (userId) => apiClient.post(`/api/admin/users/${userId}/unban`, {}),
};

/**
 * File Operations
 */
export const fileAPI = {
  // Upload document
  uploadDocument: (formData) =>
    apiClient.post('/api/files/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  // Verify document
  verifyDocument: (fileId) => apiClient.post(`/api/files/${fileId}/verify`, {}),

  // Delete document
  deleteDocument: (fileId) => apiClient.delete(`/api/files/${fileId}`),
};

export default apiClient;

/**
 * Authentication Context
 * Manages authentication state, tokens, and user data across the frontend
 */

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [refreshToken, setRefreshToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [mfaRequired, setMfaRequired] = useState(false);
  const [tempToken, setTempToken] = useState(null);

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

  // Initialize axios with token
  useEffect(() => {
    const token = Cookies.get('accessToken');
    if (token) {
      setAccessToken(token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
    setIsLoading(false);
  }, []);

  /**
   * Register new user
   */
  const signup = useCallback(async (
    email,
    password,
    firstName,
    lastName,
    role,
    phoneNumber,
  ) => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await axios.post(`${API_URL}/api/auth/signup`, {
        email,
        password,
        firstName,
        lastName,
        role,
        phoneNumber,
      });

      if (response.data.success) {
        const { user: userData, accessToken: token, refreshToken: refresh } = response.data.data;

        setUser(userData);
        setAccessToken(token);
        setRefreshToken(refresh);

        // Store tokens in secure cookies
        Cookies.set('accessToken', token, {
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict',
          maxAge: 7 * 24 * 60 * 60, // 7 days
        });

        Cookies.set('refreshToken', refresh, {
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict',
          maxAge: 30 * 24 * 60 * 60, // 30 days
        });

        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

        return { success: true, user: userData };
      }

      throw new Error(response.data.message || 'Registration failed');
    } catch (err) {
      const message = err.response?.data?.message || err.message;
      setError(message);
      return { success: false, error: message };
    } finally {
      setIsLoading(false);
    }
  }, [API_URL]);

  /**
   * Login user
   */
  const login = useCallback(async (email, password, mfaToken = null) => {
    try {
      setIsLoading(true);
      setError(null);
      setMfaRequired(false);

      const response = await axios.post(`${API_URL}/api/auth/login`, {
        email,
        password,
        mfaToken,
      });

      if (response.data.success) {
        if (response.data.data.mfaRequired) {
          setMfaRequired(true);
          setTempToken(response.data.data.tempToken);
          return { success: false, mfaRequired: true };
        }

        const { user: userData, accessToken: token, refreshToken: refresh } = response.data.data;

        setUser(userData);
        setAccessToken(token);
        setRefreshToken(refresh);
        setMfaRequired(false);

        Cookies.set('accessToken', token, {
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict',
        });

        Cookies.set('refreshToken', refresh, {
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict',
        });

        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

        return { success: true, user: userData };
      }

      throw new Error(response.data.message || 'Login failed');
    } catch (err) {
      const message = err.response?.data?.message || err.message;
      setError(message);
      return { success: false, error: message };
    } finally {
      setIsLoading(false);
    }
  }, [API_URL]);

  /**
   * Setup MFA
   */
  const setupMFA = useCallback(async () => {
    try {
      setIsLoading(true);

      const response = await axios.post(
        `${API_URL}/api/auth/setup-mfa`,
        {},
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        },
      );

      if (response.data.success) {
        return {
          success: true,
          qrCode: response.data.data.qrCode,
          backupCodes: response.data.data.backupCodes,
          secret: response.data.data.secret,
        };
      }

      throw new Error('MFA setup failed');
    } catch (err) {
      console.error('MFA setup error:', err);
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  }, [accessToken, API_URL]);

  /**
   * Verify MFA token
   */
  const verifyMFA = useCallback(async (mfaToken) => {
    try {
      setIsLoading(true);

      const response = await axios.post(
        `${API_URL}/api/auth/verify-mfa`,
        { mfaToken },
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        },
      );

      if (response.data.success) {
        setUser({ ...user, mfaEnabled: true });
        return { success: true };
      }

      throw new Error('MFA verification failed');
    } catch (err) {
      console.error('MFA verification error:', err);
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  }, [accessToken, API_URL, user]);

  /**
   * Logout user
   */
  const logout = useCallback(() => {
    setUser(null);
    setAccessToken(null);
    setRefreshToken(null);
    setMfaRequired(false);
    setTempToken(null);

    Cookies.remove('accessToken');
    Cookies.remove('refreshToken');

    delete axios.defaults.headers.common['Authorization'];
  }, []);

  /**
   * Refresh access token
   */
  const refreshAccessToken = useCallback(async () => {
    try {
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }

      const response = await axios.post(`${API_URL}/api/auth/refresh-token`, {
        refreshToken,
      });

      if (response.data.success) {
        const newAccessToken = response.data.data.accessToken;
        setAccessToken(newAccessToken);

        Cookies.set('accessToken', newAccessToken, {
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict',
        });

        axios.defaults.headers.common['Authorization'] = `Bearer ${newAccessToken}`;

        return { success: true };
      }

      throw new Error('Token refresh failed');
    } catch (err) {
      console.error('Token refresh error:', err);
      logout();
      return { success: false, error: err.message };
    }
  }, [refreshToken, API_URL, logout]);

  const value = {
    user,
    accessToken,
    refreshToken,
    isLoading,
    error,
    mfaRequired,
    tempToken,
    signup,
    login,
    logout,
    setupMFA,
    verifyMFA,
    refreshAccessToken,
    isAuthenticated: !!user && !!accessToken,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

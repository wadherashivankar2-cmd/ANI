/**
 * ──────────────────────────────────────────────
 * Auth Service
 * ──────────────────────────────────────────────
 * Functions that call the backend auth endpoints.
 * Each function returns the API response data.
 */
import api from './api';

/**
 * Register a new user account.
 * @param {string} username
 * @param {string} email
 * @param {string} password
 * @returns {Promise<{access_token: string, user: object}>}
 */
export const signup = async (username, email, password) => {
  const response = await api.post('/auth/signup', {
    username,
    email,
    password,
  });
  return response.data;
};

/**
 * Login with email and password.
 * @param {string} email
 * @param {string} password
 * @returns {Promise<{access_token: string, user: object}>}
 */
export const login = async (email, password) => {
  const response = await api.post('/auth/login', {
    email,
    password,
  });
  return response.data;
};

/**
 * Login or register using a Google ID token.
 * @param {string} googleToken - The ID token from Google Sign-In
 * @returns {Promise<{access_token: string, user: object}>}
 */
export const googleAuth = async (googleToken) => {
  const response = await api.post('/auth/google', {
    token: googleToken,
  });
  return response.data;
};

/**
 * Fetch the current user's profile.
 * Requires a valid JWT token (sent automatically by the interceptor).
 * @returns {Promise<object>} User profile data
 */
export const getMe = async () => {
  const response = await api.get('/auth/me');
  return response.data;
};

/**
 * Logout the current user.
 * @returns {Promise<{message: string}>}
 */
export const logout = async () => {
  const response = await api.post('/auth/logout');
  return response.data;
};

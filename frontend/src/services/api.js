/**
 * ──────────────────────────────────────────────
 * Axios API Client  (Dual-Token Architecture)
 * ──────────────────────────────────────────────
 * Centralised HTTP client with:
 *   - Base URL configuration
 *   - In-memory access token (NO localStorage)
 *   - Automatic JWT token injection (request interceptor)
 *   - Silent token refresh on 401  (response interceptor)
 *   - Request queuing during refresh to avoid race conditions
 *   - Cookie-based refresh token via `withCredentials`
 */
import axios from 'axios';

// Base URL for the FastAPI backend
// In development, Vite proxies /api to localhost:8000
// In production, use the environment variable
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  // ── CRITICAL: send cookies (refresh_token) with every request ──
  withCredentials: true,
});


// ═══════════════════════════════════════════════
//  IN-MEMORY TOKEN STORE (Fallback & Context Compatibility)
// ═══════════════════════════════════════════════
let _accessToken = null;

export const setAccessToken = (token) => {
  _accessToken = token;
};

export const getAccessToken = () => _accessToken || localStorage.getItem('access_token');


// ─── Request Interceptor ────────────────────
// Attach the access token from localStorage to every outgoing request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('Request with token:', config.url, token.substring(0, 20) + '...');
    } else {
      console.log('Request without token:', config.url);
    }
    return config;
  },
  (error) => Promise.reject(error)
);


// ─── Response Interceptor (Silent Refresh / Guest Expiry) ──
// When a 401 is received:
//   1. If user is standard (has refresh_token): refresh the access token and retry.
//   2. If user is guest (no refresh_token) or refresh fails: clear all auth storage and redirect to login.

let isRefreshing = false;
let failedQueue = [];

const processQueue = (newToken, error = null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else {
      resolve(newToken);
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Only attempt a refresh on 401 and only once per request
    if (error.response?.status !== 401 || originalRequest._retry) {
      return Promise.reject(error);
    }

    // Don't try to refresh if the failing request is the refresh call
    // or other auth endpoints to avoid infinite loops
    const skipPaths = ['/auth/refresh', '/auth/login', '/auth/signup', '/auth/google', '/auth/guest'];
    if (skipPaths.some((path) => originalRequest.url?.includes(path))) {
      return Promise.reject(error);
    }

    // Check if the user is a standard logged-in user with a refresh token stored
    const refreshToken = localStorage.getItem('refresh_token');

    if (refreshToken) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((newToken) => {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        console.log('Attempting token refresh...');
        const { data } = await axios.post(
          `${API_BASE_URL}/auth/refresh`,
          { refresh_token: refreshToken },
          { withCredentials: true }
        );

        const newAccessToken = data.access_token;
        console.log('Token refresh successful');

        // Update storage
        localStorage.setItem('access_token', newAccessToken);
        setAccessToken(newAccessToken);

        // Unblock waiting requests
        processQueue(newAccessToken);

        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        console.error('Token refresh failed:', refreshError);
        processQueue(null, refreshError);

        // Clear state and storage on total failure
        setAccessToken(null);
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');

        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }

        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    } else {
      // Guest user or token expired without a refresh token
      console.log('Guest session expired or no refresh token. Clearing storage and redirecting...');
      
      setAccessToken(null);
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('user');
      localStorage.removeItem('guest_genres');
      localStorage.removeItem('guest_recommendations');
      localStorage.removeItem('guest_recommendations_timestamp');
      localStorage.removeItem('guest_selected_anime');

      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }

      return Promise.reject(error);
    }
  }
);


const recommendationCache = { data: null };

/**
 * Fetch forged‑for‑you recommendations. Caches the result for the session.
 * @returns {Promise<any[]>} Array of recommendation objects.
 */
export const getRecommendations = async () => {
  if (recommendationCache.data) {
    return recommendationCache.data;
  }
  const { data } = await api.get('/api/v1/public/forged-for-you');
  recommendationCache.data = data;
  return data;
};

export default api;



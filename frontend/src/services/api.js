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
const API_BASE_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  // ── CRITICAL: send cookies (refresh_token) with every request ──
  withCredentials: true,
});


// ═══════════════════════════════════════════════
//  IN-MEMORY TOKEN STORE
// ═══════════════════════════════════════════════
// The access token lives here — never in localStorage.
// AuthContext calls setAccessToken() on login/refresh/logout.
// The request interceptor calls getAccessToken() before every request.

let _accessToken = null;

/** Store the access token in memory (called by AuthContext). */
export const setAccessToken = (token) => {
  _accessToken = token;
};

/** Read the current in-memory access token (used by the interceptor). */
export const getAccessToken = () => _accessToken;


// ─── Request Interceptor ────────────────────
// Attach the in-memory access token to every outgoing request
api.interceptors.request.use(
  (config) => {
    const token = getAccessToken();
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


// ─── Response Interceptor (Silent Refresh) ──
// When a 401 is received:
//   1. Pause the failed request
//   2. Call POST /auth/refresh (cookie-based)
//   3. Update the in-memory token
//   4. Replay the original request (and any queued requests)
//   5. If refresh itself fails → session is dead → redirect to /login

let isRefreshing = false;
let failedQueue = [];

/**
 * Process the queue of requests that arrived while we were refreshing.
 * @param {string|null} newToken  – The fresh access token, or null on failure.
 * @param {Error|null}  error     – The error if the refresh failed.
 */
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
  // ── Success path (2xx) — pass through unchanged ──
  (response) => response,

  // ── Error path ──
  async (error) => {
    const originalRequest = error.config;

    // Only attempt a refresh on 401 and only once per request
    if (error.response?.status !== 401 || originalRequest._retry) {
      return Promise.reject(error);
    }

    // Don't try to refresh if the failing request *is* the refresh call
    // or the login/signup flow (avoids infinite loops)
    const skipPaths = ['/auth/refresh', '/auth/login', '/auth/signup', '/auth/google'];
    if (skipPaths.some((path) => originalRequest.url?.includes(path))) {
      return Promise.reject(error);
    }

    // ── If a refresh is already in flight, queue this request ──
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

    // ── Initiate the refresh ──
    originalRequest._retry = true;
    isRefreshing = true;

    try {
      console.log('Attempting token refresh...');
      // The refresh_token cookie is sent automatically (withCredentials: true)
      const { data } = await axios.post(
        `${API_BASE_URL}/auth/refresh`,
        {},
        { withCredentials: true }
      );

      const newAccessToken = data.access_token;
      console.log('Token refresh successful');

      // Update the in-memory token store
      setAccessToken(newAccessToken);

      // Unblock any requests that were waiting
      processQueue(newAccessToken);

      // Replay the original failed request with the new token
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
      return api(originalRequest);
    } catch (refreshError) {
      console.error('Token refresh failed:', refreshError);
      // Refresh failed — the 30-day session is dead
      processQueue(null, refreshError);

      // Clear in-memory token
      setAccessToken(null);

      // Redirect to login (if not already there and not in guest flow)
      if (window.location.pathname !== '/login' && !window.location.pathname.startsWith('/guest')) {
        window.location.href = '/login';
      }

      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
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



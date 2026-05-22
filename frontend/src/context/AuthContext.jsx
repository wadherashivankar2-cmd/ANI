/**
 * ──────────────────────────────────────────────
 * Authentication Context  (Dual-Token Architecture)
 * ──────────────────────────────────────────────
 * Global auth state management using React Context.
 *
 * Token strategy:
 *   • Access token  (15 min JWT)  → in-memory only (React state + module var)
 *     - NEVER stored in localStorage — eliminates XSS token theft
 *     - Shared with the Axios interceptor via setAccessToken()
 *   • Refresh token  (30-day opaque) → HTTP-only cookie (managed by browser)
 *     - Invisible to JS — immune to XSS
 *
 * On app boot the provider silently calls POST /auth/refresh.
 * If the user has a valid refresh cookie the backend returns a fresh
 * access token, keeping the session alive across page reloads.
 */
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api, { setAccessToken } from '../services/api';
import * as authService from '../services/auth';

// ─── Context ─────────────────────────────────
const AuthContext = createContext(null);

/**
 * Custom hook to access the auth context.
 * Use this in any component that needs auth data.
 *
 * Example:
 *   const { user, isAuthenticated, login, logout } = useAuth();
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

/**
 * AuthProvider component — wraps the app to provide auth state.
 */
export function AuthProvider({ children }) {
  // ─── State ─────────────────────────────────
  const [user, setUser] = useState(null);
  const [accessToken, _setAccessToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true); // True while checking session on boot
  const [error, setError] = useState(null);

  const isAuthenticated = !!user && !!accessToken;

  // ─── Token helper ──────────────────────────
  // Updates both:
  //   1. React state  → triggers re-renders for context consumers
  //   2. Module-level store in api.js  → used by the Axios interceptor
  const updateToken = useCallback((token) => {
    _setAccessToken(token);
    setAccessToken(token);          // sync with the Axios interceptor
  }, []);

  // ─── Clear all auth state ──────────────────
  const clearAuth = useCallback(() => {
    setUser(null);
    updateToken(null);
  }, [updateToken]);

  // ─── Silent session restore on boot ────────
  // Runs once when the app first mounts.
  // The browser automatically sends the HTTP-only refresh cookie,
  // so if the user has a valid 30-day session the backend returns
  // a fresh access token → seamless persistence across reloads.
  useEffect(() => {
    const restoreSession = async () => {
      try {
        // 1. Try to get a fresh access token from the refresh cookie
        const { data: tokenData } = await api.post('/auth/refresh');
        const freshToken = tokenData.access_token;
        updateToken(freshToken);

        // 2. Fetch the full user profile with the new token
        const { data: userData } = await api.get('/auth/me', {
          headers: { Authorization: `Bearer ${freshToken}` },
        });
        setUser(userData);
      } catch {
        // No valid refresh cookie or it expired — user is a guest
        clearAuth();
      } finally {
        setIsLoading(false);
      }
    };

    restoreSession();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ─── Login ─────────────────────────────────
  const login = useCallback(async (email, password) => {
    setError(null);
    const data = await authService.login(email, password);

    // Backend returns { access_token, token_type, user }
    // The refresh token is set automatically as an HTTP-only cookie
    updateToken(data.access_token);
    setUser(data.user);

    return data;
  }, [updateToken]);

  // ─── Signup ────────────────────────────────
  const signup = useCallback(async (username, email, password) => {
    setError(null);
    const data = await authService.signup(username, email, password);

    updateToken(data.access_token);
    setUser(data.user);

    return data;
  }, [updateToken]);

  // ─── Google Auth ───────────────────────────
  const googleLogin = useCallback(async (googleToken) => {
    setError(null);
    const data = await authService.googleAuth(googleToken);

    updateToken(data.access_token);
    setUser(data.user);

    return data;
  }, [updateToken]);

  // ─── Logout ────────────────────────────────
  const logout = useCallback(async () => {
    try {
      // Tells the backend to revoke the refresh token and clear the cookie
      await authService.logout();
    } catch {
      // Even if the API call fails, still clear local state
    }
    clearAuth();
  }, [clearAuth]);

  // ─── Context Value ─────────────────────────
  const value = {
    user,
    accessToken,
    isAuthenticated,
    isLoading,
    error,
    setError,
    login,
    signup,
    googleLogin,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

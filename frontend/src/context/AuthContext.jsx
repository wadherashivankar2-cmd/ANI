/**
 * ──────────────────────────────────────────────
 * Authentication Context
 * ──────────────────────────────────────────────
 * Global auth state management using React Context.
 * Provides user data, login/logout actions, and
 * loading states to the entire app.
 */
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import * as authService from '../services/auth';

// Create the context
const AuthContext = createContext(null);

/**
 * Custom hook to access the auth context.
 * Use this in any component that needs auth data.
 *
 * Example:
 *   const { user, login, logout } = useAuth();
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
  const [loading, setLoading] = useState(true); // True while checking stored token
  const [error, setError] = useState(null);

  // ─── Check for stored session on mount ─────
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('access_token');
      const storedUser = localStorage.getItem('user');

      if (token && storedUser) {
        try {
          // Verify the token is still valid by calling /auth/me
          const userData = await authService.getMe();
          setUser(userData);
          localStorage.setItem('user', JSON.stringify(userData));
        } catch {
          // Token expired or invalid — clear everything
          localStorage.removeItem('access_token');
          localStorage.removeItem('user');
          setUser(null);
        }
      }

      setLoading(false);
    };

    initAuth();
  }, []);

  // ─── Login ─────────────────────────────────
  const login = useCallback(async (email, password) => {
    setError(null);
    const data = await authService.login(email, password);
    localStorage.setItem('access_token', data.access_token);
    localStorage.setItem('user', JSON.stringify(data.user));
    setUser(data.user);
    return data;
  }, []);

  // ─── Signup ────────────────────────────────
  const signup = useCallback(async (username, email, password) => {
    setError(null);
    const data = await authService.signup(username, email, password);
    localStorage.setItem('access_token', data.access_token);
    localStorage.setItem('user', JSON.stringify(data.user));
    setUser(data.user);
    return data;
  }, []);

  // ─── Google Auth ───────────────────────────
  const googleLogin = useCallback(async (googleToken) => {
    setError(null);
    const data = await authService.googleAuth(googleToken);
    localStorage.setItem('access_token', data.access_token);
    localStorage.setItem('user', JSON.stringify(data.user));
    setUser(data.user);
    return data;
  }, []);

  // ─── Logout ────────────────────────────────
  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // Even if the API call fails, still clear local state
    }
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    setUser(null);
  }, []);

  // ─── Context Value ─────────────────────────
  const value = {
    user,
    loading,
    error,
    setError,
    login,
    signup,
    googleLogin,
    logout,
    isAuthenticated: !!user,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

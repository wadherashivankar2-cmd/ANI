import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import api, { setAccessToken as setApiAccessToken } from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [accessToken, _setAccessToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const isAuthenticated = !!user && !!accessToken;

  const updateToken = useCallback((token, refreshToken = null) => {
    _setAccessToken(token);
    setApiAccessToken(token);
    if (token) {
      localStorage.setItem('access_token', token);
    } else {
      localStorage.removeItem('access_token');
    }
    if (refreshToken) {
      localStorage.setItem('refresh_token', refreshToken);
    } else if (token === null) {
      localStorage.removeItem('refresh_token');
    }
  }, []);

  const clearAuth = useCallback(() => {
    setUser(null);
    updateToken(null);
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user'); // Scrub the profile on logout
    // Clear all queries cache on logout to prevent sharing data between users
    queryClient.clear();
    // Remove persisted TanStack cache and any guest recommendations
    localStorage.removeItem('tanstack-query-cache');
    localStorage.removeItem('guest_recommendations');
    localStorage.removeItem('guest_recommendations_timestamp');
    sessionStorage.clear();
  }, [updateToken, queryClient]);

  // ─── The Magic Cache Bridge ──────────────────────
  useEffect(() => {
    const restoreSession = () => {
      try {
        // Look for the wristband AND the profile in your browser's safe
        const token = localStorage.getItem('access_token');
        const cachedUser = localStorage.getItem('user');

        if (!token && !cachedUser) {
          // Guest user - do not clear auth (which deletes guest_recommendations)
          return;
        }

        if (!token || !cachedUser) throw new Error("No token or user found");

        updateToken(token);

        // Feed the cached profile directly to the Dashboard!
        setUser(JSON.parse(cachedUser));

      } catch (err) {
        console.log("Session Check:", err.message);
        clearAuth();
      } finally {
        setIsLoading(false);
      }
    };

    restoreSession();
  }, [clearAuth, updateToken]);

  // 🚨 NEW: The Google Login Function
  const googleLogin = useCallback(async (credentialResponse) => {
    try {
      const token = typeof credentialResponse === 'string' 
        ? credentialResponse 
        : (credentialResponse?.credential || credentialResponse);

      // Send the Google token using the Axios api client
      const response = await api.post("/auth/google", { token });
      const data = response.data;

      // Save the token and user using your exact cache bridge setup
      updateToken(data.access_token, data.refresh_token);
      setUser(data.user);
      localStorage.setItem('user', JSON.stringify(data.user));

      // Clear all cache on login to prevent guest cache contamination
      queryClient.clear();

      // Also clear the persisted cache from localStorage
      localStorage.removeItem('tanstack-query-cache');
      // Ensure any guest recommendations are cleared on login
      localStorage.removeItem('guest_recommendations');
      localStorage.removeItem('guest_recommendations_timestamp');

      // Navigate to the home page
      window.location.href = "/";
    } catch (err) {
      console.error("Google Login Error:", err);
      setError("Failed to sign in with Google.");
    }
  }, [updateToken, queryClient]);

  // 🚨 NEW: The Guest Login Function
  const guestLogin = useCallback(async () => {
    try {
      // Clear TanStack Query caches and other user session stuff to prevent contamination
      queryClient.clear();
      localStorage.removeItem('tanstack-query-cache');
      localStorage.removeItem('guest_recommendations');
      localStorage.removeItem('guest_recommendations_timestamp');
      localStorage.removeItem('guest_selected_anime');

      const response = await api.post('/auth/guest');
      const data = response.data;
      
      const guestUser = { username: 'Guest', is_guest: true };
      
      updateToken(data.access_token);
      setUser(guestUser);
      localStorage.setItem('user', JSON.stringify(guestUser));

      return true;
    } catch (err) {
      console.error("Guest login error:", err);
      setError("Failed to start guest session.");
      return false;
    }
  }, [updateToken, queryClient]);

  const logout = useCallback(() => {
    clearAuth();
    window.location.href = '/login';
  }, [clearAuth]);

  // 🚨 ADDED: Exposing googleLogin, guestLogin and setUser to the rest of the app
  const value = {
    user,
    setUser,
    accessToken,
    updateToken,
    isAuthenticated,
    isLoading,
    error,
    setError,
    logout,
    googleLogin,
    guestLogin
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}


import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, _setAccessToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true); 
  const [error, setError] = useState(null);

  const isAuthenticated = !!user && !!accessToken;

  const updateToken = useCallback((token) => {
    _setAccessToken(token);
    if (token) {
      localStorage.setItem('access_token', token);
    } else {
      localStorage.removeItem('access_token');
    }
  }, []);

  const clearAuth = useCallback(() => {
    setUser(null);
    updateToken(null);
    localStorage.removeItem('user'); // Scrub the profile on logout
  }, [updateToken]);

  // ─── The Magic Cache Bridge ──────────────────────
  useEffect(() => {
    const restoreSession = () => {
      try {
        // Look for the wristband AND the profile in your browser's safe
        const token = localStorage.getItem('access_token');
        const cachedUser = localStorage.getItem('user');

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

  const logout = useCallback(() => {
    clearAuth();
    window.location.href = '/login'; 
  }, [clearAuth]);

  const value = { user, accessToken, isAuthenticated, isLoading, error, setError, logout };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
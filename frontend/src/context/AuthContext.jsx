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

  // 🚨 NEW: The Google Login Function
  const googleLogin = useCallback(async (credentialResponse) => {
    try {
      // Send the Google token to our Python backend
      const response = await fetch("http://127.0.0.1:8000/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: credentialResponse.credential }),
      });

      if (!response.ok) {
        throw new Error("Failed to authenticate with backend");
      }

      const data = await response.json();
      
      // Save the token and user using your exact cache bridge setup
      updateToken(data.access_token);
      setUser(data.user);
      localStorage.setItem('user', JSON.stringify(data.user));
      
      // Navigate to the home page
      window.location.href = "/";
    } catch (err) {
      console.error("Google Login Error:", err);
      setError("Failed to sign in with Google.");
    }
  }, [updateToken]);

  const logout = useCallback(() => {
    clearAuth();
    window.location.href = '/login'; 
  }, [clearAuth]);

  // 🚨 ADDED: Exposing googleLogin and setUser to the rest of the app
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
    googleLogin 
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
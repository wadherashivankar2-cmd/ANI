/**
 * ──────────────────────────────────────────────
 * React Entry Point
 * ──────────────────────────────────────────────
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { persistQueryClient } from '@tanstack/react-query-persist-client';
import { createSyncStoragePersister } from '@tanstack/query-sync-storage-persister';

import App from './App';
import { AuthProvider } from './context/AuthContext';
import './index.css';

// 🚨 NEW: Import the Google Provider
import { GoogleOAuthProvider } from '@react-oauth/google';

// -----------------------------------
// TANSTACK QUERY CLIENT
// -----------------------------------
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 24*60*60 * 1000, // 1 day - data is fresh for 1 day
      gcTime: 24 * 60 * 60 * 1000, // 1 day - cache stays in memory for 1 day
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnMount: true, // true means: only refetch when data is stale (false means NEVER refetch on mount)
      refetchOnReconnect: false,
    },
  },
});
// -----------------------------------
// PERSIST QUERY CLIENT TO LOCALSTORAGE
// -----------------------------------
const localStoragePersister = createSyncStoragePersister({
  storage: window.localStorage,
  key: 'tanstack-query-cache',
});
 
persistQueryClient({
  queryClient,
  persister: localStoragePersister,
  maxAge: 24 * 60 * 60 * 1000, // 7 days
});

// -----------------------------------
// ROOT RENDER
// -----------------------------------
const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
//console.log("🔍 [main.jsx] Loaded Google Client ID from environment:", googleClientId);

ReactDOM.createRoot(
  document.getElementById('root')
).render(
  <React.StrictMode>
    {/* 🚨 NEW: Wrap the app with your exact Client ID */}
    <GoogleOAuthProvider clientId={googleClientId}>
      
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AuthProvider>
            <App />
          </AuthProvider>
        </BrowserRouter>
      </QueryClientProvider>

    </GoogleOAuthProvider>
  </React.StrictMode>
);
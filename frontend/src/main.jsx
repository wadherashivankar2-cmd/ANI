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
      gcTime: 7 * 24 * 60 * 60 * 1000, // 7 days - cache stays in memory for 7 days
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnMount: false, // Only refetch when data is stale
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
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
});

// -----------------------------------
// ROOT RENDER
// -----------------------------------
ReactDOM.createRoot(
  document.getElementById('root')
).render(
  <React.StrictMode>
    {/* 🚨 NEW: Wrap the app with your exact Client ID */}
    <GoogleOAuthProvider clientId="701571050073-f4671d78opqg9iuu920m416rdm6mria8.apps.googleusercontent.com">
      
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
/**
 * ──────────────────────────────────────────────
 * React Entry Point
 * ──────────────────────────────────────────────
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import App from './App';
import { AuthProvider } from './context/AuthContext';
import './index.css';

// 🚨 NEW: Import the Google Provider
import { GoogleOAuthProvider } from '@react-oauth/google';

// -----------------------------------
// TANSTACK QUERY CLIENT
// -----------------------------------
const queryClient = new QueryClient();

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
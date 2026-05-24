/**
 * ──────────────────────────────────────────────
 * React Entry Point
 * ──────────────────────────────────────────────
 */

import React from 'react';

import ReactDOM from 'react-dom/client';

import { BrowserRouter }
from 'react-router-dom';

import {
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';

import App from './App';

import { AuthProvider }
from './context/AuthContext';

import './index.css';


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

    <QueryClientProvider
      client={queryClient}
    >

      <BrowserRouter>

        <AuthProvider>

          <App />

        </AuthProvider>

      </BrowserRouter>

    </QueryClientProvider>

  </React.StrictMode>
);
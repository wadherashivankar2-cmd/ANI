import { Routes, Route, Navigate } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';

// 🚨 NEW: Import the Toaster
import { Toaster } from 'react-hot-toast';

// Updated paths to match your folder structure
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';

// 1. IMPORT THE MISSING DOORS
import Home from './pages/Home';
import SearchPage from './pages/SearchPage';
import AnimeDetailsPage from './pages/AnimeDetailsPage';
// 🚨 NEW: Import your Vault!
import WatchlistPage from './pages/WatchlistPage';

// 🟢 GUEST PIPELINE IMPORTS (FIXED: Added explicit .jsx extensions)
import GuestOnboarding from './pages/GuestOnboarding.jsx';
import GuestDashboard from './pages/GuestDashboard.jsx';

function App() {
  // Your real Google Client ID is securely in place:
  const googleClientId = "701571050073-os7f1m7at5e3igssmcu53trpfckmf95p.apps.googleusercontent.com";

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      {/* THE CINEMATIC CHARACTER SHOWCASE */}
      <div
        className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-cover bg-center bg-no-repeat"
        style={{
          // Looks directly in your frontend/public folder for epic-bg.jpg
          backgroundImage: "url('/epic-bg.jpg')"
        }}
      >
        {/* CINEMATIC VIGNETTE OVERLAY */}
        <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-[#060b14]/50 to-[#02050a]/90 backdrop-blur-[2px]"></div>

        {/* 🚨 NEW: The Toaster machine! Hovering cleanly over the background */}
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: '#1f2937', // Dark gray matching your theme
              color: '#fff',
              borderRadius: '10px',
              border: '1px solid #374151'
            }
          }}
        />

        <div className="w-full z-10 flex justify-center">
          <Routes>
            {/* Auth Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/dashboard" element={<Dashboard />} />

            {/* 2. WIRE UP THE MISSING PAGES */}
            <Route path="/" element={<Home />} />
            <Route path="/search" element={<SearchPage />} />

            {/* 🚨 NEW: THE VAULT DOOR */}
            <Route path="/watchlist" element={<WatchlistPage />} />

            {/* 🟢 GUEST ONBOARDING & COLD-DASHBOARD LANES */}
            <Route path="/guest/onboarding" element={<GuestOnboarding />} />
            <Route path="/guest/dashboard" element={<GuestDashboard />} />

            {/* The Anime Details page requires an ID variable in the URL to know which show to load */}
            <Route path="/anime/:id" element={<AnimeDetailsPage />} />

            {/* Catch-all: kicks unauthorized users to login */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </div>
      </div>
    </GoogleOAuthProvider>
  );
}

export default App;
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';

// 🚨 NEW: Import the Toaster
import { Toaster } from 'react-hot-toast';

// Updated paths to match your folder structure
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';

// 1. IMPORT THE MISSING DOORS
import SearchPage from './pages/SearchPage';
import AnimeDetailsPage from './pages/AnimeDetailsPage';
// 🚨 NEW: Import your Vault!
import WatchlistPage from './pages/WatchlistPage';
import InteractiveHome from './pages/InteractiveHome.jsx'

// New recommendation pages
import RecommendationsPage from './pages/RecommendationsPage';
import ForgedPage from './pages/ForgedPage';
import AlchemistPage from './pages/AlchemistPage';

// 🟢 GUEST PIPELINE IMPORTS (FIXED: Added explicit .jsx extensions)
import GuestOnboarding from './pages/GuestOnboarding.jsx';

import GuestAnimeSelection from './pages/GuestAnimeSelection.jsx';
import Navbar from './components/Navbar';
import AboutUs from './pages/AboutUs.jsx';
import Footer from './components/Footer.jsx';

function App() {
  // Your real Google Client ID is securely in place from environment variables:
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  console.log("🔍 [App.jsx] Loaded Google Client ID from environment:", googleClientId);
  const location = useLocation();

  // Hide the navigation bar on landing / onboarding / auth routes
  const hideNavbarRoutes = ['/login', '/signup', '/guest/onboarding', '/'];
  const shouldShowNavbar = !hideNavbarRoutes.includes(location.pathname);

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <div className="min-h-screen w-full flex flex-col relative overflow-x-hidden bg-[#030712] text-white">
        
        {/* Glow Spheres */}
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-cyan-500/5 rounded-full blur-[130px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-500/5 rounded-full blur-[130px] pointer-events-none" />
        
        {/* Elegant Dot Grid Overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.012)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.012)_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />

        {/* Conditionally Render the Navigation Bar */}
        {shouldShowNavbar && <Navbar />}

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

        <div className={`w-full flex-grow flex items-center justify-center p-4 z-10 ${shouldShowNavbar ? 'md:pl-64 pt-20 md:pt-6' : ''}`}>
          <Routes>
            {/* Auth Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/vault" element={<Dashboard />} />

            <Route path="/search" element={<SearchPage />} />

            {/* 2. WIRE UP THE MISSING PAGES */}

            <Route path="/" element={<InteractiveHome />} />

            {/* New recommendation pages */}
            <Route path="/recommendations" element={<RecommendationsPage />} />
            <Route path="/forged" element={<ForgedPage />} />
            <Route path="/alchemist-choice" element={<AlchemistPage />} />

            {/* 🚨 NEW: THE VAULT DOOR */}
            <Route path="/watchlist" element={<WatchlistPage />} />

            {/* About Page */}
            <Route path="/about" element={<AboutUs />} />

            {/* 🟢 GUEST ONBOARDING & COLD-DASHBOARD LANES */}
            <Route path="/guest/onboarding" element={<GuestOnboarding />} />
            <Route path="/guest/dashboard" element={<Dashboard />} />
            <Route path="/guest/anime-selection" element={<GuestAnimeSelection />} />

            {/* The Anime Details page requires an ID variable in the URL to know which show to load */}
            <Route path="/anime/:id" element={<AnimeDetailsPage />} />

            {/* Catch-all: kicks unauthorized users to login */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </div>
        <Footer />
      </div>
    </GoogleOAuthProvider>
  );
}

export default App;





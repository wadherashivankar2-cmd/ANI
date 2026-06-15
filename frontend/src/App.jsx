import { Suspense, lazy } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { useAuth } from './context/AuthContext';

// 🚨 NEW: Import the Toaster
import { Toaster } from 'react-hot-toast';

import Navbar from './components/Navbar';
import Footer from './components/Footer.jsx';
import ProtectedRoute from './components/ProtectedRoute';
import OnboardingRoute from './components/OnboardingRoute';
// Lazy Loaded Pages to reduce initial bundle size and decrease load times!
const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const SearchPage = lazy(() => import('./pages/SearchPage'));
const AnimeDetailsPage = lazy(() => import('./pages/AnimeDetailsPage'));
const WatchlistPage = lazy(() => import('./pages/WatchlistPage'));
const InteractiveHome = lazy(() => import('./pages/InteractiveHome.jsx'));
const RecommendationsPage = lazy(() => import('./pages/RecommendationsPage'));
const ForgedPage = lazy(() => import('./pages/ForgedPage'));
const AlchemistPage = lazy(() => import('./pages/AlchemistPage'));
const GuestOnboarding = lazy(() => import('./pages/GuestOnboarding.jsx'));
const GuestAnimeSelection = lazy(() => import('./pages/GuestAnimeSelection.jsx'));
const AboutUs = lazy(() => import('./pages/AboutUs.jsx'));

// A sleek fallback to prevent "blank screens"
const PageLoader = () => (
  <div className="w-full h-[60vh] flex flex-col items-center justify-center gap-4 animate-fade-in">
    <div className="w-12 h-12 border-4 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin"></div>
    <span className="text-cyan-500 font-semibold tracking-wider">Loading...</span>
  </div>
);

function App() {
  const { isAuthenticated } = useAuth();
  // Your real Google Client ID is securely in place from environment variables:
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  //console.log("🔍 [App.jsx] Loaded Google Client ID from environment:", googleClientId);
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

        <div className={`w-full flex-grow flex items-center justify-center p-4 sm:p-6 z-10 ${shouldShowNavbar ? 'md:pl-64 pt-20 md:pt-6' : ''}`}>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Auth Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/vault" element={<ProtectedRoute><WatchlistPage /></ProtectedRoute>} />

              <Route path="/search" element={<ProtectedRoute><SearchPage /></ProtectedRoute>} />

              {/* 2. WIRE UP THE MISSING PAGES */}
              <Route path="/" element={<InteractiveHome />} />

              {/* New recommendation pages */}
              <Route path="/recommendations" element={<ProtectedRoute><RecommendationsPage /></ProtectedRoute>} />
              <Route path="/forged" element={<ProtectedRoute><ForgedPage /></ProtectedRoute>} />
              <Route path="/alchemist-choice" element={<ProtectedRoute><AlchemistPage /></ProtectedRoute>} />

              {/* About Page */}
              <Route path="/about" element={<ProtectedRoute><AboutUs /></ProtectedRoute>} />

              {/* 🟢 GUEST ONBOARDING & COLD-DASHBOARD LANES */}
              <Route path="/guest/onboarding" element={<OnboardingRoute><GuestOnboarding /></OnboardingRoute>} />
              <Route path="/guest/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/guest/anime-selection" element={<OnboardingRoute><GuestAnimeSelection /></OnboardingRoute>} />

              {/* The Anime Details page requires an ID variable in the URL to know which show to load */}
              <Route path="/anime/:id" element={<AnimeDetailsPage />} />

              {/* Catch-all: kicks unauthorized users to login */}
              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          </Suspense>
        </div>
        <Footer />
      </div>
    </GoogleOAuthProvider>
  );
}

export default App;





import { Suspense, lazy } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { useAuth } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/Navbar';
import Footer from './components/Footer.jsx';
import ProtectedRoute from './components/ProtectedRoute';
import OnboardingRoute from './components/OnboardingRoute';

// Lazy Loaded Pages
const Login                = lazy(() => import('./pages/Login'));
const Signup               = lazy(() => import('./pages/Signup'));
const Dashboard            = lazy(() => import('./pages/Dashboard'));
const SearchPage           = lazy(() => import('./pages/SearchPage'));
const AnimeDetailsPage     = lazy(() => import('./pages/AnimeDetailsPage'));
const WatchlistPage        = lazy(() => import('./pages/WatchlistPage'));
const InteractiveHome      = lazy(() => import('./pages/InteractiveHome.jsx'));
const RecommendationsPage  = lazy(() => import('./pages/RecommendationsPage'));
const ForgedPage           = lazy(() => import('./pages/ForgedPage'));
const AlchemistPage        = lazy(() => import('./pages/AlchemistPage'));
const GuestOnboarding      = lazy(() => import('./pages/GuestOnboarding.jsx'));
const GuestAnimeSelection  = lazy(() => import('./pages/GuestAnimeSelection.jsx'));
const AboutUs              = lazy(() => import('./pages/AboutUs.jsx'));

/* ── Premium Page Loader ─────────────────────────────────────────── */
const PageLoader = () => (
  <div className="w-full h-[60vh] flex flex-col items-center justify-center gap-5 animate-fade-in">
    {/* Animated logo mark */}
    <div className="relative w-14 h-14">
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-brand-600 to-accent-500 animate-glow-pulse" />
      <div className="absolute inset-[2px] rounded-[14px] bg-surface-950 flex items-center justify-center">
        <svg className="w-6 h-6 text-brand-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round"
            d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
      </div>
      {/* Spinning ring */}
      <div className="absolute inset-0 rounded-2xl border-2 border-transparent border-t-brand-500 animate-spin" />
    </div>

    {/* Skeleton bars */}
    <div className="flex flex-col items-center gap-2 w-48">
      <div className="h-2 w-full skeleton-base rounded-full" />
      <div className="h-2 w-3/4 skeleton-base rounded-full" />
    </div>

    <span className="text-xs font-semibold tracking-[0.2em] text-white/25 uppercase">Loading</span>
  </div>
);

function App() {
  const { isAuthenticated } = useAuth();
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const location = useLocation();

  const hideNavbarRoutes = ['/login', '/signup', '/guest/onboarding', '/'];
  const shouldShowNavbar = !hideNavbarRoutes.includes(location.pathname);

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <div className="min-h-screen w-full flex flex-col relative overflow-x-hidden" style={{ backgroundColor: '#04040f', color: 'white' }}>

        {/* ── Deep Space Background ── */}
        {/* Ambient glow orbs */}
        <div className="fixed top-[-15%] left-[-10%] w-[55%] h-[55%] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.07) 0%, transparent 70%)', filter: 'blur(60px)' }} />
        <div className="fixed bottom-[-15%] right-[-10%] w-[55%] h-[55%] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.05) 0%, transparent 70%)', filter: 'blur(60px)' }} />
        <div className="fixed top-[40%] right-[20%] w-[30%] h-[30%] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.05) 0%, transparent 70%)', filter: 'blur(80px)' }} />

        {/* Dot grid overlay */}
        <div className="fixed inset-0 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.05) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }} />

        {/* Navbar */}
        {shouldShowNavbar && <Navbar />}

        {/* Toast Notifications */}
        <Toaster
          position="bottom-right"
          gutter={12}
          toastOptions={{
            duration: 3500,
            style: {
              background: 'rgba(12, 12, 28, 0.95)',
              color: '#fff',
              borderRadius: '14px',
              border: '1px solid rgba(124, 58, 237, 0.25)',
              backdropFilter: 'blur(20px)',
              fontSize: '13px',
              fontWeight: '500',
              padding: '12px 16px',
              boxShadow: '0 8px 32px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.04)',
            },
            success: {
              iconTheme: { primary: '#10b981', secondary: '#04040f' },
            },
            error: {
              iconTheme: { primary: '#ef4444', secondary: '#04040f' },
            },
          }}
        />

        {/* Main Content */}
        <div className={`w-full flex-grow flex items-center justify-center p-4 sm:p-6 z-10 ${shouldShowNavbar ? 'md:pl-64 pt-20 md:pt-6' : ''}`}>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Auth Routes */}
              <Route path="/login"    element={<Login />} />
              <Route path="/signup"   element={<Signup />} />

              {/* Protected App Routes */}
              <Route path="/dashboard"        element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/vault"            element={<ProtectedRoute><WatchlistPage /></ProtectedRoute>} />
              <Route path="/search"           element={<ProtectedRoute><SearchPage /></ProtectedRoute>} />
              <Route path="/recommendations"  element={<ProtectedRoute><RecommendationsPage /></ProtectedRoute>} />
              <Route path="/forged"           element={<ProtectedRoute><ForgedPage /></ProtectedRoute>} />
              <Route path="/alchemist-choice" element={<ProtectedRoute><AlchemistPage /></ProtectedRoute>} />
              <Route path="/about"            element={<ProtectedRoute><AboutUs /></ProtectedRoute>} />

              {/* Home / Landing */}
              <Route path="/" element={<InteractiveHome />} />

              {/* Guest Onboarding */}
              <Route path="/guest/onboarding"     element={<OnboardingRoute><GuestOnboarding /></OnboardingRoute>} />
              <Route path="/guest/dashboard"      element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/guest/anime-selection" element={<OnboardingRoute><GuestAnimeSelection /></OnboardingRoute>} />

              {/* Anime Detail */}
              <Route path="/anime/:id" element={<AnimeDetailsPage />} />

              {/* Catch-all */}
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

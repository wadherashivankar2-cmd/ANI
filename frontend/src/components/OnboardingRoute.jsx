import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useColdStartPreferences } from '../hooks/useColdStartPreferences';

const PageLoader = () => (
  <div className="w-full h-[60vh] flex flex-col items-center justify-center gap-4 animate-fade-in">
    <div className="w-12 h-12 border-4 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin"></div>
    <span className="text-cyan-500 font-semibold tracking-wider">Loading...</span>
  </div>
);

export default function OnboardingRoute({ children }) {
  const { isAuthenticated, user, isLoading: authLoading } = useAuth();
  const { data: preferences, isLoading: prefLoading } = useColdStartPreferences();
  const location = useLocation();

  // Wait for auth to resolve before making any routing decisions
  if (authLoading) {
    return <PageLoader />;
  }

  // Guest routes require authentication (unauthenticated visitors)
  if (location.pathname.startsWith('/guest/') && !isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // ─── 1. Registered (non-guest) authenticated user ───────────────────
  if (isAuthenticated && !user?.is_guest) {
    // Wait for preferences to load before making onboarding decisions
    if (prefLoading) {
      return <PageLoader />;
    }

    const hasGenres =
      (preferences?.genres && preferences.genres.length > 0) ||
      JSON.parse(localStorage.getItem('guest_genres') || '[]').length > 0;
    const hasAnimes = preferences?.animes && preferences.animes.length > 0;

    // ✅ Fully onboarded — both genres & anime are set
    if (hasGenres && hasAnimes) {
      if (location.pathname.startsWith('/guest/')) {
        // Prevent re-onboarding: send back to app
        return <Navigate to="/dashboard" replace />;
      }
      return children;
    }

    // 🚫 No genres yet — must complete genre step first
    if (!hasGenres) {
      if (location.pathname !== '/guest/onboarding') {
        // Redirect to onboarding (including from /dashboard)
        return <Navigate to="/guest/onboarding" replace />;
      }
      // They're already on /guest/onboarding — let them in
      return children;
    }

    // 🎭 Has genres but no anime picks yet
    if (hasGenres && !hasAnimes) {
      if (location.pathname === '/guest/onboarding') {
        // Skip past genre step since it's already done
        return <Navigate to="/guest/anime-selection" replace />;
      }
      // Allow /guest/anime-selection or any other route
      return children;
    }
  }

  // ─── 2. Guest user ───────────────────────────────────────────────────
  if (isAuthenticated && user?.is_guest) {
    const hasCompletedOnboarding = localStorage.getItem('guest_selected_anime') !== null;
    const hasGenres = localStorage.getItem('guest_genres') !== null;

    // ✅ HIGHEST PRIORITY: fully completed onboarding.
    // Check this BEFORE hasGenres — otherwise manually deleting guest_genres
    // from DevTools causes an infinite loop between /dashboard ↔ /guest/onboarding.
    if (hasCompletedOnboarding) {
      if (location.pathname.startsWith('/guest/')) {
        // Kick them out of guest routes back to the app
        return <Navigate to="/dashboard" replace />;
      }
      // On /dashboard or any app route — let them through
      return children;
    }

    // No genres picked yet — force to onboarding (unless already there)
    if (!hasGenres && location.pathname !== '/guest/onboarding') {
      return <Navigate to="/guest/onboarding" replace />;
    }

    // Has genres, hasn't picked anime — skip genre step
    if (hasGenres && location.pathname === '/guest/onboarding') {
      return <Navigate to="/guest/anime-selection" replace />;
    }
  }

  // ─── 3. Guard: block direct access to anime-selection without genres ─
  if (location.pathname === '/guest/anime-selection') {
    const genres =
      isAuthenticated && !user?.is_guest
        ? preferences?.genres && preferences.genres.length > 0
          ? preferences.genres
          : JSON.parse(localStorage.getItem('guest_genres') || '[]')
        : JSON.parse(localStorage.getItem('guest_genres') || '[]');

    if (genres.length === 0) {
      return <Navigate to="/guest/onboarding" replace />;
    }
  }

  return children;
}

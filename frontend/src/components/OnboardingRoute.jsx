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

  if (authLoading) {
    return <PageLoader />;
  }

  // 1. If authenticated as a registered user (non-guest)
  if (isAuthenticated && !user?.is_guest) {
    if (prefLoading) {
      return <PageLoader />;
    }

    const hasGenres = (preferences?.genres && preferences.genres.length > 0) || JSON.parse(localStorage.getItem('guest_genres') || '[]').length > 0;
    const hasAnimes = preferences?.animes && preferences.animes.length > 0;

    // If fully onboarding (both genres and anime configured), prevent re-onboarding
    if (hasGenres && hasAnimes) {
      return <Navigate to="/dashboard" replace />;
    }

    // If they selected genres but not anime, redirect them from onboarding to anime-selection
    if (hasGenres && !hasAnimes && location.pathname === '/guest/onboarding') {
      return <Navigate to="/guest/anime-selection" replace />;
    }
  }

  // 2. If exploring as a guest
  if (isAuthenticated && user?.is_guest) {
    const hasCompletedOnboarding = localStorage.getItem('guest_selected_anime') !== null;
    const hasGenres = localStorage.getItem('guest_genres') !== null;

    if (hasCompletedOnboarding) {
      return <Navigate to="/dashboard" replace />;
    }

    if (hasGenres && !hasCompletedOnboarding && location.pathname === '/guest/onboarding') {
      return <Navigate to="/guest/anime-selection" replace />;
    }
  }

  // 3. Prevent accessing anime selection directly if genres have not been chosen
  if (location.pathname === '/guest/anime-selection') {
    const genres = (isAuthenticated && !user?.is_guest)
      ? (preferences?.genres && preferences.genres.length > 0 ? preferences.genres : JSON.parse(localStorage.getItem('guest_genres') || '[]'))
      : JSON.parse(localStorage.getItem('guest_genres') || '[]');

    if (genres.length === 0) {
      return <Navigate to="/guest/onboarding" replace />;
    }
  }

  return children;
}

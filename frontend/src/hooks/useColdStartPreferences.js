import { useQuery } from '@tanstack/react-query';
import { getColdStartPreferences } from '../services/coldStartService';
import { useAuth } from '../context/AuthContext';

/**
 * Fetch cold start preferences for authenticated users.
 * For guest users, returns data from localStorage.
 * Uses TanStack Query for caching and automatic refetching.
 */
export const useColdStartPreferences = () => {
  const { isAuthenticated, user } = useAuth();

  return useQuery({
    queryKey: ['coldStartPreferences', user?.id],
    queryFn: async () => {
      if (!isAuthenticated || user?.is_guest) {
        // For guest users, return data from localStorage
        return {
          genres: JSON.parse(localStorage.getItem('guest_genres') || '[]'),
          animes: JSON.parse(localStorage.getItem('guest_selected_anime') || '[]'),
        };
      }
      // For authenticated users, fetch from API
      return await getColdStartPreferences();
    },
    enabled: true, // Always enabled to handle both auth and guest cases
    staleTime: (isAuthenticated && !user?.is_guest) ? 5 * 60 * 1000 : 0, // 5 minutes for auth users, 0 for guests to always reflect localStorage changes
    cacheTime: (isAuthenticated && !user?.is_guest) ? 10 * 60 * 1000 : 0, // 10 minutes cache time for auth, 0 for guests
    retry: 1, // Retry once on failure
    refetchOnWindowFocus: false, // Don't refetch on window focus for preferences
  });
};

export default useColdStartPreferences;

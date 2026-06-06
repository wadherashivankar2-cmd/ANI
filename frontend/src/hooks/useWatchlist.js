import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

/**
 * Fetch the watchlist for the authenticated user.
 * Automatically enabled only when the user is logged in.
 */
export const useWatchlist = () => {
  const { user, isAuthenticated } = useAuth();

  return useQuery({
    queryKey: ['watchlist', user?.id],
    queryFn: async () => {
      if (!user?.id || user.is_guest) return [];
      const response = await api.get(`/api/watchlist/${user.id}`);
      const data = response.data;
      return Array.isArray(data) ? data : data.items || data.results || [];
    },
    enabled: !!user?.id && !user.is_guest && isAuthenticated,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export default useWatchlist;

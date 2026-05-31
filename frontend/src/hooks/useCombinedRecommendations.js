import { useQuery } from '@tanstack/react-query';
import { getRecommendations } from '../services/recommendationService';
import { useAuth } from '../context/AuthContext';

/**
 * Fetch combined recommendations based on an array of anime objects.
 * Each anime should have a uid or id property.
 * Returns a TanStack query result that caches the combined list.
 */
export const useCombinedRecommendations = (animeList) => {
  const { user } = useAuth();

  // Derive a stable key from the list of ids
  const ids = (animeList || [])
    .map((a) => a.uid || a.id)
    .filter(Boolean)
    .sort();

  return useQuery({
    queryKey: ['combinedRecommendations', user?.id, ids.join(',')],
    queryFn: async () => {
      const allRecs = [];
      const seen = new Set();
      for (const id of ids) {
        try {
          const recs = await getRecommendations(id, 10);
          for (const rec of recs) {
            if (!seen.has(rec.uid)) {
              seen.add(rec.uid);
              allRecs.push(rec);
            }
          }
        } catch (e) {
          console.error('Failed to fetch recommendations for id', id, e);
        }
      }
      return allRecs;
    },
    // Only run when there are ids
    enabled: ids.length > 0,
    // Cache for a day similar to other queries
    staleTime: 24 * 60 * 60 * 1000,
  });
};

export default useCombinedRecommendations;

import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { useColdStartPreferences } from './useColdStartPreferences';
import { useForgedList } from './useForgedList';
import { getRecommendations } from '../services/recommendationService';
import api from '../services/api';

// Helper function to get random items from an array
const getRandomItems = (arr, count = 2) => {
    if (!arr?.length) return [];
    return [...arr].sort(() => Math.random() - 0.5).slice(0, count);
};

export function useRecommendations() {
    const { user, isAuthenticated } = useAuth();
    
    // For guest users, read preferences synchronously from localStorage to ensure query is enabled immediately on mount.
    const isActuallyGuest = !isAuthenticated || user?.is_guest;
    const guestGenres = isActuallyGuest ? JSON.parse(localStorage.getItem('guest_genres') || '[]') : [];
    const guestAnimes = isActuallyGuest ? JSON.parse(localStorage.getItem('guest_selected_anime') || '[]') : [];

    const { data: preferences, isLoading: loadingPreferences } = useColdStartPreferences();
    
    const genres = (isAuthenticated && !user?.is_guest) ? (preferences?.genres || []) : guestGenres;
    const userAnimes = (isAuthenticated && !user?.is_guest) ? (preferences?.animes || []) : guestAnimes;
    
    const { data: forgedList } = useForgedList(genres);

    // Query for latest watchlist (authenticated users only)
    const { data: latestWatchlist = [], isLoading: loadingLatestWatchlist } = useQuery({
        queryKey: ['watchlist', user?.id, 'latest'],
        queryFn: async () => {
            if (!user?.id || user.is_guest) return [];
            try {
                const res = await api.get(`/api/watchlist/${user.id}/latest`);
                return res.data || [];
            } catch (err) {
                console.error("Failed to load latest watchlist", err);
                return [];
            }
        },
        enabled: !!user?.id && !user.is_guest && isAuthenticated,
    });

    const genresKey = Array.isArray(genres) ? [...genres].sort().join(',') : '';
    const userAnimesKey = Array.isArray(userAnimes) ? userAnimes.map(a => a.uid || a.id).sort().join(',') : '';
    const watchlistKey = Array.isArray(latestWatchlist) ? latestWatchlist.map(w => w.anime_id || w.uid || w.id).sort().join(',') : '';

    // Main recommendations query
    const {
        data: recommendations = [],
        isLoading: loadingRecommendations,
        refetch: refetchRecommendations,
    } = useQuery({
        queryKey: ['recommendations', user?.id, genresKey, userAnimesKey, watchlistKey],
        queryFn: async () => {
            // Select seed animes based on watchlist availability or preferences fallback
            let seedAnimes = [];
            if (isAuthenticated && latestWatchlist && latestWatchlist.length >= 2) {
                const chosenItems = getRandomItems(latestWatchlist, 2);
                seedAnimes = chosenItems.map(item => ({
                    ...item,
                    uid: item.anime_id,
                    id: item.anime_id
                }));
            } else {
                seedAnimes = userAnimes && userAnimes.length > 0
                    ? getRandomItems(userAnimes, 2)
                    : getRandomItems(forgedList, 2);
            }

            if (!seedAnimes.length) return [];

            // Fetch recommendations for each seed anime
            let allRecs = [];
            const seen = new Set();

            const fetchRecsForSeeds = async (seeds) => {
                const recsList = [];
                for (const anime of seeds) {
                    const animeId = anime.uid || anime.id;
                    if (!animeId) continue;

                    try {
                        // Request 10 from each of the 2 seed animes to get 20 total
                        const recs = await getRecommendations(animeId, 10);
                        for (const rec of recs) {
                            const recId = rec.uid || rec.id;
                            if (recId && !seen.has(recId)) {
                                seen.add(recId);
                                recsList.push(rec);
                            }
                        }
                    } catch (error) {
                        console.error('Failed to get recommendations:', error);
                    }
                }
                return recsList;
            };

            allRecs = await fetchRecsForSeeds(seedAnimes);

            // If we got 0 recommendations using userAnimes, fall back to forgedList
            if (allRecs.length === 0 && userAnimes.length > 0 && forgedList?.length > 0) {
                seedAnimes = getRandomItems(forgedList, 2);
                allRecs = await fetchRecsForSeeds(seedAnimes);
            }

            // Cache in localStorage if guest user
            if (!isAuthenticated && allRecs.length > 0) {
                localStorage.setItem('guest_recommendations', JSON.stringify(allRecs));
                localStorage.setItem('guest_recommendations_timestamp', Date.now().toString());
            }

            return allRecs;
        },
        staleTime: 24*60*60* 1000, // 6 seconds for testing (change back to 24*60*60*1000 / 1 day as needed)
        refetchOnWindowFocus: false,
        refetchOnMount: true, // Crucial: forces refetch on page refresh if the data is stale
        enabled: isAuthenticated
            ? !loadingLatestWatchlist && (latestWatchlist.length >= 2 || (genres.length > 0 && (userAnimes.length > 0 || forgedList?.length > 0)))
            : (genres.length > 0 && (userAnimes.length > 0 || forgedList?.length > 0)),
        initialData: () => {
            if (!isAuthenticated) {
                const cachedRecs = localStorage.getItem('guest_recommendations');
                if (cachedRecs) {
                    try {
                        const parsed = JSON.parse(cachedRecs);
                        if (Array.isArray(parsed) && parsed.length > 0) {
                            return parsed;
                        }
                    } catch (e) {
                        console.error('Failed to parse guest_recommendations in initialData', e);
                    }
                }
            }
            return undefined;
        },
        initialDataUpdatedAt: () => {
            if (!isAuthenticated) {
                const cachedRecs = localStorage.getItem('guest_recommendations');
                if (cachedRecs) {
                    try {
                        const parsed = JSON.parse(cachedRecs);
                       if (Array.isArray(parsed) && parsed.length > 0) {
                            const timestamp = localStorage.getItem('guest_recommendations_timestamp');
                            return timestamp ? parseInt(timestamp, 10) : 0;
                        }
                    } catch (e) {
                        console.error('Failed to parse guest_recommendations in initialDataUpdatedAt', e);
                    }
                }
            }
            return undefined;
        },
    });

    return {
        recommendations,
        isLoading: isAuthenticated ? (loadingRecommendations || loadingPreferences) : loadingRecommendations,
        refetch: refetchRecommendations,
    };
}

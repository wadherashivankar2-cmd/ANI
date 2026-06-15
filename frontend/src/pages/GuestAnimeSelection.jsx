import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { autocompleteSearch, fullSearch } from '../services/searchService';
import { getRecommendations } from '../services/recommendationService';
import { useUpdateColdStartPreferences } from '../hooks/useColdStartMutations';
import useDebounce from '../hooks/useDebounce';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useQueryClient } from '@tanstack/react-query';
import AnimeGrid from '../components/AnimeGrid';

export default function GuestAnimeSelection() {
  // -----------------------------------
  // STATE
  // -----------------------------------
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  
  // Selected anime (max 2)
  const [selectedAnime, setSelectedAnime] = useState([]);
  
  // Loading state for recommendations
  const [loadingRecommendations, setLoadingRecommendations] = useState(false);
  
  const LIMIT = 12; // Standardized to 12 (multiple of 4 grid cols)
  const navigate = useNavigate();
  const { isAuthenticated, user, guestLogin } = useAuth();
  const updateColdStartPreferences = useUpdateColdStartPreferences();
  const queryClient = useQueryClient();

  // -----------------------------------
  // DEBOUNCE
  // -----------------------------------
  const debouncedQuery = useDebounce(query, 300);

  // -----------------------------------
  // AUTOCOMPLETE
  // -----------------------------------
  useEffect(() => {
    const fetchAutocomplete = async () => {
      if (!debouncedQuery.trim()) {
        setSuggestions([]);
        return;
      }

      try {
        const data = await autocompleteSearch(debouncedQuery);

        const resultsArray = Array.isArray(data) ? data : data.results || [];
        setSuggestions(resultsArray);

      } catch (error) {
      }
    };

    fetchAutocomplete();
  }, [debouncedQuery]);

  // -----------------------------------
  // FULL SEARCH
  // -----------------------------------
  const handleSearch = async (newPage = 1, searchQuery = query) => {
    if (!searchQuery.trim()) return;

    try {
      setLoading(true);
      setHasSearched(true);

      const data = await fullSearch(searchQuery, newPage, LIMIT);
      
      const finalResults = Array.isArray(data) ? data : data.results || [];
      const finalTotal = data.total || finalResults.length;
      const finalPage = data.page || newPage;

      setSearchResults(finalResults);
      setTotal(finalTotal);
      setPage(finalPage);
      setSuggestions([]); // remove autocomplete after search

    } catch (error) {
      toast.error('Failed to search anime');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSearch(1);
    }
  };

  // -----------------------------------
  // SELECTION LOGIC
  // -----------------------------------
  const handleSelectAnime = (anime) => {
    // Check if already selected
    if (selectedAnime.some(selected => selected.uid === anime.uid)) {
      toast.error('This anime is already selected');
      return;
    }

    // Check if max 2 reached
    if (selectedAnime.length >= 2) {
      toast.error('You can only select exactly 2 anime');
      return;
    }

    setSelectedAnime([...selectedAnime, anime]);
    toast.success(`Selected: ${anime.title}`);
  };

  const handleRemoveAnime = (animeUid) => {
    setSelectedAnime(selectedAnime.filter(anime => anime.uid !== animeUid));
  };

  // -----------------------------------
  // CONTINUE TO RECOMMENDATIONS
  // -----------------------------------
  const handleContinue = async () => {
    if (selectedAnime.length !== 2) {
      toast.error('Please select exactly 2 anime to continue');
      return;
    }

    try {
      setLoadingRecommendations(true);
      toast.loading('Generating personalized recommendations...', { id: 'rec-loading' });

      // If user is not authenticated, perform guest login first
      let activeUser = user;
      let activeIsAuthenticated = isAuthenticated;
      if (!activeIsAuthenticated) {
        const success = await guestLogin();
        if (!success) {
          throw new Error('Failed to start guest session');
        }
        activeIsAuthenticated = true;
        activeUser = { username: 'Guest', is_guest: true };
      }

      // Only save to DB if user is authenticated and is NOT a guest
      if (activeIsAuthenticated && !activeUser?.is_guest) {
        try {
          // Get current genres from localStorage (saved during onboarding)
          const genres = JSON.parse(localStorage.getItem('guest_genres') || '[]');
          await updateColdStartPreferences.mutateAsync({ genres, animes: selectedAnime });
          toast.success('Preferences saved to your profile!');
        } catch (error) {
          console.error('Failed to save anime preferences:', error);
          toast.error('Failed to save preferences, but continuing...');
        }
      }

      // Fetch recommendations for both anime in parallel
      const [recs1, recs2] = await Promise.all([
        getRecommendations(selectedAnime[0].uid, 20),
        getRecommendations(selectedAnime[1].uid, 20),
      ]);

      // Merge recommendations and remove duplicates by uid
      const mergedMap = new Map();
      
      // Add first set of recommendations
      recs1.forEach(anime => {
        if (anime.uid) {
          mergedMap.set(anime.uid, anime);
        }
      });

      // Add second set (will overwrite duplicates, keeping the second version)
      recs2.forEach(anime => {
        if (anime.uid) {
          mergedMap.set(anime.uid, anime);
        }
      });

      // Convert back to array
      const mergedRecommendations = Array.from(mergedMap.values());

      toast.dismiss('rec-loading');
      toast.success('Recommendations ready!');

      if (!activeIsAuthenticated) {
        // Clear guest cache in TanStack Query
        queryClient.clear();
      }

      // Store recommendations in localStorage for dashboard
      localStorage.setItem('guest_recommendations', JSON.stringify(mergedRecommendations));
      localStorage.setItem('guest_recommendations_timestamp', Date.now().toString());
      localStorage.setItem('guest_selected_anime', JSON.stringify(selectedAnime));
      localStorage.removeItem('just_signed_up');

      // Navigate to main dashboard/vault page
      navigate('/dashboard');

    } catch (error) {
      toast.dismiss('rec-loading');
      toast.error(error.message || 'Failed to generate recommendations');
    } finally {
      setLoadingRecommendations(false);
    }
  };

  // -----------------------------------
  // SKIP ANIME SELECTION
  // -----------------------------------
  const handleSkip = async () => {
    try {
      // If user is not authenticated, perform guest login first
      let activeUser = user;
      let activeIsAuthenticated = isAuthenticated;
      if (!activeIsAuthenticated) {
        const success = await guestLogin();
        if (!success) {
          throw new Error('Failed to start guest session');
        }
        activeIsAuthenticated = true;
        activeUser = { username: 'Guest', is_guest: true };
      }

      // Only save to DB if user is authenticated and is NOT a guest
      if (activeIsAuthenticated && !activeUser?.is_guest) {
        try {
          // Get current genres from localStorage (saved during onboarding)
          const genres = JSON.parse(localStorage.getItem('guest_genres') || '[]');
          await updateColdStartPreferences.mutateAsync({ genres, animes: [] });
          toast.success('Preferences saved! We\'ll pick anime for you.');
        } catch (error) {
          console.error('Failed to save anime preferences:', error);
          toast.error('Failed to save preferences, but continuing...');
        }
      } else {
        // Clear guest cache in TanStack Query
        queryClient.clear();
      }

      // Clear any existing recommendations to trigger skip logic in dashboard
      localStorage.setItem('guest_recommendations', JSON.stringify([]));
      localStorage.setItem('guest_selected_anime', JSON.stringify([]));
      localStorage.removeItem('just_signed_up');

      toast.success('Skipped! We\'ll recommend anime based on your genres.');
      navigate('/vault');

    } catch (error) {
      toast.error(error.message || 'Failed to skip');
    }
  };

  const remaining = 2 - selectedAnime.length;

  return (
    <div className="mx-auto max-w-6xl p-6">
      
      {/* HEADER */}
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-bold text-white mb-2">
          Select Your Favorite Anime
        </h1>
        <p className="text-gray-400">
          Search and select <span className="text-cyan-400 font-bold">exactly 2 anime</span> to get personalized recommendations
        </p>
      </div>

      {/* SELECTED ANIME DISPLAY */}
      {selectedAnime.length > 0 && (
        <div className="mb-8 bg-gradient-to-r from-cyan-950/50 to-blue-950/50 border border-cyan-500/30 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-cyan-400">
              Selected Anime ({selectedAnime.length}/2)
            </h2>
            {remaining > 0 && (
              <span className="text-sm text-gray-400">
                Select {remaining} more {remaining === 1 ? 'anime' : 'anime'}
              </span>
            )}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {selectedAnime.map((anime) => (
              <div
                key={anime.uid}
                className="flex items-center gap-4 bg-black/40 border border-cyan-900/50 rounded-xl p-4"
              >
                <img
                  src={anime.image_url}
                  alt={anime.title}
                  className="h-20 w-16 rounded-lg object-cover"
                />
                <div className="flex-1">
                  <h3 className="text-white font-semibold">{anime.title}</h3>
                  {anime.score && (
                    <p className="text-sm text-gray-400">⭐ Score: {anime.score}</p>
                  )}
                </div>
                <button
                  onClick={() => handleRemoveAnime(anime.uid)}
                  className="p-2 text-red-400 hover:text-red-300 hover:bg-red-950/30 rounded-lg transition-colors"
                  title="Remove"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </div>

          {/* CONTINUE BUTTON */}
          {selectedAnime.length === 2 && (
            <div className="mt-6 flex justify-center">
              <button
                onClick={handleContinue}
                disabled={loadingRecommendations}
                className={`
                  px-8 py-4 rounded-xl font-bold text-lg tracking-wide uppercase transition-all duration-300
                  ${loadingRecommendations
                    ? 'bg-cyan-950/30 border border-cyan-900/50 text-cyan-600/50 cursor-not-allowed'
                    : 'bg-gradient-to-r from-cyan-500 via-teal-500 to-blue-600 text-white shadow-[0_0_30px_rgba(6,182,212,0.5)] hover:shadow-[0_0_40px_rgba(6,182,212,0.8)] hover:scale-105 active:scale-95 cursor-pointer'
                  }
                `}
              >
                {loadingRecommendations ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Generating Recommendations...
                  </span>
                ) : (
                  'Get Recommendations →'
                )}
              </button>
            </div>
          )}
        </div>
      )}

      {/* SEARCH BAR */}
      <div className="relative mb-8">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-gray-500">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </span>
            <input
              type="text"
              value={query}
              placeholder="Search favorite anime (e.g. Naruto, Attack on Titan, Death Note)..."
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={selectedAnime.length >= 2}
              className="w-full pl-12 pr-4 py-3.5 bg-white/[0.03] border border-white/[0.08] focus:border-cyan-500/50 rounded-xl focus:ring-4 focus:ring-cyan-500/10 text-base text-white placeholder-gray-500 transition-all outline-none disabled:opacity-30 disabled:cursor-not-allowed"
            />
          </div>
          <button
            onClick={() => handleSearch(1)}
            disabled={!query.trim() || selectedAnime.length >= 2}
            className="rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 px-7 py-3.5 font-bold text-white transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-30 disabled:cursor-not-allowed disabled:transform-none shadow-[0_4px_15px_rgba(6,182,212,0.15)]"
          >
            Search
          </button>
        </div>

        <div className="flex justify-center mt-5">
          <button
            onClick={handleSkip}
            className="text-gray-400 hover:text-cyan-400 transition-colors text-sm font-semibold underline"
          >
            Skip this step - We'll pick anime for you based on your genres
          </button>
        </div>
 
        {/* AUTOCOMPLETE DROPDOWN */}
        {suggestions.length > 0 && selectedAnime.length < 2 && (
          <div className="absolute z-20 mt-2 w-full overflow-hidden rounded-xl border border-gray-700 bg-[#111827] shadow-xl">
            {suggestions.map((anime) => (
              <div
                key={anime.uid || anime.id || anime.title}
                onClick={() => {
                  setQuery(anime.title);
                  setSuggestions([]);
                  handleSearch(1, anime.title);
                }}
                className="flex cursor-pointer items-center gap-3 border-b border-gray-700 p-3 transition hover:bg-gray-800"
              >
                {anime.image_url && (
                  <img
                    src={anime.image_url}
                    alt={anime.title}
                    className="h-14 w-10 rounded object-cover"
                  />
                )}
                <span className="text-white">
                  {anime.title}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
 
      {/* SEARCH RESULTS */}
      {(loading || searchResults.length > 0) && (
        <div className="w-full">
          {!loading && <h2 className="text-xl font-bold text-white mb-4">Search Results</h2>}
          <AnimeGrid
            animes={searchResults}
            isLoading={loading}
            hideWatchlistButton={true}
            currentPage={page}
            totalPages={Math.ceil(total / LIMIT)}
            onPageChange={handleSearch}
            onAnimeClick={(anime) => {
              const isSelected = selectedAnime.some(s => s.uid === anime.uid);
              if (!isSelected) handleSelectAnime(anime);
            }}
            getItemClass={(anime) => {
              const isSelected = selectedAnime.some(s => s.uid === anime.uid);
              return isSelected 
                ? 'bg-cyan-950/30 border-cyan-500/50 cursor-not-allowed opacity-60' 
                : 'border-gray-700 hover:scale-[1.03]';
            }}
            renderOverlay={(anime) => {
              const isSelected = selectedAnime.some(s => s.uid === anime.uid);
              return isSelected ? (
                <div className="absolute inset-0 bg-cyan-900/50 flex items-center justify-center">
                  <div className="text-cyan-400 font-bold text-2xl">✓ Selected</div>
                </div>
              ) : null;
            }}
            renderActionButton={(anime) => {
              const isSelected = selectedAnime.some(s => s.uid === anime.uid);
              if (!isSelected && selectedAnime.length < 2) {
                return (
                  <button className="w-full px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg font-medium transition-colors">
                    Select
                  </button>
                );
              }
              return null;
            }}
          />
        </div>
      )}
 
      {/* NO RESULTS */}
      {!loading && hasSearched && searchResults.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-400 text-lg">No anime found. Try a different search term.</p>
        </div>
      )}

      {/* BACK BUTTON */}
      <div className="mt-8 flex justify-center">
        <button
          onClick={() => navigate('/guest/onboarding')}
          className="text-gray-400 hover:text-white transition-colors text-sm font-semibold flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Onboarding
        </button>
      </div>

    </div>
  );
}

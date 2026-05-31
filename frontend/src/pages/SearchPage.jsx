import { useEffect, useState } from 'react';
import { autocompleteSearch, fullSearch } from '../services/searchService';
import useDebounce from '../hooks/useDebounce';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import AnimeGrid from '../components/AnimeGrid';

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const queryParam = searchParams.get('q') || '';
  const navigate = useNavigate();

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
<<<<<<< HEAD
  
  const LIMIT = 12; // Adjusted to match grid col layout of 4 (multiples of 4 are better)
=======

  // NEW: Keeps track of whether the user has actually pressed "Search" yet
  const [hasSearched, setHasSearched] = useState(false);

  const LIMIT = 10;
>>>>>>> 096b0dbbe28c21497792f401cb8b8d2cd070f766

  // -----------------------------------
  // DEBOUNCE
  // -----------------------------------
  const debouncedQuery = useDebounce(query, 300);
  const totalPages = Math.ceil(total / LIMIT);

  // -----------------------------------
  // URL SEARCH SYNC
  // -----------------------------------
  useEffect(() => {
    if (queryParam.trim()) {
      setQuery(queryParam);
      
      const executeUrlSearch = async () => {
        try {
          setLoading(true);
          setHasSearched(true);
          const data = await fullSearch(queryParam, 1, LIMIT);
          const finalResults = Array.isArray(data) ? data : data.results || [];
          const finalTotal = data.total || finalResults.length;
          setSearchResults(finalResults);
          setTotal(finalTotal);
          setPage(1);
          setSuggestions([]);
        } catch (error) {
        } finally {
          setLoading(false);
        }
      };
      executeUrlSearch();
    }
  }, [queryParam]);

  // -----------------------------------
  // AUTOCOMPLETE
  // -----------------------------------
  useEffect(() => {
    const fetchAutocomplete = async () => {
      if (!debouncedQuery.trim() || debouncedQuery === queryParam) {
        setSuggestions([]);
        return;
      }

      try {
<<<<<<< HEAD
        const data = await autocompleteSearch(debouncedQuery);
=======
        console.log("📡 Sending autocomplete request for:", debouncedQuery);

        // Explicitly await the service pipeline delivery
        const data = await autocompleteSearch(debouncedQuery);

        console.log("📥 Backend responded successfully! Payload structure:", data);

        // SAFETY NET: If the backend sends an array directly, use it. Otherwise, look for .results
>>>>>>> 096b0dbbe28c21497792f401cb8b8d2cd070f766
        const resultsArray = Array.isArray(data) ? data : data.results || [];
        setSuggestions(resultsArray);
      } catch (error) {
<<<<<<< HEAD
=======
        // 🚨 ENHANCED DEBUGGING: Inspect the full network exception block
        console.error('🚨 Autocomplete network operation failed completely:');
        console.error('Error Message:', error.message);
        if (error.response) {
          console.error('Server Status Response:', error.response.status);
          console.error('Server Data Payload Context:', error.response.data);
        }
>>>>>>> 096b0dbbe28c21497792f401cb8b8d2cd070f766
      }
    };

    fetchAutocomplete();
  }, [debouncedQuery, queryParam]);

  // -----------------------------------
  // FULL SEARCH
  // -----------------------------------
<<<<<<< HEAD
  // Handle clicking on an anime to navigate to details
  const handleAnimeClick = (anime) => {
    const animeId = anime.uid || anime.id;
    if (animeId) {
      navigate(`/anime/${animeId}`);
    }
  };

  const handleSearch = async (newPage = 1) => {
    if (!query.trim()) return;
=======
  const handleSearch = async (newPage = 1, searchQuery = query) => {
    if (!searchQuery.trim()) return;
>>>>>>> 096b0dbbe28c21497792f401cb8b8d2cd070f766

    try {
      setLoading(true);
      setHasSearched(true);

<<<<<<< HEAD
      const data = await fullSearch(query, newPage, LIMIT);
=======
      const data = await fullSearch(searchQuery, newPage, LIMIT);

      // Safety net for search results too!
>>>>>>> 096b0dbbe28c21497792f401cb8b8d2cd070f766
      const finalResults = Array.isArray(data) ? data : data.results || [];
      const finalTotal = data.total || finalResults.length;
      const finalPage = data.page || newPage;

      setSearchResults(finalResults);
      setTotal(finalTotal);
      setPage(finalPage);
      setSuggestions([]);

    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSearch(1);
    }
  };

  return (
<<<<<<< HEAD
    <div className="mx-auto max-w-6xl p-6 pt-24 w-full">
      
      {/* HEADER */}
      <div className="mb-8 text-center animate-fade-in">
        <h1 className="text-4xl font-bold text-white mb-2">
          Anime Search
        </h1>
        <p className="text-gray-400">
          Search for your favorite anime and click to view details
        </p>
=======
    <div className="mx-auto max-w-6xl p-6">

      {/* HEADER WITH VAULT BUTTON */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-4xl font-bold text-white">
          Anime Search
        </h1>
        <Link
          to="/watchlist"
          className="inline-flex items-center justify-center rounded-xl bg-purple-600 px-6 py-3 font-bold text-white transition-all hover:scale-105 hover:bg-purple-500 hover:shadow-[0_0_20px_rgba(168,85,247,0.4)]"
        >
          <span className="mr-2 text-xl">🗄️</span>
          View My Vault
        </Link>
>>>>>>> 096b0dbbe28c21497792f401cb8b8d2cd070f766
      </div>

      {/* SEARCH BAR */}
      <div className="relative mb-8 animate-fade-in">
        <div className="flex gap-3">
<<<<<<< HEAD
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
              className="w-full pl-12 pr-4 py-3.5 bg-white/[0.03] border border-white/[0.08] focus:border-cyan-500/50 rounded-xl focus:ring-4 focus:ring-cyan-500/10 text-base text-white placeholder-gray-500 transition-all outline-none"
            />
          </div>
=======
          <input
            type="search"
            inputMode="search"           // 🟢 FORCE OVERRIDE: Tells OS/hardware components to yield to custom application design
            autoComplete="one-time-code" // 🟢 HARD DISABLE: Forces stubborn browsers to ignore local history forms
            autoCorrect="off"            // 🟢 STRIPS OS HOOKS: Disables text prediction frames from layering on top
            spellCheck="false"           // 🟢 Clean presentation rendering
            value={query}
            placeholder="Search anime..."
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 rounded-xl border border-gray-700 bg-[#111827] px-4 py-3 text-white placeholder-gray-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-400/20"
          />
>>>>>>> 096b0dbbe28c21497792f401cb8b8d2cd070f766
          <button
            onClick={() => handleSearch(1)}
            disabled={!query.trim()}
            className="rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 px-7 py-3.5 font-bold text-white transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-30 disabled:cursor-not-allowed disabled:transform-none shadow-[0_4px_15px_rgba(6,182,212,0.15)]"
          >
            Search
          </button>
        </div>

        {/* AUTOCOMPLETE DROPDOWN */}
        {suggestions.length > 0 && (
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
          {!loading && <h2 className="text-xl font-bold text-white mb-4 animate-fade-in">Search Results</h2>}
          <AnimeGrid
            animes={searchResults}
            isLoading={loading}
            onAnimeClick={handleAnimeClick}
            currentPage={page}
            totalPages={totalPages}
            onPageChange={handleSearch}
            hideWatchlistButton={true}
          />
        </div>
      )}

      {/* NO RESULTS */}
      {!loading && hasSearched && searchResults.length === 0 && (
        <div className="text-center py-12 animate-fade-in">
          <p className="text-gray-400 text-lg">No anime found. Try a different search term.</p>
        </div>
      )}
    </div>
  );
}

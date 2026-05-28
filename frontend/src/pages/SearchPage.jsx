import { useEffect, useState } from 'react';
import { autocompleteSearch, fullSearch } from '../services/searchService';
import useDebounce from '../hooks/useDebounce';
import AnimeCard from '../components/AnimeCard';
import { Link } from 'react-router-dom';

export default function SearchPage() {
  // -----------------------------------
  // STATE
  // -----------------------------------
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  // NEW: Keeps track of whether the user has actually pressed "Search" yet
  const [hasSearched, setHasSearched] = useState(false);

  const LIMIT = 10;

  // -----------------------------------
  // DEBOUNCE
  // -----------------------------------
  const debouncedQuery = useDebounce(query, 300);
  const totalPages = Math.ceil(total / LIMIT);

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
        console.log("📡 Sending autocomplete request for:", debouncedQuery);

        // Explicitly await the service pipeline delivery
        const data = await autocompleteSearch(debouncedQuery);

        console.log("📥 Backend responded successfully! Payload structure:", data);

        // SAFETY NET: If the backend sends an array directly, use it. Otherwise, look for .results
        const resultsArray = Array.isArray(data) ? data : data.results || [];
        setSuggestions(resultsArray);

      } catch (error) {
        // 🚨 ENHANCED DEBUGGING: Inspect the full network exception block
        console.error('🚨 Autocomplete network operation failed completely:');
        console.error('Error Message:', error.message);
        if (error.response) {
          console.error('Server Status Response:', error.response.status);
          console.error('Server Data Payload Context:', error.response.data);
        }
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
      setHasSearched(true); // We officially clicked search!

      const data = await fullSearch(searchQuery, newPage, LIMIT);

      // Safety net for search results too!
      const finalResults = Array.isArray(data) ? data : data.results || [];
      const finalTotal = data.total || finalResults.length;
      const finalPage = data.page || newPage;

      setSearchResults(finalResults);
      setTotal(finalTotal);
      setPage(finalPage);
      setSuggestions([]); // remove autocomplete after search

    } catch (error) {
      console.error('🚨 Search failed:', error);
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
      </div>

      {/* SEARCH BAR */}
      <div className="relative mb-8">
        <div className="flex gap-3">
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
          <button
            onClick={() => handleSearch(1)}
            className="rounded-xl bg-blue-600 px-6 py-3 font-medium text-white transition hover:bg-blue-500"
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
                {/* Fallback in case the backend doesn't send images for autocomplete */}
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

      {/* LOADING */}
      {loading && (
        <p className="text-gray-300">Searching...</p>
      )}

      {/* RESULTS */}
      {!loading && searchResults.length > 0 && (
        <div className="grid grid-cols-1 gap-6">
          {searchResults.map((anime) => (
            <AnimeCard key={anime.uid || anime.id} anime={anime} />
          ))}
        </div>
      )}

      {/* NO RESULTS (Fixed!) */}
      {!loading && hasSearched && searchResults.length === 0 && (
        <p className="text-gray-400">No anime found.</p>
      )}

      {/* PAGINATION */}
      {!loading && totalPages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-4">
          <button
            disabled={page === 1}
            onClick={() => handleSearch(page - 1)}
            className="rounded-lg border border-gray-600 px-4 py-2 text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Prev
          </button>
          <span className="text-white">
            Page {page} of {totalPages}
          </span>
          <button
            disabled={page === totalPages}
            onClick={() => handleSearch(page + 1)}
            className="rounded-lg border border-gray-600 px-4 py-2 text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
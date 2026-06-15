import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { autocompleteSearch, fullSearch } from '../services/searchService';
import useDebounce from '../hooks/useDebounce';
import { useSearchParams, useNavigate } from 'react-router-dom';
import AnimeGrid from '../components/AnimeGrid';

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryParam = searchParams.get('q') || '';
  const pageParam = parseInt(searchParams.get('page') || '1', 10);
  const navigate = useNavigate();

  const LIMIT = 12;

  // Controlled input query
  const [query, setQuery] = useState(queryParam);
  const [suggestions, setSuggestions] = useState([]);

  // Keep query input in sync with URL parameter (important for back/forward nav)
  useEffect(() => {
    setQuery(queryParam);
  }, [queryParam]);

  // -----------------------------------
  // DEBOUNCE
  // -----------------------------------
  const debouncedQuery = useDebounce(query, 300);

  // -----------------------------------
  // TANSTACK QUERY SEARCH
  // -----------------------------------
  const { data, isLoading } = useQuery({
    queryKey: ['search', queryParam, pageParam],
    queryFn: () => fullSearch(queryParam, pageParam, LIMIT),
    enabled: !!queryParam.trim(),
  });

  const finalResults = data ? (Array.isArray(data) ? data : data.results || []) : [];
  const total = data ? (data.total || finalResults.length) : 0;
  const totalPages = Math.ceil(total / LIMIT);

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
        const data = await autocompleteSearch(debouncedQuery);
        const resultsArray = Array.isArray(data) ? data : data.results || [];
        setSuggestions(resultsArray);
      } catch (error) {
      }
    };

    fetchAutocomplete();
  }, [debouncedQuery, queryParam]);

  // -----------------------------------
  // HANDLERS
  // -----------------------------------
  const handleAnimeClick = (anime) => {
    const animeId = anime.uid || anime.id;
    if (animeId) {
      navigate(`/anime/${animeId}`);
    }
  };

  const handleSearch = (newPage = 1, searchQuery = query) => {
    if (!searchQuery.trim()) return;
    setSearchParams({ q: searchQuery, page: String(newPage) });
    setSuggestions([]);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSearch(1);
    }
  };

  return (
    <div className="mx-auto max-w-6xl p-6 pt-24 w-full">
      
      {/* HEADER */}
      <div className="mb-8 text-center animate-fade-in">
        <h1 className="text-4xl font-bold text-white mb-2">
          Anime Search
        </h1>
        <p className="text-gray-400">
          Search for your favorite anime and click to view details
        </p>
      </div>

      {/* SEARCH BAR */}
      <div className="relative mb-8 animate-fade-in">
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
              className="w-full pl-12 pr-4 py-3.5 bg-white/[0.03] border border-white/[0.08] focus:border-cyan-500/50 rounded-xl focus:ring-4 focus:ring-cyan-500/10 text-base text-white placeholder-gray-500 transition-all outline-none"
            />
          </div>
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
      {(isLoading || finalResults.length > 0) && (
        <div className="w-full">
          {!isLoading && <h2 className="text-xl font-bold text-white mb-4 animate-fade-in">Search Results</h2>}
          <AnimeGrid
            animes={finalResults}
            isLoading={isLoading}
            onAnimeClick={handleAnimeClick}
            currentPage={pageParam}
            totalPages={totalPages}
            onPageChange={handleSearch}
          />
        </div>
      )}

      {/* NO RESULTS */}
      {!isLoading && !!queryParam && finalResults.length === 0 && (
        <div className="text-center py-12 animate-fade-in">
          <p className="text-gray-400 text-lg">No anime found. Try a different search term.</p>
        </div>
      )}
    </div>
  );
}

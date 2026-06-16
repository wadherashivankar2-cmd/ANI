import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { autocompleteSearch, fullSearch } from '../services/searchService';
import useDebounce from '../hooks/useDebounce';
import { useSearchParams, useNavigate } from 'react-router-dom';
import AnimeGrid from '../components/AnimeGrid';

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryParam = searchParams.get('q') || '';
  const pageParam  = parseInt(searchParams.get('page') || '1', 10);
  const navigate   = useNavigate();
  const LIMIT = 12;

  const [query, setQuery]           = useState(queryParam);
  const [suggestions, setSuggestions] = useState([]);
  const [suggestOpen, setSuggestOpen]  = useState(false);

  useEffect(() => { setQuery(queryParam); }, [queryParam]);

  const debouncedQuery = useDebounce(query, 300);

  const { data, isLoading } = useQuery({
    queryKey: ['search', queryParam, pageParam],
    queryFn: () => fullSearch(queryParam, pageParam, LIMIT),
    enabled: !!queryParam.trim(),
  });

  const finalResults = data ? (Array.isArray(data) ? data : data.results || []) : [];
  const total        = data ? (data.total || finalResults.length) : 0;
  const totalPages   = Math.ceil(total / LIMIT);

  useEffect(() => {
    const fetchAutocomplete = async () => {
      if (!debouncedQuery.trim() || debouncedQuery === queryParam) { setSuggestions([]); return; }
      try {
        const data = await autocompleteSearch(debouncedQuery);
        setSuggestions(Array.isArray(data) ? data : data.results || []);
        setSuggestOpen(true);
      } catch { setSuggestions([]); }
    };
    fetchAutocomplete();
  }, [debouncedQuery, queryParam]);

  const handleAnimeClick = (anime) => {
    const animeId = anime.uid || anime.id;
    if (animeId) navigate(`/anime/${animeId}`);
  };

  const handleSearch = (newPage = 1, searchQuery = query) => {
    if (!searchQuery.trim()) return;
    setSearchParams({ q: searchQuery, page: String(newPage) });
    setSuggestions([]);
    setSuggestOpen(false);
  };

  const handleKeyDown = (e) => { if (e.key === 'Enter') handleSearch(1); };

  return (
    <div className="page-container min-h-screen">

      {/* ── Header ───────────────────────────────────────── */}
      <div className="mb-8 animate-fade-in">
        <div className="flex items-center gap-3 mb-2">
          <div className="section-accent-bar" />
          <h1 className="text-2xl font-black text-white">Anime Search</h1>
        </div>
        <p className="text-sm ml-5" style={{ color: 'rgba(255,255,255,0.35)' }}>
          Search thousands of anime titles and click to view details
        </p>
      </div>

      {/* ── Search Bar ───────────────────────────────────── */}
      <div className="relative mb-8 animate-fade-in">
        <div className="flex gap-3">
          {/* Input wrapper */}
          <div className="relative flex-1">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none">
              <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
                style={{ color: 'rgba(255,255,255,0.3)' }}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </span>
            <input
              type="text"
              value={query}
              placeholder="Search for anime (e.g. Naruto, Death Note, Attack on Titan)…"
              onChange={e => { setQuery(e.target.value); setSuggestOpen(true); }}
              onKeyDown={handleKeyDown}
              onBlur={() => setTimeout(() => setSuggestOpen(false), 150)}
              onFocus={() => suggestions.length && setSuggestOpen(true)}
              className="w-full pl-11 pr-4 py-4 text-sm text-white outline-none transition-all duration-300 rounded-2xl"
              style={{
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(124,58,237,0.3)'; }}
              onMouseLeave={e => { if (document.activeElement !== e.currentTarget) e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; }}
            />
          </div>
          <button
            onClick={() => handleSearch(1)}
            disabled={!query.trim()}
            className="px-7 py-4 rounded-2xl font-bold text-white text-sm transition-all duration-300 flex-shrink-0"
            style={{
              background: query.trim() ? 'linear-gradient(135deg, #7c3aed, #6d28d9)' : 'rgba(124,58,237,0.25)',
              boxShadow: query.trim() ? '0 4px 16px rgba(124,58,237,0.35)' : 'none',
              cursor: query.trim() ? 'pointer' : 'not-allowed',
            }}
            onMouseEnter={e => { if (query.trim()) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(124,58,237,0.5)'; } }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = query.trim() ? '0 4px 16px rgba(124,58,237,0.35)' : 'none'; }}
          >
            Search
          </button>
        </div>

        {/* Autocomplete Dropdown */}
        {suggestOpen && suggestions.length > 0 && (
          <div className="absolute z-30 top-full left-0 right-0 mt-2 rounded-2xl overflow-hidden animate-slide-down"
            style={{
              background: 'rgba(8,8,20,0.98)',
              border: '1px solid rgba(124,58,237,0.2)',
              backdropFilter: 'blur(32px)',
              boxShadow: '0 16px 48px rgba(0,0,0,0.6)',
            }}>
            {suggestions.map((anime) => (
              <button
                key={anime.uid || anime.id || anime.title}
                onMouseDown={() => { setQuery(anime.title); handleSearch(1, anime.title); }}
                className="w-full flex items-center gap-3 px-4 py-3 text-left text-sm transition-all"
                style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(124,58,237,0.1)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                {anime.image_url && (
                  <img src={anime.image_url} alt={anime.title}
                    className="h-12 w-9 rounded-lg object-cover flex-shrink-0"
                    style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.4)' }} />
                )}
                <span className="font-medium text-white/80 truncate">{anime.title}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ── Results Label ─────────────────────────────────── */}
      {!isLoading && finalResults.length > 0 && (
        <div className="flex items-center gap-3 mb-5 animate-fade-in">
          <div className="section-accent-bar" />
          <h2 className="text-base font-bold text-white">
            Results for <span style={{ color: '#a78bfa' }}>"{queryParam}"</span>
          </h2>
          <span className="badge-brand text-[10px]">{total} found</span>
        </div>
      )}

      {/* ── Results Grid ──────────────────────────────────── */}
      {(isLoading || finalResults.length > 0) && (
        <AnimeGrid
          animes={finalResults}
          isLoading={isLoading}
          onAnimeClick={handleAnimeClick}
          currentPage={pageParam}
          totalPages={totalPages}
          onPageChange={handleSearch}
        />
      )}

      {/* ── No Results ────────────────────────────────────── */}
      {!isLoading && !!queryParam && finalResults.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 rounded-3xl animate-fade-in"
          style={{ background: 'rgba(10,10,24,0.5)', border: '1px solid rgba(255,255,255,0.05)' }}>
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4 text-3xl"
            style={{ background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.15)' }}>
            🔍
          </div>
          <h3 className="text-lg font-bold text-white mb-2">No results found</h3>
          <p className="text-sm" style={{ color: 'rgba(255,255,255,0.35)' }}>
            Try a different search term or check your spelling
          </p>
        </div>
      )}

      {/* ── Placeholder (no search yet) ───────────────────── */}
      {!queryParam && !isLoading && (
        <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
          <div className="w-20 h-20 rounded-3xl flex items-center justify-center mb-5"
            style={{ background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.12)' }}>
            <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}
              style={{ color: 'rgba(167,139,250,0.4)' }}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <p className="text-sm font-semibold text-white/30">Start typing to search anime</p>
        </div>
      )}
    </div>
  );
}

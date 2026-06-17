import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { autocompleteSearch, fullSearch } from '../services/searchService';
import { getRecommendations } from '../services/recommendationService';
import { useUpdateColdStartPreferences } from '../hooks/useColdStartMutations';
import useDebounce from '../hooks/useDebounce';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useQueryClient } from '@tanstack/react-query';
import AnimeGrid from '../components/AnimeGrid';

/* ── Selected anime panel card ───────────────────────────────────── */
function SelectedCard({ anime, index, onRemove }) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-2xl transition-all duration-300 animate-fade-in"
      style={{
        background: 'rgba(124,58,237,0.08)',
        border: '1px solid rgba(124,58,237,0.2)',
      }}>
      {/* Poster */}
      <div className="relative flex-shrink-0">
        <img
          src={anime.image_url}
          alt={anime.title}
          className="h-16 w-12 rounded-xl object-cover"
          style={{ boxShadow: '0 4px 12px rgba(0,0,0,0.5)' }}
        />
        {/* Slot number */}
        <div className="absolute -top-1.5 -left-1.5 w-5 h-5 rounded-full text-[10px] font-black flex items-center justify-center text-white"
          style={{ background: 'linear-gradient(135deg, #7c3aed, #6d28d9)', boxShadow: '0 2px 8px rgba(124,58,237,0.5)' }}>
          {index + 1}
        </div>
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-white truncate">{anime.title}</p>
        {anime.score && (
          <div className="flex items-center gap-1 mt-0.5">
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20" style={{ color: '#fbbf24' }}>
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            <span className="text-[11px] font-semibold" style={{ color: '#fcd34d' }}>{anime.score}</span>
          </div>
        )}
      </div>

      {/* Remove */}
      <button
        onClick={() => onRemove(anime.uid)}
        className="flex items-center justify-center w-7 h-7 rounded-full flex-shrink-0 transition-all"
        style={{ color: 'rgba(255,255,255,0.3)' }}
        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.12)'; e.currentTarget.style.color = '#f87171'; }}
        onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(255,255,255,0.3)'; }}
      >
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}

/* ── Empty slot placeholder ──────────────────────────────────────── */
function EmptySlot({ index }) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-2xl"
      style={{
        background: 'rgba(255,255,255,0.02)',
        border: '1px dashed rgba(255,255,255,0.1)',
      }}>
      <div className="h-16 w-12 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: 'rgba(124,58,237,0.06)', border: '1px dashed rgba(124,58,237,0.15)' }}>
        <span className="text-lg" style={{ color: 'rgba(124,58,237,0.4)' }}>{index + 1}</span>
      </div>
      <p className="text-xs font-medium" style={{ color: 'rgba(255,255,255,0.2)' }}>
        Search and click an anime to add it here
      </p>
    </div>
  );
}

/* ── Step indicator ──────────────────────────────────────────────── */
function StepIndicator({ step = 2 }) {
  return (
    <div className="flex items-center justify-center gap-3 mb-8">
      {[1, 2].map(s => (
        <div key={s} className="flex items-center gap-3">
          <div className="flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold transition-all duration-300"
            style={{
              background: s <= step ? 'linear-gradient(135deg, #7c3aed, #6d28d9)' : 'rgba(255,255,255,0.05)',
              border: `1px solid ${s <= step ? 'rgba(124,58,237,0.6)' : 'rgba(255,255,255,0.08)'}`,
              color: s <= step ? 'white' : 'rgba(255,255,255,0.25)',
              boxShadow: s <= step ? '0 0 16px rgba(124,58,237,0.4)' : 'none',
            }}>
            {s < step ? (
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            ) : s}
          </div>
          <span className="text-xs font-semibold hidden sm:block"
            style={{ color: s <= step ? 'rgba(196,181,253,0.8)' : 'rgba(255,255,255,0.2)' }}>
            {s === 1 ? 'Pick Genres' : 'Pick Anime'}
          </span>
          {s < 2 && (
            <div className="w-8 h-px hidden sm:block"
              style={{ background: step > 1 ? 'rgba(124,58,237,0.5)' : 'rgba(255,255,255,0.07)' }} />
          )}
        </div>
      ))}
    </div>
  );
}

/* ── Main Component ──────────────────────────────────────────────── */
export default function GuestAnimeSelection() {
  const [query, setQuery]                 = useState('');
  const [suggestions, setSuggestions]     = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading]             = useState(false);
  const [hasSearched, setHasSearched]     = useState(false);
  const [page, setPage]                   = useState(1);
  const [total, setTotal]                 = useState(0);
  const [selectedAnime, setSelectedAnime] = useState([]);
  const [loadingRecs, setLoadingRecs]     = useState(false);
  const [suggestOpen, setSuggestOpen]     = useState(false);
  const searchRef = useRef(null);

  const LIMIT = 12;
  const navigate = useNavigate();
  const { isAuthenticated, user, guestLogin } = useAuth();
  const updateColdStartPreferences = useUpdateColdStartPreferences();
  const queryClient = useQueryClient();

  const debouncedQuery = useDebounce(query, 300);

  // Autocomplete
  useEffect(() => {
    if (!debouncedQuery.trim()) { setSuggestions([]); return; }
    autocompleteSearch(debouncedQuery)
      .then(data => { setSuggestions(Array.isArray(data) ? data : data.results || []); setSuggestOpen(true); })
      .catch(() => setSuggestions([]));
  }, [debouncedQuery]);

  // Close suggestions on outside click
  useEffect(() => {
    const handler = (e) => { if (searchRef.current && !searchRef.current.contains(e.target)) setSuggestOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSearch = async (newPage = 1, searchQuery = query) => {
    if (!searchQuery.trim()) return;
    try {
      setLoading(true);
      setHasSearched(true);
      const data = await fullSearch(searchQuery, newPage, LIMIT);
      const finalResults = Array.isArray(data) ? data : data.results || [];
      setSearchResults(finalResults);
      setTotal(data.total || finalResults.length);
      setPage(data.page || newPage);
      setSuggestions([]);
      setSuggestOpen(false);
    } catch {
      toast.error('Search failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAnime = (anime) => {
    if (selectedAnime.some(s => s.uid === anime.uid)) {
      toast('Already selected!', { icon: 'ℹ️' });
      return;
    }
    if (selectedAnime.length >= 2) {
      toast.error('You can only select 2 anime. Remove one first.');
      return;
    }
    setSelectedAnime(prev => [...prev, anime]);
    toast.success(`Added: ${anime.title}`, { icon: '✨' });
  };

  const handleRemoveAnime = (uid) => setSelectedAnime(prev => prev.filter(a => a.uid !== uid));

  const handleContinue = async () => {
    if (selectedAnime.length !== 2) { toast.error('Please select exactly 2 anime.'); return; }
    try {
      setLoadingRecs(true);
      toast.loading('Generating your personalized feed…', { id: 'rec-loading' });

      let activeUser = user;
      let activeAuth = isAuthenticated;
      if (!activeAuth) {
        const ok = await guestLogin();
        if (!ok) throw new Error('Failed to start guest session');
        activeAuth = true;
        activeUser = { username: 'Guest', is_guest: true };
      }

      if (activeAuth && !activeUser?.is_guest) {
        try {
          const genres = JSON.parse(localStorage.getItem('guest_genres') || '[]');
          await updateColdStartPreferences.mutateAsync({ genres, animes: selectedAnime });
          toast.success('Profile updated!');
        } catch { toast.error('Could not save preferences, but continuing…'); }
      }

      const [recs1, recs2] = await Promise.all([
        getRecommendations(selectedAnime[0].uid, 20),
        getRecommendations(selectedAnime[1].uid, 20),
      ]);

      const map = new Map();
      [...recs1, ...recs2].forEach(a => { if (a.uid) map.set(a.uid, a); });

      toast.dismiss('rec-loading');
      toast.success('Your recommendations are ready! 🎉');

      if (!activeAuth) queryClient.clear();

      localStorage.setItem('guest_recommendations', JSON.stringify(Array.from(map.values())));
      localStorage.setItem('guest_recommendations_timestamp', Date.now().toString());
      localStorage.setItem('guest_selected_anime', JSON.stringify(selectedAnime));
      localStorage.removeItem('just_signed_up');

      navigate('/dashboard');
    } catch (err) {
      toast.dismiss('rec-loading');
      toast.error(err.message || 'Failed to generate recommendations');
    } finally {
      setLoadingRecs(false);
    }
  };

  const handleSkip = async () => {
    try {
      let activeUser = user;
      let activeAuth = isAuthenticated;
      if (!activeAuth) {
        const ok = await guestLogin();
        if (!ok) throw new Error('Failed to start guest session');
        activeAuth = true;
        activeUser = { username: 'Guest', is_guest: true };
      }
      if (activeAuth && !activeUser?.is_guest) {
        try {
          const genres = JSON.parse(localStorage.getItem('guest_genres') || '[]');
          await updateColdStartPreferences.mutateAsync({ genres, animes: [] });
        } catch { /* silent */ }
      } else {
        queryClient.clear();
      }
      localStorage.setItem('guest_recommendations', JSON.stringify([]));
      localStorage.setItem('guest_selected_anime', JSON.stringify([]));
      localStorage.removeItem('just_signed_up');
      toast.success("Skipped! We'll recommend anime based on your genres.");
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.message || 'Failed to skip');
    }
  };

  const remaining = 2 - selectedAnime.length;
  const bothSelected = selectedAnime.length === 2;

  return (
    <div className="w-full min-h-screen py-10 px-4" style={{ background: '#04040f' }}>

      {/* Ambient background */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.07) 0%, transparent 70%)', filter: 'blur(80px)' }} />
        <div className="absolute -bottom-40 -left-40 w-[600px] h-[600px] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.08) 0%, transparent 70%)', filter: 'blur(80px)' }} />
        <div className="absolute inset-0"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.03) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }} />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto animate-fade-in">

        {/* ── Header Card ───────────────────────────────── */}
        <div className="rounded-3xl mb-6 overflow-hidden"
          style={{
            background: 'rgba(8,8,20,0.92)',
            border: '1px solid rgba(255,255,255,0.07)',
            backdropFilter: 'blur(32px)',
            boxShadow: '0 24px 60px rgba(0,0,0,0.5), 0 0 50px rgba(124,58,237,0.08)',
          }}>
          <div className="h-1 w-full"
            style={{ background: 'linear-gradient(90deg, #7c3aed, #a78bfa 40%, #06b6d4 70%, #22d3ee)' }} />

          <div className="p-8 sm:p-10">
            <StepIndicator step={2} />

            <div className="text-center mb-6">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase mb-5"
                style={{ background: 'rgba(6,182,212,0.08)', border: '1px solid rgba(6,182,212,0.2)', color: '#67e8f9' }}>
                <span className="w-1.5 h-1.5 rounded-full animate-pulse-subtle" style={{ background: '#22d3ee' }} />
                Step 2 of 2 — Seed Anime
              </div>
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight mb-2.5 text-white">
                Pick 2 anime you{' '}
                <span style={{
                  background: 'linear-gradient(135deg, #22d3ee, #06b6d4)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}>love</span>
              </h1>
              <p className="text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>
                We'll use them to build a recommendation engine tailored to your taste.
              </p>
            </div>

            {/* ── Selected slots ──────────────────────── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
              {[0, 1].map(i => (
                selectedAnime[i]
                  ? <SelectedCard key={selectedAnime[i].uid} anime={selectedAnime[i]} index={i} onRemove={handleRemoveAnime} />
                  : <EmptySlot key={i} index={i} />
              ))}
            </div>

            {/* Progress bar */}
            <div className="mb-6">
              <div className="flex justify-between items-center mb-2">
                <span className="text-[11px] font-bold tracking-widest uppercase" style={{ color: 'rgba(255,255,255,0.25)' }}>
                  Anime selected
                </span>
                <span className="text-[11px] font-bold tabular-nums"
                  style={{ color: bothSelected ? '#6ee7b7' : '#67e8f9' }}>
                  {selectedAnime.length} / 2
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.05)' }}>
                <div className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${(selectedAnime.length / 2) * 100}%`,
                    background: bothSelected
                      ? 'linear-gradient(90deg, #10b981, #6ee7b7)'
                      : 'linear-gradient(90deg, #06b6d4, #22d3ee)',
                    boxShadow: bothSelected ? '0 0 8px rgba(16,185,129,0.6)' : '0 0 8px rgba(6,182,212,0.5)',
                  }} />
              </div>
            </div>

            {/* ── CTA (shown when 2 selected) ─────────── */}
            {bothSelected && (
              <div className="flex justify-center animate-slide-up mb-2">
                <button
                  onClick={handleContinue}
                  disabled={loadingRecs}
                  className="flex items-center gap-3 px-8 py-4 rounded-2xl font-black text-white text-sm transition-all duration-300"
                  style={{
                    background: loadingRecs ? 'rgba(124,58,237,0.3)' : 'linear-gradient(135deg, #7c3aed, #6d28d9)',
                    boxShadow: loadingRecs ? 'none' : '0 8px 32px rgba(124,58,237,0.5)',
                    cursor: loadingRecs ? 'not-allowed' : 'pointer',
                  }}
                  onMouseEnter={e => { if (!loadingRecs) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 14px 40px rgba(124,58,237,0.65)'; } }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = loadingRecs ? 'none' : '0 8px 32px rgba(124,58,237,0.5)'; }}
                >
                  {loadingRecs ? (
                    <>
                      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Generating your feed…
                    </>
                  ) : (
                    <>
                      Generate My Recommendations
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                      </svg>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ── Search Card ───────────────────────────────── */}
        <div className="rounded-3xl mb-6 overflow-hidden"
          style={{
            background: 'rgba(8,8,20,0.88)',
            border: '1px solid rgba(255,255,255,0.06)',
            backdropFilter: 'blur(24px)',
          }}>
          <div className="p-6 sm:p-8">
            <div className="flex items-center gap-2.5 mb-5">
              <div className="section-accent-bar" />
              <h2 className="text-base font-bold text-white">Search Anime</h2>
              {bothSelected && (
                <span className="badge-brand text-[10px] ml-2">2/2 selected</span>
              )}
            </div>

            {/* Search bar */}
            <div ref={searchRef} className="relative mb-4">
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                    style={{ color: 'rgba(255,255,255,0.25)' }}>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </span>
                  <input
                    type="text"
                    value={query}
                    placeholder={bothSelected ? 'Both slots filled — remove one to search more' : 'Search (e.g. Naruto, Death Note, Attack on Titan)…'}
                    onChange={e => { setQuery(e.target.value); setSuggestOpen(true); }}
                    onKeyDown={e => { if (e.key === 'Enter') handleSearch(1); }}
                    disabled={bothSelected}
                    className="w-full pl-11 pr-4 py-3.5 text-sm text-white outline-none rounded-2xl transition-all duration-300"
                    style={{
                      background: bothSelected ? 'rgba(255,255,255,0.02)' : 'rgba(255,255,255,0.04)',
                      border: `1px solid ${bothSelected ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.08)'}`,
                      cursor: bothSelected ? 'not-allowed' : 'text',
                    }}
                    onFocus={e => {
                      if (!bothSelected) {
                        e.target.style.borderColor = 'rgba(6,182,212,0.4)';
                        e.target.style.boxShadow = '0 0 0 3px rgba(6,182,212,0.1)';
                      }
                    }}
                    onBlur={e => {
                      e.target.style.borderColor = bothSelected ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.08)';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                </div>
                <button
                  onClick={() => handleSearch(1)}
                  disabled={!query.trim() || bothSelected}
                  className="px-6 py-3.5 rounded-2xl font-bold text-white text-sm transition-all duration-300 flex-shrink-0"
                  style={{
                    background: (!query.trim() || bothSelected) ? 'rgba(6,182,212,0.15)' : 'linear-gradient(135deg, #06b6d4, #0891b2)',
                    cursor: (!query.trim() || bothSelected) ? 'not-allowed' : 'pointer',
                    boxShadow: (!query.trim() || bothSelected) ? 'none' : '0 4px 16px rgba(6,182,212,0.3)',
                    color: (!query.trim() || bothSelected) ? 'rgba(255,255,255,0.2)' : 'white',
                  }}
                  onMouseEnter={e => { if (query.trim() && !bothSelected) { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(6,182,212,0.45)'; } }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; }}
                >
                  Search
                </button>
              </div>

              {/* Autocomplete dropdown */}
              {suggestOpen && suggestions.length > 0 && !bothSelected && (
                <div className="absolute top-full left-0 right-0 mt-2 rounded-2xl overflow-hidden z-30 animate-slide-down"
                  style={{
                    background: 'rgba(8,8,20,0.98)',
                    border: '1px solid rgba(6,182,212,0.2)',
                    backdropFilter: 'blur(32px)',
                    boxShadow: '0 16px 48px rgba(0,0,0,0.6)',
                  }}>
                  {suggestions.slice(0, 6).map(anime => (
                    <button
                      key={anime.uid || anime.id || anime.title}
                      onMouseDown={() => { setQuery(anime.title); setSuggestOpen(false); handleSearch(1, anime.title); }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-left transition-all"
                      style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(6,182,212,0.08)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      {anime.image_url && (
                        <img src={anime.image_url} alt={anime.title}
                          className="h-10 w-7 rounded-lg object-cover flex-shrink-0" />
                      )}
                      <span className="text-sm font-medium truncate" style={{ color: 'rgba(255,255,255,0.85)' }}>
                        {anime.title}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Skip link */}
            <div className="text-center">
              <button
                onClick={handleSkip}
                className="text-xs font-semibold transition-colors"
                style={{ color: 'rgba(255,255,255,0.25)' }}
                onMouseEnter={e => e.currentTarget.style.color = 'rgba(255,255,255,0.5)'}
                onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.25)'}
              >
                Skip this step — we'll recommend based on your genres only →
              </button>
            </div>
          </div>
        </div>

        {/* ── Search Results ───────────────────────────── */}
        {(loading || searchResults.length > 0) && (
          <div className="rounded-3xl overflow-hidden"
            style={{
              background: 'rgba(8,8,20,0.88)',
              border: '1px solid rgba(255,255,255,0.06)',
              backdropFilter: 'blur(24px)',
            }}>
            <div className="p-6 sm:p-8">
              {!loading && (
                <div className="flex items-center gap-2.5 mb-5">
                  <div className="section-accent-bar" />
                  <h2 className="text-base font-bold text-white">Search Results</h2>
                  {searchResults.length > 0 && (
                    <span className="badge-brand text-[10px]">{total} found</span>
                  )}
                </div>
              )}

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
                  return isSelected ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer';
                }}
                renderOverlay={(anime) => {
                  const isSelected = selectedAnime.some(s => s.uid === anime.uid);
                  if (!isSelected) return null;
                  return (
                    <div className="absolute inset-0 rounded-2xl flex items-center justify-center"
                      style={{ background: 'rgba(124,58,237,0.5)', backdropFilter: 'blur(2px)' }}>
                      <div className="flex flex-col items-center gap-1">
                        <div className="w-10 h-10 rounded-full flex items-center justify-center"
                          style={{ background: 'rgba(167,139,250,0.2)', border: '2px solid #a78bfa' }}>
                          <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                        <span className="text-xs font-bold text-white">Selected</span>
                      </div>
                    </div>
                  );
                }}
                renderActionButton={(anime) => {
                  const isSelected = selectedAnime.some(s => s.uid === anime.uid);
                  if (isSelected || selectedAnime.length >= 2) return null;
                  return (
                    <button
                      className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white transition-all"
                      style={{ background: 'linear-gradient(135deg, #06b6d4, #0891b2)', boxShadow: '0 4px 12px rgba(6,182,212,0.3)' }}
                    >
                      + Select This Anime
                    </button>
                  );
                }}
              />
            </div>
          </div>
        )}

        {/* No results */}
        {!loading && hasSearched && searchResults.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 rounded-3xl animate-fade-in"
            style={{ background: 'rgba(8,8,20,0.5)', border: '1px solid rgba(255,255,255,0.05)' }}>
            <div className="text-4xl mb-3">🔍</div>
            <p className="text-base font-bold text-white mb-1">No results found</p>
            <p className="text-sm" style={{ color: 'rgba(255,255,255,0.35)' }}>Try a different search term</p>
          </div>
        )}

        {/* Back */}
        <div className="flex justify-center mt-6">
          <button
            onClick={() => navigate('/guest/onboarding')}
            className="flex items-center gap-2 text-xs font-semibold transition-all group"
            style={{ color: 'rgba(255,255,255,0.25)' }}
            onMouseEnter={e => e.currentTarget.style.color = 'rgba(255,255,255,0.5)'}
            onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.25)'}
          >
            <svg className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Genre Selection
          </button>
        </div>
      </div>
    </div>
  );
}

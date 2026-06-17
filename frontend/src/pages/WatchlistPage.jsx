import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useQueryClient } from '@tanstack/react-query';
import AnimeCard from '../components/AnimeCard';
import { useAuth } from '../context/AuthContext';
import { useWatchlist } from '../hooks/useWatchlist';
import { useWatchlistMutation } from '../hooks/useWatchlistMutation';
import api from '../services/api';

/* ── Stat Card ───────────────────────────────────────────────────── */
function StatCard({ label, value, accent }) {
  const accents = {
    default: { border: 'rgba(255,255,255,0.06)', bar: 'rgba(124,58,237,0.5)', text: 'white' },
    blue:    { border: 'rgba(6,182,212,0.2)',   bar: '#06b6d4',              text: '#67e8f9' },
    green:   { border: 'rgba(16,185,129,0.2)',  bar: '#10b981',              text: '#6ee7b7' },
  };
  const c = accents[accent] || accents.default;

  return (
    <div className="relative rounded-2xl p-5 text-center overflow-hidden transition-all duration-300"
      style={{ background: 'rgba(10,10,24,0.8)', border: `1px solid ${c.border}` }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = `0 8px 24px rgba(0,0,0,0.4)`; }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}>
      {/* Bottom accent bar */}
      <div className="absolute bottom-0 left-0 right-0 h-0.5 rounded-b-2xl" style={{ background: c.bar }} />
      <p className="text-xs font-semibold mb-2 tracking-wide" style={{ color: 'rgba(255,255,255,0.35)' }}>{label}</p>
      <p className="text-4xl font-black" style={{ color: c.text }}>{value}</p>
    </div>
  );
}

/* ── Tab Button ──────────────────────────────────────────────────── */
function Tab({ active, onClick, children, count }) {
  return (
    <button
      onClick={onClick}
      className="relative flex items-center gap-2 pb-4 text-sm font-semibold transition-all duration-300"
      style={{ color: active ? 'white' : 'rgba(255,255,255,0.35)', borderBottom: 'none' }}
    >
      {children}
      {count !== undefined && (
        <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold"
          style={{
            background: active ? 'rgba(124,58,237,0.2)' : 'rgba(255,255,255,0.06)',
            color: active ? '#c4b5fd' : 'rgba(255,255,255,0.3)',
          }}>
          {count}
        </span>
      )}
      {/* Animated underline */}
      {active && (
        <div className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
          style={{ background: 'linear-gradient(90deg, #7c3aed, #06b6d4)' }} />
      )}
    </button>
  );
}

/* ── Loading State ───────────────────────────────────────────────── */
function VaultLoadingState() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="flex flex-col gap-3">
          <div className="flex gap-4 rounded-2xl p-3.5" style={{ background: 'rgba(10,10,24,0.8)', border: '1px solid rgba(255,255,255,0.05)' }}>
            <div className="w-16 h-24 skeleton-base rounded-xl flex-shrink-0" />
            <div className="flex-1 flex flex-col justify-center gap-2.5">
              <div className="h-4 skeleton-base rounded-lg" />
              <div className="h-3 w-3/4 skeleton-base rounded-lg" />
              <div className="flex gap-1.5">
                <div className="h-4 w-14 skeleton-base rounded-md" />
                <div className="h-4 w-16 skeleton-base rounded-md" />
              </div>
            </div>
          </div>
          <div className="h-10 skeleton-base rounded-xl" />
        </div>
      ))}
    </div>
  );
}

export default function WatchlistPage() {
  const queryClient = useQueryClient();
  const { data: watchlist = [], isLoading: loading } = useWatchlist();
  const [activeTab, setActiveTab] = useState('to_watch');
  const { user } = useAuth();
  const { removeMutation } = useWatchlistMutation();

  const handleRemove = (e, item) => {
    e.stopPropagation(); // don't navigate into the anime
    if (!user || user.is_guest || !user.id) {
      toast.error('You need to log in to manage your vault!');
      return;
    }
    removeMutation.mutate({ userId: user.id, animeId: item.anime_id });
  };

  const toggleStatus = async (item) => {
    if (!user || user.is_guest || !user.id) {
      toast.error('You need to log in to manage your vault!');
      return;
    }
    const newStatus = item.status === 'to_watch' ? 'completed' : 'to_watch';
    const previousStatus = item.status;

    queryClient.setQueryData(['watchlist', user?.id], (prev) =>
      (prev || []).map(a => a.anime_id === item.anime_id ? { ...a, status: newStatus } : a)
    );

    if (newStatus === 'completed') toast.success('Marked as Completed!', { icon: '🏆', id: `toast-${item.anime_id}` });
    else toast.success('Moved back to Watchlist!', { icon: '⏪', id: `toast-${item.anime_id}` });

    try {
      await api.post('/api/watchlist/add', {
        user_id: String(user.id),
        anime_id: item.anime_id,
        title: item.title,
        image_url: item.image_url,
        status: newStatus,
      });
      queryClient.invalidateQueries({ queryKey: ['watchlist', user?.id] });
    } catch (err) {
      console.error('Error updating status:', err);
      queryClient.setQueryData(['watchlist', user?.id], (prev) =>
        (prev || []).map(a => a.anime_id === item.anime_id ? { ...a, status: previousStatus } : a)
      );
      toast.error('Network error. Reverted changes.', { id: `toast-${item.anime_id}` });
    }
  };

  const displayedAnime = watchlist.filter(item =>
    (activeTab === 'to_watch' && item.status === 'to_watch') ||
    (activeTab === 'completed' && item.status === 'completed')
  );

  const totalAnime     = watchlist.length;
  const totalCompleted = watchlist.filter(i => i.status === 'completed').length;
  const totalToWatch   = totalAnime - totalCompleted;

  return (
    <div className="page-container min-h-screen">

      {/* ── Header ───────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 animate-fade-in">
        <div>
          <h1 className="text-3xl sm:text-4xl font-black text-white mb-1.5">
            My Anime{' '}
            <span style={{ background: 'linear-gradient(135deg, #a78bfa, #22d3ee)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Vault
            </span>
          </h1>
          <p className="text-sm" style={{ color: 'rgba(255,255,255,0.35)' }}>Your personal collection of saved anime</p>
        </div>
        <Link to="/search"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition-all duration-200 flex-shrink-0"
          style={{ background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.2)', color: '#c4b5fd' }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(124,58,237,0.2)'; e.currentTarget.style.borderColor = 'rgba(124,58,237,0.4)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(124,58,237,0.12)'; e.currentTarget.style.borderColor = 'rgba(124,58,237,0.2)'; }}>
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Add Anime
        </Link>
      </div>

      {/* ── Stats Dashboard ───────────────────────────────── */}
      {!loading && (
        <div className="grid grid-cols-3 gap-4 mb-8 animate-fade-in">
          <StatCard label="Total Saved"   value={totalAnime}     accent="default" />
          <StatCard label="Plan to Watch" value={totalToWatch}   accent="blue" />
          <StatCard label="Completed"     value={totalCompleted} accent="green" />
        </div>
      )}

      {/* ── Tabs ─────────────────────────────────────────── */}
      <div className="flex gap-8 mb-8 animate-fade-in"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <Tab active={activeTab === 'to_watch'} onClick={() => setActiveTab('to_watch')} count={totalToWatch}>
          Plan to Watch
        </Tab>
        <Tab active={activeTab === 'completed'} onClick={() => setActiveTab('completed')} count={totalCompleted}>
          Completed
        </Tab>
      </div>

      {/* ── Loading ───────────────────────────────────────── */}
      {loading && <VaultLoadingState />}

      {/* ── Empty State ───────────────────────────────────── */}
      {!loading && displayedAnime.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 rounded-3xl text-center animate-fade-in"
          style={{ background: 'rgba(10,10,24,0.5)', border: '1px solid rgba(255,255,255,0.05)' }}>
          <div className="w-20 h-20 rounded-3xl flex items-center justify-center mb-5 text-4xl"
            style={{ background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.15)' }}>
            {activeTab === 'completed' ? '🏆' : '📭'}
          </div>
          <h3 className="text-xl font-bold text-white mb-2">
            {activeTab === 'completed' ? 'No Completed Anime Yet' : 'Your Vault is Empty'}
          </h3>
          <p className="text-sm mb-6 max-w-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>
            {activeTab === 'completed'
              ? 'Mark an anime as completed to see it here.'
              : "You haven't added any anime to your watchlist yet."}
          </p>
          {activeTab === 'to_watch' && (
            <Link to="/search"
              className="px-6 py-3 rounded-xl text-sm font-bold text-white transition-all"
              style={{ background: 'linear-gradient(135deg, #7c3aed, #6d28d9)', boxShadow: '0 4px 16px rgba(124,58,237,0.35)' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(124,58,237,0.5)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(124,58,237,0.35)'; }}>
              Browse Anime
            </Link>
          )}
        </div>
      )}

      {/* ── Watchlist Grid ────────────────────────────────── */}
      {!loading && displayedAnime.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 animate-slide-up">
          {displayedAnime.map((item) => {
            const fixedAnimeForCard = { ...item, id: item.anime_id, uid: item.anime_id, mal_id: item.anime_id };
            return (
              <div key={fixedAnimeForCard.uid} className="flex flex-col gap-2.5">

                {/* Card + remove (−) button overlay */}
                <div className="relative group/card">
                  <AnimeCard anime={fixedAnimeForCard} />

                  {/* ── Remove (−) button ── */}
                  <button
                    onClick={(e) => handleRemove(e, item)}
                    title="Remove from Vault"
                    className="absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center
                               opacity-0 group-hover/card:opacity-100 transition-all duration-200
                               hover:scale-110 active:scale-95 z-10"
                    style={{
                      background: 'rgba(239,68,68,0.15)',
                      border: '1px solid rgba(239,68,68,0.35)',
                      color: '#f87171',
                      backdropFilter: 'blur(4px)',
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.background = 'rgba(239,68,68,0.35)';
                      e.currentTarget.style.borderColor = 'rgba(239,68,68,0.7)';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.background = 'rgba(239,68,68,0.15)';
                      e.currentTarget.style.borderColor = 'rgba(239,68,68,0.35)';
                    }}
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4" />
                    </svg>
                  </button>
                </div>

                {/* ── Status toggle button ── */}
                <button
                  onClick={() => toggleStatus(item)}
                  className="w-full py-3 rounded-xl text-xs font-bold transition-all duration-300 flex items-center justify-center gap-2"
                  style={item.status === 'to_watch' ? {
                    background: 'rgba(16,185,129,0.08)',
                    border: '1px solid rgba(16,185,129,0.2)',
                    color: '#6ee7b7',
                  } : {
                    background: 'rgba(6,182,212,0.08)',
                    border: '1px solid rgba(6,182,212,0.2)',
                    color: '#67e8f9',
                  }}
                  onMouseEnter={e => {
                    if (item.status === 'to_watch') { e.currentTarget.style.background = 'rgba(16,185,129,0.18)'; }
                    else { e.currentTarget.style.background = 'rgba(6,182,212,0.15)'; }
                  }}
                  onMouseLeave={e => {
                    if (item.status === 'to_watch') { e.currentTarget.style.background = 'rgba(16,185,129,0.08)'; }
                    else { e.currentTarget.style.background = 'rgba(6,182,212,0.08)'; }
                  }}
                >
                  {item.status === 'to_watch' ? (
                    <>
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                      Mark as Completed
                    </>
                  ) : (
                    <>
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
                      </svg>
                      Move to Watchlist
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
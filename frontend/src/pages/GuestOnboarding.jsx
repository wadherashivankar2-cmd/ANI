import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { getAccessToken } from '../services/api';
import { useSaveColdStartPreferences } from '../hooks/useColdStartMutations';
import { useQueryClient } from '@tanstack/react-query';

/* ── Genre definitions ───────────────────────────────────────────── */
const GENRES = [
  { name: 'Action',       icon: '⚔️',  desc: 'High-octane fights & epic battles',        color: 'rgba(239,68,68,0.12)',   border: 'rgba(239,68,68,0.22)',   text: '#fca5a5',  glow: 'rgba(239,68,68,0.25)'    },
  { name: 'Adventure',    icon: '🗺️',  desc: 'Grand journeys & mysterious worlds',       color: 'rgba(245,158,11,0.1)',   border: 'rgba(245,158,11,0.22)',  text: '#fcd34d',  glow: 'rgba(245,158,11,0.22)'   },
  { name: 'Comedy',       icon: '🤣',  desc: 'Hilarious moments & pure laughs',          color: 'rgba(234,179,8,0.1)',    border: 'rgba(234,179,8,0.22)',   text: '#fde047',  glow: 'rgba(234,179,8,0.22)'    },
  { name: 'Drama',        icon: '🎭',  desc: 'Emotional depth & heavy conflicts',         color: 'rgba(124,58,237,0.12)',  border: 'rgba(124,58,237,0.25)',  text: '#c4b5fd',  glow: 'rgba(124,58,237,0.25)'   },
  { name: 'Fantasy',      icon: '🦄',  desc: 'Magic, mythical beasts & wonders',         color: 'rgba(139,92,246,0.12)',  border: 'rgba(139,92,246,0.25)', text: '#a78bfa',   glow: 'rgba(139,92,246,0.28)'   },
  { name: 'Romance',      icon: '💖',  desc: 'Sweet love stories & heartfelt bonds',      color: 'rgba(236,72,153,0.1)',   border: 'rgba(236,72,153,0.22)',  text: '#f9a8d4',  glow: 'rgba(236,72,153,0.22)'   },
  { name: 'Sci-Fi',       icon: '🚀',  desc: 'Advanced tech & futuristic worlds',         color: 'rgba(6,182,212,0.1)',    border: 'rgba(6,182,212,0.22)',   text: '#67e8f9',  glow: 'rgba(6,182,212,0.22)'    },
  { name: 'Slice of Life',icon: '🎒',  desc: 'Charming, cozy everyday moments',          color: 'rgba(20,184,166,0.1)',   border: 'rgba(20,184,166,0.22)',  text: '#99f6e4',  glow: 'rgba(20,184,166,0.22)'   },
  { name: 'Supernatural', icon: '👻',  desc: 'Spirits, ghosts & unexplained powers',     color: 'rgba(168,85,247,0.12)',  border: 'rgba(168,85,247,0.25)',  text: '#d8b4fe',  glow: 'rgba(168,85,247,0.28)'   },
  { name: 'Mystery',      icon: '🔍',  desc: 'Mind-bending puzzles & crime solving',     color: 'rgba(79,70,229,0.12)',   border: 'rgba(79,70,229,0.25)',   text: '#a5b4fc',  glow: 'rgba(79,70,229,0.25)'    },
  { name: 'Sports',       icon: '⚽',  desc: 'Intense competition & teamwork',            color: 'rgba(16,185,129,0.1)',   border: 'rgba(16,185,129,0.22)',  text: '#6ee7b7',  glow: 'rgba(16,185,129,0.22)'   },
  { name: 'Horror',       icon: '🧟',  desc: 'Spooky thrills & chilling mysteries',      color: 'rgba(220,38,38,0.12)',   border: 'rgba(220,38,38,0.22)',   text: '#fca5a5',  glow: 'rgba(220,38,38,0.22)'    },
];

/* ── Step dots (top progress) ────────────────────────────────────── */
function StepIndicator({ step = 1 }) {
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

/* ── Genre card ──────────────────────────────────────────────────── */
function GenreCard({ genre, isSelected, onToggle }) {
  const [hovered, setHovered] = useState(false);

  return (
    <button
      type="button"
      onClick={() => onToggle(genre.name)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative text-left rounded-2xl p-4 transition-all duration-300 overflow-hidden outline-none"
      style={{
        background: isSelected ? genre.color : hovered ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.02)',
        border: `1px solid ${isSelected ? genre.border : hovered ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.06)'}`,
        boxShadow: isSelected ? `0 4px 24px ${genre.glow}` : hovered ? '0 4px 16px rgba(0,0,0,0.3)' : 'none',
        transform: isSelected ? 'scale(1.02)' : hovered ? 'scale(1.01)' : 'scale(1)',
      }}
    >
      {/* Selection ring */}
      {isSelected && (
        <div className="absolute inset-0 rounded-2xl pointer-events-none"
          style={{ boxShadow: `inset 0 0 0 1.5px ${genre.border}` }} />
      )}

      <div className="flex items-start gap-3">
        {/* Icon */}
        <div className="text-2xl flex-shrink-0 transition-transform duration-300"
          style={{ transform: hovered || isSelected ? 'scale(1.15)' : 'scale(1)' }}>
          {genre.icon}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold leading-snug transition-colors"
              style={{ color: isSelected ? genre.text : hovered ? 'white' : 'rgba(255,255,255,0.8)' }}>
              {genre.name}
            </span>
            {isSelected && (
              <span className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ background: genre.text, boxShadow: `0 0 8px ${genre.glow}` }}>
                <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="#04040f" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </span>
            )}
          </div>
          <p className="text-xs mt-0.5 leading-normal"
            style={{ color: isSelected ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.3)' }}>
            {genre.desc}
          </p>
        </div>
      </div>
    </button>
  );
}

/* ── Main Component ──────────────────────────────────────────────── */
export default function GuestOnboarding() {
  const [selected, setSelected] = useState([]);
  const navigate = useNavigate();
  const { isAuthenticated, user, setUser, updateToken } = useAuth();
  const saveColdStartPreferences = useSaveColdStartPreferences();
  const queryClient = useQueryClient();

  const handleToggle = (genreName) => {
    if (selected.includes(genreName)) {
      setSelected(selected.filter(g => g !== genreName));
    } else {
      if (selected.length >= 3) {
        toast.error('Select exactly 3 genres — deselect one first.', { id: 'genre-limit' });
        return;
      }
      setSelected([...selected, genreName]);
    }
  };

  const handleEnterGuild = async () => {
    if (selected.length !== 3) {
      toast.error('Please select exactly 3 genres to continue.');
      return;
    }

    if (isAuthenticated && !user?.is_guest) {
      try {
        localStorage.setItem('guest_genres', JSON.stringify(selected));
        await saveColdStartPreferences.mutateAsync({ genres: selected, animes: [] });
        toast.success('Genres saved! Now pick your favourite anime.');
        navigate('/guest/anime-selection');
      } catch (error) {
        if (error.response?.status === 401) {
          setUser(null);
          updateToken(null);
          localStorage.removeItem('user');
          localStorage.removeItem('access_token');
          localStorage.removeItem('guest_recommendations');
          localStorage.removeItem('guest_recommendations_timestamp');
          localStorage.removeItem('guest_selected_anime');
          queryClient.clear();
          localStorage.setItem('guest_genres', JSON.stringify(selected));
          toast('Session expired. Continuing as guest…', { icon: '👋' });
          navigate('/guest/anime-selection');
        } else {
          toast.error('Failed to save preferences. Please try again.');
        }
      }
    } else {
      localStorage.removeItem('guest_recommendations');
      localStorage.removeItem('guest_recommendations_timestamp');
      localStorage.removeItem('guest_selected_anime');
      queryClient.clear();
      localStorage.setItem('guest_genres', JSON.stringify(selected));
      toast.success('Genres locked in! Now pick 2 anime.');
      navigate('/guest/anime-selection');
    }
  };

  const remaining = 3 - selected.length;

  return (
    <div className="w-full min-h-screen flex items-start justify-center py-10 px-4"
      style={{ background: '#04040f' }}>

      {/* Ambient orbs */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.1) 0%, transparent 70%)', filter: 'blur(60px)' }} />
        <div className="absolute -bottom-40 -right-40 w-[500px] h-[500px] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.07) 0%, transparent 70%)', filter: 'blur(80px)' }} />
        <div className="absolute inset-0"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.035) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }} />
      </div>

      <div className="relative z-10 w-full max-w-3xl animate-fade-in-up">

        {/* ── Card ──────────────────────────────────────── */}
        <div className="rounded-3xl overflow-hidden"
          style={{
            background: 'rgba(8, 8, 20, 0.92)',
            border: '1px solid rgba(255,255,255,0.07)',
            backdropFilter: 'blur(32px)',
            WebkitBackdropFilter: 'blur(32px)',
            boxShadow: '0 32px 80px rgba(0,0,0,0.6), 0 0 60px rgba(124,58,237,0.1)',
          }}>

          {/* Top gradient bar */}
          <div className="h-1 w-full"
            style={{ background: 'linear-gradient(90deg, #7c3aed, #a78bfa 40%, #06b6d4 70%, #22d3ee)' }} />

          <div className="p-8 sm:p-10">

            {/* Step indicator */}
            <StepIndicator step={1} />

            {/* Header */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase mb-5"
                style={{
                  background: 'rgba(124,58,237,0.1)',
                  border: '1px solid rgba(124,58,237,0.22)',
                  color: '#c4b5fd',
                }}>
                <span className="w-1.5 h-1.5 rounded-full animate-pulse-subtle" style={{ background: '#a78bfa' }} />
                Step 1 of 2 — Genre Preferences
              </div>
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight mb-3 text-white leading-tight">
                What kind of anime{' '}
                <span style={{
                  background: 'linear-gradient(135deg, #a78bfa 0%, #7c3aed 40%, #06b6d4 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}>
                  moves you?
                </span>
              </h1>
              <p className="text-sm max-w-md mx-auto" style={{ color: 'rgba(255,255,255,0.4)' }}>
                Pick <span className="font-bold" style={{ color: '#a78bfa' }}>exactly 3 genres</span> and we'll forge a personalized recommendation engine just for you.
              </p>
            </div>

            {/* ── Progress tracker ─────────────────────── */}
            <div className="mb-8 max-w-sm mx-auto">
              <div className="flex justify-between items-center mb-2.5">
                <span className="text-xs font-bold tracking-widest uppercase" style={{ color: 'rgba(255,255,255,0.3)' }}>
                  Genres Selected
                </span>
                <span className="text-xs font-bold tabular-nums"
                  style={{ color: selected.length === 3 ? '#6ee7b7' : '#a78bfa' }}>
                  {selected.length} / 3
                </span>
              </div>
              <div className="w-full rounded-full overflow-hidden h-2"
                style={{ background: 'rgba(255,255,255,0.06)' }}>
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${(selected.length / 3) * 100}%`,
                    background: selected.length === 3
                      ? 'linear-gradient(90deg, #10b981, #6ee7b7)'
                      : 'linear-gradient(90deg, #7c3aed, #a78bfa, #06b6d4)',
                    boxShadow: selected.length === 3 ? '0 0 10px rgba(16,185,129,0.5)' : '0 0 10px rgba(124,58,237,0.5)',
                  }}
                />
              </div>
              <p className="text-[11px] text-center mt-2" style={{ color: 'rgba(255,255,255,0.25)' }}>
                {selected.length === 3
                  ? '✓ Genre matrix calibrated — ready to proceed!'
                  : `${remaining} more selection${remaining > 1 ? 's' : ''} needed`}
              </p>

              {/* Selected chips */}
              {selected.length > 0 && (
                <div className="flex flex-wrap gap-2 justify-center mt-3">
                  {selected.map(g => {
                    const genre = GENRES.find(x => x.name === g);
                    return (
                      <button
                        key={g}
                        onClick={() => handleToggle(g)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold transition-all"
                        style={{
                          background: genre?.color || 'rgba(124,58,237,0.1)',
                          border: `1px solid ${genre?.border || 'rgba(124,58,237,0.2)'}`,
                          color: genre?.text || '#c4b5fd',
                        }}
                      >
                        {genre?.icon} {g}
                        <span style={{ opacity: 0.6 }}>×</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* ── Genre Grid ───────────────────────────── */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-8">
              {GENRES.map(genre => (
                <GenreCard
                  key={genre.name}
                  genre={genre}
                  isSelected={selected.includes(genre.name)}
                  onToggle={handleToggle}
                />
              ))}
            </div>

            {/* ── Footer actions ───────────────────────── */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6"
              style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>

              <button
                type="button"
                onClick={() => isAuthenticated ? navigate('/dashboard') : navigate('/login')}
                className="flex items-center gap-2 text-sm font-semibold transition-all group"
                style={{ color: 'rgba(255,255,255,0.3)' }}
                onMouseEnter={e => e.currentTarget.style.color = 'rgba(255,255,255,0.6)'}
                onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.3)'}
              >
                <svg className="w-4 h-4 transition-transform group-hover:-translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                {isAuthenticated ? 'Skip for Now' : 'Back to Login'}
              </button>

              <button
                type="button"
                onClick={handleEnterGuild}
                disabled={selected.length !== 3}
                className="flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl font-black text-sm text-white transition-all duration-300 sm:min-w-[200px]"
                style={selected.length === 3 ? {
                  background: 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 50%, #5b21b6 100%)',
                  boxShadow: '0 8px 32px rgba(124,58,237,0.5), inset 0 1px 0 rgba(255,255,255,0.1)',
                  cursor: 'pointer',
                } : {
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.07)',
                  color: 'rgba(255,255,255,0.2)',
                  cursor: 'not-allowed',
                }}
                onMouseEnter={e => {
                  if (selected.length === 3) {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 14px 40px rgba(124,58,237,0.65), inset 0 1px 0 rgba(255,255,255,0.12)';
                  }
                }}
                onMouseLeave={e => {
                  if (selected.length === 3) {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 8px 32px rgba(124,58,237,0.5), inset 0 1px 0 rgba(255,255,255,0.1)';
                  }
                }}
              >
                {selected.length === 3 ? (
                  <>
                    Continue to Step 2
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </>
                ) : (
                  `Select ${remaining} more genre${remaining !== 1 ? 's' : ''}`
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

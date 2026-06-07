import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { getAccessToken } from '../services/api';
import { useSaveColdStartPreferences } from '../hooks/useColdStartMutations';
import { useQueryClient } from '@tanstack/react-query';

const GENRES = [
  { name: 'Action', icon: '⚔️', desc: 'High-octane fights & epic battles' },
  { name: 'Adventure', icon: '🗺️', desc: 'Grand journeys & mysterious worlds' },
  { name: 'Comedy', icon: '🤣', desc: 'Hilarious moments & pure laughs' },
  { name: 'Drama', icon: '🎭', desc: 'Emotional depth & heavy conflicts' },
  { name: 'Fantasy', icon: '🦄', desc: 'Magic, mythical beasts & wonders' },
  { name: 'Romance', icon: '💖', desc: 'Sweet love stories & heartfelt bonds' },
  { name: 'Sci-Fi', icon: '🚀', desc: 'Advanced tech & futuristic worlds' },
  { name: 'Slice of Life', icon: '🎒', desc: 'Charming, cozy everyday moments' },
  { name: 'Supernatural', icon: '👻', desc: 'Spirits, ghosts & unexplained powers' },
  { name: 'Mystery', icon: '🔍', desc: 'Mind-bending puzzles & crime solving' },
  { name: 'Sports', icon: '⚽', desc: 'Intense competition & teamwork' },
  { name: 'Horror', icon: '🧟', desc: 'Spooky thrills & chilling mysteries' },
];

export default function GuestOnboarding() {
  const [selected, setSelected] = useState([]);
  const navigate = useNavigate();
  const { isAuthenticated, user, setUser, updateToken } = useAuth();
  const saveColdStartPreferences = useSaveColdStartPreferences();
  const queryClient = useQueryClient();

  const handleToggle = (genreName) => {
    if (selected.includes(genreName)) {
      setSelected(selected.filter((g) => g !== genreName));
    } else {
      if (selected.length >= 3) {
        toast.error('You can only select exactly 3 genres! Deselect one to choose another.', {
          id: 'genre-limit',
        });
        return;
      }
      setSelected([...selected, genreName]);
    }
  };

  const handleEnterGuild = async () => {
    if (selected.length !== 3) {
      toast.error('Please select exactly 3 genres to proceed!');
      return;
    }

    console.log('handleEnterGuild called, isAuthenticated:', isAuthenticated);

    if (isAuthenticated && !user?.is_guest) {
      // For authenticated users, save genres to database using mutation
      try {
        console.log('Saving preferences to database...');
        console.log('Token before saveColdStartPreferences:', getAccessToken());
        localStorage.setItem('guest_genres', JSON.stringify(selected));
        await saveColdStartPreferences.mutateAsync({ genres: selected, animes: [] });
        toast.success('Genres saved! Now select your favorite anime.');
        // Continue to anime selection to complete onboarding
        navigate('/guest/anime-selection');
      } catch (error) {
        console.error('Error saving preferences:', error);
        // If auth fails (401), clear stale auth and fall back to guest flow
        if (error.response?.status === 401) {
          console.log('401 error, falling back to guest flow');
          setUser(null);
          updateToken(null);
          localStorage.removeItem('user');
          localStorage.removeItem('access_token');
          toast('Session expired. Continuing as guest...', { icon: '👋' });

          // Clear guest cache & localStorage recommendations/anime on fallback as well
          localStorage.removeItem('guest_recommendations');
          localStorage.removeItem('guest_recommendations_timestamp');
          localStorage.removeItem('guest_selected_anime');
          queryClient.clear();

          // Fall back to guest flow
          localStorage.setItem('guest_genres', JSON.stringify(selected));
          navigate('/guest/anime-selection');
        } else {
          toast.error('Failed to save preferences. Please try again.');
          console.error('Error saving preferences:', error);
        }
      }
    } else {
      // For guests, clear existing recommendations/selected anime cache
      localStorage.removeItem('guest_recommendations');
      localStorage.removeItem('guest_recommendations_timestamp');
      localStorage.removeItem('guest_selected_anime');
      
      // Invalidate guest TanStack Query caches so fresh fetches are triggered
      queryClient.clear();

      // Save new genres to localStorage
      localStorage.setItem('guest_genres', JSON.stringify(selected));
      toast.success('Anime matrix loaded! Welcome to the Guild!');

      // Route to Guest Anime Selection
      navigate('/guest/anime-selection');
    }
  };

  const remaining = 3 - selected.length;

  return (
    <div className="max-w-4xl w-full bg-black/50 backdrop-blur-2xl rounded-3xl p-8 sm:p-12 border border-cyan-500/30 shadow-[0_0_60px_-10px_rgba(6,182,212,0.3)] text-gray-100 relative z-10 animate-fade-in">
      
      {/* Decorative floating lights */}
      <div className="absolute -top-10 -left-10 w-40 h-40 bg-cyan-500/10 rounded-full blur-[80px] pointer-events-none" />
      <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-purple-500/10 rounded-full blur-[80px] pointer-events-none" />

      {/* Header */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-xs font-semibold text-cyan-400 uppercase tracking-widest mb-4">
          ✨ Preference Setup
        </div>
        <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-teal-300 to-blue-500 drop-shadow-md">
          Forge Your Anime Path
        </h2>
        <p className="text-cyan-100/70 mt-3 text-base sm:text-lg max-w-xl mx-auto font-medium">
          Select <span className="text-cyan-400 font-extrabold">exactly 3 genres</span> to summon custom-tailored recommendations.
        </p>
      </div>

      {/* Selection Progress Bar */}
      <div className="mb-10 max-w-md mx-auto bg-black/40 border border-cyan-900/30 p-4 rounded-2xl">
        <div className="flex justify-between items-center mb-2 text-sm font-semibold tracking-wide uppercase">
          <span className="text-cyan-400">Summoning Status</span>
          <span className={selected.length === 3 ? "text-green-400 animate-pulse" : "text-cyan-300"}>
            {selected.length} / 3 Selected
          </span>
        </div>
        <div className="w-full bg-cyan-950/40 rounded-full h-3 overflow-hidden border border-cyan-900/40">
          <div 
            className="h-full bg-gradient-to-r from-cyan-500 via-teal-400 to-blue-500 rounded-full transition-all duration-500 ease-out shadow-[0_0_10px_rgba(6,182,212,0.6)]"
            style={{ width: `${(selected.length / 3) * 100}%` }}
          />
        </div>
        <p className="text-xs text-center text-cyan-300/60 mt-2 italic">
          {remaining > 0 ? `Awaiting ${remaining} more genre selection${remaining > 1 ? 's' : ''}...` : 'Genre matrix fully calibrated!'}
        </p>
      </div>

      {/* Responsive Genre Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-10">
        {GENRES.map((genre) => {
          const isSelected = selected.includes(genre.name);
          return (
            <button
              key={genre.name}
              type="button"
              onClick={() => handleToggle(genre.name)}
              className={`
                group text-left p-5 rounded-2xl border transition-all duration-300 relative overflow-hidden outline-none flex items-center gap-3
                ${isSelected 
                  ? 'bg-gradient-to-br from-cyan-950/70 to-blue-950/60 border-cyan-400/80 shadow-[0_0_20px_rgba(6,182,212,0.35)] scale-[1.03] ring-1 ring-cyan-400/50' 
                  : 'bg-black/45 border-cyan-950 hover:border-cyan-500/40 hover:bg-cyan-950/20 hover:scale-[1.01]'
                }
              `}
            >
              {/* Subtle background glow for selected card */}
              {isSelected && (
                <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/5 to-purple-500/5 pointer-events-none" />
              )}
              
              {/* Icon Container */}
              <div className="text-2xl flex-shrink-0">
                <span className={`
                  block transition-transform duration-300 group-hover:scale-125
                  ${isSelected ? 'drop-shadow-[0_0_5px_rgba(6,182,212,0.8)]' : ''}
                `}>
                  {genre.icon}
                </span>
              </div>
              
              {/* Stacked Text Container */}
              <div className="flex flex-col items-start justify-center">
                <span className={`
                  font-bold tracking-wide text-base transition-colors leading-tight
                  ${isSelected ? 'text-cyan-300' : 'text-gray-200 group-hover:text-cyan-400'}
                `}>
                  {genre.name}
                </span>
                <span className="text-xs text-gray-400/85 mt-0.5 leading-normal group-hover:text-gray-300">
                  {genre.desc}
                </span>
              </div>

              {/* Selection Dot */}
              <div className={`
                absolute top-3 right-3 w-2.5 h-2.5 rounded-full transition-all duration-300
                ${isSelected 
                  ? 'bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,1)]' 
                  : 'bg-transparent border border-cyan-900'
                }
              `} />
            </button>
          );
        })}
      </div>

      {/* Submission Actions */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-6 border-t border-cyan-950">
        <button
          type="button"
          onClick={() => isAuthenticated ? navigate('/dashboard') : navigate('/login')}
          className="text-gray-400 hover:text-cyan-400 transition-colors text-sm font-semibold flex items-center gap-2 group"
        >
          <svg className="w-4 h-4 transform group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          {isAuthenticated ? 'Skip for Now' : 'Back to Login'}
        </button>

        <button
          type="button"
          onClick={handleEnterGuild}
          disabled={selected.length !== 3}
          className={`
            px-8 py-4 rounded-xl font-black text-lg tracking-wide uppercase transition-all duration-300 w-full sm:w-auto
            ${selected.length === 3 
              ? 'bg-gradient-to-r from-cyan-500 via-teal-500 to-blue-600 text-white shadow-[0_0_30px_rgba(6,182,212,0.5)] cursor-pointer hover:shadow-[0_0_40px_rgba(6,182,212,0.8)] hover:scale-105 active:scale-95' 
              : 'bg-cyan-950/30 border border-cyan-900/50 text-cyan-600/50 cursor-not-allowed'
            }
          `}
        >
          Enter Guild ⛩️
        </button>
      </div>

    </div>
  );
}

import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useWatchlist } from '../hooks/useWatchlist';
import { useWatchlistMutation } from '../hooks/useWatchlistMutation';
import { useQueryClient } from '@tanstack/react-query';
import { getAnimeDetails } from '../services/animeService';

/* ── Safe image with fallback ────────────────────────────────────── */
function SafeAnimeImage({ src, title }) {
  const [error, setError] = useState(false);
  if (error || !src) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-3 text-center select-none"
        style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.08), rgba(6,182,212,0.05))' }}>
        <div className="w-10 h-10 rounded-xl mb-2 flex items-center justify-center"
          style={{ background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.2)' }}>
          <svg className="w-5 h-5 text-brand-400/60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
          </svg>
        </div>
        <span className="text-xs font-semibold line-clamp-2 px-1" style={{ color: 'rgba(255,255,255,0.35)' }}>{title}</span>
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={title}
      onError={() => setError(true)}
      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
      loading="lazy"
    />
  );
}

/* ── Genre parser (reused) ───────────────────────────────────────── */
function parseGenres(genresData) {
  if (!genresData) return [];
  let rawList = [];
  if (Array.isArray(genresData)) {
    rawList = genresData;
  } else if (typeof genresData === 'string') {
    const trimmed = genresData.trim();
    if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
      try {
        const parsed = JSON.parse(trimmed.replace(/'/g, '"'));
        if (Array.isArray(parsed)) rawList = parsed;
      } catch {
        rawList = trimmed.replace(/[\[\]']/g, '').split(',').map(s => s.trim()).filter(Boolean);
      }
    } else {
      rawList = trimmed.split(',').map(s => s.trim()).filter(Boolean);
    }
  }
  return rawList.map(g => (typeof g === 'string' ? g : g?.name || null)).filter(Boolean);
}

/* ── Watchlist Toggle Button ─────────────────────────────────────── */
function WatchlistButton({ isInVault, isPending, onClick }) {
  return (
    <button
      onClick={onClick}
      disabled={isPending}
      title={isInVault ? 'Remove from Vault' : 'Add to Vault'}
      className="absolute top-2.5 left-2.5 z-20 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300"
      style={{
        background: isInVault ? 'rgba(239,68,68,0.85)' : 'rgba(10,10,24,0.75)',
        border: `1px solid ${isInVault ? 'rgba(239,68,68,0.5)' : 'rgba(255,255,255,0.12)'}`,
        backdropFilter: 'blur(8px)',
        boxShadow: isInVault ? '0 4px 12px rgba(239,68,68,0.3)' : '0 2px 8px rgba(0,0,0,0.4)',
        transform: isPending ? 'scale(0.9)' : 'scale(1)',
      }}
    >
      {isInVault ? (
        <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4" />
        </svg>
      ) : (
        <svg className="w-3.5 h-3.5 text-white/80" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
        </svg>
      )}
    </button>
  );
}

/* ── Main Card Component ─────────────────────────────────────────── */
export default function AnimePosterCard({
  anime,
  onAddToWatchlist,
  promptLogin,
  isAuthenticated,
  onClick,
  customClass = '',
  renderOverlay,
  renderActionButton,
  hideWatchlistButton = false,
}) {
  const { user } = useAuth();
  const { data: watchlist = [] } = useWatchlist();
  const { addMutation, removeMutation } = useWatchlistMutation();
  const queryClient = useQueryClient();
  const token = localStorage.getItem('access_token');

  const animeId = parseInt(anime.uid || anime.id);
  const isInVault = watchlist.some(item => item.anime_id === animeId);
  const isPending = addMutation.isPending || removeMutation.isPending;
  const parsedGenres = parseGenres(anime.genres || anime.genre);

  const handleClick = () => onClick && onClick(anime);

  const handlePrefetch = () => {
    if (animeId) {
      queryClient.prefetchQuery({
        queryKey: ['anime-details', String(animeId)],
        queryFn: () => getAnimeDetails(String(animeId)),
        staleTime: 1000 * 60 * 60,
      });
    }
  };

  const handleToggleWatchlist = (e) => {
    e.stopPropagation();
    if (onAddToWatchlist) { onAddToWatchlist(anime); return; }
    if (!user || user.is_guest) {
      if (promptLogin) promptLogin(`add "${anime.title}" to your permanent Anime Vault`);
      return;
    }
    if (isInVault) {
      removeMutation.mutate({ userId: user.id, animeId, token });
    } else {
      addMutation.mutate({ userId: user.id, anime, token });
    }
  };

  return (
    <div
      onClick={handleClick}
      onMouseEnter={handlePrefetch}
      onFocus={handlePrefetch}
      className={`group relative rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 ${customClass}`}
      style={{
        background: 'rgba(12, 12, 28, 0.8)',
        border: '1px solid rgba(255,255,255,0.06)',
        boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = 'rgba(124,58,237,0.35)';
        e.currentTarget.style.boxShadow = '0 8px 40px rgba(0,0,0,0.6), 0 0 0 1px rgba(124,58,237,0.2)';
        e.currentTarget.style.transform = 'translateY(-4px)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)';
        e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.4)';
        e.currentTarget.style.transform = 'translateY(0)';
      }}
    >
      {/* ── Poster Image Area ───────────────────────────────── */}
      <div className="relative aspect-[3/4] overflow-hidden">
        <SafeAnimeImage src={anime.image_url} title={anime.title} />

        {/* Gradient overlay on hover */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
          style={{ background: 'linear-gradient(to top, rgba(4,4,15,0.95) 0%, rgba(4,4,15,0.4) 40%, transparent 70%)' }} />

        {/* Score badge — bottom right */}
        {anime.score && (
          <div className="absolute bottom-2.5 right-2.5 z-20 flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold"
            style={{
              background: 'rgba(10,10,20,0.85)',
              border: '1px solid rgba(251,191,36,0.3)',
              color: '#fbbf24',
              backdropFilter: 'blur(8px)',
              boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
            }}>
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            {anime.score}
          </div>
        )}

        {/* Watchlist toggle — top left */}
        {!hideWatchlistButton && (
          <WatchlistButton isInVault={isInVault} isPending={isPending} onClick={handleToggleWatchlist} />
        )}

        {/* Hover content overlay (title + genres visible on hover) */}
        <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 z-10">
          <h3 className="text-sm font-bold text-white line-clamp-2 mb-1.5">{anime.title}</h3>
          {parsedGenres.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {parsedGenres.slice(0, 2).map(genre => (
                <span key={genre} className="genre-badge text-[9px]">{genre}</span>
              ))}
            </div>
          )}
        </div>

        {/* Custom overlay */}
        {renderOverlay && renderOverlay(anime)}
      </div>

      {/* ── Card Info (below image) ─────────────────────────── */}
      <div className="p-3">
        <h3 className="text-sm font-semibold text-white/90 line-clamp-2 leading-snug mb-2 group-hover:text-white transition-colors">
          {anime.title}
        </h3>

        {parsedGenres.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {parsedGenres.slice(0, 2).map(genre => (
              <span key={genre} className="genre-badge">{genre}</span>
            ))}
            {parsedGenres.length > 2 && (
              <span className="genre-badge" style={{ color: 'rgba(196,181,253,0.5)' }}>+{parsedGenres.length - 2}</span>
            )}
          </div>
        )}

        {renderActionButton && (
          <div className="mt-2">{renderActionButton(anime)}</div>
        )}
      </div>
    </div>
  );
}

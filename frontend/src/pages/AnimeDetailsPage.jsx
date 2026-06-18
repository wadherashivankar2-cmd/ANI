import { useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import AnimeHeader from '../components/AnimeHeader';
import AnimeInfo from '../components/AnimeInfo';
import VideoPlayer from '../components/VideoPlayer';
import Skeleton from '../components/Skeleton';
import { getAnimeDetails } from '../services/animeService';
import { useAuth } from '../context/AuthContext';
import { useWatchlist } from '../hooks/useWatchlist';
import api from '../services/api';

/* ── Loading skeleton ────────────────────────────────────────────── */
function AnimeDetailsSkeleton() {
  return (
    <div className="page-container grid grid-cols-1 md:grid-cols-3 gap-8 animate-fade-in">
      {/* Left */}
      <div className="flex flex-col gap-4">
        <Skeleton className="aspect-[3/4] w-full" variant="rectangular" />
        <Skeleton className="h-14" variant="rectangular" />
      </div>
      {/* Right */}
      <div className="md:col-span-2 space-y-8">
        <div>
          <Skeleton variant="title" className="mb-4" />
          <div className="flex gap-3">
            <Skeleton className="w-20 h-7 rounded-full" />
            <Skeleton className="w-16 h-7 rounded-full" />
            <Skeleton className="w-24 h-7 rounded-full" />
          </div>
        </div>
        <div className="space-y-3">
          <Skeleton className="h-3.5 w-1/4" variant="text" />
          <div className="flex gap-2">
            <Skeleton className="w-16 h-6 rounded-full" />
            <Skeleton className="w-20 h-6 rounded-full" />
            <Skeleton className="w-16 h-6 rounded-full" />
          </div>
        </div>
        <div className="space-y-2.5">
          <Skeleton className="h-3.5 w-1/4" variant="text" />
          <Skeleton variant="text" />
          <Skeleton variant="text" />
          <Skeleton variant="text" />
          <Skeleton variant="text" className="w-5/6" />
          <Skeleton variant="text" className="w-4/6" />
        </div>
      </div>
    </div>
  );
}

export default function AnimeDetailsPage() {
  const { id } = useParams();
  const queryClient = useQueryClient();
  const { user }    = useAuth();
  const { data: watchlist = [] } = useWatchlist();

  const isInVault = watchlist.some(item => item.anime_id === parseInt(id));

  const { data: anime, isLoading, error } = useQuery({
    queryKey: ['anime-details', id],
    queryFn: () => getAnimeDetails(id),
    staleTime: 1000 * 60 * 60,
  });

  const handleToggleWatchlist = async () => {
    if (!user || user.is_guest || !user.id) {
      toast.error('You need to log in to manage your vault!');
      return;
    }
    const previousState = isInVault;
    const newState      = !isInVault;

    if (newState) {
      queryClient.setQueryData(['watchlist', user?.id], (prev) => [
        ...(prev || []),
        { anime_id: parseInt(id), title: anime.title, image_url: anime.image_url, status: 'to_watch' },
      ]);
      toast.success('Added to Vault!', { icon: '✨', id: `toast-add-${id}` });
    } else {
      queryClient.setQueryData(['watchlist', user?.id], (prev) =>
        (prev || []).filter(item => item.anime_id !== parseInt(id))
      );
      toast.success('Removed from Vault!', { icon: '🗑️', id: `toast-remove-${id}` });
    }

    try {
      if (previousState) {
        await api.delete(`/api/watchlist/${user.id}/${id}`);
      } else {
        await api.post('/api/watchlist/add', {
          user_id: String(user.id),
          anime_id: parseInt(id),
          title: anime.title,
          image_url: anime.image_url,
          status: 'to_watch',
        });
      }
      queryClient.invalidateQueries({ queryKey: ['watchlist', user?.id] });
    } catch (err) {
      console.error('Error updating status:', err);
      if (previousState) {
        queryClient.setQueryData(['watchlist', user?.id], (prev) => [
          ...(prev || []),
          { anime_id: parseInt(id), title: anime.title, image_url: anime.image_url, status: 'to_watch' },
        ]);
      } else {
        queryClient.setQueryData(['watchlist', user?.id], (prev) =>
          (prev || []).filter(item => item.anime_id !== parseInt(id))
        );
      }
      toast.error('Network error. Reverted changes.', { id: `toast-error-${id}` });
    }
  };

  if (isLoading) return <AnimeDetailsSkeleton />;

  if (error || anime?.error) {
    return (
      <div className="page-container flex flex-col items-center justify-center py-20">
        <div className="text-5xl mb-4">😔</div>
        <h2 className="text-xl font-bold text-white mb-2">Failed to load anime</h2>
        <p className="text-sm" style={{ color: 'rgba(255,255,255,0.35)' }}>Please try again later.</p>
      </div>
    );
  }

  return (
    <div className="page-container animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

        {/* ── Left: Poster ─────────────────────────────── */}
        <div className="flex flex-col gap-4">
          <div className="relative rounded-2xl overflow-hidden"
            style={{ boxShadow: '0 12px 40px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.05)' }}>
            <img
              src={anime.image_url}
              alt={anime.title}
              className="w-full object-cover"
              style={{ borderRadius: '1rem' }}
            />
            {/* Score overlay on poster */}
            {anime.score && (
              <div className="absolute top-3 right-3 score-pill">
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                {anime.score}
              </div>
            )}
          </div>

          {/* Watchlist button */}
          <button
            onClick={handleToggleWatchlist}
            className="w-full py-4 px-5 rounded-xl font-bold text-sm text-white transition-all duration-300 flex items-center justify-center gap-2.5"
            style={isInVault ? {
              background: 'rgba(239,68,68,0.12)',
              border: '1px solid rgba(239,68,68,0.25)',
              color: '#fca5a5',
            } : {
              background: 'linear-gradient(135deg, #7c3aed, #6d28d9)',
              boxShadow: '0 4px 20px rgba(124,58,237,0.4)',
            }}
            onMouseEnter={e => {
              if (isInVault) { e.currentTarget.style.background = 'rgba(239,68,68,0.2)'; }
              else { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 28px rgba(124,58,237,0.55)'; }
            }}
            onMouseLeave={e => {
              if (isInVault) { e.currentTarget.style.background = 'rgba(239,68,68,0.12)'; }
              else { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(124,58,237,0.4)'; }
            }}
          >
            {isInVault ? (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Remove from Vault
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
                Add to Vault
              </>
            )}
          </button>
        </div>

        {/* ── Right: Info ───────────────────────────────── */}
        <div className="md:col-span-2 space-y-8">
          <AnimeHeader
            title={anime.title}
            year={anime.year}
            score={anime.score}
            episodes={anime.episodes}
          />
          
          {/* Video Player */}
          {(anime.embed_url || anime.youtube_id || anime.trailer_url) && (
            <VideoPlayer
              embed_url={anime.embed_url}
              youtube_id={anime.youtube_id}
              trailer_url={anime.trailer_url}
              title={anime.title}
            />
          )}
          
          <AnimeInfo
            description={anime.description}
            genres={anime.genres}
          />
        </div>
      </div>
    </div>
  );
}
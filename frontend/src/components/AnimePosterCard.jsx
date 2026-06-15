import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useWatchlist } from '../hooks/useWatchlist';
import { useWatchlistMutation } from '../hooks/useWatchlistMutation';
import { useQueryClient } from '@tanstack/react-query';
import { getAnimeDetails } from '../services/animeService';

function SafeAnimeImage({ src, title }) {
    const [error, setError] = useState(false);

    if (error || !src) {
        return (
            <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 flex flex-col items-center justify-center p-3 text-center select-none">
                <span className="text-4xl mb-2">🎬</span>
                <span className="text-xs font-bold text-gray-400 line-clamp-2 px-1">{title}</span>
            </div>
        );
    }

    return (
        <img
            src={src}
            alt={title}
            onError={() => setError(true)}
            className="w-full h-full object-cover transition-transform duration-300 hover:scale-110"
            loading="lazy"
        />
    );
}

export default function AnimePosterCard({ 
    anime, 
    onAddToWatchlist, 
    promptLogin, 
    isAuthenticated, 
    onClick,
    customClass = '',
    renderOverlay,
    renderActionButton,
    hideWatchlistButton = false
}) {
    const { user } = useAuth();
    const { data: watchlist = [] } = useWatchlist();
    const { addMutation, removeMutation } = useWatchlistMutation();
    const queryClient = useQueryClient();
    const token = localStorage.getItem('access_token');
    
    const animeId = parseInt(anime.uid || anime.id);
    const isInVault = watchlist.some(item => item.anime_id === animeId);

    const parseGenres = (genresData) => {
        if (!genresData) return [];
        
        let rawList = [];
        if (Array.isArray(genresData)) {
            rawList = genresData;
        } else if (typeof genresData === 'string') {
            const trimmed = genresData.trim();
            if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
                try {
                    const normalized = trimmed.replace(/'/g, '"');
                    const parsed = JSON.parse(normalized);
                    if (Array.isArray(parsed)) {
                        rawList = parsed;
                    }
                } catch (e) {
                    rawList = trimmed
                        .replace(/[\[\]']/g, '')
                        .split(',')
                        .map(s => s.trim())
                        .filter(Boolean);
                }
            } else {
                rawList = trimmed.split(',').map(s => s.trim()).filter(Boolean);
            }
        }
        
        return rawList.map(genre => {
            if (typeof genre === 'string') return genre;
            if (genre && typeof genre === 'object' && genre.name) return genre.name;
            return null;
        }).filter(Boolean);
    };

    const parsedGenres = parseGenres(anime.genres || anime.genre);

    const handleClick = () => {
        if (onClick) {
            onClick(anime);
        }
    };

    const handlePrefetch = () => {
        if (animeId) {
            queryClient.prefetchQuery({
                queryKey: ["anime-details", String(animeId)],
                queryFn: () => getAnimeDetails(String(animeId)),
                staleTime: 1000 * 60 * 60
            });
        }
    };

    const handleToggleWatchlist = (e) => {
        e.stopPropagation();
        
        // If a custom handler is passed, prefer it (for backward compatibility if any)
        if (onAddToWatchlist) {
            onAddToWatchlist(anime);
            return;
        }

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
            className={`
                bg-[#111827]/80 border border-gray-700 rounded-2xl overflow-hidden transition-all duration-300
                hover:border-cyan-500 hover:shadow-[0_0_30px_rgba(6,182,212,0.3)] cursor-pointer
                ${customClass}
            `}
        >
            {anime.image_url && (
                <div className="relative aspect-[3/4] overflow-hidden">
                    <SafeAnimeImage src={anime.image_url} title={anime.title} />
                    
                    {anime.score && (
                        <div className="absolute top-3 right-3 bg-black/70 backdrop-blur-sm px-3 py-1 rounded-full z-10">
                            <span className="text-yellow-400 font-bold text-xs sm:text-sm">
                                ⭐ {anime.score}
                            </span>
                        </div>
                    )}

                    {!hideWatchlistButton && (
                        <button
                            onClick={handleToggleWatchlist}
                            className={`absolute top-3 left-3 bg-black/70 backdrop-blur-sm p-1.5 sm:p-2 rounded-full transition-colors z-10 ${isInVault ? 'hover:bg-red-600' : 'hover:bg-cyan-600'}`}
                            title={isInVault ? "Remove from Watchlist" : "Add to Watchlist"}
                        >
                            {isInVault ? (
                                <svg className="w-4 h-4 md:w-5 md:h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4" />
                                </svg>
                            ) : (
                                <svg className="w-4 h-4 md:w-5 md:h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                                </svg>
                            )}
                        </button>
                    )}

                    {/* Custom overlay injected from parents */}
                    {renderOverlay && renderOverlay(anime)}
                </div>
            )}
            
            <div className="p-3 sm:p-4 flex flex-col justify-between h-[calc(100%-75%)]">
                <div>
                    <h3 className="text-base sm:text-lg font-bold text-white mb-1.5 sm:mb-2 line-clamp-2 hover:text-cyan-400 transition-colors">
                        {anime.title}
                    </h3>
                    
                    {parsedGenres.length > 0 && (
                        <div className="flex flex-wrap gap-1 sm:gap-1.5 mt-1 sm:mt-2">
                            {parsedGenres.slice(0, 3).map((genre, index) => (
                                <span
                                    key={genre}
                                    className="px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] font-medium tracking-wide text-slate-300 bg-slate-800/50 border border-slate-700/40 rounded-md shadow-sm backdrop-blur-sm"
                                >
                                    {genre}
                                </span>
                            ))}
                            {parsedGenres.length > 3 && (
                                <span
                                    className="px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] font-medium tracking-wide text-slate-400 bg-slate-800/50 border border-slate-700/40 rounded-md shadow-sm backdrop-blur-sm"
                                >
                                    +{parsedGenres.length - 3}
                                </span>
                            )}
                        </div>
                    )}
                </div>

                {/* Custom action button at bottom of card */}
                {renderActionButton && (
                    <div className="mt-3 sm:mt-4">
                        {renderActionButton(anime)}
                    </div>
                )}
            </div>
        </div>
    );
}

import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useWatchlist } from '../hooks/useWatchlist';
import { useWatchlistMutation } from '../hooks/useWatchlistMutation';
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
    const token = localStorage.getItem('access_token');
    
    const animeId = parseInt(anime.uid || anime.id);
    const isInVault = watchlist.some(item => item.anime_id === animeId);

    const handleClick = () => {
        if (onClick) {
            onClick(anime);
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
                            <span className="text-yellow-400 font-bold text-sm">
                                ⭐ {anime.score}
                            </span>
                        </div>
                    )}

                    {!hideWatchlistButton && (
                        <button
                            onClick={handleToggleWatchlist}
                            className={`absolute top-3 left-3 bg-black/70 backdrop-blur-sm p-2 rounded-full transition-colors z-10 ${isInVault ? 'hover:bg-red-600' : 'hover:bg-cyan-600'}`}
                            title={isInVault ? "Remove from Watchlist" : "Add to Watchlist"}
                        >
                            {isInVault ? (
                                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4" />
                                </svg>
                            ) : (
                                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                                </svg>
                            )}
                        </button>
                    )}

                    {/* Custom overlay injected from parents */}
                    {renderOverlay && renderOverlay(anime)}
                </div>
            )}
            
            <div className="p-4 flex flex-col justify-between h-[calc(100%-75%)]">
                <div>
                    <h3 className="text-lg font-bold text-white mb-2 line-clamp-2 hover:text-cyan-400 transition-colors">
                        {anime.title}
                    </h3>
                    
                    {anime.genres && (
                        <div className="flex flex-wrap gap-2 mb-3">
                            {typeof anime.genres === 'string' ? (
                                <span className="px-2 py-1 bg-cyan-950/50 border border-cyan-900/50 rounded-md text-xs text-cyan-300">
                                    {anime.genres}
                                </span>
                            ) : Array.isArray(anime.genres) && anime.genres.length > 0 && (
                                <>
                                    {anime.genres.slice(0, 3).map((genre, index) => (
                                        <span
                                            key={index}
                                            className="px-2 py-1 bg-cyan-950/50 border border-cyan-900/50 rounded-md text-xs text-cyan-300"
                                        >
                                            {typeof genre === 'string' ? genre : genre.name}
                                        </span>
                                    ))}
                                    {anime.genres.length > 3 && (
                                        <span className="px-2 py-1 bg-gray-800 rounded-md text-xs text-gray-400">
                                            +{anime.genres.length - 3}
                                        </span>
                                    )}
                                </>
                            )}
                        </div>
                    )}
                </div>

                {/* Custom action button at bottom of card */}
                {renderActionButton && (
                    <div className="mt-4">
                        {renderActionButton(anime)}
                    </div>
                )}
            </div>
        </div>
    );
}

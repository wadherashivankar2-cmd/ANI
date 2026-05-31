import { useState } from 'react';

// Safe image fallback component to handle missing or broken anime poster images gracefully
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
    const handleClick = () => {
        if (onClick) {
            onClick(anime);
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
                        isAuthenticated ? (
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onAddToWatchlist && onAddToWatchlist(anime);
                                }}
                                className="absolute top-3 left-3 bg-black/70 backdrop-blur-sm p-2 rounded-full hover:bg-cyan-600 transition-colors z-10"
                                title="Add to Watchlist"
                            >
                                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                                </svg>
                            </button>
                        ) : (
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    promptLogin && promptLogin(`add "${anime.title}" to your permanent Anime Vault`);
                                }}
                                className="absolute top-3 left-3 bg-black/70 backdrop-blur-sm p-2 rounded-full hover:bg-cyan-600 transition-colors z-10"
                                title="Add to Watchlist"
                            >
                                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                                </svg>
                            </button>
                        )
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

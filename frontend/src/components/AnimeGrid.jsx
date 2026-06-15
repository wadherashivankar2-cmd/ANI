import { useState, useEffect } from 'react';
import AnimePosterCard from './AnimePosterCard';

export default function AnimeGrid({ 
    animes = [], 
    isLoading, 
    onAddToWatchlist, 
    promptLogin, 
    isAuthenticated,
    onAnimeClick,
    
    // Pagination props
    pageSize, // Pass this to enable client-side pagination (e.g. 8, 12, 16)
    currentPage, // For server-side pagination
    totalPages, // For server-side pagination
    onPageChange, // Callback for page change (server-side or client-side callback)

    // Layout configuration props
    getItemClass,
    renderOverlay,
    renderActionButton,
    hideWatchlistButton
}) {
    // Client-side paging state
    const [localPage, setLocalPage] = useState(1);

    // Reset local page if animes array changes
    useEffect(() => {
        setLocalPage(1);
    }, [animes]);

    if (isLoading) {
        return (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6 w-full overflow-hidden">
                {[...Array(8)].map((_, i) => (
                    <div key={i} className="bg-[#111827]/80 border border-gray-700 rounded-2xl overflow-hidden animate-fade-in">
                        <div className="aspect-[3/4] bg-gray-800 animate-pulse"></div>
                        <div className="p-4">
                            <div className="h-6 bg-gray-800 rounded-lg animate-pulse mb-3"></div>
                            <div className="flex gap-2 mb-3">
                                <div className="h-6 w-16 bg-gray-800/50 rounded-md animate-pulse"></div>
                                <div className="h-6 w-16 bg-gray-800/50 rounded-md animate-pulse"></div>
                            </div>
                            <div className="h-4 w-24 bg-gray-800/30 rounded-lg animate-pulse"></div>
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (!animes || animes.length === 0) {
        return (
            <div className="bg-black/20 p-8 rounded-2xl border border-cyan-900/10 text-center text-gray-400 animate-fade-in">
                No anime available at this moment.
            </div>
        );
    }

    // Deduplicate the list using a unique property: uid, id, or mal_id, with a fallback to index
    const uniqueAnimeList = (animes || []).filter((item, index, self) => {
        const itemId = item.uid || item.id || item.mal_id || index;
        return self.findIndex(a => (a.uid || a.id || a.mal_id) === itemId) === index;
    });

    // Determine pagination strategy
    const isServerPaged = totalPages !== undefined && currentPage !== undefined && onPageChange !== undefined;
    const isClientPaged = pageSize !== undefined && pageSize > 0;

    let displayedAnimes = uniqueAnimeList;
    let activePage = 1;
    let totalPgs = 1;

    if (isServerPaged) {
        activePage = currentPage;
        totalPgs = totalPages;
    } else if (isClientPaged) {
        activePage = localPage;
        totalPgs = Math.ceil(uniqueAnimeList.length / pageSize);
        const startIndex = (localPage - 1) * pageSize;
        const endIndex = startIndex + pageSize;
        displayedAnimes = uniqueAnimeList.slice(startIndex, endIndex);
    }

    const handlePageClick = (pageNumber) => {
        if (isServerPaged) {
            onPageChange(pageNumber);
        } else if (isClientPaged) {
            setLocalPage(pageNumber);
            if (onPageChange) onPageChange(pageNumber);
        }
    };

    return (
        <div className="flex flex-col gap-6 w-full overflow-hidden animate-fade-in">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6 w-full">
                {displayedAnimes.map((anime, index) => (
                    <AnimePosterCard
                        key={anime.uid || anime.id || anime.mal_id || index}
                        anime={anime}
                        onAddToWatchlist={onAddToWatchlist}
                        promptLogin={promptLogin}
                        isAuthenticated={isAuthenticated}
                        onClick={onAnimeClick}
                        customClass={getItemClass ? getItemClass(anime) : 'hover:scale-[1.03]'}
                        renderOverlay={renderOverlay}
                        renderActionButton={renderActionButton}
                        hideWatchlistButton={hideWatchlistButton}
                    />
                ))}
            </div>

            {/* Pagination Controls */}
            {totalPgs > 1 && (
                <div className="flex items-center justify-center gap-2 mt-4 bg-slate-950/60 backdrop-blur-md border border-white/[0.06] p-2.5 rounded-2xl max-w-fit mx-auto shadow-lg">
                    <button
                        disabled={activePage === 1}
                        onClick={() => handlePageClick(activePage - 1)}
                        className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/[0.06] transition-all disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed"
                        title="Previous Page"
                    >
                        <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                        </svg>
                    </button>
                    
                    <div className="flex items-center gap-1.5 px-3">
                        <span className="text-xs font-semibold text-gray-500 uppercase tracking-widest">Page</span>
                        <span className="text-sm font-extrabold text-cyan-400">{activePage}</span>
                        <span className="text-xs font-semibold text-gray-500">/</span>
                        <span className="text-sm font-bold text-gray-300">{totalPgs}</span>
                    </div>

                    <button
                        disabled={activePage === totalPgs}
                        onClick={() => handlePageClick(activePage + 1)}
                        className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/[0.06] transition-all disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed"
                        title="Next Page"
                    >
                        <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                        </svg>
                    </button>
                </div>
            )}
        </div>
    );
}

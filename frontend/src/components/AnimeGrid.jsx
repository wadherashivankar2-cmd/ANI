import { useState, useEffect } from 'react';
import AnimePosterCard from './AnimePosterCard';

/* ── Shimmer Skeleton Card ───────────────────────────────────────── */
function SkeletonCard() {
  return (
    <div className="rounded-2xl overflow-hidden" style={{ background: 'rgba(10,10,24,0.8)', border: '1px solid rgba(255,255,255,0.05)' }}>
      <div className="aspect-[3/4] skeleton-base" />
      <div className="p-3 flex flex-col gap-2">
        <div className="h-4 skeleton-base rounded-lg" />
        <div className="h-3 w-3/4 skeleton-base rounded-lg" />
        <div className="flex gap-1.5 mt-1">
          <div className="h-4 w-14 skeleton-base rounded-md" />
          <div className="h-4 w-16 skeleton-base rounded-md" />
        </div>
      </div>
    </div>
  );
}

/* ── Empty State ─────────────────────────────────────────────────── */
function EmptyState() {
  return (
    <div className="col-span-full flex flex-col items-center justify-center py-20 animate-fade-in">
      <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-5"
        style={{ background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.15)' }}>
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}
          style={{ color: 'rgba(167,139,250,0.5)' }}>
          <path strokeLinecap="round" strokeLinejoin="round"
            d="M15.182 16.318A4.486 4.486 0 0012.016 15a4.486 4.486 0 00-3.198 1.318M21 12a9 9 0 11-18 0 9 9 0 0118 0zM9.75 9.75c0 .414-.168.75-.375.75S9 10.164 9 9.75 9.168 9 9.375 9s.375.336.375.75zm-.375 0h.008v.015h-.008V9.75zm5.625 0c0 .414-.168.75-.375.75s-.375-.336-.375-.75.168-.75.375-.75.375.336.375.75zm-.375 0h.008v.015h-.008V9.75z" />
        </svg>
      </div>
      <p className="text-sm font-semibold mb-1" style={{ color: 'rgba(255,255,255,0.4)' }}>No anime available</p>
      <p className="text-xs" style={{ color: 'rgba(255,255,255,0.2)' }}>Check back later for new content</p>
    </div>
  );
}

/* ── Pagination ──────────────────────────────────────────────────── */
function Pagination({ activePage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  const getPages = () => {
    const pages = [];
    const delta = 1;
    const left  = Math.max(1, activePage - delta);
    const right = Math.min(totalPages, activePage + delta);

    if (left > 1) { pages.push(1); if (left > 2) pages.push('...'); }
    for (let i = left; i <= right; i++) pages.push(i);
    if (right < totalPages) { if (right < totalPages - 1) pages.push('...'); pages.push(totalPages); }
    return pages;
  };

  const btnBase = {
    minWidth: '36px', minHeight: '36px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    borderRadius: '10px',
    fontSize: '13px', fontWeight: '600',
    transition: 'all 0.2s',
    cursor: 'pointer',
    border: '1px solid transparent',
  };

  return (
    <div className="flex items-center justify-center gap-1.5 mt-6 animate-fade-in">
      {/* Prev */}
      <button
        disabled={activePage === 1}
        onClick={() => onPageChange(activePage - 1)}
        style={{
          ...btnBase,
          background: 'rgba(255,255,255,0.04)',
          borderColor: 'rgba(255,255,255,0.08)',
          color: activePage === 1 ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.6)',
          cursor: activePage === 1 ? 'not-allowed' : 'pointer',
        }}
        aria-label="Previous page"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      {/* Page numbers */}
      {getPages().map((page, i) =>
        page === '...' ? (
          <span key={`ellipsis-${i}`} className="text-xs px-1" style={{ color: 'rgba(255,255,255,0.2)' }}>…</span>
        ) : (
          <button
            key={page}
            onClick={() => onPageChange(page)}
            style={{
              ...btnBase,
              background: page === activePage ? 'linear-gradient(135deg, #7c3aed, #6d28d9)' : 'rgba(255,255,255,0.04)',
              borderColor: page === activePage ? 'rgba(124,58,237,0.5)' : 'rgba(255,255,255,0.08)',
              color: page === activePage ? 'white' : 'rgba(255,255,255,0.5)',
              boxShadow: page === activePage ? '0 4px 12px rgba(124,58,237,0.35)' : 'none',
            }}
          >
            {page}
          </button>
        )
      )}

      {/* Next */}
      <button
        disabled={activePage === totalPages}
        onClick={() => onPageChange(activePage + 1)}
        style={{
          ...btnBase,
          background: 'rgba(255,255,255,0.04)',
          borderColor: 'rgba(255,255,255,0.08)',
          color: activePage === totalPages ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.6)',
          cursor: activePage === totalPages ? 'not-allowed' : 'pointer',
        }}
        aria-label="Next page"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  );
}

/* ── Main Grid ───────────────────────────────────────────────────── */
export default function AnimeGrid({
  animes = [],
  isLoading,
  onAddToWatchlist,
  promptLogin,
  isAuthenticated,
  onAnimeClick,
  pageSize,
  currentPage,
  totalPages,
  onPageChange,
  getItemClass,
  renderOverlay,
  renderActionButton,
  hideWatchlistButton,
}) {
  const [localPage, setLocalPage] = useState(1);

  useEffect(() => { setLocalPage(1); }, [animes]);

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5 w-full">
        {[...Array(12)].map((_, i) => <SkeletonCard key={i} />)}
      </div>
    );
  }

  if (!animes || animes.length === 0) {
    return (
      <div className="grid grid-cols-1 w-full">
        <EmptyState />
      </div>
    );
  }

  // Deduplicate
  const uniqueAnimeList = animes.filter((item, index, self) => {
    const itemId = item.uid || item.id || item.mal_id || index;
    return self.findIndex(a => (a.uid || a.id || a.mal_id) === itemId) === index;
  });

  // Pagination strategy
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
    displayedAnimes = uniqueAnimeList.slice(startIndex, startIndex + pageSize);
  }

  const handlePageClick = (pageNumber) => {
    if (isServerPaged) {
      onPageChange(pageNumber);
    } else if (isClientPaged) {
      setLocalPage(pageNumber);
      if (onPageChange) onPageChange(pageNumber);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex flex-col gap-4 w-full overflow-hidden animate-fade-in">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5 w-full">
        {displayedAnimes.map((anime, index) => (
          <AnimePosterCard
            key={anime.uid || anime.id || anime.mal_id || index}
            anime={anime}
            onAddToWatchlist={onAddToWatchlist}
            promptLogin={promptLogin}
            isAuthenticated={isAuthenticated}
            onClick={onAnimeClick}
            customClass={getItemClass ? getItemClass(anime) : ''}
            renderOverlay={renderOverlay}
            renderActionButton={renderActionButton}
            hideWatchlistButton={hideWatchlistButton}
          />
        ))}
      </div>

      <Pagination activePage={activePage} totalPages={totalPgs} onPageChange={handlePageClick} />
    </div>
  );
}

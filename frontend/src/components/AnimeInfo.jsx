import { useState } from 'react';
import GenreBadge from './GenreBadge';

/* ── Genre parser ────────────────────────────────────────────────── */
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

export default function AnimeInfo({ description, genres }) {
  const [expanded, setExpanded] = useState(false);
  const parsedGenres = parseGenres(genres);

  const CHAR_LIMIT = 320;
  const isLong = description && description.length > CHAR_LIMIT;
  const displayedText = isLong && !expanded
    ? description.slice(0, CHAR_LIMIT) + '…'
    : description;

  return (
    <div className="space-y-6">

      {/* ── Genres ─────────────────────────────────────────────── */}
      {parsedGenres.length > 0 && (
        <div>
          <h3 className="text-[11px] font-bold tracking-[0.18em] uppercase mb-3"
            style={{ color: 'rgba(255,255,255,0.3)' }}>
            Genres
          </h3>
          <div className="flex flex-wrap gap-2">
            {parsedGenres.map(genre => (
              <GenreBadge key={genre} genre={genre} />
            ))}
          </div>
        </div>
      )}

      {/* ── Synopsis ───────────────────────────────────────────── */}
      {description && (
        <div>
          <h3 className="text-[11px] font-bold tracking-[0.18em] uppercase mb-3"
            style={{ color: 'rgba(255,255,255,0.3)' }}>
            Synopsis
          </h3>
          <div className="relative">
            <p className="text-sm leading-7 transition-all duration-300"
              style={{ color: 'rgba(255,255,255,0.65)' }}>
              {displayedText}
            </p>
            {isLong && (
              <button
                onClick={() => setExpanded(!expanded)}
                className="mt-2 text-xs font-semibold transition-all duration-200 flex items-center gap-1.5"
                style={{ color: '#a78bfa' }}
                onMouseEnter={e => e.currentTarget.style.color = '#c4b5fd'}
                onMouseLeave={e => e.currentTarget.style.color = '#a78bfa'}
              >
                {expanded ? (
                  <>
                    Show less
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
                    </svg>
                  </>
                ) : (
                  <>
                    Read more
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
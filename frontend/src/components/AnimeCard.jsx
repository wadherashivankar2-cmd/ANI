import { useNavigate } from 'react-router-dom';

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

export default function AnimeCard({ anime }) {
  const navigate = useNavigate();
  const parsedGenres = parseGenres(anime.genres || anime.genre);

  return (
    <div
      onClick={() => navigate(`/anime/${anime.uid}`)}
      className="group flex gap-4 cursor-pointer rounded-2xl p-3.5 transition-all duration-300"
      style={{
        background: 'rgba(10, 10, 24, 0.7)',
        border: '1px solid rgba(255,255,255,0.06)',
        boxShadow: '0 2px 12px rgba(0,0,0,0.3)',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = 'rgba(124,58,237,0.3)';
        e.currentTarget.style.boxShadow = '0 6px 28px rgba(0,0,0,0.5), 0 0 0 1px rgba(124,58,237,0.15)';
        e.currentTarget.style.background = 'rgba(14, 14, 32, 0.85)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)';
        e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,0.3)';
        e.currentTarget.style.background = 'rgba(10, 10, 24, 0.7)';
      }}
    >
      {/* Poster thumbnail */}
      <div className="relative flex-shrink-0 w-16 h-24 rounded-xl overflow-hidden"
        style={{ boxShadow: '0 4px 16px rgba(0,0,0,0.5)' }}>
        {anime.image_url ? (
          <img
            src={anime.image_url}
            alt={anime.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center"
            style={{ background: 'rgba(124,58,237,0.1)' }}>
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}
              style={{ color: 'rgba(167,139,250,0.4)' }}>
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
            </svg>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex flex-col justify-center min-w-0 flex-1 gap-1.5">
        <h3 className="text-sm font-semibold text-white/90 line-clamp-2 group-hover:text-white transition-colors leading-snug">
          {anime.title}
        </h3>

        {parsedGenres.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {parsedGenres.slice(0, 3).map(genre => (
              <span key={genre} className="genre-badge">{genre}</span>
            ))}
          </div>
        )}

        {anime.score && (
          <div className="flex items-center gap-1.5 mt-0.5">
            <svg className="w-3 h-3 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            <span className="text-xs font-bold" style={{ color: '#fbbf24' }}>{anime.score}</span>
          </div>
        )}
      </div>
    </div>
  );
}
/** Upgraded genre badge — color-coded by category */
const genreColors = {
  Action:     { bg: 'rgba(239,68,68,0.1)',   border: 'rgba(239,68,68,0.22)',   text: '#fca5a5' },
  Adventure:  { bg: 'rgba(245,158,11,0.1)',  border: 'rgba(245,158,11,0.22)',  text: '#fcd34d' },
  Comedy:     { bg: 'rgba(234,179,8,0.1)',   border: 'rgba(234,179,8,0.22)',   text: '#fde047' },
  Drama:      { bg: 'rgba(124,58,237,0.1)',  border: 'rgba(124,58,237,0.22)',  text: '#c4b5fd' },
  Fantasy:    { bg: 'rgba(139,92,246,0.12)', border: 'rgba(139,92,246,0.25)', text: '#a78bfa' },
  Horror:     { bg: 'rgba(239,68,68,0.12)',  border: 'rgba(239,68,68,0.25)',  text: '#f87171' },
  Mystery:    { bg: 'rgba(79,70,229,0.12)',  border: 'rgba(79,70,229,0.25)',  text: '#a5b4fc' },
  Romance:    { bg: 'rgba(236,72,153,0.1)',  border: 'rgba(236,72,153,0.22)', text: '#f9a8d4' },
  'Sci-Fi':   { bg: 'rgba(6,182,212,0.1)',   border: 'rgba(6,182,212,0.22)',  text: '#67e8f9' },
  Thriller:   { bg: 'rgba(220,38,38,0.1)',   border: 'rgba(220,38,38,0.22)',  text: '#fca5a5' },
  Sports:     { bg: 'rgba(16,185,129,0.1)',  border: 'rgba(16,185,129,0.22)', text: '#6ee7b7' },
  Supernatural:{ bg: 'rgba(168,85,247,0.12)',border: 'rgba(168,85,247,0.25)',text: '#d8b4fe' },
  Slice_of_Life:{ bg:'rgba(20,184,166,0.1)', border:'rgba(20,184,166,0.22)', text: '#99f6e4' },
};

export default function GenreBadge({ genre }) {
  const key = genre?.replace(/[\s-]/g, '_');
  const colors = genreColors[genre] || genreColors[key] || {
    bg: 'rgba(124,58,237,0.1)',
    border: 'rgba(124,58,237,0.2)',
    text: '#c4b5fd',
  };

  return (
    <span
      className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold tracking-wide transition-all duration-200"
      style={{
        background: colors.bg,
        border: `1px solid ${colors.border}`,
        color: colors.text,
      }}
    >
      {genre}
    </span>
  );
}
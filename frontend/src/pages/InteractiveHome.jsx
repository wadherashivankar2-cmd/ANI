import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';

/* ── Trending Skeleton ───────────────────────────────────────────── */
function TrendingSkeleton() {
  return (
    <div className="flex gap-4 overflow-x-auto pb-2">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="flex-shrink-0 w-36 rounded-2xl overflow-hidden"
          style={{ background: 'rgba(10,10,24,0.8)', border: '1px solid rgba(255,255,255,0.05)' }}>
          <div className="aspect-[2/3] skeleton-base" />
          <div className="p-2.5 space-y-1.5">
            <div className="h-3 skeleton-base rounded" />
            <div className="h-3 w-2/3 skeleton-base rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function InteractiveHome() {
  const navigate = useNavigate();
  const [trending, setTrending] = useState([]);
  const [loading, setLoading] = useState(true);

  // Redirect authenticated users directly to dashboard
  useEffect(() => {
    const token = localStorage.getItem('access_token');
    const user  = localStorage.getItem('user');
    if (token || user) navigate('/dashboard', { replace: true });
  }, [navigate]);

  const hasActiveSession = !!(localStorage.getItem('access_token') || localStorage.getItem('user'));

  useEffect(() => {
    const fetchTrending = async () => {
      try {
        const res = await api.get('/api/v1/public/trending?limit=6');
        setTrending(Array.isArray(res.data) ? res.data : []);
      } catch {
        setTrending([]);
      } finally {
        setLoading(false);
      }
    };
    fetchTrending();
  }, []);

  if (hasActiveSession) return null;

  const uniqueTrending = trending.filter((item, index, self) => {
    const itemId = item.uid || item.id || item.mal_id || index;
    return self.findIndex(a => (a.uid || a.id || a.mal_id) === itemId) === index;
  });

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-start relative overflow-hidden"
      style={{ background: '#04040f' }}>

      {/* ── Ambient background orbs ───────────────────────── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] left-[-15%] w-[70%] h-[70%] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.12) 0%, transparent 65%)', filter: 'blur(40px)' }} />
        <div className="absolute top-[10%] right-[-15%] w-[60%] h-[60%] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.08) 0%, transparent 65%)', filter: 'blur(60px)' }} />
        <div className="absolute bottom-[-10%] left-[30%] w-[50%] h-[50%] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.07) 0%, transparent 65%)', filter: 'blur(80px)' }} />
        {/* dot grid */}
        <div className="absolute inset-0"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.04) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }} />
      </div>

      {/* ── Hero Section ──────────────────────────────────── */}
      <section className="relative z-10 w-full max-w-5xl mx-auto px-6 pt-24 pb-16 text-center animate-fade-in-up">
        {/* Badge pill */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold mb-8"
          style={{
            background: 'rgba(124,58,237,0.12)',
            border: '1px solid rgba(124,58,237,0.25)',
            color: '#c4b5fd',
          }}>
          <span className="w-1.5 h-1.5 rounded-full animate-pulse-subtle" style={{ background: '#a78bfa' }} />
          Your AI-Powered Anime Guide
        </div>

        {/* Main headline */}
        <h1 className="font-black leading-[1.05] tracking-tight mb-6"
          style={{ fontSize: 'clamp(2.5rem, 6vw + 1rem, 5.5rem)' }}>
          <span className="text-white">Discover Your</span>
          <br />
          <span style={{
            background: 'linear-gradient(135deg, #a78bfa 0%, #7c3aed 35%, #06b6d4 70%, #22d3ee 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}>
            Anime Universe
          </span>
        </h1>

        <p className="text-lg max-w-2xl mx-auto mb-10 leading-relaxed"
          style={{ color: 'rgba(255,255,255,0.45)' }}>
          Personalized recommendations, curated watchlists, and a community of passionate anime fans — all in one stunning platform.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={() => navigate('/login')}
            className="px-8 py-4 rounded-2xl font-bold text-white text-base transition-all duration-300"
            style={{
              background: 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 50%, #5b21b6 100%)',
              boxShadow: '0 8px 32px rgba(124,58,237,0.45), inset 0 1px 0 rgba(255,255,255,0.1)',
              minWidth: '180px',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'translateY(-3px)';
              e.currentTarget.style.boxShadow = '0 16px 48px rgba(124,58,237,0.6), inset 0 1px 0 rgba(255,255,255,0.12)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 8px 32px rgba(124,58,237,0.45), inset 0 1px 0 rgba(255,255,255,0.1)';
            }}
          >
            Start Exploring →
          </button>

          <button
            onClick={() => navigate('/signup')}
            className="px-8 py-4 rounded-2xl font-semibold text-sm transition-all duration-300"
            style={{
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.12)',
              color: 'rgba(255,255,255,0.7)',
              minWidth: '180px',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.09)';
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)';
              e.currentTarget.style.color = 'white';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)';
              e.currentTarget.style.color = 'rgba(255,255,255,0.7)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            Create Free Account
          </button>
        </div>

        {/* Stats row */}
        <div className="flex flex-wrap items-center justify-center gap-8 mt-14 pt-8"
          style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          {[
            { value: '10K+', label: 'Anime Titles' },
            { value: 'AI', label: 'Recommendations' },
            { value: '3', label: 'Discovery Modes' },
          ].map(({ value, label }) => (
            <div key={label} className="flex flex-col items-center gap-0.5">
              <span className="text-2xl font-black"
                style={{ background: 'linear-gradient(135deg, #a78bfa, #22d3ee)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                {value}
              </span>
              <span className="text-xs font-medium" style={{ color: 'rgba(255,255,255,0.3)' }}>{label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── Trending Preview ──────────────────────────────── */}
      <section className="relative z-10 w-full max-w-5xl mx-auto px-6 pb-20 animate-fade-in">
        <div className="flex items-center gap-3 mb-6">
          <div className="section-accent-bar" />
          <h2 className="text-xl font-bold text-white">Trending Now</h2>
          <span className="badge-brand text-[10px] animate-pulse-subtle">Live</span>
        </div>

        {loading ? (
          <TrendingSkeleton />
        ) : (
          <div className="flex gap-4 overflow-x-auto pb-4 -mx-1 px-1"
            style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(124,58,237,0.3) transparent' }}>
            {uniqueTrending.map((anime) => (
              <Link
                key={anime.uid || anime.id || anime.mal_id}
                to={`/anime/${anime.uid || anime.id || anime.mal_id}`}
                className="group flex-shrink-0 w-36 rounded-2xl overflow-hidden transition-all duration-300 cursor-pointer"
                style={{
                  background: 'rgba(10,10,24,0.8)',
                  border: '1px solid rgba(255,255,255,0.06)',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = 'rgba(124,58,237,0.3)';
                  e.currentTarget.style.transform = 'translateY(-6px)';
                  e.currentTarget.style.boxShadow = '0 12px 32px rgba(0,0,0,0.5)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)';
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                <div className="aspect-[2/3] overflow-hidden">
                  <img
                    src={anime.image_url}
                    alt={anime.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    loading="lazy"
                    onError={e => (e.target.style.display = 'none')}
                  />
                </div>
                <div className="p-2.5">
                  <p className="text-xs font-semibold line-clamp-2 leading-snug"
                    style={{ color: 'rgba(255,255,255,0.8)' }}>
                    {anime.title}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useGoogleLogin } from '@react-oauth/google';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useColdStartPreferences } from '../hooks/useColdStartPreferences';
import { useTrending } from '../hooks/useTrending';
import AnimeGrid from '../components/AnimeGrid';

/* ── Section Header ──────────────────────────────────────────────── */
function SectionHeader({ icon, title, subtitle, badge }) {
  return (
    <div className="flex items-start justify-between mb-6 flex-wrap gap-3">
      <div className="flex items-center gap-3">
        <div className="section-accent-bar" />
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-bold text-white">{icon} {title}</h2>
            {badge && (
              <span className="badge-accent text-[10px] animate-pulse-subtle">{badge}</span>
            )}
          </div>
          {subtitle && (
            <p className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.3)' }}>{subtitle}</p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Feature Card ────────────────────────────────────────────────── */
function FeatureCard({ to, icon, title, description, accent }) {
  const accents = {
    purple: {
      bg:     'rgba(124,58,237,0.08)',
      border: 'rgba(124,58,237,0.2)',
      hoverBorder: 'rgba(124,58,237,0.45)',
      glow:   'rgba(124,58,237,0.25)',
      text:   '#a78bfa',
      orb:    'rgba(124,58,237,0.15)',
    },
    cyan: {
      bg:     'rgba(6,182,212,0.06)',
      border: 'rgba(6,182,212,0.18)',
      hoverBorder: 'rgba(6,182,212,0.4)',
      glow:   'rgba(6,182,212,0.2)',
      text:   '#67e8f9',
      orb:    'rgba(6,182,212,0.12)',
    },
    amber: {
      bg:     'rgba(245,158,11,0.06)',
      border: 'rgba(245,158,11,0.18)',
      hoverBorder: 'rgba(245,158,11,0.4)',
      glow:   'rgba(245,158,11,0.2)',
      text:   '#fcd34d',
      orb:    'rgba(245,158,11,0.12)',
    },
  };
  const c = accents[accent] || accents.purple;

  return (
    <Link to={to}
      className="group relative rounded-2xl p-6 transition-all duration-300 overflow-hidden block"
      style={{ background: c.bg, border: `1px solid ${c.border}` }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = c.hoverBorder;
        e.currentTarget.style.boxShadow = `0 8px 32px ${c.glow}`;
        e.currentTarget.style.transform = 'translateY(-3px)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = c.border;
        e.currentTarget.style.boxShadow = 'none';
        e.currentTarget.style.transform = 'translateY(0)';
      }}>
      {/* Orb */}
      <div className="absolute -top-6 -right-6 w-28 h-28 rounded-full pointer-events-none transition-all duration-300"
        style={{ background: `radial-gradient(circle, ${c.orb} 0%, transparent 70%)`, filter: 'blur(12px)' }} />

      <div className="relative z-10">
        <div className="text-3xl mb-3">{icon}</div>
        <h3 className="text-base font-bold text-white mb-1.5 transition-colors"
          style={{ '--hover-color': c.text }}
          onMouseEnter={e => e.currentTarget.style.color = c.text}
          onMouseLeave={e => e.currentTarget.style.color = 'white'}>
          {title}
        </h3>
        <p className="text-xs leading-relaxed" style={{ color: 'rgba(255,255,255,0.4)' }}>
          {description}
        </p>
      </div>
    </Link>
  );
}

export default function Dashboard() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalReason, setModalReason] = useState('');
  const { user, isAuthenticated, googleLogin, updateToken } = useAuth();
  const navigate = useNavigate();

  const { data: preferences, isLoading: loadingPreferences } = useColdStartPreferences();
  const genres = preferences?.genres || [];
  const { data: trendingList, isLoading: loadingTrending } = useTrending();

  const uniqueTrendingList = trendingList ? trendingList.filter((item, index, self) => {
    const itemId = item.uid || item.id || item.mal_id || index;
    return self.findIndex(a => (a.uid || a.id || a.mal_id) === itemId) === index;
  }) : [];

  useEffect(() => {
    if (!loadingPreferences && genres.length === 0) {
      const isGuest = user?.is_guest;
      const justSignedUp = localStorage.getItem('just_signed_up') === 'true';
      if (isGuest || justSignedUp) navigate('/guest/onboarding');
    }
  }, [loadingPreferences, genres, user, navigate]);

  const promptLogin = (reason) => { setModalReason(reason); setIsModalOpen(true); };

  const googleLoginHook = useGoogleLogin({
    onSuccess: async (credentialResponse) => {
      try {
        toast.loading('Authenticating…', { id: 'google-auth' });
        await googleLogin(credentialResponse);
        toast.success('Welcome back!', { id: 'google-auth' });
        setIsModalOpen(false);
      } catch {
        toast.error('Failed to log in with Google.', { id: 'google-auth' });
      }
    },
    onError: () => toast.error('Google credentials rejected.'),
  });

  const handleRerollGenres = () => {
    localStorage.removeItem('guest_genres');
    localStorage.removeItem('guest_selected_anime');
    localStorage.removeItem('guest_recommendations');
    localStorage.removeItem('guest_recommendations_timestamp');
    updateToken('guest_bypass_token');
    navigate('/guest/onboarding');
  };

  const handleAnimeClick = (anime) => {
    const animeId = anime.uid || anime.id;
    if (animeId) navigate(`/anime/${animeId}`);
  };

  const isGuest = !isAuthenticated || user?.is_guest;

  return (
    <div className="page-container min-h-screen relative">

      {/* Background orbs */}
      <div className="absolute top-20 right-1/4 w-80 h-80 pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.08) 0%, transparent 70%)', filter: 'blur(80px)', borderRadius: '50%' }} />
      <div className="absolute bottom-20 left-1/4 w-96 h-96 pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.05) 0%, transparent 70%)', filter: 'blur(100px)', borderRadius: '50%' }} />

      {/* ── Hero Banner ───────────────────────────────────── */}
      <div className="relative mb-10 rounded-3xl p-8 sm:p-10 overflow-hidden animate-fade-in"
        style={{
          background: 'linear-gradient(135deg, rgba(124,58,237,0.12) 0%, rgba(6,182,212,0.06) 100%)',
          border: '1px solid rgba(124,58,237,0.2)',
          boxShadow: '0 4px 40px rgba(124,58,237,0.1)',
        }}>
        {/* Corner orb */}
        <div className="absolute -right-16 -top-16 w-56 h-56 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.2) 0%, transparent 70%)', filter: 'blur(30px)' }} />
        <div className="absolute -left-10 -bottom-10 w-40 h-40 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.12) 0%, transparent 70%)', filter: 'blur(30px)' }} />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            {/* Session badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase mb-4"
              style={{
                background: isGuest ? 'rgba(245,158,11,0.1)' : 'rgba(16,185,129,0.1)',
                border: `1px solid ${isGuest ? 'rgba(245,158,11,0.2)' : 'rgba(16,185,129,0.2)'}`,
                color: isGuest ? '#fcd34d' : '#6ee7b7',
              }}>
              <span className="w-1.5 h-1.5 rounded-full animate-pulse-subtle"
                style={{ background: isGuest ? '#fbbf24' : '#10b981' }} />
              {isGuest ? 'Guest Session' : 'Active Session'}
            </div>

            <h1 className="text-3xl sm:text-4xl font-black mb-3 leading-tight tracking-tight">
              {isAuthenticated && !user?.is_guest ? (
                <>
                  Welcome back,{' '}
                  <span style={{ background: 'linear-gradient(135deg, #a78bfa, #22d3ee)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    {user?.username}
                  </span>
                </>
              ) : genres.length > 0 ? (
                <>
                  Curated for{' '}
                  <span style={{ background: 'linear-gradient(135deg, #a78bfa, #22d3ee)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    {genres.join(', ')}
                  </span>
                </>
              ) : (
                <>
                  Welcome to{' '}
                  <span style={{ background: 'linear-gradient(135deg, #a78bfa, #22d3ee)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    ANIDost
                  </span>
                </>
              )}
            </h1>

            <p className="text-sm max-w-xl" style={{ color: 'rgba(255,255,255,0.45)' }}>
              {isAuthenticated && !user?.is_guest
                ? 'Explore personalized recommendations crafted for your taste.'
                : 'You are exploring as a Guest. Sign up to save your preferences and unlock all features.'}
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap gap-3 flex-shrink-0">
            {isAuthenticated && !user?.is_guest ? (
              <>
                <button onClick={() => navigate('/search')}
                  className="flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition-all duration-200"
                  style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.7)' }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = 'white'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.color = 'rgba(255,255,255,0.7)'; }}>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  Search
                </button>
                <Link to="/vault"
                  className="flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold text-white transition-all duration-200"
                  style={{ background: 'linear-gradient(135deg, #7c3aed, #6d28d9)', boxShadow: '0 4px 16px rgba(124,58,237,0.35)' }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(124,58,237,0.5)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(124,58,237,0.35)'; }}>
                  🗄️ My Vault
                </Link>
              </>
            ) : (
              <>
                <button onClick={handleRerollGenres}
                  className="flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition-all duration-200"
                  style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.7)' }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = 'white'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.color = 'rgba(255,255,255,0.7)'; }}>
                  🎲 Re-roll Genres
                </button>
                <button onClick={() => promptLogin('secure your anime collection')}
                  className="flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold text-white transition-all duration-200"
                  style={{ background: 'linear-gradient(135deg, #7c3aed, #6d28d9)', boxShadow: '0 4px 16px rgba(124,58,237,0.35)' }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(124,58,237,0.5)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(124,58,237,0.35)'; }}>
                  ⛩️ Join The Guild
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ── Feature Navigation Cards ──────────────────────── */}
      <section className="mb-10 animate-fade-in">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <FeatureCard to="/recommendations" icon="⭐" accent="purple"
            title="Recommended for You"
            description="Personalized picks powered by your taste profile and viewing history." />
          <FeatureCard to="/forged" icon="🔥" accent="cyan"
            title="Forged for You"
            description="Genre-matched recommendations built around your selected categories." />
          <FeatureCard to="/alchemist-choice" icon="🏆" accent="amber"
            title="Alchemist's Choice"
            description="Top-rated masterpieces ranked by scores from thousands of reviewers." />
        </div>
      </section>

      {/* ── Trending Now ──────────────────────────────────── */}
      <section className="animate-fade-in">
        <SectionHeader
          icon="⚡"
          title="Trending Now"
          subtitle="Most popular shows ranked by active member counts"
          badge="Hot"
        />
        <AnimeGrid
          animes={uniqueTrendingList}
          isLoading={loadingTrending}
          promptLogin={promptLogin}
          isAuthenticated={isAuthenticated}
          onAnimeClick={handleAnimeClick}
          pageSize={12}
        />
      </section>

      {/* ── Login Modal ───────────────────────────────────── */}
      {isModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsModalOpen(false)}>
          <div className="modal-panel" onClick={e => e.stopPropagation()}>
            {/* Corner glow */}
            <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full pointer-events-none"
              style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.25) 0%, transparent 70%)', filter: 'blur(20px)' }} />

            {/* Close */}
            <button onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center transition-all"
              style={{ color: 'rgba(255,255,255,0.4)', background: 'rgba(255,255,255,0.05)' }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = 'white'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = 'rgba(255,255,255,0.4)'; }}>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Icon */}
            <div className="w-16 h-16 mx-auto mb-5 rounded-2xl flex items-center justify-center text-3xl"
              style={{ background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.25)' }}>
              ⛩️
            </div>

            <h3 className="text-2xl font-black mb-2"
              style={{ background: 'linear-gradient(135deg, #a78bfa, #22d3ee)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Guild Membership Required
            </h3>

            {modalReason && (
              <p className="text-xs font-semibold mt-2 mb-4 px-3 py-1.5 rounded-xl inline-block"
                style={{ background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.15)', color: '#c4b5fd' }}>
                To {modalReason}
              </p>
            )}

            <p className="text-sm mb-6 leading-relaxed" style={{ color: 'rgba(255,255,255,0.45)' }}>
              Create an account to save your watchlist, unlock ratings, and secure your anime profile.
            </p>

            {/* Google Login */}
            <div className="flex justify-center mb-5">
              <button onClick={() => googleLoginHook()}
                className="flex items-center gap-2.5 px-6 py-3 rounded-full font-semibold text-gray-800 bg-white hover:bg-gray-100 transition-all text-sm shadow-lg">
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Continue with Google
              </button>
            </div>

            {/* Divider */}
            <div className="divider-label mb-5">
              <span>or use email</span>
            </div>

            <div className="flex justify-center gap-6 text-sm">
              <Link to="/login" className="font-semibold transition-colors"
                style={{ color: '#a78bfa' }}
                onMouseEnter={e => e.currentTarget.style.color = '#c4b5fd'}
                onMouseLeave={e => e.currentTarget.style.color = '#a78bfa'}>
                Sign In
              </Link>
              <span style={{ color: 'rgba(255,255,255,0.1)' }}>|</span>
              <Link to="/signup" className="font-semibold transition-colors"
                style={{ color: '#a78bfa' }}
                onMouseEnter={e => e.currentTarget.style.color = '#c4b5fd'}
                onMouseLeave={e => e.currentTarget.style.color = '#a78bfa'}>
                Create Account
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

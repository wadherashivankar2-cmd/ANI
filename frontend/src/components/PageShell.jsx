/**
 * PageShell — Shared layout wrapper for recommendation pages.
 * Renders a premium hero banner + optional login modal.
 * All business logic stays in the parent page.
 */
import { Link } from 'react-router-dom';

/* ── Login Modal (shared) ────────────────────────────────────────── */
export function LoginModal({ isOpen, onClose, reason }) {
  if (!isOpen) return null;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={e => e.stopPropagation()}>
        <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.25) 0%, transparent 70%)', filter: 'blur(20px)' }} />
        <button onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center transition-all"
          style={{ color: 'rgba(255,255,255,0.4)', background: 'rgba(255,255,255,0.05)' }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = 'white'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = 'rgba(255,255,255,0.4)'; }}>
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <div className="w-16 h-16 mx-auto mb-5 rounded-2xl flex items-center justify-center text-3xl"
          style={{ background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.25)' }}>⛩️</div>
        <h3 className="text-2xl font-black mb-2"
          style={{ background: 'linear-gradient(135deg, #a78bfa, #22d3ee)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Guild Membership Required
        </h3>
        {reason && (
          <p className="text-xs font-semibold mt-2 mb-4 px-3 py-1.5 rounded-xl inline-block"
            style={{ background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.15)', color: '#c4b5fd' }}>
            To {reason}
          </p>
        )}
        <p className="text-sm mb-6 leading-relaxed" style={{ color: 'rgba(255,255,255,0.45)' }}>
          Create an account to save your watchlist, unlock ratings, and secure your anime profile.
        </p>
        <div className="divider-label mb-5"><span>access your account</span></div>
        <div className="flex justify-center gap-6 text-sm">
          <Link to="/login" className="font-semibold transition-colors"
            style={{ color: '#a78bfa' }}
            onMouseEnter={e => e.currentTarget.style.color = '#c4b5fd'}
            onMouseLeave={e => e.currentTarget.style.color = '#a78bfa'}>Sign In</Link>
          <span style={{ color: 'rgba(255,255,255,0.1)' }}>|</span>
          <Link to="/signup" className="font-semibold transition-colors"
            style={{ color: '#a78bfa' }}
            onMouseEnter={e => e.currentTarget.style.color = '#c4b5fd'}
            onMouseLeave={e => e.currentTarget.style.color = '#a78bfa'}>Create Account</Link>
        </div>
      </div>
    </div>
  );
}

/* ── Page Hero Banner ────────────────────────────────────────────── */
export function PageHero({ badge, badgeColor = 'brand', icon, title, subtitle, orbColor }) {
  const badgeStyles = {
    brand:  { bg: 'rgba(124,58,237,0.12)', border: 'rgba(124,58,237,0.25)', text: '#c4b5fd', dot: '#a78bfa' },
    cyan:   { bg: 'rgba(6,182,212,0.1)',   border: 'rgba(6,182,212,0.22)',  text: '#67e8f9', dot: '#22d3ee' },
    amber:  { bg: 'rgba(245,158,11,0.1)',  border: 'rgba(245,158,11,0.22)', text: '#fcd34d', dot: '#fbbf24' },
  };
  const bStyle = badgeStyles[badgeColor];

  return (
    <div className="relative mb-10 rounded-3xl p-8 sm:p-10 overflow-hidden animate-fade-in"
      style={{
        background: `linear-gradient(135deg, ${orbColor || 'rgba(124,58,237,0.12)'} 0%, rgba(6,182,212,0.05) 100%)`,
        border: `1px solid ${bStyle.border}`,
        boxShadow: `0 4px 40px ${orbColor ? orbColor.replace('0.12', '0.08') : 'rgba(124,58,237,0.08)'}`,
      }}>
      {/* Corner orb */}
      <div className="absolute -right-16 -top-16 w-56 h-56 rounded-full pointer-events-none"
        style={{ background: `radial-gradient(circle, ${orbColor || 'rgba(124,58,237,0.2)'} 0%, transparent 70%)`, filter: 'blur(30px)' }} />

      <div className="relative z-10">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase mb-4"
          style={{ background: bStyle.bg, border: `1px solid ${bStyle.border}`, color: bStyle.text }}>
          <span className="w-1.5 h-1.5 rounded-full animate-pulse-subtle" style={{ background: bStyle.dot }} />
          {badge}
        </div>
        <h1 className="text-3xl sm:text-4xl font-black mb-3 leading-tight tracking-tight text-white">
          {icon} {title}
        </h1>
        <p className="text-sm sm:text-base max-w-xl" style={{ color: 'rgba(255,255,255,0.45)' }}>
          {subtitle}
        </p>
      </div>
    </div>
  );
}

export default function PageShell({ children }) {
  return (
    <div className="page-container min-h-screen relative animate-fade-in">
      <div className="absolute top-20 right-1/4 w-80 h-80 pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.08) 0%, transparent 70%)', filter: 'blur(80px)', borderRadius: '50%' }} />
      <div className="absolute bottom-20 left-1/4 w-96 h-96 pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.05) 0%, transparent 70%)', filter: 'blur(100px)', borderRadius: '50%' }} />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

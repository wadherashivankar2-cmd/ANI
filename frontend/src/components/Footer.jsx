import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const GitHubIcon = () => (
  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
    <path fillRule="evenodd" clipRule="evenodd"
      d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482C19.138 20.193 22 16.44 22 12.017 22 6.484 17.522 2 12 2z" />
  </svg>
);

const footerLinks = [
  { label: 'Home',      to: '/' },
  { label: 'Sign Up',   to: '/signup' },
  { label: 'Login',     to: '/login' },
  { label: 'About Us',  to: '/about' },
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'My Vault',  to: '/vault' },
];

const contributors = [
  { name: 'Shivankar',  href: 'https://github.com/wadherashivankar2-cmd', label: 'Shivankar GitHub' },
  { name: 'Dhruv',      href: 'https://github.com/dhruv9b',               label: 'Dhruv GitHub' },
];

export default function Footer() {
  const location = useLocation();
  const hideNavbarRoutes = ['/login', '/signup', '/guest/onboarding', '/'];
  const shouldShowNavbar = !hideNavbarRoutes.includes(location.pathname);

  return (
    <footer
      className={`w-full relative z-20 transition-all duration-300 ${shouldShowNavbar ? 'md:pl-64' : ''}`}
      style={{
        background: 'rgba(4, 4, 12, 0.96)',
        borderTop: '1px solid rgba(255,255,255,0.05)',
        backdropFilter: 'blur(24px)',
      }}
    >
      {/* Top gradient accent line */}
      <div className="absolute top-0 left-0 right-0 h-px"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(124,58,237,0.5) 30%, rgba(6,182,212,0.4) 70%, transparent)' }} />

      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8 mb-10">

          {/* ── Column 1: Branding ─────────────────────────────── */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: 'linear-gradient(135deg, #7c3aed, #06b6d4)', boxShadow: '0 4px 16px rgba(124,58,237,0.3)' }}>
                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round"
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <div>
                <span className="text-lg font-black tracking-tight"
                  style={{ background: 'linear-gradient(135deg, #a78bfa, #22d3ee)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                  ANIDost
                </span>
                <div className="text-[9px] font-bold tracking-[0.2em] uppercase mt-0.5" style={{ color: 'rgba(255,255,255,0.2)' }}>
                  Anime Intelligence Platform
                </div>
              </div>
            </div>
            <p className="text-xs leading-relaxed max-w-sm" style={{ color: 'rgba(255,255,255,0.3)' }}>
              Your intelligent anime companion. Track your watchlist, discover personalized recommendations, and explore curated collections.
            </p>
            {/* Version badge */}
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider font-mono"
                style={{
                  background: 'rgba(124,58,237,0.1)',
                  border: '1px solid rgba(124,58,237,0.2)',
                  color: 'rgba(167,139,250,0.7)',
                }}>
                <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse-subtle" />
                v2.0 · {new Date().getFullYear()}
              </span>
            </div>
          </div>

          {/* ── Column 2: Navigation ───────────────────────────── */}
          <div className="flex flex-col gap-4">
            <h4 className="text-[10px] font-bold tracking-[0.2em] uppercase" style={{ color: 'rgba(255,255,255,0.25)' }}>
              Navigation
            </h4>
            <nav className="grid grid-cols-2 gap-x-4 gap-y-2.5">
              {footerLinks.map(({ label, to }) => (
                <Link key={to} to={to}
                  className="text-sm font-medium transition-all duration-200 group flex items-center gap-1.5"
                  style={{ color: 'rgba(255,255,255,0.35)' }}
                  onMouseEnter={e => { e.currentTarget.style.color = '#a78bfa'; }}
                  onMouseLeave={e => { e.currentTarget.style.color = 'rgba(255,255,255,0.35)'; }}>
                  <span className="w-1 h-1 rounded-full flex-shrink-0 transition-all"
                    style={{ background: 'rgba(124,58,237,0.4)' }} />
                  {label}
                </Link>
              ))}
            </nav>
          </div>

          {/* ── Column 3: Contributors ─────────────────────────── */}
          <div className="flex flex-col gap-4">
            <h4 className="text-[10px] font-bold tracking-[0.2em] uppercase" style={{ color: 'rgba(255,255,255,0.25)' }}>
              Built By
            </h4>
            <div className="flex flex-col gap-3">
              {contributors.map(({ name, href, label }) => (
                <a key={href} href={href} target="_blank" rel="noopener noreferrer"
                  aria-label={label}
                  className="flex items-center gap-3 group transition-all"
                  style={{ color: 'rgba(255,255,255,0.35)' }}
                  onMouseEnter={e => { e.currentTarget.style.color = '#a78bfa'; }}
                  onMouseLeave={e => { e.currentTarget.style.color = 'rgba(255,255,255,0.35)'; }}>
                  <span className="w-8 h-8 rounded-full flex items-center justify-center transition-all flex-shrink-0"
                    style={{
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,255,255,0.08)',
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.background = 'rgba(124,58,237,0.15)';
                      e.currentTarget.style.borderColor = 'rgba(124,58,237,0.3)';
                      e.currentTarget.style.boxShadow = '0 0 16px rgba(124,58,237,0.3)';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
                      e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
                      e.currentTarget.style.boxShadow = 'none';
                    }}>
                    <GitHubIcon />
                  </span>
                  <span className="text-sm font-medium">{name}</span>
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* ── Bottom bar ──────────────────────────────────────── */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3"
          style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
          <p className="text-[11px]" style={{ color: 'rgba(255,255,255,0.18)' }}>
            © {new Date().getFullYear()} ANIDost. All rights reserved.
          </p>
          <p className="text-[11px]" style={{ color: 'rgba(255,255,255,0.18)' }}>
            Made with ♥ for the anime community
          </p>
        </div>
      </div>
    </footer>
  );
}

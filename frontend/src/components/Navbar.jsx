/**
 * ──────────────────────────────────────────────
 * Navbar Component — Premium 2026 Sidebar
 * ──────────────────────────────────────────────
 * Desktop: fixed sidebar with SVG icons, animated active indicator
 * Mobile: slide-in drawer with backdrop blur
 *
 * Fixes applied:
 *  - Icons: w-4 h-4 (was invalid w-4.5 h-4.5)
 *  - Logout: call logout() directly (AuthContext handles redirect internally)
 *  - Hamburger: separate searchRefs for desktop/mobile, no ref collision
 *  - Guest links: use plain <a>-style rendering via navigate(), not btn-ghost
 */
import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { autocompleteSearch } from '../services/searchService';
import useDebounce from '../hooks/useDebounce';

/* ── SVG Icon Components ─────────────────────────────────────────── */
const IconHome  = () => <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>;
const IconStar  = () => <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" /></svg>;
const IconFire  = () => <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" /><path strokeLinecap="round" strokeLinejoin="round" d="M9.879 16.121A3 3 0 1012.015 11L11 14H9c0 .768.293 1.536.879 2.121z" /></svg>;
const IconCup   = () => <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const IconVault = () => <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" /></svg>;
const IconSearch = () => <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>;
const IconLogout = () => <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>;
const IconMenuOpen  = () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" /></svg>;
const IconClose = () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>;

const navItems = [
  { name: 'Dashboard',          path: '/dashboard',        Icon: IconHome  },
  { name: 'Recommended',        path: '/recommendations',  Icon: IconStar  },
  { name: 'Forged for You',     path: '/forged',           Icon: IconFire  },
  { name: "Alchemist's Choice", path: '/alchemist-choice', Icon: IconCup   },
  { name: 'My Vault',           path: '/vault',            Icon: IconVault },
];

/* ── Logo Mark ───────────────────────────────────────────────────── */
function LogoMark({ size = 'md' }) {
  const sz   = size === 'sm' ? 'w-8 h-8'   : 'w-9 h-9';
  const icon = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';
  return (
    <div className={`${sz} rounded-xl flex-shrink-0 flex items-center justify-center`}
      style={{ background: 'linear-gradient(135deg, #7c3aed, #06b6d4)', boxShadow: '0 4px 14px rgba(124,58,237,0.35)' }}>
      <svg className={`${icon} text-white`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
        <path strokeLinecap="round" strokeLinejoin="round"
          d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
      </svg>
    </div>
  );
}

/* ── User Avatar ─────────────────────────────────────────────────── */
function UserAvatar({ user, size = 'md' }) {
  const sz = size === 'sm' ? 'w-8 h-8 text-xs' : 'w-9 h-9 text-sm';
  if (user?.profile_picture) {
    return (
      <img src={user.profile_picture} alt={user.username}
        className={`${sz} rounded-full object-cover`}
        style={{ boxShadow: '0 0 0 2px rgba(124,58,237,0.4)' }} />
    );
  }
  return (
    <div className={`${sz} rounded-full flex-shrink-0 flex items-center justify-center font-bold text-white`}
      style={{ background: 'linear-gradient(135deg, #7c3aed, #06b6d4)', boxShadow: '0 0 0 2px rgba(124,58,237,0.35)' }}>
      {user?.username?.charAt(0)?.toUpperCase() || 'U'}
    </div>
  );
}

/* ── Search Box with autocomplete ────────────────────────────────── */
function SearchBox({ onNavigate }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    if (!debouncedQuery.trim()) { setSuggestions([]); return; }
    autocompleteSearch(debouncedQuery)
      .then(data => setSuggestions(Array.isArray(data) ? data : data.results || []))
      .catch(() => setSuggestions([]));
  }, [debouncedQuery]);

  useEffect(() => {
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const submit = (q = query) => {
    if (!q.trim()) return;
    navigate(`/search?q=${encodeURIComponent(q)}`);
    setQuery('');
    setSuggestions([]);
    setOpen(false);
    onNavigate?.();
  };

  return (
    <div ref={containerRef} className="relative">
      <form onSubmit={e => { e.preventDefault(); submit(); }} className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          style={{ color: 'rgba(255,255,255,0.25)' }}>
          <IconSearch />
        </span>
        <input
          type="text"
          value={query}
          onChange={e => { setQuery(e.target.value); setOpen(true); }}
          placeholder="Search anime…"
          className="w-full pl-9 pr-3 py-2.5 text-xs text-white outline-none rounded-xl transition-all"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}
          onFocus={e => {
            e.target.style.background = 'rgba(255,255,255,0.07)';
            e.target.style.borderColor = 'rgba(124,58,237,0.4)';
            e.target.style.boxShadow = '0 0 0 3px rgba(124,58,237,0.1)';
            if (suggestions.length) setOpen(true);
          }}
          onBlur={e => {
            e.target.style.background = 'rgba(255,255,255,0.04)';
            e.target.style.borderColor = 'rgba(255,255,255,0.07)';
            e.target.style.boxShadow = 'none';
          }}
        />
      </form>

      {open && suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1.5 rounded-xl overflow-hidden z-50"
          style={{
            background: 'rgba(8, 8, 20, 0.98)',
            border: '1px solid rgba(124,58,237,0.2)',
            backdropFilter: 'blur(32px)',
            boxShadow: '0 16px 40px rgba(0,0,0,0.6)',
          }}>
          {suggestions.slice(0, 5).map((anime) => (
            <button
              key={anime.uid || anime.id || anime.title}
              onMouseDown={() => { submit(anime.title); }}
              className="w-full flex items-center gap-3 px-3 py-2 text-left transition-colors"
              style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(124,58,237,0.1)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              {anime.image_url && (
                <img src={anime.image_url} alt={anime.title}
                  className="h-10 w-7 rounded object-cover flex-shrink-0" />
              )}
              <span className="text-xs font-medium truncate" style={{ color: 'rgba(255,255,255,0.85)' }}>
                {anime.title}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Nav Link ─────────────────────────────────────────────────────── */
function NavItem({ item, active, onClick }) {
  return (
    <Link
      to={item.path}
      onClick={onClick}
      className="flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 group"
      style={active ? {
        background: 'linear-gradient(90deg, rgba(124,58,237,0.18) 0%, rgba(124,58,237,0.05) 100%)',
        borderLeft: '3px solid #7c3aed',
        color: 'white',
      } : {
        borderLeft: '3px solid transparent',
        color: 'rgba(255,255,255,0.38)',
      }}
      onMouseEnter={e => { if (!active) e.currentTarget.style.color = 'rgba(255,255,255,0.75)'; }}
      onMouseLeave={e => { if (!active) e.currentTarget.style.color = 'rgba(255,255,255,0.38)'; }}
    >
      <item.Icon />
      <span className={`text-sm truncate ${active ? 'font-semibold' : 'font-medium'}`}>{item.name}</span>
      {active && <div className="ml-auto w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: '#a78bfa' }} />}
    </Link>
  );
}

/* ── User Section ────────────────────────────────────────────────── */
function UserSection({ user, isAuthenticated, isGuest, onLinkClick, onLogout }) {
  if (isAuthenticated && !isGuest) {
    return (
      <div className="flex flex-col gap-2">
        {/* Profile row */}
        <Link to="/dashboard" onClick={onLinkClick}
          className="flex items-center gap-3 p-2.5 rounded-xl transition-all"
          style={{ color: 'rgba(255,255,255,0.7)' }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}>
          <UserAvatar user={user} />
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-semibold text-white truncate">{user?.username}</span>
            <span className="text-[9px] font-bold tracking-[0.18em] uppercase"
              style={{ color: 'rgba(167,139,250,0.55)' }}>Otaku Guild</span>
          </div>
        </Link>

        {/* Logout button */}
        <button
          onClick={onLogout}
          className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl text-xs font-semibold transition-all duration-200"
          style={{ color: 'rgba(255,255,255,0.38)', border: '1px solid rgba(255,255,255,0.07)' }}
          onMouseEnter={e => {
            e.currentTarget.style.background = 'rgba(239,68,68,0.1)';
            e.currentTarget.style.borderColor = 'rgba(239,68,68,0.25)';
            e.currentTarget.style.color = '#f87171';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)';
            e.currentTarget.style.color = 'rgba(255,255,255,0.38)';
          }}
        >
          <IconLogout />
          Log Out
        </button>
      </div>
    );
  }

  // Guest or unauthenticated
  return (
    <div className="flex flex-col gap-2.5">
      {isGuest && (
        <div className="px-3 py-1.5 rounded-lg text-center text-[10px] font-semibold"
          style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.15)', color: 'rgba(253,211,77,0.6)' }}>
          🎮 Guest Session
        </div>
      )}
      <Link
        to="/login"
        onClick={onLinkClick}
        className="block w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-center transition-all duration-200"
        style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)', color: 'rgba(255,255,255,0.6)' }}
        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.09)'; e.currentTarget.style.color = 'white'; }}
        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = 'rgba(255,255,255,0.6)'; }}
      >
        Sign In
      </Link>
      <Link
        to="/signup"
        onClick={onLinkClick}
        className="block w-full py-2.5 px-4 rounded-xl text-xs font-bold text-center text-white transition-all duration-200"
        style={{ background: 'linear-gradient(135deg, #7c3aed, #6d28d9)', boxShadow: '0 4px 14px rgba(124,58,237,0.3)' }}
        onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 6px 20px rgba(124,58,237,0.5)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
        onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 4px 14px rgba(124,58,237,0.3)'; e.currentTarget.style.transform = 'translateY(0)'; }}
      >
        Create Account
      </Link>
    </div>
  );
}

/* ── Main Navbar ─────────────────────────────────────────────────── */
export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isGuest = user?.is_guest === true || user?.is_guest === 'true' || user?.username?.toLowerCase() === 'guest';
  const isActive = (path) => location.pathname === path;

  // Close drawer on route change
  useEffect(() => { setDrawerOpen(false); }, [location.pathname]);

  // Prevent body scroll when drawer is open
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [drawerOpen]);

  // AuthContext.logout already does window.location.href = '/login' internally
  const handleLogout = () => {
    setDrawerOpen(false);
    logout();
  };

  const closeDrawer = () => setDrawerOpen(false);

  const sidebarContent = (onItemClick) => (
    <>
      {/* Logo */}
      <Link to="/" onClick={onItemClick}
        className="flex items-center gap-3 px-3 py-2 mb-5 rounded-xl transition-all"
        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
        <LogoMark />
        <div>
          <span className="text-base font-black tracking-tight"
            style={{ background: 'linear-gradient(135deg, #a78bfa, #22d3ee)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            ANIDost
          </span>
          <div className="text-[9px] font-bold tracking-[0.2em] uppercase mt-0.5"
            style={{ color: 'rgba(255,255,255,0.2)' }}>Anime Platform</div>
        </div>
      </Link>

      {/* Search */}
      <div className="mb-4 px-1">
        <SearchBox onNavigate={onItemClick} />
      </div>

      {/* Nav label */}
      <div className="px-4 mb-1.5">
        <span className="text-[9px] font-bold tracking-[0.22em] uppercase"
          style={{ color: 'rgba(255,255,255,0.18)' }}>Menu</span>
      </div>

      {/* Nav Items */}
      <nav className="flex flex-col gap-0.5">
        {navItems.map(item => (
          <NavItem
            key={item.path}
            item={item}
            active={isActive(item.path)}
            onClick={onItemClick}
          />
        ))}
      </nav>
    </>
  );

  return (
    <>
      {/* ══ DESKTOP SIDEBAR ══════════════════════════════════════════ */}
      <aside
        className="fixed top-0 left-0 bottom-0 w-64 hidden md:flex flex-col z-50"
        style={{
          background: 'rgba(5, 5, 16, 0.94)',
          borderRight: '1px solid rgba(255,255,255,0.05)',
          backdropFilter: 'blur(32px)',
          WebkitBackdropFilter: 'blur(32px)',
        }}
      >
        <div className="flex flex-col flex-1 overflow-y-auto px-3 py-5 gap-1 sidebar-scroll">
          {sidebarContent(undefined)}
        </div>

        {/* User section */}
        <div className="px-4 py-4" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <UserSection
            user={user}
            isAuthenticated={isAuthenticated}
            isGuest={isGuest}
            onLinkClick={undefined}
            onLogout={handleLogout}
          />
        </div>
      </aside>

      {/* ══ MOBILE TOP BAR ═══════════════════════════════════════════ */}
      <header
        className="fixed top-0 left-0 right-0 h-16 flex items-center justify-between px-4 z-40 md:hidden"
        style={{
          background: 'rgba(4, 4, 15, 0.95)',
          borderBottom: '1px solid rgba(255,255,255,0.05)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
        }}
      >
        {/* Hamburger — FIX: use type="button" to avoid form submit conflicts */}
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="Open navigation menu"
          aria-expanded={drawerOpen}
          className="flex items-center justify-center w-10 h-10 rounded-xl transition-all"
          style={{ color: 'rgba(255,255,255,0.55)' }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.07)'; e.currentTarget.style.color = 'white'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(255,255,255,0.55)'; }}
        >
          <IconMenuOpen />
        </button>

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <LogoMark size="sm" />
          <span className="text-base font-black tracking-tight"
            style={{ background: 'linear-gradient(135deg, #a78bfa, #22d3ee)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            ANIDost
          </span>
        </Link>

        {/* Right: avatar or empty placeholder */}
        <div className="w-10 h-10 flex items-center justify-center">
          {isAuthenticated && (
            <Link to="/dashboard">
              <UserAvatar user={user} size="sm" />
            </Link>
          )}
        </div>
      </header>

      {/* ══ MOBILE DRAWER ════════════════════════════════════════════ */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0"
            style={{ background: 'rgba(4,4,15,0.8)', backdropFilter: 'blur(6px)' }}
            onClick={closeDrawer}
            aria-hidden="true"
          />

          {/* Panel */}
          <div
            className="relative flex flex-col w-72 max-w-[85vw] h-full animate-slide-in-left"
            style={{
              background: 'rgba(6, 6, 18, 0.99)',
              borderRight: '1px solid rgba(124,58,237,0.15)',
              backdropFilter: 'blur(40px)',
              WebkitBackdropFilter: 'blur(40px)',
              boxShadow: '8px 0 40px rgba(0,0,0,0.7)',
            }}
          >
            {/* Drawer header */}
            <div className="flex items-center justify-between px-5 py-4 flex-shrink-0"
              style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <Link to="/" onClick={closeDrawer} className="flex items-center gap-2.5">
                <LogoMark size="sm" />
                <span className="text-base font-black"
                  style={{ background: 'linear-gradient(135deg, #a78bfa, #22d3ee)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                  ANIDost
                </span>
              </Link>
              <button
                type="button"
                onClick={closeDrawer}
                className="flex items-center justify-center w-8 h-8 rounded-xl transition-all"
                style={{ color: 'rgba(255,255,255,0.4)' }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.07)'; e.currentTarget.style.color = 'white'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(255,255,255,0.4)'; }}
              >
                <IconClose />
              </button>
            </div>

            {/* Scrollable content */}
            <div className="flex flex-col flex-1 overflow-y-auto px-4 py-4 gap-1 sidebar-scroll">
              {sidebarContent(closeDrawer)}
            </div>

            {/* User section */}
            <div className="px-4 py-4 flex-shrink-0" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              <UserSection
                user={user}
                isAuthenticated={isAuthenticated}
                isGuest={isGuest}
                onLinkClick={closeDrawer}
                onLogout={handleLogout}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

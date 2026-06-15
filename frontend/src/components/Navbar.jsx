/**
 * ──────────────────────────────────────────────
 * Navbar Component (Sidebar & Mobile Drawer)
 * ──────────────────────────────────────────────
 * Responsive sidebar navigation for desktop screens,
 * collapsing into a hamburger drawer on mobile.
 */
import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { autocompleteSearch } from '../services/searchService';
import useDebounce from '../hooks/useDebounce';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const isGuestSession = user?.is_guest === true || user?.is_guest === 'true' || user?.username?.toLowerCase() === 'guest';

  // Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const debouncedQuery = useDebounce(searchQuery, 300);

  const handleLogout = async () => {
    setLoggingOut(true);
    await logout();
    setLoggingOut(false);
    navigate('/login');
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setMobileMenuOpen(false);
      setSearchQuery('');
      setSuggestions([]);
    }
  };

  const handleSuggestionClick = (anime) => {
    navigate(`/anime/${anime.uid || anime.id}`);
    setSearchQuery('');
    setSuggestions([]);
    setMobileMenuOpen(false);
  };

  // Autocomplete effect
  useEffect(() => {
    const fetchAutocomplete = async () => {
      if (!debouncedQuery.trim()) {
        setSuggestions([]);
        return;
      }

      try {
        const data = await autocompleteSearch(debouncedQuery);
        const resultsArray = Array.isArray(data) ? data : data.results || [];
        setSuggestions(resultsArray);
      } catch (error) {
        setSuggestions([]);
      }
    };

    fetchAutocomplete();
  }, [debouncedQuery]);

  // Close mobile sidebar on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: '🏠' },
    { name: 'Recommended for You', path: '/recommendations', icon: '⭐' },
    { name: 'Forged for You', path: '/forged', icon: '🔥' },
    { name: 'Alchemist\'s Choice', path: '/alchemist-choice', icon: '🏆' },
    { name: 'My Vault', path: '/vault', icon: '🗄️' }
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <>
      {/* ─── DESKTOP SIDEBAR ─── */}
      <aside className="fixed top-0 left-0 bottom-0 w-64 bg-[#030712]/90 backdrop-blur-xl border-r border-white/[0.06] flex flex-col justify-between z-50 hidden md:flex">
        <div className="flex flex-col flex-1 overflow-y-auto px-4 py-6">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group mb-8 px-2">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-purple-600
                            flex items-center justify-center
                            group-hover:shadow-lg group-hover:shadow-cyan-500/25
                            transition-all duration-300">
              <svg className="w-5 h-5 sm:w-6 sm:h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round"
                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <span className="text-xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400">ANIDost</span>
          </Link>

          {/* Search Box */}
          <div className="relative mb-6 px-2">
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search anime..."
                className="w-full pl-9 pr-3 py-2 bg-white/[0.04] border border-white/[0.08] focus:border-cyan-500/50 rounded-xl text-xs text-white placeholder-gray-500 transition-all outline-none"
              />
              <span className="absolute left-3 top-2.5 text-gray-500">
                <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </span>
            </form>

            {/* Suggestions */}
            {suggestions.length > 0 && (
              <div className="absolute top-full left-0 w-80 mt-2 overflow-hidden rounded-xl border border-gray-800 bg-[#0b0f19]/95 backdrop-blur-xl shadow-2xl z-50">
                {suggestions.slice(0, 5).map((anime) => (
                  <div
                    key={anime.uid || anime.id || anime.title}
                    onClick={() => handleSuggestionClick(anime)}
                    className="flex cursor-pointer items-center gap-3.5 border-b border-white/[0.04] p-3 transition hover:bg-white/[0.06] last:border-0"
                  >
                    {anime.image_url && (
                      <img
                        src={anime.image_url}
                        alt={anime.title}
                        className="h-16 w-12 rounded-lg object-cover shadow-md"
                      />
                    )}
                    <span className="text-sm font-bold text-white truncate">
                      {anime.title}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5 flex-1">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-sm group ${
                  isActive(item.path)
                    ? 'bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border-l-4 border-cyan-500 text-cyan-400 font-bold shadow-[inset_4px_0_12px_rgba(6,182,212,0.05)]'
                    : 'text-gray-400 hover:text-white hover:bg-white/[0.04] border-l-4 border-transparent'
                }`}
              >
                <span className="text-lg group-hover:scale-110 transition-transform">{item.icon}</span>
                <span>{item.name}</span>
              </Link>
            ))}
          </nav>
        </div>

        {/* User Account Footer */}
        <div className="p-4 border-t border-white/[0.06] bg-[#020617]/40">
          {isAuthenticated && !isGuestSession ? (
            <div className="flex flex-col gap-3">
              <Link to="/dashboard" className="flex items-center gap-3 p-1 rounded-xl hover:bg-white/[0.04] transition-colors">
                {user?.profile_picture ? (
                  <img src={user.profile_picture} alt={user.username} className="w-9 h-9 rounded-full ring-2 ring-cyan-500/30" />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center text-sm font-bold text-white">
                    {user?.username?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                )}
                <div className="flex flex-col min-w-0">
                  <span className="text-sm font-semibold text-white truncate">{user?.username}</span>
                  <span className="text-[10px] text-gray-500 uppercase tracking-wider">Otaku Guild</span>
                </div>
              </Link>
              <button
                onClick={handleLogout}
                disabled={loggingOut}
                className="w-full py-2.5 rounded-xl text-xs font-semibold text-gray-400 hover:text-white hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all duration-200"
              >
                {loggingOut ? 'Logging out...' : '🚪 Logout'}
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <Link to="/login" className="w-full py-2 text-center rounded-xl text-xs font-semibold text-gray-400 hover:text-white hover:bg-white/[0.04] transition-colors">
                Login / Sign In
              </Link>
              <Link to="/signup" className="w-full py-2.5 text-center rounded-xl text-xs font-bold text-white bg-gradient-to-r from-cyan-600 to-blue-500 hover:from-cyan-500 hover:to-blue-400 shadow-md shadow-cyan-500/10 transition-all">
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </aside>

      {/* ─── MOBILE TOP BAR ─── */}
      <header className="fixed top-0 left-0 right-0 h-16 bg-[#030712]/95 backdrop-blur-xl border-b border-white/[0.06] flex items-center justify-between px-4 z-40 md:hidden">
        <button
          onClick={() => setMobileMenuOpen(true)}
          className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/[0.04] transition-colors"
          aria-label="Open navigation menu"
        >
          <svg className="w-6 h-6 sm:w-7 sm:h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center">
            <svg className="w-4 h-4 sm:w-5 sm:h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <span className="text-lg font-bold text-white">ANIDost</span>
        </Link>

        <div className="w-10 h-10 flex items-center justify-center">
          {isAuthenticated && (
            <Link to="/dashboard">
              {user?.profile_picture ? (
                <img src={user.profile_picture} alt={user.username} className="w-7 h-7 rounded-full" />
              ) : (
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center text-xs font-bold text-white">
                  {user?.username?.charAt(0)?.toUpperCase()}
                </div>
              )}
            </Link>
          )}
        </div>
      </header>

      {/* ─── MOBILE DRAWER (HAMBURGER MENU) ─── */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          {/* Overlay click catcher */}
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />

          {/* Drawer body */}
          <div className="relative w-72 max-w-[80vw] h-full bg-[#030712] border-r border-white/[0.08] p-6 flex flex-col justify-between shadow-2xl">
            <div>
              {/* Close Button */}
              <div className="flex justify-between items-center mb-6">
                <span className="text-sm font-bold text-gray-500 uppercase tracking-widest">Guild Navigation</span>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1 rounded-lg text-gray-400 hover:text-white"
                >
                  <svg className="w-6 h-6 sm:w-7 sm:h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Mobile Search inside Drawer */}
              <div className="relative mb-6">
                <form onSubmit={handleSearchSubmit} className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search anime..."
                    className="w-full pl-9 pr-3 py-2.5 bg-white/[0.04] border border-white/[0.08] focus:border-cyan-500/50 rounded-xl text-sm text-white placeholder-gray-500 outline-none"
                  />
                  <span className="absolute left-3 top-3 text-gray-500">
                    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </span>
                </form>

                {/* Suggestions */}
                {suggestions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-2 overflow-hidden rounded-xl border border-gray-800 bg-[#0b0f19]/95 backdrop-blur-xl shadow-2xl z-50">
                    {suggestions.slice(0, 5).map((anime) => (
                      <div
                        key={anime.uid || anime.id || anime.title}
                        onClick={() => handleSuggestionClick(anime)}
                        className="flex cursor-pointer items-center gap-3.5 border-b border-white/[0.04] p-3 transition hover:bg-white/[0.06] last:border-0"
                      >
                        {anime.image_url && (
                          <img
                            src={anime.image_url}
                            alt={anime.title}
                            className="h-16 w-12 rounded-lg object-cover shadow-md"
                          />
                        )}
                        <span className="text-sm font-bold text-white truncate">
                          {anime.title}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Mobile Navigation List */}
              <nav className="space-y-1.5">
                {navItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-sm ${
                      isActive(item.path)
                        ? 'bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border-l-4 border-cyan-500 text-cyan-400 font-bold'
                        : 'text-gray-400 hover:text-white hover:bg-white/[0.04] border-l-4 border-transparent'
                    }`}
                  >
                    <span>{item.icon}</span>
                    <span>{item.name}</span>
                  </Link>
                ))}
              </nav>
            </div>

            {/* Mobile Footer */}
            <div className="pt-4 border-t border-white/[0.06]">
              {isAuthenticated && !isGuestSession ? (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    {user?.profile_picture ? (
                      <img src={user.profile_picture} alt={user.username} className="w-8 h-8 rounded-full" />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center text-xs font-bold text-white">
                        {user?.username?.charAt(0)?.toUpperCase()}
                      </div>
                    )}
                    <div className="flex flex-col min-w-0">
                      <span className="text-sm font-semibold text-white truncate">{user?.username}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => { setMobileMenuOpen(false); handleLogout(); }}
                    disabled={loggingOut}
                    className="w-full py-2.5 text-center rounded-xl text-xs font-bold text-gray-400 hover:text-white hover:bg-red-500/10 transition-colors"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="w-full py-2 text-center rounded-xl text-xs font-semibold text-gray-400 hover:text-white hover:bg-white/[0.04]">
                    Login / Sign In
                  </Link>
                  <Link to="/signup" onClick={() => setMobileMenuOpen(false)} className="w-full py-2.5 text-center rounded-xl text-xs font-bold text-white bg-gradient-to-r from-cyan-600 to-blue-500">
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

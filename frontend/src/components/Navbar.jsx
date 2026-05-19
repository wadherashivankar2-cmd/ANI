/**
 * ──────────────────────────────────────────────
 * Navbar Component
 * ──────────────────────────────────────────────
 * Responsive navigation bar that changes based
 * on authentication state:
 *   - Guest: shows Login / Sign Up buttons
 *   - Logged in: shows avatar, username, Logout
 */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    await logout();
    setLoggingOut(false);
    navigate('/login');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/[0.06]"
         style={{ background: 'rgba(2, 6, 23, 0.8)', backdropFilter: 'blur(20px)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* ─── Logo ─── */}
          <Link to="/" className="flex items-center gap-2.5 group">
            {/* Animated logo icon */}
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-purple-600
                            flex items-center justify-center
                            group-hover:shadow-lg group-hover:shadow-brand-500/25
                            transition-all duration-300">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round"
                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <span className="text-xl font-bold gradient-text">AuthFlow</span>
          </Link>

          {/* ─── Desktop Nav ─── */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <>
                {/* User info */}
                <Link to="/dashboard"
                      className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl
                                 hover:bg-white/[0.06] transition-colors duration-200">
                  {/* Avatar */}
                  {user?.profile_picture ? (
                    <img src={user.profile_picture} alt={user.username}
                         className="w-8 h-8 rounded-full ring-2 ring-brand-500/30" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-500 to-purple-600
                                    flex items-center justify-center text-sm font-bold text-white">
                      {user?.username?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                  )}
                  <span className="text-sm font-medium text-white/80">{user?.username}</span>
                </Link>

                {/* Logout */}
                <button
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="px-4 py-2 rounded-xl text-sm font-medium
                             text-white/60 hover:text-white hover:bg-white/[0.06]
                             transition-all duration-200
                             disabled:opacity-50"
                >
                  {loggingOut ? (
                    <span className="flex items-center gap-2">
                      <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor"
                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Logging out…
                    </span>
                  ) : 'Logout'}
                </button>
              </>
            ) : (
              <>
                <Link to="/login"
                      className="px-5 py-2 rounded-xl text-sm font-medium
                                 text-white/70 hover:text-white hover:bg-white/[0.06]
                                 transition-all duration-200">
                  Login
                </Link>
                <Link to="/signup"
                      className="px-5 py-2 rounded-xl text-sm font-semibold text-white
                                 bg-gradient-to-r from-brand-600 to-brand-500
                                 hover:from-brand-500 hover:to-brand-400
                                 shadow-lg shadow-brand-500/20
                                 hover:shadow-brand-500/30
                                 transition-all duration-300">
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* ─── Mobile Menu Button ─── */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl text-white/60 hover:text-white
                       hover:bg-white/[0.06] transition-colors duration-200"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? (
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>

        {/* ─── Mobile Menu ─── */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-white/[0.06] animate-slide-down">
            {isAuthenticated ? (
              <div className="space-y-2">
                <Link to="/dashboard"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-xl
                                 hover:bg-white/[0.06] transition-colors duration-200">
                  {user?.profile_picture ? (
                    <img src={user.profile_picture} alt={user.username}
                         className="w-8 h-8 rounded-full" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-500 to-purple-600
                                    flex items-center justify-center text-sm font-bold">
                      {user?.username?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                  )}
                  <span className="text-sm font-medium">{user?.username}</span>
                </Link>
                <button
                  onClick={() => { setMobileMenuOpen(false); handleLogout(); }}
                  className="w-full text-left px-3 py-2.5 rounded-xl text-sm
                             text-white/60 hover:text-white hover:bg-white/[0.06]
                             transition-colors duration-200"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <Link to="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-3 py-2.5 rounded-xl text-sm
                                 text-white/70 hover:text-white hover:bg-white/[0.06]
                                 transition-colors duration-200">
                  Login
                </Link>
                <Link to="/signup"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-3 py-2.5 rounded-xl text-sm font-semibold
                                 text-white text-center
                                 bg-gradient-to-r from-brand-600 to-brand-500
                                 transition-all duration-300">
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}

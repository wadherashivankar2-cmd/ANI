import React from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function Footer() {
  const location = useLocation();

  // Keep consistent with the navbar hiding logic in App.jsx
  const hideNavbarRoutes = ['/login', '/signup', '/guest/onboarding', '/'];
  const shouldShowNavbar = !hideNavbarRoutes.includes(location.pathname);

  return (
    <footer className={`w-full bg-[#060814]/90 backdrop-blur-xl border-t border-white/[0.08] py-12 px-6 relative z-20 transition-all duration-300 ${shouldShowNavbar ? 'md:pl-72' : ''
      }`}>
      {/* Background glow overlay inside footer */}
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-emerald-500/[0.02] to-transparent pointer-events-none -z-10" />

      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8 items-start">

        {/* ─── COLUMN 1: APP BRANDING ─── */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-500/10">
              <svg className="w-4 h-4 sm:w-5 sm:h-5 text-[#060814]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <span className="text-xl font-bold tracking-wider uppercase text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
              The Otaku Guild
            </span>
          </div>
          <p className="text-gray-500 text-xs leading-relaxed max-w-sm font-light">
            Engineered with modern web architectures. Tracking your anime pipeline, storing credentials securely, and recommendation engines to enhance your visual catalog.
          </p>
          <div className="text-[10px] text-gray-600 font-mono tracking-widest uppercase mt-2">
            © {new Date().getFullYear()} ANIDost Core v2.0
          </div>
        </div>

        {/* ─── COLUMN 2: INTERNAL LINKS ─── */}
        <div className="flex flex-col gap-4">
          <h4 className="text-xs uppercase tracking-widest text-gray-400 font-bold">
            Guild Pathways
          </h4>
          <nav className="grid grid-cols-2 gap-3">
            <Link
              to="/"
              className="text-gray-500 hover:text-cyan-400 text-sm font-medium transition-colors duration-200"
            >
              Home Base
            </Link>
            <Link
              to="/signup"
              className="text-gray-500 hover:text-emerald-400 text-sm font-medium transition-colors duration-200"
            >
              Join Guild
            </Link>
            <Link
              to="/login"
              className="text-gray-500 hover:text-cyan-400 text-sm font-medium transition-colors duration-200"
            >
              Login
            </Link>
            <Link
              to="/about"
              className="text-gray-500 hover:text-emerald-400 text-sm font-medium transition-colors duration-200"
            >
              About Us
            </Link>
          </nav>
        </div>

        {/* ─── COLUMN 3: SYSTEM CORE ─── */}
        <div className="flex flex-col gap-4">
          <h4 className="text-xs uppercase tracking-widest text-gray-400 font-bold font-mono">
            System Core
          </h4>

          <div className="flex items-center gap-3">
            {/* Shivankar Wadhera GitHub */}
            <a
              href="https://github.com/wadherashivankar2-cmd"
              target="_blank"
              rel="noopener noreferrer"
              className="w-8 h-8 rounded-full bg-white/[0.04] border border-white/[0.08] hover:border-cyan-400 hover:bg-cyan-400/10 hover:shadow-[0_0_15px_rgba(34,211,238,0.4)] text-gray-400 hover:text-cyan-400 flex items-center justify-center transition-all duration-300"
              aria-label="Shivankar GitHub"
            >
              <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="currentColor" viewBox="0 0 24 24">
                <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482C19.138 20.193 22 16.44 22 12.017 22 6.484 17.522 2 12 2z" />
              </svg>
            </a>

            {/* Dhruv GitHub */}
            <a
              href="https://github.com/dhruv9b"
              target="_blank"
              rel="noopener noreferrer"
              className="w-8 h-8 rounded-full bg-white/[0.04] border border-white/[0.08] hover:border-cyan-400 hover:bg-cyan-400/10 hover:shadow-[0_0_15px_rgba(34,211,238,0.4)] text-gray-400 hover:text-cyan-400 flex items-center justify-center transition-all duration-300"
              aria-label="Dhruv GitHub"
            >
              <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="currentColor" viewBox="0 0 24 24">
                <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482C19.138 20.193 22 16.44 22 12.017 22 6.484 17.522 2 12 2z" />
              </svg>
            </a>

          </div>
        </div>

      </div>
    </footer>
  );
}

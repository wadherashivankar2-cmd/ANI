/**
 * ──────────────────────────────────────────────
 * Home Page (Landing Page)
 * ──────────────────────────────────────────────
 * Public landing page with a hero section,
 * feature highlights, and CTA buttons.
 */
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen mesh-gradient">
      {/* ─── Hero Section ─── */}
      <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        {/* Decorative blur circles */}
        <div className="absolute top-20 left-1/4 w-72 h-72 bg-brand-600/20 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-purple-600/15 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-4xl mx-auto text-center relative z-10 animate-fade-in">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full
                          bg-brand-500/10 border border-brand-500/20
                          text-brand-400 text-sm font-medium mb-8">
            <span className="w-2 h-2 rounded-full bg-brand-400 animate-pulse" />
            Secure Authentication System
          </div>

          {/* Headline */}
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-tight mb-6">
            Authentication{' '}
            <span className="gradient-text">made modern</span>
          </h1>

          {/* Subheading */}
          <p className="text-lg sm:text-xl text-white/50 max-w-2xl mx-auto mb-10 leading-relaxed">
            A production-ready auth system with JWT tokens, Google OAuth,
            secure password hashing, and a beautiful responsive UI.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {isAuthenticated ? (
              <Link to="/dashboard"
                    className="px-8 py-4 rounded-2xl font-semibold text-white text-lg
                               bg-gradient-to-r from-brand-600 to-brand-500
                               hover:from-brand-500 hover:to-brand-400
                               shadow-xl shadow-brand-500/25
                               hover:shadow-brand-500/40
                               transition-all duration-300
                               active:scale-[0.97]">
                Go to Dashboard →
              </Link>
            ) : (
              <>
                <Link to="/signup"
                      className="px-8 py-4 rounded-2xl font-semibold text-white text-lg
                                 bg-gradient-to-r from-brand-600 to-brand-500
                                 hover:from-brand-500 hover:to-brand-400
                                 shadow-xl shadow-brand-500/25
                                 hover:shadow-brand-500/40
                                 transition-all duration-300
                                 active:scale-[0.97]">
                  Get Started Free →
                </Link>
                <Link to="/login"
                      className="px-8 py-4 rounded-2xl font-semibold text-lg
                                 text-white/70 hover:text-white
                                 bg-white/[0.04] border border-white/[0.08]
                                 hover:bg-white/[0.08] hover:border-white/[0.15]
                                 transition-all duration-300">
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* ─── Features Grid ─── */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4 animate-slide-up">
            Built with <span className="gradient-text">modern standards</span>
          </h2>
          <p className="text-white/40 text-center mb-16 max-w-xl mx-auto">
            Every component follows industry best practices for security and developer experience.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((feature, index) => (
              <div
                key={index}
                className="glass-card p-6 group
                           hover:bg-white/[0.07] hover:border-white/[0.12]
                           hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-500/5
                           transition-all duration-300"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-brand-500/20 to-purple-500/20
                                border border-brand-500/20
                                flex items-center justify-center mb-4
                                group-hover:from-brand-500/30 group-hover:to-purple-500/30
                                transition-all duration-300">
                  <span className="text-xl">{feature.icon}</span>
                </div>
                <h3 className="text-lg font-semibold mb-2 text-white/90">{feature.title}</h3>
                <p className="text-sm text-white/40 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Footer ─── */}
      <footer className="border-t border-white/[0.06] py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-sm text-white/30">
            © 2026 AuthFlow. Built with FastAPI + React.
          </span>
          <div className="flex items-center gap-6 text-sm text-white/30">
            <a href="https://fastapi.tiangolo.com" target="_blank" rel="noreferrer"
               className="hover:text-white/60 transition-colors">FastAPI</a>
            <a href="https://react.dev" target="_blank" rel="noreferrer"
               className="hover:text-white/60 transition-colors">React</a>
            <a href="https://tailwindcss.com" target="_blank" rel="noreferrer"
               className="hover:text-white/60 transition-colors">Tailwind</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ─── Feature Cards Data ──────────────────────
const features = [
  {
    icon: '🔐',
    title: 'JWT Authentication',
    description: 'Stateless token-based auth with configurable expiration and secure signing.',
  },
  {
    icon: '🔑',
    title: 'Google OAuth',
    description: 'One-click sign in with Google. Automatically creates accounts for new users.',
  },
  {
    icon: '🛡️',
    title: 'bcrypt Hashing',
    description: 'Industry-standard password hashing with automatic salting via passlib.',
  },
  {
    icon: '⚡',
    title: 'FastAPI Backend',
    description: 'High-performance async API with automatic OpenAPI docs and validation.',
  },
  {
    icon: '🎨',
    title: 'Modern React UI',
    description: 'Beautiful responsive interface with Tailwind CSS, glassmorphism, and animations.',
  },
  {
    icon: '🧩',
    title: 'Modular Architecture',
    description: 'Clean separation of concerns — easy to extend with new features and routes.',
  },
];

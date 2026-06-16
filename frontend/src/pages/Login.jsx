import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

/* ── Branding Panel (left side) ──────────────────────────────────── */
function BrandPanel() {
  const features = [
    { icon: '⭐', text: 'AI-powered personalized recommendations' },
    { icon: '🗄️', text: 'Watchlist vault to track your anime' },
    { icon: '🔥', text: 'Three unique discovery modes' },
  ];
  return (
    <div className="hidden lg:flex flex-col justify-between p-12 relative overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, rgba(124,58,237,0.15) 0%, rgba(6,182,212,0.08) 100%)',
        borderRight: '1px solid rgba(255,255,255,0.06)',
      }}>
      {/* Background orbs */}
      <div className="absolute -top-20 -left-20 w-64 h-64 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.2) 0%, transparent 70%)', filter: 'blur(40px)' }} />
      <div className="absolute -bottom-20 -right-10 w-48 h-48 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.15) 0%, transparent 70%)', filter: 'blur(40px)' }} />

      {/* Logo */}
      <div className="flex items-center gap-3 relative z-10">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg, #7c3aed, #06b6d4)', boxShadow: '0 4px 16px rgba(124,58,237,0.4)' }}>
          <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
        <span className="text-xl font-black"
          style={{ background: 'linear-gradient(135deg, #a78bfa, #22d3ee)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          ANIDost
        </span>
      </div>

      {/* Middle content */}
      <div className="relative z-10">
        <h2 className="text-3xl font-black leading-tight text-white mb-4">
          Your Anime<br />Journey Awaits
        </h2>
        <p className="text-sm mb-8" style={{ color: 'rgba(255,255,255,0.45)' }}>
          Join thousands of anime fans discovering their next favorite series.
        </p>
        <div className="space-y-3">
          {features.map(({ icon, text }) => (
            <div key={text} className="flex items-center gap-3">
              <span className="text-lg">{icon}</span>
              <span className="text-sm" style={{ color: 'rgba(255,255,255,0.55)' }}>{text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom */}
      <div className="text-xs relative z-10" style={{ color: 'rgba(255,255,255,0.2)' }}>
        © {new Date().getFullYear()} ANIDost
      </div>
    </div>
  );
}

/* ── Input Field ─────────────────────────────────────────────────── */
function InputField({ label, type, value, onChange, placeholder, required = true }) {
  const [focused, setFocused] = useState(false);
  return (
    <div>
      <label className="block text-xs font-semibold mb-2 tracking-wider uppercase"
        style={{ color: focused ? '#a78bfa' : 'rgba(255,255,255,0.4)' }}>
        {label}
      </label>
      <input
        type={type}
        required={required}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className="w-full px-4 py-3.5 rounded-xl text-white text-sm outline-none transition-all duration-300"
        style={{
          background: focused ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.04)',
          border: `1px solid ${focused ? 'rgba(124,58,237,0.5)' : 'rgba(255,255,255,0.08)'}`,
          boxShadow: focused ? '0 0 0 4px rgba(124,58,237,0.1)' : 'none',
          placeholder: 'rgba(255,255,255,0.25)',
        }}
      />
    </div>
  );
}

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { updateToken, setUser } = useAuth();

  const handleGuestEntry = (e) => {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    const guestUser = { username: 'Guest', is_guest: true };
    localStorage.setItem('user', JSON.stringify(guestUser));
    updateToken('guest_bypass_token');
    setUser(guestUser);
    navigate('/guest/onboarding');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const response = await api.post('/auth/login', { email, password });
      const data = response.data;
      updateToken(data.access_token, data.refresh_token);
      setUser(data.user);
      localStorage.setItem('user', JSON.stringify(data.user));
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      const detail = err.response?.data?.detail;
      const errMsg = typeof detail === 'string' ? detail
        : (Array.isArray(detail) && detail[0]?.msg ? `${detail[0].loc?.join('.') || ''}: ${detail[0].msg}` : null)
        || err.message || 'Invalid email or password';
      setError(errMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setIsLoading(true);
    setError('');
    if (!credentialResponse?.credential) {
      setError('Failed to get Google credential. Please try again.');
      setIsLoading(false);
      return;
    }
    try {
      const response = await api.post('/auth/google', { token: credentialResponse.credential });
      const data = response.data;
      updateToken(data.access_token, data.refresh_token);
      setUser(data.user);
      localStorage.setItem('user', JSON.stringify(data.user));
      toast.success('Signed in with Google!');
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Google Auth failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleError = () => setError('Failed to sign in with Google.');

  return (
    <div className="w-full min-h-screen flex items-center justify-center p-4"
      style={{ background: '#04040f' }}>

      {/* Card */}
      <div className="w-full max-w-4xl rounded-3xl overflow-hidden animate-scale-in"
        style={{
          background: 'rgba(8, 8, 20, 0.95)',
          border: '1px solid rgba(255,255,255,0.07)',
          boxShadow: '0 32px 80px rgba(0,0,0,0.7), 0 0 60px rgba(124,58,237,0.12)',
          backdropFilter: 'blur(32px)',
        }}>

        <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[560px]">
          <BrandPanel />

          {/* ── Form Panel ──────────────────────────────── */}
          <div className="flex flex-col justify-center p-8 sm:p-12">
            {/* Header */}
            <div className="mb-8">
              {/* Mobile logo */}
              <div className="flex items-center gap-2.5 mb-6 lg:hidden">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, #7c3aed, #06b6d4)' }}>
                  <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round"
                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <span className="text-lg font-black"
                  style={{ background: 'linear-gradient(135deg, #a78bfa, #22d3ee)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                  ANIDost
                </span>
              </div>
              <h2 className="text-2xl font-black text-white mb-1.5">Welcome back</h2>
              <p className="text-sm" style={{ color: 'rgba(255,255,255,0.35)' }}>
                Sign in to continue your anime journey
              </p>
            </div>

            {/* Error */}
            {error && (
              <div className="mb-5 px-4 py-3 rounded-xl text-sm flex items-start gap-2.5 animate-slide-down"
                style={{
                  background: 'rgba(239,68,68,0.08)',
                  border: '1px solid rgba(239,68,68,0.2)',
                  color: '#fca5a5',
                }}>
                <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                {String(error)}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleLogin} className="space-y-4">
              <InputField label="Email Address" type="email" value={email}
                onChange={e => setEmail(e.target.value)} placeholder="you@example.com" />
              <InputField label="Password" type="password" value={password}
                onChange={e => setPassword(e.target.value)} placeholder="••••••••" />

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 rounded-xl font-bold text-white text-sm transition-all duration-300 mt-2"
                style={{
                  background: isLoading ? 'rgba(124,58,237,0.4)' : 'linear-gradient(135deg, #7c3aed, #6d28d9)',
                  boxShadow: isLoading ? 'none' : '0 4px 20px rgba(124,58,237,0.4)',
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                }}
              >
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Signing in…
                  </span>
                ) : 'Sign In'}
              </button>
            </form>

            {/* Divider */}
            <div className="divider-label my-5">
              <span>or continue with</span>
            </div>

            {/* Google */}
            <div className="flex justify-center">
              <GoogleLogin onSuccess={handleGoogleSuccess} onError={handleGoogleError} disabled={isLoading} />
            </div>

            {/* Footer links */}
            <div className="mt-6 text-center space-y-3">
              <p className="text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>
                New to ANIDost?{' '}
                <Link to="/signup" className="font-semibold transition-colors"
                  style={{ color: '#a78bfa' }}
                  onMouseEnter={e => e.currentTarget.style.color = '#c4b5fd'}
                  onMouseLeave={e => e.currentTarget.style.color = '#a78bfa'}>
                  Create an account
                </Link>
              </p>
              <button
                type="button"
                onClick={handleGuestEntry}
                className="w-full py-3 rounded-xl text-xs font-semibold transition-all duration-300"
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.06)',
                  color: 'rgba(255,255,255,0.35)',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
                  e.currentTarget.style.color = 'rgba(255,255,255,0.6)';
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                  e.currentTarget.style.color = 'rgba(255,255,255,0.35)';
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)';
                }}
              >
                🎮 Explore as Guest
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
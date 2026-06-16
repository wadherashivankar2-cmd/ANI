import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import '../styles/theme.css';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

/* ── Step Progress Bar ───────────────────────────────────────────── */
function StepProgress({ step }) {
  return (
    <div className="flex items-center gap-3 mb-8">
      {[1, 2].map(s => (
        <div key={s} className="flex items-center gap-2">
          <div className="flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold transition-all duration-300"
            style={{
              background: s <= step ? 'linear-gradient(135deg, #7c3aed, #6d28d9)' : 'rgba(255,255,255,0.06)',
              border: `1px solid ${s <= step ? 'rgba(124,58,237,0.6)' : 'rgba(255,255,255,0.08)'}`,
              color: s <= step ? 'white' : 'rgba(255,255,255,0.3)',
              boxShadow: s <= step ? '0 4px 12px rgba(124,58,237,0.4)' : 'none',
            }}>
            {s < step ? (
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            ) : s}
          </div>
          <span className="text-xs font-medium" style={{ color: s <= step ? '#c4b5fd' : 'rgba(255,255,255,0.25)' }}>
            {s === 1 ? 'Account Info' : 'Verify Email'}
          </span>
          {s < 2 && (
            <div className="w-8 h-px mx-1"
              style={{ background: step > 1 ? 'rgba(124,58,237,0.5)' : 'rgba(255,255,255,0.08)' }} />
          )}
        </div>
      ))}
    </div>
  );
}

/* ── Input Field ─────────────────────────────────────────────────── */
function InputField({ label, type, value, onChange, placeholder, required = true, disabled = false }) {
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
        disabled={disabled}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className="w-full px-4 py-3.5 rounded-xl text-white text-sm outline-none transition-all duration-300"
        style={{
          background: disabled ? 'rgba(255,255,255,0.02)' : focused ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.04)',
          border: `1px solid ${focused ? 'rgba(124,58,237,0.5)' : disabled ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.08)'}`,
          boxShadow: focused ? '0 0 0 4px rgba(124,58,237,0.1)' : 'none',
          color: disabled ? 'rgba(255,255,255,0.3)' : 'white',
          cursor: disabled ? 'not-allowed' : 'text',
        }}
      />
    </div>
  );
}

export default function Signup() {
  const { updateToken, setUser } = useAuth();
  const [username, setUsername] = useState('');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp]           = useState('');
  const [step, setStep]         = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError]       = useState('');
  const navigate = useNavigate();

  const handleGuestEntry = (e) => {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    const guestUser = { username: 'Guest', is_guest: true };
    localStorage.setItem('user', JSON.stringify(guestUser));
    updateToken('guest_bypass_token');
    setUser(guestUser);
    navigate('/guest/onboarding');
  };

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      await api.post('/auth/otp/request', { email });
      toast.success('Verification code sent!');
      setStep(2);
    } catch (err) {
      const errorDetail = err.response?.data?.detail;
      setError(typeof errorDetail === 'string' ? errorDetail
        : (Array.isArray(errorDetail) && errorDetail[0]?.msg ? errorDetail[0].msg : null)
        || err.message || 'Failed to send OTP.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const response = await api.post('/auth/signup', { username, email, password, otp });
      const data = response.data;
      updateToken(data.access_token, data.refresh_token);
      setUser(data.user);
      localStorage.setItem('user', JSON.stringify(data.user));
      localStorage.setItem('just_signed_up', 'true');
      localStorage.removeItem('guest_genres');
      toast.success('Account created successfully!');
      navigate('/guest/onboarding');
    } catch (err) {
      const errorDetail = err.response?.data?.detail;
      setError(typeof errorDetail === 'string' ? errorDetail
        : (Array.isArray(errorDetail) && errorDetail[0]?.msg ? errorDetail[0].msg : null)
        || err.message || 'Verification failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setIsLoading(true);
    setError('');
    if (!credentialResponse?.credential) {
      setError('Failed to get Google credential.');
      setIsLoading(false);
      return;
    }
    try {
      const response = await api.post('/auth/google', { token: credentialResponse.credential });
      const data = response.data;
      updateToken(data.access_token, data.refresh_token);
      setUser(data.user);
      localStorage.setItem('user', JSON.stringify(data.user));
      localStorage.setItem('just_signed_up', 'true');
      toast.success('Registered with Google!');
      navigate('/guest/onboarding');
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Google Authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleError = () => setError('Failed to sign up with Google.');

  return (
    <div className="w-full min-h-screen flex items-center justify-center p-4"
      style={{ background: '#04040f' }}>

      <div className="w-full max-w-md animate-scale-in">
        {/* Card */}
        <div className="rounded-3xl overflow-hidden"
          style={{
            background: 'rgba(8, 8, 20, 0.95)',
            border: '1px solid rgba(255,255,255,0.07)',
            boxShadow: '0 32px 80px rgba(0,0,0,0.7), 0 0 60px rgba(124,58,237,0.1)',
            backdropFilter: 'blur(32px)',
          }}>
          <div className="p-8 sm:p-10">
            {/* Logo */}
            <div className="flex items-center gap-2.5 mb-6">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #7c3aed, #06b6d4)', boxShadow: '0 4px 16px rgba(124,58,237,0.4)' }}>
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

            {/* Header */}
            <div className="mb-6">
              <h2 className="text-2xl font-black text-white mb-1">Join the Guild</h2>
              <p className="text-sm" style={{ color: 'rgba(255,255,255,0.35)' }}>
                {step === 1 ? 'Create your account to start exploring.' : 'Enter the code we sent to your email.'}
              </p>
            </div>

            {/* Step Progress */}
            <StepProgress step={step} />

            {/* Error */}
            {error && (
              <div className="mb-5 px-4 py-3 rounded-xl text-sm flex items-start gap-2.5 animate-slide-down"
                style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#fca5a5' }}>
                <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                {String(error)}
              </div>
            )}

            {/* Step 1: Account Info */}
            {step === 1 && (
              <form onSubmit={handleRequestOtp} className="space-y-4 animate-fade-in">
                <InputField label="Username" type="text" value={username}
                  onChange={e => setUsername(e.target.value)} placeholder="OtakuKing99" />
                <InputField label="Email Address" type="email" value={email}
                  onChange={e => setEmail(e.target.value)} placeholder="you@example.com" />
                <InputField label="Password" type="password" value={password}
                  onChange={e => setPassword(e.target.value)} placeholder="••••••••" />
                <button type="submit" disabled={isLoading}
                  className="w-full py-3.5 rounded-xl font-bold text-white text-sm mt-2 transition-all duration-300"
                  style={{
                    background: isLoading ? 'rgba(124,58,237,0.4)' : 'linear-gradient(135deg, #7c3aed, #6d28d9)',
                    boxShadow: isLoading ? 'none' : '0 4px 20px rgba(124,58,237,0.4)',
                    cursor: isLoading ? 'not-allowed' : 'pointer',
                  }}>
                  {isLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Sending Code…
                    </span>
                  ) : 'Continue →'}
                </button>
              </form>
            )}

            {/* Step 2: OTP */}
            {step === 2 && (
              <form onSubmit={handleSignup} className="space-y-4 animate-fade-in">
                <InputField label="Email (registered)" type="email" value={email} onChange={() => {}} placeholder="" disabled />
                <div>
                  <label className="block text-xs font-semibold mb-2 tracking-wider uppercase"
                    style={{ color: 'rgba(255,255,255,0.4)' }}>
                    Verification Code
                  </label>
                  <input
                    type="text"
                    required
                    pattern="\d{6}"
                    maxLength={6}
                    inputMode="numeric"
                    value={otp}
                    onChange={e => setOtp(e.target.value.replace(/\D/g, ''))}
                    placeholder="• • • • • •"
                    className="w-full py-4 rounded-xl text-white text-center text-2xl font-black tracking-[0.4em] outline-none transition-all duration-300"
                    style={{
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(124,58,237,0.3)',
                      boxShadow: '0 0 0 4px rgba(124,58,237,0.08)',
                      letterSpacing: '0.4em',
                    }}
                  />
                  <div className="mt-2 text-center">
                    <button type="button" onClick={handleRequestOtp}
                      className="text-xs font-semibold transition-colors"
                      style={{ color: '#a78bfa', background: 'none', border: 'none', cursor: 'pointer' }}
                      onMouseEnter={e => e.currentTarget.style.color = '#c4b5fd'}
                      onMouseLeave={e => e.currentTarget.style.color = '#a78bfa'}>
                      Resend code
                    </button>
                  </div>
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setStep(1)}
                    className="flex-shrink-0 px-5 py-3.5 rounded-xl font-semibold text-sm transition-all"
                    style={{
                      background: 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      color: 'rgba(255,255,255,0.5)',
                    }}>
                    ← Back
                  </button>
                  <button type="submit" disabled={isLoading || otp.length !== 6}
                    className="flex-1 py-3.5 rounded-xl font-bold text-white text-sm transition-all duration-300"
                    style={{
                      background: (isLoading || otp.length !== 6) ? 'rgba(124,58,237,0.3)' : 'linear-gradient(135deg, #7c3aed, #6d28d9)',
                      boxShadow: (isLoading || otp.length !== 6) ? 'none' : '0 4px 20px rgba(124,58,237,0.4)',
                      cursor: (isLoading || otp.length !== 6) ? 'not-allowed' : 'pointer',
                    }}>
                    {isLoading ? (
                      <span className="flex items-center justify-center gap-2">
                        <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        Verifying…
                      </span>
                    ) : 'Verify & Create Account'}
                  </button>
                </div>
              </form>
            )}

            {/* Divider */}
            <div className="divider-label my-5">
              <span>or sign up with</span>
            </div>

            {/* Google */}
            <div className="flex justify-center">
              <GoogleLogin onSuccess={handleGoogleSuccess} onError={handleGoogleError} disabled={isLoading} />
            </div>

            {/* Footer */}
            <div className="mt-6 text-center space-y-3">
              <p className="text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>
                Already a member?{' '}
                <Link to="/login" className="font-semibold"
                  style={{ color: '#a78bfa' }}
                  onMouseEnter={e => e.currentTarget.style.color = '#c4b5fd'}
                  onMouseLeave={e => e.currentTarget.style.color = '#a78bfa'}>
                  Sign in
                </Link>
              </p>
              <button type="button" onClick={handleGuestEntry}
                className="text-xs font-medium transition-colors"
                style={{ color: 'rgba(255,255,255,0.2)', background: 'none', border: 'none', cursor: 'pointer' }}
                onMouseEnter={e => e.currentTarget.style.color = 'rgba(255,255,255,0.5)'}
                onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.2)'}>
                Explore as Guest →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
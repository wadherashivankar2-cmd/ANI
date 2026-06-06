import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function Login() {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState(1); // 1: Email input, 2: OTP verification
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Grab our context functions!
  const { updateToken, setUser, guestLogin } = useAuth();

  // Handle bypassing authentication to onboarding pages
  const handleGuestEntry = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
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
      toast.success('OTP verification code sent to your email!');
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Failed to send OTP. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await api.post('/auth/otp/verify', { email, otp });
      const data = response.data;

      // Update the global Context AND local storage instantly
      updateToken(data.access_token, data.refresh_token);
      setUser(data.user);
      localStorage.setItem('user', JSON.stringify(data.user));

      toast.success('Successfully authenticated!');
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Incorrect or expired OTP code');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setIsLoading(true);
    setError('');

    try {
      const response = await api.post('/auth/google', { token: credentialResponse.credential });
      const data = response.data;

      // Update the global Context AND local storage instantly
      updateToken(data.access_token, data.refresh_token);
      setUser(data.user);
      localStorage.setItem('user', JSON.stringify(data.user));

      toast.success('Signed in with Google!');
      navigate('/dashboard');

    } catch (err) {
      console.error("🚨 [Login.jsx] Google Authentication API failed:", err);
      setError(err.response?.data?.detail || err.message || 'Google Auth failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleError = (err) => {
    console.error("🚨 [Login.jsx] Google Login onError callback triggered:", err);
    setError("Failed to sign in with Google. Check console logs.");
  };

  return (
    <div className="w-full max-w-md bg-black/80 sm:bg-black/60 sm:backdrop-blur-lg rounded-3xl p-6 sm:p-8 border border-cyan-500/30 shadow-[0_0_50px_-12px_rgba(6,182,212,0.4)] text-gray-100 relative z-10 touch-manipulation transition-all duration-500">
      <div className="text-center mb-8">
        <h2 className="text-3xl sm:text-4xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 drop-shadow-lg">
          Welcome Back, Otaku!
        </h2>
        <p className="text-cyan-100/70 mt-3 text-sm sm:text-base font-medium tracking-wide">
          {step === 1 ? 'Enter your email to receive a secure login code.' : 'Enter the 6-digit code sent to your email.'}
        </p>
      </div>

      {error && <div className="bg-red-900/50 sm:backdrop-blur-md border border-red-500/50 text-red-200 p-4 rounded-xl mb-6 text-sm">{error}</div>}

      <div className="relative overflow-hidden transition-all duration-500">
        {step === 1 ? (
          <form onSubmit={handleRequestOtp} className="space-y-4 touch-manipulation animate-fadeIn">
            <div>
              <label className="block text-xs font-bold text-cyan-300 tracking-wider uppercase mb-2">Email Address</label>
              <input
                type="email" required
                className="block w-full p-3 bg-black/50 border border-cyan-900/50 rounded-xl focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 text-base text-white placeholder-gray-500 transition-all"
                placeholder="your.email@example.com"
                value={email} onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <button
              type="submit" disabled={isLoading}
              className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 text-white p-3 rounded-xl font-extrabold text-base hover:from-cyan-500 hover:to-blue-500 transition-all disabled:opacity-50 shadow-[0_0_20px_rgba(6,182,212,0.5)] transform hover:scale-[1.02] touch-manipulation"
            >
              {isLoading ? 'Sending OTP...' : 'Send OTP'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4 touch-manipulation animate-fadeIn">
            <div>
              <label className="block text-xs font-bold text-cyan-300 tracking-wider uppercase mb-2">Email Address</label>
              <input
                type="email" disabled
                className="block w-full p-3 bg-black/30 border border-cyan-900/30 rounded-xl text-base text-gray-400 cursor-not-allowed"
                value={email}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-cyan-300 tracking-wider uppercase mb-2">Verification Code (6-digit)</label>
              <input
                type="text" required pattern="\d{6}" maxLength={6}
                inputMode="numeric"
                className="block w-full p-3 bg-black/50 border border-cyan-900/50 rounded-xl focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 text-center text-2xl font-bold tracking-[0.5em] text-white placeholder-gray-500 transition-all"
                placeholder="••••••"
                value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-1/3 bg-gray-800 border border-cyan-900/50 text-cyan-400 p-3 rounded-xl font-bold text-sm hover:bg-gray-700 transition-all"
              >
                Back
              </button>
              <button
                type="submit" disabled={isLoading || otp.length !== 6}
                className="flex-grow bg-gradient-to-r from-cyan-600 to-blue-600 text-white p-3 rounded-xl font-extrabold text-base hover:from-cyan-500 hover:to-blue-500 transition-all disabled:opacity-50 shadow-[0_0_20px_rgba(6,182,212,0.5)] transform hover:scale-[1.02] touch-manipulation"
              >
                {isLoading ? 'Verifying...' : 'Verify & Login'}
              </button>
            </div>

            <div className="text-center">
              <button
                type="button"
                onClick={handleRequestOtp}
                className="text-xs text-cyan-400 font-semibold hover:text-cyan-300 underline bg-transparent border-none cursor-pointer"
              >
                Resend verification code
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-cyan-800/50" /></div>
        <div className="relative flex justify-center text-xs"><span className="px-4 bg-transparent text-cyan-200/50 font-semibold tracking-widest uppercase">Or continue with</span></div>
      </div>

      <div className="flex justify-center mt-4">
        <GoogleLogin onSuccess={handleGoogleSuccess} onError={handleGoogleError} theme="filled_blue" shape="pill" />
      </div>

      <div className="mt-6 text-center space-y-3">
        <p className="text-xs text-gray-400">
          New to the guild? <Link to="/signup" className="text-cyan-400 font-bold hover:text-cyan-300 transition-colors">Join now!</Link>
        </p>

        {/* 🟢 EXPLORE AS GUEST BUTTON ELEMENT */}
        <button
          type="button"
          onClick={handleGuestEntry}
          className="w-full px-4 py-2.5 rounded-xl bg-gradient-to-r from-gray-700 to-gray-800 hover:from-gray-600 hover:to-gray-700 border border-gray-600 hover:border-cyan-500/50 text-gray-300 hover:text-cyan-300 font-semibold transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] shadow-lg text-sm touch-manipulation"
        >
          🎮 Explore as Guest
        </button>
      </div>
    </div>
  );
}
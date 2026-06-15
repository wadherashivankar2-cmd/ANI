import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import '../styles/theme.css';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function Signup() {
  const { updateToken, setUser } = useAuth();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState(1); // 1: Info input, 2: OTP verification
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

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

  // Step 1: Request OTP
  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      // Send OTP code to verify signup email
      await api.post('/auth/otp/request', { email });
      toast.success('Verification code sent to your email!');
      setStep(2);
    } catch (err) {
      console.error('OTP Request Error:', err.response?.data);
      const errorDetail = err.response?.data?.detail;
      let errorMessage = 'Failed to send OTP. Please try again.';

      if (typeof errorDetail === 'string') {
        errorMessage = errorDetail;
      } else if (Array.isArray(errorDetail) && errorDetail[0]?.msg) {
        errorMessage = errorDetail[0].msg;
      } else if (err.message) {
        errorMessage = err.message;
      }

      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // Step 2: Verify OTP and Register
  const handleSignup = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      // Sign up with username, email, password, and OTP code
      const response = await api.post('/auth/signup', { username, email, password, otp });
      const data = response.data;

      // Update auth context and storage
      updateToken(data.access_token, data.refresh_token);
      setUser(data.user);
      localStorage.setItem('user', JSON.stringify(data.user));
      localStorage.setItem('just_signed_up', 'true');

      toast.success('Account created successfully!');
      navigate('/guest/onboarding');

    } catch (err) {
      console.error('Signup Error:', err.response?.data);
      const errorDetail = err.response?.data?.detail;
      let errorMessage = 'Verification failed. Please check your code or try again.';

      if (typeof errorDetail === 'string') {
        errorMessage = errorDetail;
      } else if (Array.isArray(errorDetail) && errorDetail[0]?.msg) {
        errorMessage = errorDetail[0].msg;
      } else if (err.message) {
        errorMessage = err.message;
      }

      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    console.log("🔍 [Signup.jsx] Google credentialResponse:", credentialResponse);
    setIsLoading(true);
    setError('');

    if (!credentialResponse?.credential) {
      console.error("🚨 [Signup.jsx] No credential received from Google");
      setError("Failed to get Google credential. Please try again.");
      setIsLoading(false);
      return;
    }

    try {
      const response = await api.post('/auth/google', { token: credentialResponse.credential });
      const data = response.data;

      // Update auth context
      updateToken(data.access_token, data.refresh_token);
      setUser(data.user);
      localStorage.setItem('user', JSON.stringify(data.user));
      localStorage.setItem('just_signed_up', 'true');

      toast.success('Successfully registered with Google!');
      navigate('/guest/onboarding');

    } catch (err) {
      console.error("🚨 [Signup.jsx] Google Authentication API failed:", err);
      setError(err.response?.data?.detail || err.message || 'Google Authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleError = (err) => {
    console.error("🚨 [Signup.jsx] Google Signup onError callback triggered:", err);
    setError("Failed to sign up with Google. Check console logs.");
  };

  return (
    <div className="w-full max-w-md bg-[#0b0f19]/80 sm:bg-[#0b0f19]/60 sm:backdrop-blur-3xl rounded-3xl p-6 sm:p-8 border border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.4)] text-gray-100 relative z-10 touch-manipulation">
      <div className="text-center mb-8">
        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-500 drop-shadow-md">
          Join the Guild
        </h2>
        <p className="text-gray-400 mt-2 text-sm">
          {step === 1 ? 'Create an account to start your epic anime journey.' : 'Enter the verification code sent to your email.'}
        </p>
      </div>

      {error && <div className="bg-red-950/30 sm:backdrop-blur-md border border-red-500/20 text-red-300 px-4 py-3 rounded-xl text-sm mb-6">{String(error)}</div>}

      <div className="relative overflow-hidden transition-all duration-500">
        {step === 1 ? (
          <form onSubmit={handleRequestOtp} className="space-y-4 touch-manipulation animate-fadeIn">
            <div>
              <label className="block text-xs font-semibold text-gray-400 tracking-wider uppercase mb-2">Username</label>
              <input
                type="text" required
                className="block w-full px-4 py-2.5 bg-black/40 border border-white/[0.06] focus:border-emerald-500/50 rounded-xl focus:ring-4 focus:ring-emerald-500/10 text-base text-white placeholder-gray-600 transition-all outline-none"
                placeholder="OtakuKing99"
                value={username} onChange={(e) => setUsername(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-400 tracking-wider uppercase mb-2">Email Address</label>
              <input
                type="email" required
                className="block w-full px-4 py-2.5 bg-black/40 border border-white/[0.06] focus:border-emerald-500/50 rounded-xl focus:ring-4 focus:ring-emerald-500/10 text-base text-white placeholder-gray-600 transition-all outline-none"
                placeholder="your.email@example.com"
                value={email} onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-400 tracking-wider uppercase mb-2">Password</label>
              <input
                type="password" required
                className="block w-full px-4 py-2.5 bg-black/40 border border-white/[0.06] focus:border-emerald-500/50 rounded-xl focus:ring-4 focus:ring-emerald-500/10 text-base text-white placeholder-gray-600 transition-all outline-none"
                placeholder="••••••••"
                value={password} onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button
              type="submit" disabled={isLoading}
              className="w-full mt-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white py-3 rounded-xl font-bold text-base transition-all disabled:opacity-50 shadow-[0_4px_20px_rgba(16,185,129,0.15)] hover:scale-[1.01] active:scale-[0.99] touch-manipulation cursor-pointer"
            >
              {isLoading ? 'Sending Code...' : 'Register & Send Code'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleSignup} className="space-y-4 touch-manipulation animate-fadeIn">
            <div>
              <label className="block text-xs font-semibold text-gray-400 tracking-wider uppercase mb-2">Email Address</label>
              <input
                type="email" disabled
                className="block w-full px-4 py-2.5 bg-black/20 border border-white/[0.04] rounded-xl text-base text-gray-500 cursor-not-allowed outline-none"
                value={email}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-400 tracking-wider uppercase mb-2">Verification Code (6-digit)</label>
              <input
                type="text" required pattern="\d{6}" maxLength={6}
                inputMode="numeric"
                className="block w-full px-4 py-2.5 bg-black/40 border border-white/[0.06] focus:border-emerald-500/50 rounded-xl focus:ring-4 focus:ring-emerald-500/10 text-center text-2xl font-bold tracking-[0.5em] text-white placeholder-gray-600 transition-all outline-none"
                placeholder="••••••"
                value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-1/3 bg-gray-800 border border-white/[0.06] text-gray-300 py-3 rounded-xl font-bold text-sm hover:bg-gray-700 transition-all cursor-pointer"
              >
                Back
              </button>
              <button
                type="submit" disabled={isLoading || otp.length !== 6}
                className="flex-grow bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white py-3 rounded-xl font-bold text-base transition-all disabled:opacity-50 shadow-[0_4px_20px_rgba(16,185,129,0.15)] hover:scale-[1.01] active:scale-[0.99] touch-manipulation cursor-pointer"
              >
                {isLoading ? 'Verifying...' : 'Verify & Sign Up'}
              </button>
            </div>

            <div className="text-center">
              <button
                type="button"
                onClick={handleRequestOtp}
                className="text-xs text-emerald-400 font-semibold hover:text-emerald-300 underline bg-transparent border-none cursor-pointer"
              >
                Resend verification code
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-white/[0.06]" /></div>
        <div className="relative flex justify-center text-[10px]"><span className="px-3 bg-[#080c16] text-gray-500 font-semibold tracking-widest uppercase">Or continue with</span></div>
      </div>

      <div className="flex justify-center mt-4">
        <GoogleLogin
          onSuccess={handleGoogleSuccess}
          onError={handleGoogleError}
          disabled={isLoading}
          useOneTap
        />
      </div>

      <div className="mt-6 text-center space-y-3">
        <p className="text-xs text-gray-400">
          Already a member? <Link to="/login" className="text-emerald-400 font-bold hover:text-emerald-300 transition-colors">Log in here!</Link>
        </p>

        <div>
          <button
            type="button"
            onClick={handleGuestEntry}
            className="text-xs text-gray-500 hover:text-emerald-400 font-semibold tracking-wider uppercase transition-all duration-200 touch-manipulation cursor-pointer"
          >
            Explore as Guest →
          </button>
        </div>
      </div>
    </div>
  );
}
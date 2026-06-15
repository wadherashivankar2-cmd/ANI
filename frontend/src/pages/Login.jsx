import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Grab our context functions!
  const { updateToken, setUser } = useAuth();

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

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await api.post('/auth/login', { email, password });
      const data = response.data;

      // Update the global Context AND local storage instantly
      updateToken(data.access_token, data.refresh_token);
      setUser(data.user);
      localStorage.setItem('user', JSON.stringify(data.user));

      toast.success('Successfully authenticated!');
      navigate('/dashboard');
    } catch (err) {
      const detail = err.response?.data?.detail;
      const errMsg = typeof detail === 'string'
        ? detail
        : (Array.isArray(detail) && detail[0]?.msg ? `${detail[0].loc?.join('.') || ''}: ${detail[0].msg}` : null)
        || err.message 
        || 'Invalid email or password';
      setError(errMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    console.log("🔍 [Login.jsx] Google credentialResponse:", credentialResponse);
    setIsLoading(true);
    setError('');

    if (!credentialResponse?.credential) {
      console.error("🚨 [Login.jsx] No credential received from Google");
      setError("Failed to get Google credential. Please try again.");
      setIsLoading(false);
      return;
    }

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
          Log in to access your profile and recommendations.
        </p>
      </div>

      {error && <div className="bg-red-900/50 sm:backdrop-blur-md border border-red-500/50 text-red-200 p-4 rounded-xl mb-6 text-sm">{String(error)}</div>}

      <div className="relative overflow-hidden transition-all duration-500">
        <form onSubmit={handleLogin} className="space-y-4 touch-manipulation animate-fadeIn">
          <div>
            <label className="block text-xs font-bold text-cyan-300 tracking-wider uppercase mb-2">Email Address</label>
            <input
              type="email" required
              className="block w-full p-3 bg-black/50 border border-cyan-900/50 rounded-xl focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 text-base text-white placeholder-gray-500 transition-all outline-none"
              placeholder="your.email@example.com"
              value={email} onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-cyan-300 tracking-wider uppercase mb-2">Password</label>
            <input
              type="password" required
              className="block w-full p-3 bg-black/50 border border-cyan-900/50 rounded-xl focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 text-base text-white placeholder-gray-500 transition-all outline-none"
              placeholder="••••••••"
              value={password} onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit" disabled={isLoading}
            className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 text-white p-3 rounded-xl font-extrabold text-base hover:from-cyan-500 hover:to-blue-500 transition-all disabled:opacity-50 shadow-[0_0_20px_rgba(6,182,212,0.5)] transform hover:scale-[1.02] touch-manipulation cursor-pointer"
          >
            {isLoading ? 'Logging in...' : 'Log In'}
          </button>
        </form>
      </div>

      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-cyan-800/50" /></div>
        <div className="relative flex justify-center text-xs"><span className="px-4 bg-transparent text-cyan-200/50 font-semibold tracking-widest uppercase">Or continue with</span></div>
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
          New to the guild? <Link to="/signup" className="text-cyan-400 font-bold hover:text-cyan-300 transition-colors">Join now!</Link>
        </p>

        {/* Guest Entry */}
        <button
          type="button"
          onClick={handleGuestEntry}
          className="w-full px-4 py-2.5 rounded-xl bg-gradient-to-r from-gray-700 to-gray-800 hover:from-gray-600 hover:to-gray-700 border border-gray-600 hover:border-cyan-500/50 text-gray-300 hover:text-cyan-300 font-semibold transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] shadow-lg text-sm touch-manipulation cursor-pointer"
        >
          🎮 Explore as Guest
        </button>
      </div>
    </div>
  );
}
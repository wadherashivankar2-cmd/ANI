import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../context/AuthContext'; // 🚨 ADDED IMPORT

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // 🚨 Grab our context functions!
  const { updateToken, setUser } = useAuth();

  // 🏃‍♂️ Handle bypassing authentication to onboarding pages
  const handleGuestEntry = () => {
    navigate('/guest/onboarding');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.detail || 'Incorrect email or password');

      // 🚨 FIX: Update the global Context AND local storage instantly
      updateToken(data.access_token);
      setUser(data.user);
      localStorage.setItem('access_token', data.access_token);
      localStorage.setItem('user', JSON.stringify(data.user));

      navigate('/dashboard');

    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ token: credentialResponse.credential }), // The Google ID card
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.detail || 'Google Auth failed');

      // 🚨 FIX: Update the global Context AND local storage instantly
      updateToken(data.access_token);
      setUser(data.user);
      localStorage.setItem('access_token', data.access_token);
      localStorage.setItem('user', JSON.stringify(data.user));

      navigate('/dashboard');

    } catch (err) {
      console.error("🚨 [Login.jsx] Google Authentication API failed:", err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleError = (err) => {
    console.error("🚨 [Login.jsx] Google Login onError callback triggered:", err);
    setError("Failed to sign in with Google. Check console logs.");
  };

  return (
    <div className="w-full max-w-md bg-black/80 sm:bg-black/60 sm:backdrop-blur-lg rounded-3xl p-6 sm:p-8 border border-cyan-500/30 shadow-[0_0_50px_-12px_rgba(6,182,212,0.4)] text-gray-100 relative z-10 touch-manipulation">
      <div className="text-center mb-8">
        <h2 className="text-3xl sm:text-4xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 drop-shadow-lg">
          Welcome Back, Otaku!
        </h2>
        <p className="text-cyan-100/70 mt-3 text-sm sm:text-base font-medium tracking-wide">Log in to unlock your personalized anime universe.</p>
      </div>

      {error && <div className="bg-red-900/50 sm:backdrop-blur-md border border-red-500/50 text-red-200 p-4 rounded-xl mb-6">{error}</div>}

      <form onSubmit={handleLogin} className="space-y-4 touch-manipulation">
        <div>
          <label className="block text-xs font-bold text-cyan-300 tracking-wider uppercase mb-2">Email Address</label>
          <input
            type="email" required
            className="block w-full p-3 bg-black/50 border border-cyan-900/50 rounded-xl focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 text-base text-white placeholder-gray-500 transition-all"
            placeholder="your.email@example.com"
            value={email} onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-cyan-300 tracking-wider uppercase mb-2">Password</label>
          <input
            type="password" required
            className="block w-full p-3 bg-black/50 border border-cyan-900/50 rounded-xl focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 text-base text-white placeholder-gray-500 transition-all"
            placeholder="••••••••"
            value={password} onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button
          type="submit" disabled={isLoading}
          className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 text-white p-3 rounded-xl font-extrabold text-base hover:from-cyan-500 hover:to-blue-500 transition-all disabled:opacity-50 shadow-[0_0_20px_rgba(6,182,212,0.5)] transform hover:scale-[1.02] touch-manipulation"
        >
          {isLoading ? 'Verifying...' : 'Log In with Email'}
        </button>
      </form>

      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-cyan-800/50" /></div>
        <div className="relative flex justify-center text-xs"><span className="px-4 bg-transparent text-cyan-200/50 font-semibold tracking-widest uppercase">Or continue with</span></div>
      </div>

      <div className="flex justify-center mt-4">
        <GoogleLogin onSuccess={handleGoogleSuccess} onError={handleGoogleError} useOneTap theme="filled_blue" shape="pill" />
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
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
      const response = await fetch('http://127.0.0.1:8000/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.detail || 'Incorrect email or password');

      // 🚨 FIX: Update the global Context AND local storage instantly
      updateToken(data.access_token);
      setUser(data.user);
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
      const response = await fetch('http://127.0.0.1:8000/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: credentialResponse.credential }), // The Google ID card
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.detail || 'Google Auth failed');

      // 🚨 FIX: Update the global Context AND local storage instantly
      updateToken(data.access_token);
      setUser(data.user);
      localStorage.setItem('user', JSON.stringify(data.user));

      navigate('/dashboard');

    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleError = () => setError("Failed to sign in with Google.");

  return (
    <div className="max-w-2xl w-full bg-black/40 backdrop-blur-xl rounded-3xl p-12 border border-cyan-500/50 shadow-[0_0_50px_-12px_rgba(6,182,212,0.4)] text-gray-100 relative z-10">
      <div className="text-center mb-10">
        <h2 className="text-5xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 drop-shadow-lg">
          Welcome Back, Otaku!
        </h2>
        <p className="text-cyan-100/70 mt-3 text-lg font-medium tracking-wide">Log in to unlock your personalized anime universe.</p>
      </div>

      {error && <div className="bg-red-900/50 border border-red-500/50 text-red-200 p-4 rounded-xl mb-6 backdrop-blur-md">{error}</div>}

      <form onSubmit={handleLogin} className="space-y-6">
        <div>
          <label className="block text-sm font-bold text-cyan-300 tracking-wider uppercase mb-2">Email Address</label>
          <input
            type="email" required
            className="block w-full p-4 bg-black/50 border border-cyan-900/50 rounded-xl focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 text-lg text-white placeholder-gray-500 transition-all"
            placeholder="your.email@example.com"
            value={email} onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm font-bold text-cyan-300 tracking-wider uppercase mb-2">Password</label>
          <input
            type="password" required
            className="block w-full p-4 bg-black/50 border border-cyan-900/50 rounded-xl focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 text-lg text-white placeholder-gray-500 transition-all"
            placeholder="••••••••"
            value={password} onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button
          type="submit" disabled={isLoading}
          className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 text-white p-4 rounded-xl font-extrabold text-xl hover:from-cyan-500 hover:to-blue-500 transition-all disabled:opacity-50 shadow-[0_0_20px_rgba(6,182,212,0.5)] transform hover:scale-[1.02]"
        >
          {isLoading ? 'Verifying...' : 'Log In with Email'}
        </button>
      </form>

      <div className="relative my-10">
        <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-cyan-800/50" /></div>
        <div className="relative flex justify-center text-sm"><span className="px-4 bg-transparent text-cyan-200/50 font-semibold tracking-widest uppercase">Or continue with</span></div>
      </div>

      <div className="flex justify-center mt-6">
        <GoogleLogin onSuccess={handleGoogleSuccess} onError={handleGoogleError} useOneTap theme="filled_blue" shape="pill" />
      </div>

      <div className="mt-10 text-center space-y-4">
        <p className="text-lg text-gray-300">
          New to the guild? <Link to="/signup" className="text-cyan-400 font-bold hover:text-cyan-300 hover:underline transition-colors">Join now!</Link>
        </p>

        {/* 🟢 EXPLORE AS GUEST BUTTON ELEMENT */}
        <div>
          <button
            type="button"
            onClick={handleGuestEntry}
            className="text-base text-gray-400 hover:text-cyan-400 font-medium tracking-wide transition-all duration-200 underline underline-offset-4 decoration-gray-600 hover:decoration-cyan-400 transform hover:scale-105"
          >
            Explore as Guest
          </button>
        </div>
      </div>
    </div>
  );
}
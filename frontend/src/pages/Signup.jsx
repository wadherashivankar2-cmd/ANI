import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import '../styles/theme.css';
import { useAuth } from '../context/AuthContext';

export default function Signup() {
  const { updateToken, setUser } = useAuth();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Handle bypassing authentication to onboarding pages
  const handleGuestEntry = () => {
    navigate('/guest/onboarding');
  };

  // 1. Standard Email/Password Signup
  const handleSignup = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';

    try {
      const response = await fetch(`${backendUrl}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ username, email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        // FASTAPI ERROR UNPACKER:
        let errorMessage = 'Failed to create account.';
        if (data.detail) {
          if (typeof data.detail === 'string') {
            errorMessage = data.detail;
          } else if (Array.isArray(data.detail)) {
            // Safely extract the inner message from Pydantic's error list array
            errorMessage = data.detail?.msg || JSON.stringify(data.detail);
          } else {
            errorMessage = JSON.stringify(data.detail);
          }
        }
        throw new Error(errorMessage);
      }

      console.log('Account Created! Automatically logging in...');

      // Automatically log in after signup
      const loginResponse = await fetch(`${backendUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });

      const loginData = await loginResponse.json();

      if (!loginResponse.ok) {
        throw new Error(loginData.detail || 'Auto-login failed');
      }

      localStorage.setItem('access_token', loginData.access_token);
      localStorage.setItem('user', JSON.stringify(loginData.user));

      // Update auth context
      updateToken(loginData.access_token);
      setUser(loginData.user);

      navigate('/guest/onboarding');

    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // 2. Google OAuth Signup/Login
  const handleGoogleSuccess = async (credentialResponse) => {
    setIsLoading(true);
    setError('');

    const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';

    try {
      const response = await fetch(`${backendUrl}/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ token: credentialResponse.credential }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Google Authentication failed');
      }

      localStorage.setItem('access_token', data.access_token);
      localStorage.setItem('user', JSON.stringify(data.user));

      // Update auth context
      updateToken(data.access_token);
      setUser(data.user);

      navigate('/guest/onboarding');

    } catch (err) {
      console.error("🚨 [Signup.jsx] Google Authentication API failed:", err);
      setError(err.message);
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
        <p className="text-gray-400 mt-2 text-sm">Create an account to start your epic anime journey.</p>
      </div>

      {error && <div className="bg-red-950/30 sm:backdrop-blur-md border border-red-500/20 text-red-300 px-4 py-3 rounded-xl text-sm mb-6">{error}</div>}

      <form onSubmit={handleSignup} className="space-y-4 touch-manipulation">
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
          className="w-full mt-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white py-3 rounded-xl font-bold text-base transition-all disabled:opacity-50 shadow-[0_4px_20px_rgba(16,185,129,0.15)] hover:scale-[1.01] active:scale-[0.99] touch-manipulation"
        >
          {isLoading ? 'Processing...' : 'Sign Up'}
        </button>
      </form>

      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-white/[0.06]" /></div>
        <div className="relative flex justify-center text-[10px]"><span className="px-3 bg-[#080c16] text-gray-500 font-semibold tracking-widest uppercase">Or continue with</span></div>
      </div>

      <div className="flex justify-center mt-4">
        <GoogleLogin onSuccess={handleGoogleSuccess} onError={handleGoogleError} useOneTap theme="filled_blue" shape="pill" />
      </div>

      <div className="mt-6 text-center space-y-3">
        <p className="text-xs text-gray-400">
          Already a member? <Link to="/login" className="text-emerald-400 font-bold hover:text-emerald-300 transition-colors">Log in here!</Link>
        </p>

        <div>
          <button
            type="button"
            onClick={handleGuestEntry}
            className="text-xs text-gray-500 hover:text-emerald-400 font-semibold tracking-wider uppercase transition-all duration-200 touch-manipulation"
          >
            Explore as Guest →
          </button>
        </div>
      </div>
    </div>
  );
}
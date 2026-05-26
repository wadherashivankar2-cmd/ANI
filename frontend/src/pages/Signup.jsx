import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';

export default function Signup() {
  const [username, setUsername] = useState(''); // NEW: Added username state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // 🏃‍♂️ Handle bypassing authentication to onboarding pages
  const handleGuestEntry = () => {
    navigate('/guest/onboarding');
  };

  // 1. Standard Email/Password Signup
  const handleSignup = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('http://127.0.0.1:8000/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // NEW: Added username to the package so the backend accepts it!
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
            errorMessage = data.detail.msg;
          } else {
            errorMessage = JSON.stringify(data.detail);
          }
        }
        throw new Error(errorMessage);
      }

      console.log('Account Created! Sign-in with your new credentials.');
      navigate('/login');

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

    try {
      const response = await fetch('http://127.0.0.1:8000/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: credentialResponse.credential }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Google Authentication failed');
      }

      localStorage.setItem('access_token', data.access_token);
      localStorage.setItem('refresh_token', data.refresh_token);

      navigate('/dashboard');

    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleError = () => {
    setError("Failed to sign up with Google.");
  };

  return (
    /* ANIME UI OVERHAUL: Glassmorphism + Neon Emerald Glow */
    <div className="max-w-2xl w-full bg-black/40 backdrop-blur-xl rounded-3xl p-12 border border-emerald-500/50 shadow-[0_0_50px_-12px_rgba(16,185,129,0.4)] text-gray-100 relative z-10">
      <div className="text-center mb-10">
        <h2 className="text-5xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-500 drop-shadow-lg">
          Join the Guild!
        </h2>
        <p className="text-emerald-100/70 mt-3 text-lg font-medium tracking-wide">Create an account to start your epic anime journey.</p>
      </div>

      {error && <div className="bg-red-900/50 border border-red-500/50 text-red-200 p-4 rounded-xl mb-6 backdrop-blur-md">{error}</div>}

      <form onSubmit={handleSignup} className="space-y-6">

        {/* NEW: Username Input Field */}
        <div>
          <label className="block text-sm font-bold text-emerald-300 tracking-wider uppercase mb-2">Username</label>
          <input
            type="text"
            required
            className="block w-full p-4 bg-black/50 border border-emerald-900/50 rounded-xl focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 text-lg text-white placeholder-gray-500 transition-all"
            placeholder="OtakuKing99"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-emerald-300 tracking-wider uppercase mb-2">Email Address</label>
          <input
            type="email"
            required
            className="block w-full p-4 bg-black/50 border border-emerald-900/50 rounded-xl focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 text-lg text-white placeholder-gray-500 transition-all"
            placeholder="your.email@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm font-bold text-emerald-300 tracking-wider uppercase mb-2">Password</label>
          <input
            type="password"
            required
            className="block w-full p-4 bg-black/50 border border-emerald-900/50 rounded-xl focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 text-lg text-white placeholder-gray-500 transition-all"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white p-4 rounded-xl font-extrabold text-xl hover:from-emerald-500 hover:to-teal-500 transition-all disabled:opacity-50 shadow-[0_0_20px_rgba(16,185,129,0.5)] transform hover:scale-[1.02]"
        >
          {isLoading ? 'Processing...' : 'Sign Up with Email'}
        </button>
      </form>

      <div className="relative my-10">
        <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-emerald-800/50" /></div>
        <div className="relative flex justify-center text-sm"><span className="px-4 bg-transparent text-emerald-200/50 font-semibold tracking-widest uppercase">Or continue with</span></div>
      </div>

      <div className="flex justify-center mt-6">
        <GoogleLogin
          onSuccess={handleGoogleSuccess}
          onError={handleGoogleError}
          useOneTap
          theme="filled_black"
          shape="pill"
        />
      </div>

      <div className="mt-10 text-center space-y-4">
        <p className="text-lg text-gray-300">
          Already a member? <Link to="/login" className="text-emerald-400 font-bold hover:text-emerald-300 hover:underline transition-colors">Log in here!</Link>
        </p>

        {/* 🟢 EXPLORE AS GUEST BUTTON ELEMENT */}
        <div>
          <button
            type="button"
            onClick={handleGuestEntry}
            className="text-base text-gray-400 hover:text-emerald-400 font-medium tracking-wide transition-all duration-200 underline underline-offset-4 decoration-gray-600 hover:decoration-emerald-400 transform hover:scale-105"
          >
            Explore as Guest
          </button>
        </div>
      </div>
    </div>
  );
}
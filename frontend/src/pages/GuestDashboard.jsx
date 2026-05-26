import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { GoogleLogin } from '@react-oauth/google';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

// Safe image fallback component to handle missing or broken anime poster images gracefully
function SafeAnimeImage({ src, title }) {
    const [error, setError] = useState(false);

    if (error || !src) {
        return (
            <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 flex flex-col items-center justify-center p-3 text-center select-none">
                <span className="text-4xl mb-2">🎬</span>
                <span className="text-xs font-bold text-gray-400 line-clamp-2 px-1">{title}</span>
            </div>
        );
    }

    return (
        <img
            src={src}
            alt={title}
            onError={() => setError(true)}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            loading="lazy"
        />
    );
}

export default function GuestDashboard() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalReason, setModalReason] = useState('');
    const { googleLogin } = useAuth();
    const navigate = useNavigate();

    // Retrieve selected genres from localStorage
    const genres = JSON.parse(localStorage.getItem('guest_genres') || '[]');

    // Protect page: if guest has no genres selected, kick them to onboarding
    if (genres.length === 0) {
        setTimeout(() => {
            navigate('/guest/onboarding');
        }, 100);
        return null;
    }

    // Helper helper to scrub bracket string syntax out from pandas records cleanly
    const formatGenres = (genreStr) => {
        if (!genreStr || typeof genreStr !== 'string') return 'Anime';
        // Drops any raw '[', ']', and single quotes down to a clean, fluid sequence
        const cleanStr = genreStr.replace(/[\[\]']/g, '');
        // Split and slice to ensure only the top 2 primary tags display if space gets tight
        return cleanStr.split(',').slice(0, 2).join(', ');
    };

    // ─── Query 1: Trending Now ──────────────────────
    const { data: trendingList, isLoading: loadingTrending } = useQuery({
        queryKey: ['publicTrending'],
        queryFn: async () => {
            const res = await api.get('/api/v1/public/trending');
            return res.data;
        },
        staleTime: 5 * 60 * 1000, // 5 min cache
    });

    // ─── Query 2: Alchemist's Choice (Top Rated) ──────────────────────
    const { data: topRatedList, isLoading: loadingTopRated } = useQuery({
        queryKey: ['publicTopRated'],
        queryFn: async () => {
            const res = await api.get('/api/v1/public/top-rated');
            return res.data;
        },
        staleTime: 5 * 60 * 1000,
    });

    // ─── Query 3: Forged for You (Personalized Genres) ──────────────────────
    const { data: forgedList, isLoading: loadingForged } = useQuery({
        queryKey: ['publicForged', genres],
        queryFn: async () => {
            const queryParams = genres.map(g => `genres=${encodeURIComponent(g)}`).join('&');
            const res = await api.get(`/api/v1/public/forged-for-you?${queryParams}`);
            return res.data;
        },
        staleTime: 5 * 60 * 1000,
        enabled: genres.length > 0,
    });

    const promptLogin = (reason) => {
        setModalReason(reason);
        setIsModalOpen(true);
    };

    const handleGoogleSuccess = async (credentialResponse) => {
        try {
            toast.loading('Synchronizing your guild credentials...', { id: 'google-auth' });
            await googleLogin(credentialResponse);
            toast.success('Successfully registered! Welcome back!', { id: 'google-auth' });
            setIsModalOpen(false);
        } catch (err) {
            toast.error('Failed to log in with Google.', { id: 'google-auth' });
        }
    };

    // Skeleton Loader component for the horizontal scroll lists
    const SkeletonLane = () => (
        <div className="flex gap-5 overflow-hidden py-2">
            {[...Array(6)].map((_, i) => (
                <div key={i} className="min-w-[176px] w-[176px] animate-pulse">
                    <div className="w-[176px] h-[256px] bg-cyan-950/20 rounded-2xl border border-cyan-900/20 mb-3" />
                    <div className="h-4 bg-cyan-950/30 rounded w-3/4 mb-2" />
                    <div className="h-3 bg-cyan-950/20 rounded w-1/2" />
                </div>
            ))}
        </div>
    );

    return (
        <div className="max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-8 min-h-screen text-gray-100 relative z-10 animate-fade-in">

            {/* Decorative Blur Spheres */}
            <div className="absolute top-20 right-1/4 w-80 h-80 bg-cyan-500/10 rounded-full blur-[130px] pointer-events-none" />
            <div className="absolute bottom-20 left-1/4 w-96 h-96 bg-purple-500/8 rounded-full blur-[130px] pointer-events-none" />

            {/* Hero Header Banner */}
            <div className="relative mb-12 rounded-3xl p-8 sm:p-10 border border-cyan-500/25 bg-black/40 backdrop-blur-xl overflow-hidden shadow-[0_0_50px_rgba(6,182,212,0.15)] flex flex-col md:flex-row items-center justify-between gap-6">

                {/* Glow backdrop decorator */}
                <div className="absolute -right-20 -top-20 w-60 h-60 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

                <div className="z-10 text-center md:text-left">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-xs font-semibold text-cyan-400 uppercase tracking-widest mb-4">
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                        Active Cold Hand Session
                    </div>
                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black mb-3 leading-tight tracking-tight">
                        Summoned for <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-teal-300 to-blue-500">{genres.join(', ')}</span>
                    </h1>
                    <p className="text-gray-400 text-sm sm:text-base max-w-xl">
                        You are currently exploring the guild as a Guest. Log in to permanently record anime, build a custom watchlist, and unlock full recommendations.
                    </p>
                </div>

                {/* Action Controls */}
                <div className="flex flex-wrap justify-center gap-3 z-10">
                    <button
                        onClick={() => navigate('/guest/onboarding')}
                        className="flex items-center gap-2 px-5 py-3 rounded-xl bg-cyan-950/40 hover:bg-cyan-950/70 border border-cyan-900/60 hover:border-cyan-400/40 text-cyan-300 font-bold transition-all text-sm hover:scale-105 active:scale-95"
                        title="Choose different genres"
                    >
                        🎲 Re-roll Genres
                    </button>

                    <button
                        onClick={() => promptLogin('secure your anime collection and save your preferences permanently')}
                        className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 via-teal-500 to-blue-600 text-white font-extrabold shadow-[0_0_20px_rgba(6,182,212,0.4)] hover:shadow-[0_0_30px_rgba(6,182,212,0.7)] transition-all text-sm hover:scale-105 active:scale-95 animate-pulse"
                    >
                        ⛩️ Join The Guild
                    </button>
                </div>
            </div>

            {/* ─── LANE 1: FORGED FOR YOU ─── */}
            <section className="mb-10">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
                            🔥 Forged for You
                            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
                                Matches Selection
                            </span>
                        </h2>
                        <p className="text-gray-400 text-xs mt-1">Custom suggestions matching your selected genres</p>
                    </div>
                </div>

                {loadingForged ? (
                    <SkeletonLane />
                ) : forgedList && forgedList.length > 0 ? (
                    <div className="flex gap-5 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-cyan-900/50 scrollbar-track-transparent">
                        {forgedList.map((anime) => (
                            <div
                                key={anime.id}
                                className="group min-w-[176px] w-[176px] bg-black/30 border border-cyan-900/20 hover:border-cyan-400/40 rounded-2xl p-2.5 transition-all duration-300 hover:-translate-y-1.5 flex flex-col justify-between"
                            >
                                <div className="relative h-[240px] w-full rounded-xl overflow-hidden mb-3">
                                    <SafeAnimeImage src={anime.image_url} title={anime.title} />

                                    {/* Rating overlay badge */}
                                    {anime.rating > 0 && (
                                        <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/80 backdrop-blur-md border border-cyan-500/20 text-[10px] font-black text-cyan-300">
                                            ⭐ {anime.rating.toFixed(2)}
                                        </div>
                                    )}

                                    {/* Watchlist Bookmark Icon Interceptor */}
                                    <button
                                        onClick={() => promptLogin(`add "${anime.title}" to your permanent Anime Vault`)}
                                        className="absolute top-2 right-2 w-8 h-8 rounded-lg bg-black/80 hover:bg-cyan-500 backdrop-blur-md border border-cyan-500/30 flex items-center justify-center text-white hover:text-black transition-all hover:scale-110 active:scale-90 shadow-md group/btn"
                                        title="Add to Watchlist"
                                    >
                                        <svg className="w-4 h-4 transform group-hover/btn:scale-125 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                                        </svg>
                                    </button>
                                </div>

                                <div>
                                    <h3
                                        onClick={() => promptLogin(`view details and complete reviews for "${anime.title}"`)}
                                        className="text-sm font-bold text-gray-200 line-clamp-1 group-hover:text-cyan-400 cursor-pointer transition-colors"
                                        title={anime.title}
                                    >
                                        {anime.title}
                                    </h3>
                                    {/* 🟢 FIXED: Using formatGenres utility */}
                                    <p className="text-[10px] text-cyan-400/70 font-medium tracking-wide mt-1 truncate">
                                        {formatGenres(anime.genre)}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="bg-black/20 p-8 rounded-2xl border border-cyan-900/10 text-center text-gray-400">
                        No specific personalized matches found in this region.
                    </div>
                )}
            </section>

            {/* ─── LANE 2: TRENDING NOW ─── */}
            <section className="mb-10">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
                            ⚡ Trending Now
                            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 animate-pulse">
                                Hot
                            </span>
                        </h2>
                        <p className="text-gray-400 text-xs mt-1">Most popular shows ranked by overall active member counts</p>
                    </div>
                </div>

                {loadingTrending ? (
                    <SkeletonLane />
                ) : trendingList && trendingList.length > 0 ? (
                    <div className="flex gap-5 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-cyan-900/50 scrollbar-track-transparent">
                        {trendingList.map((anime) => (
                            <div
                                key={anime.id}
                                className="group min-w-[176px] w-[176px] bg-black/30 border border-cyan-900/20 hover:border-cyan-400/40 rounded-2xl p-2.5 transition-all duration-300 hover:-translate-y-1.5 flex flex-col justify-between"
                            >
                                <div className="relative h-[240px] w-full rounded-xl overflow-hidden mb-3">
                                    <SafeAnimeImage src={anime.image_url} title={anime.title} />

                                    {/* Rating overlay badge */}
                                    {anime.rating > 0 && (
                                        <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/80 backdrop-blur-md border border-cyan-500/20 text-[10px] font-black text-cyan-300">
                                            ⭐ {anime.rating.toFixed(2)}
                                        </div>
                                    )}

                                    {/* Watchlist Bookmark Icon Interceptor */}
                                    <button
                                        onClick={() => promptLogin(`add "${anime.title}" to your permanent Anime Vault`)}
                                        className="absolute top-2 right-2 w-8 h-8 rounded-lg bg-black/80 hover:bg-cyan-500 backdrop-blur-md border border-cyan-500/30 flex items-center justify-center text-white hover:text-black transition-all hover:scale-110 active:scale-90 shadow-md group/btn"
                                        title="Add to Watchlist"
                                    >
                                        <svg className="w-4 h-4 transform group-hover/btn:scale-125 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                                        </svg>
                                    </button>
                                </div>

                                <div>
                                    <h3
                                        onClick={() => promptLogin(`view details and complete reviews for "${anime.title}"`)}
                                        className="text-sm font-bold text-gray-200 line-clamp-1 group-hover:text-cyan-400 cursor-pointer transition-colors"
                                        title={anime.title}
                                    >
                                        {anime.title}
                                    </h3>
                                    {/* 🟢 FIXED: Using formatGenres utility */}
                                    <p className="text-[10px] text-cyan-400/70 font-medium tracking-wide mt-1 truncate">
                                        {formatGenres(anime.genre)}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="bg-black/20 p-8 rounded-2xl border border-cyan-900/10 text-center text-gray-400">
                        No trending titles available at this moment.
                    </div>
                )}
            </section>

            {/* ─── LANE 3: ALCHEMIST'S CHOICE (TOP RATED) ─── */}
            <section className="mb-10">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
                            🏆 Alchemist's Choice
                            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
                                Top Rated
                            </span>
                        </h2>
                        <p className="text-gray-400 text-xs mt-1">Crimson-tier masterpiece shows sorted by reviewer scores</p>
                    </div>
                </div>

                {loadingTopRated ? (
                    <SkeletonLane />
                ) : topRatedList && topRatedList.length > 0 ? (
                    <div className="flex gap-5 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-cyan-900/50 scrollbar-track-transparent">
                        {topRatedList.map((anime) => (
                            <div
                                key={anime.id}
                                className="group min-w-[176px] w-[176px] bg-black/30 border border-cyan-900/20 hover:border-cyan-400/40 rounded-2xl p-2.5 transition-all duration-300 hover:-translate-y-1.5 flex flex-col justify-between"
                            >
                                <div className="relative h-[240px] w-full rounded-xl overflow-hidden mb-3">
                                    <SafeAnimeImage src={anime.image_url} title={anime.title} />

                                    {/* Rating overlay badge */}
                                    {anime.rating > 0 && (
                                        <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/80 backdrop-blur-md border border-cyan-500/20 text-[10px] font-black text-cyan-300">
                                            ⭐ {anime.rating.toFixed(2)}
                                        </div>
                                    )}

                                    {/* Watchlist Bookmark Icon Interceptor */}
                                    <button
                                        onClick={() => promptLogin(`add "${anime.title}" to your permanent Anime Vault`)}
                                        className="absolute top-2 right-2 w-8 h-8 rounded-lg bg-black/80 hover:bg-cyan-500 backdrop-blur-md border border-cyan-500/30 flex items-center justify-center text-white hover:text-black transition-all hover:scale-110 active:scale-90 shadow-md group/btn"
                                        title="Add to Watchlist"
                                    >
                                        <svg className="w-4 h-4 transform group-hover/btn:scale-125 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                                        </svg>
                                    </button>
                                </div>

                                <div>
                                    <h3
                                        onClick={() => promptLogin(`view details and complete reviews for "${anime.title}"`)}
                                        className="text-sm font-bold text-gray-200 line-clamp-1 group-hover:text-cyan-400 cursor-pointer transition-colors"
                                        title={anime.title}
                                    >
                                        {anime.title}
                                    </h3>
                                    {/* 🟢 FIXED: Using formatGenres utility */}
                                    <p className="text-[10px] text-cyan-400/70 font-medium tracking-wide mt-1 truncate">
                                        {formatGenres(anime.genre)}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="bg-black/20 p-8 rounded-2xl border border-cyan-900/10 text-center text-gray-400">
                        No top rated titles available.
                    </div>
                )}
            </section>

            {/* ─── MODAL: LOGIN INTERCEPTOR / REGISTRATION PROMPT ─── */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-lg animate-fade-in">

                    {/* Modal Container */}
                    <div className="relative max-w-md w-full bg-black/80 border border-cyan-500/50 rounded-3xl p-8 sm:p-10 shadow-[0_0_60px_-10px_rgba(6,182,212,0.6)] animate-scale-up text-center">

                        {/* Corner decorator */}
                        <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />

                        {/* Close Button */}
                        <button
                            onClick={() => setIsModalOpen(false)}
                            className="absolute top-4 right-4 text-gray-500 hover:text-cyan-400 transition-colors p-1"
                        >
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>

                        {/* Icon */}
                        <div className="w-16 h-16 mx-auto mb-6 bg-cyan-500/10 border border-cyan-500/30 rounded-2xl flex items-center justify-center text-3xl">
                            ⛩️
                        </div>

                        {/* Headings */}
                        <h3 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-teal-300 to-blue-500 leading-tight">
                            Guild Membership Required
                        </h3>

                        {/* Reason block */}
                        {modalReason && (
                            <p className="text-cyan-300/80 text-xs font-semibold mt-2 tracking-wide uppercase px-3 py-1 bg-cyan-950/40 border border-cyan-900/30 rounded-xl inline-block">
                                To {modalReason}
                            </p>
                        )}

                        <p className="text-gray-300 mt-4 mb-8 text-sm leading-relaxed">
                            Guests enjoy immediate exploration, but creating list folders, logging ratings, and securing your profile requires joining the guild.
                        </p>

                        {/* Google Authentication Button */}
                        <div className="flex justify-center mb-6">
                            <GoogleLogin
                                onSuccess={handleGoogleSuccess}
                                onError={() => toast.error('Google credentials rejected.')}
                                useOneTap
                                theme="filled_blue"
                                shape="pill"
                            />
                        </div>

                        {/* Divider */}
                        <div className="relative mb-6">
                            <div className="absolute inset-0 flex items-center">
                                <span className="w-full border-t border-cyan-900/50" />
                            </div>
                            <div className="relative flex justify-center text-[10px]">
                                <span className="px-3 bg-black text-cyan-200/40 font-bold uppercase tracking-widest">
                                    Or Traditional Entrance
                                </span>
                            </div>
                        </div>

                        {/* Email Alternatives */}
                        <div className="flex justify-center gap-6 text-sm">
                            <Link
                                to="/login"
                                className="text-cyan-400 font-bold hover:text-cyan-300 hover:underline transition-colors"
                            >
                                Sign In
                            </Link>
                            <span className="text-cyan-950">|</span>
                            <Link
                                to="/signup"
                                className="text-cyan-400 font-bold hover:text-cyan-300 hover:underline transition-colors"
                            >
                                Create Account
                            </Link>
                        </div>

                    </div>
                </div>
            )}

        </div>
    );
}
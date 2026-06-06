import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useColdStartPreferences } from '../hooks/useColdStartPreferences';
import { useTrending } from '../hooks/useTrending';
import AnimeGrid from '../components/AnimeGrid';



export default function Dashboard() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalReason, setModalReason] = useState('');
    const { user, isAuthenticated, googleLogin } = useAuth();
    const navigate = useNavigate();

    // Fetch cold start preferences using TanStack Query
    const { data: preferences, isLoading: loadingPreferences } = useColdStartPreferences();
    
    // Extract genres and animes from preferences
    const genres = preferences?.genres || [];

    // Fetch trending anime
    const { data: trendingList, isLoading: loadingTrending } = useTrending();

    // Deduplicate trending anime to ensure unique items on Trending Now section
    const uniqueTrendingList = trendingList ? trendingList.filter((item, index, self) => {
        const itemId = item.uid || item.id || item.mal_id || index;
        return self.findIndex(a => (a.uid || a.id || a.mal_id) === itemId) === index;
    }) : [];

    // Redirect guests without genres to onboarding
    useEffect(() => {
        if (!isAuthenticated && !loadingPreferences && genres.length === 0) {
            navigate('/guest/onboarding');
        }
    }, [isAuthenticated, loadingPreferences, genres, navigate]);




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


    const handleAnimeClick = (anime) => {
        const animeId = anime.uid || anime.id;
        if (animeId) {
            navigate(`/anime/${animeId}`);
        }
    };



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
                        {isAuthenticated ? 'Active Session' : 'Guest Session'}
                    </div>
                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black mb-3 leading-tight tracking-tight">
                        {isAuthenticated ? (
                            <>Welcome, <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-teal-300 to-blue-500">{user?.username}</span></>
                        ) : (
                            genres.length > 0 ? (
                                <>Summoned for <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-teal-300 to-blue-500">{genres.join(', ')}</span></>
                            ) : (
                                <>Welcome to <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-teal-300 to-blue-500">ANIDost</span></>
                            )
                        )}
                    </h1>
                    <p className="text-gray-400 text-sm sm:text-base max-w-xl">
                        {isAuthenticated 
                            ? 'Explore personalized anime recommendations based on your preferences.'
                            : 'You are currently exploring as a Guest. Log in to save your preferences permanently.'
                        }
                    </p>
                </div>

                {/* Action Controls */}
                <div className="flex flex-wrap justify-center gap-3 z-10">
                    {isAuthenticated ? (
                        <>
                            <button
                                onClick={() => navigate('/search')}
                                className="flex items-center gap-2 px-5 py-3 rounded-xl bg-cyan-950/40 hover:bg-cyan-950/70 border border-cyan-900/60 hover:border-cyan-400/40 text-cyan-300 font-bold transition-all text-sm hover:scale-105 active:scale-95"
                            >
                                🔍 Search Anime
                            </button>
                            <Link
                                to="/watchlist"
                                className="flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-cyan-500 via-teal-500 to-blue-600 text-white font-extrabold shadow-[0_0_20px_rgba(6,182,212,0.4)] hover:shadow-[0_0_30px_rgba(6,182,212,0.7)] transition-all text-sm hover:scale-105 active:scale-95"
                            >
                                🗄️ My Vault
                            </Link>
                        </>
                    ) : (
                        <>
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
                        </>
                    )}
                </div>

            </div>

            {/* ─── NAVIGATION CARDS ─── */}
            <section className="mb-10">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Recommendations Card */}
                    <Link
                        to="/recommendations"
                        className="group relative bg-gradient-to-br from-purple-900/20 to-purple-950/30 border border-purple-500/20 hover:border-purple-400/40 rounded-2xl p-6 transition-all duration-300 hover:scale-105 hover:shadow-[0_0_30px_rgba(168,85,247,0.3)] cursor-pointer"
                    >
                        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl pointer-events-none group-hover:bg-purple-500/20 transition-all" />
                        <div className="relative z-10">
                            <div className="text-4xl mb-3">⭐</div>
                            <h3 className="text-xl font-bold text-white mb-2 group-hover:text-purple-400 transition-colors">
                                Recommended for You
                            </h3>
                            <p className="text-gray-400 text-sm">
                                Personalized recommendations based on your preferences
                            </p>
                        </div>
                    </Link>

                    {/* Forged Card */}
                    <Link
                        to="/forged"
                        className="group relative bg-gradient-to-br from-cyan-900/20 to-cyan-950/30 border border-cyan-500/20 hover:border-cyan-400/40 rounded-2xl p-6 transition-all duration-300 hover:scale-105 hover:shadow-[0_0_30px_rgba(6,182,212,0.3)] cursor-pointer"
                    >
                        <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none group-hover:bg-cyan-500/20 transition-all" />
                        <div className="relative z-10">
                            <div className="text-4xl mb-3">🔥</div>
                            <h3 className="text-xl font-bold text-white mb-2 group-hover:text-cyan-400 transition-colors">
                                Forged for You
                            </h3>
                            <p className="text-gray-400 text-sm">
                                Custom suggestions matching your selected genres
                            </p>
                        </div>
                    </Link>

                    {/* Alchemist's Choice Card */}
                    <Link
                        to="/alchemist-choice"
                        className="group relative bg-gradient-to-br from-yellow-900/20 to-yellow-950/30 border border-yellow-500/20 hover:border-yellow-400/40 rounded-2xl p-6 transition-all duration-300 hover:scale-105 hover:shadow-[0_0_30px_rgba(234,179,8,0.3)] cursor-pointer"
                    >
                        <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/10 rounded-full blur-3xl pointer-events-none group-hover:bg-yellow-500/20 transition-all" />
                        <div className="relative z-10">
                            <div className="text-4xl mb-3">🏆</div>
                            <h3 className="text-xl font-bold text-white mb-2 group-hover:text-yellow-400 transition-colors">
                                Alchemist's Choice
                            </h3>
                            <p className="text-gray-400 text-sm">
                                Top-rated masterpiece shows sorted by reviewer scores
                            </p>
                        </div>
                    </Link>
                </div>
            </section>

            {/* ─── TRENDING NOW ─── */}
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

                <AnimeGrid
                    animes={uniqueTrendingList}
                    isLoading={loadingTrending}

                    promptLogin={promptLogin}
                    isAuthenticated={isAuthenticated}
                    onAnimeClick={handleAnimeClick}
                    pageSize={12}
                />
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

import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useGoogleLogin } from '@react-oauth/google';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useColdStartPreferences } from '../hooks/useColdStartPreferences';
import { useTrending } from '../hooks/useTrending';
import AnimeGrid from '../components/AnimeGrid';



export default function Dashboard() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalReason, setModalReason] = useState('');
    const { user, isAuthenticated, googleLogin, updateToken } = useAuth();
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

    // Redirect users/guests without genres to onboarding (only if guest or newly signed up)
    useEffect(() => {
        if (!loadingPreferences && genres.length === 0) {
            const isGuest = user?.is_guest;
            const justSignedUp = localStorage.getItem('just_signed_up') === 'true';
            if (isGuest || justSignedUp) {
                navigate('/guest/onboarding');
            }
        }
    }, [loadingPreferences, genres, user, navigate]);




    const promptLogin = (reason) => {
        setModalReason(reason);
        setIsModalOpen(true);
    };

    const googleLoginHook = useGoogleLogin({
        onSuccess: async (credentialResponse) => {
            try {
                toast.loading('Synchronizing your guild credentials...', { id: 'google-auth' });
                await googleLogin(credentialResponse);
                toast.success('Successfully registered! Welcome back!', { id: 'google-auth' });
                setIsModalOpen(false);
            } catch (err) {
                toast.error('Failed to log in with Google.', { id: 'google-auth' });
            }
        },
        onError: () => {
            toast.error('Google credentials rejected.');
        },
    });

    const handleRerollGenres = () => {
        localStorage.removeItem('guest_selected_anime');
        localStorage.removeItem('guest_recommendations');
        localStorage.removeItem('guest_recommendations_timestamp');
        updateToken('guest_bypass_token');
        navigate('/guest/onboarding');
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
                        {isAuthenticated && !user?.is_guest ? 'Active Session' : 'Guest Session'}
                    </div>
                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black mb-3 leading-tight tracking-tight">
                        {isAuthenticated && !user?.is_guest ? (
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
                        {isAuthenticated && !user?.is_guest 
                            ? 'Explore personalized anime recommendations based on your preferences.'
                            : 'You are currently exploring as a Guest. Log in to save your preferences permanently.'
                        }
                    </p>
                </div>

                {/* Action Controls */}
                <div className="flex flex-wrap justify-center gap-3 z-10">
                    {isAuthenticated && !user?.is_guest ? (
                        <>
                            <button
                                onClick={() => navigate('/search')}
                                className="flex items-center gap-2 px-5 py-3 rounded-xl bg-cyan-950/40 hover:bg-cyan-950/70 border border-cyan-900/60 hover:border-cyan-400/40 text-cyan-300 font-bold transition-all text-sm hover:scale-105 active:scale-95"
                            >
                                🔍 Search Anime
                            </button>
                            <Link
                                to="/vault"
                                className="flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-cyan-500 via-teal-500 to-blue-600 text-white font-extrabold shadow-[0_0_20px_rgba(6,182,212,0.4)] hover:shadow-[0_0_30px_rgba(6,182,212,0.7)] transition-all text-sm hover:scale-105 active:scale-95"
                            >
                                🗄️ My Vault
                            </Link>
                        </>
                    ) : (
                        <>
                            <button
                                onClick={handleRerollGenres}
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
                            <svg className="w-6 h-6 sm:w-7 sm:h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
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
                            <button
                                onClick={() => googleLoginHook()}
                                className="flex items-center gap-2 px-6 py-3 bg-white hover:bg-gray-100 text-gray-800 rounded-full font-medium transition-all shadow-md"
                            >
                                <svg className="w-5 h-5" viewBox="0 0 24 24">
                                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                                </svg>
                                Sign in with Google
                            </button>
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

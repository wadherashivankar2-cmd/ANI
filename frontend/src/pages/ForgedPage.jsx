import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useColdStartPreferences } from '../hooks/useColdStartPreferences';
import { useForgedList } from '../hooks/useForgedList';
import AnimeGrid from '../components/AnimeGrid';

// Helper to format genres
const formatGenres = (genreStr) => {
    if (!genreStr || typeof genreStr !== 'string') return 'Anime';
    const cleanStr = genreStr.replace(/[\[\]']/g, '');
    return cleanStr.split(',').slice(0, 2).join(', ');
};

export default function ForgedPage() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalReason, setModalReason] = useState('');
    const { user, isAuthenticated, googleLogin } = useAuth();
    const navigate = useNavigate();

    const { data: preferences, isLoading: loadingPreferences } = useColdStartPreferences();
    const genres = preferences?.genres || [];
    const { data: forgedList, isLoading: loadingForged } = useForgedList(genres);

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

    const handleAddToWatchlist = (anime) => {
        // TODO: Implement add to watchlist
        console.log('Add to watchlist:', anime.title);
    };

    return (
        <div className="max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-8 min-h-screen text-gray-100 relative z-10 animate-fade-in">
            {/* Decorative Blur Spheres */}
            <div className="absolute top-20 right-1/4 w-80 h-80 bg-cyan-500/10 rounded-full blur-[130px] pointer-events-none" />
            <div className="absolute bottom-20 left-1/4 w-96 h-96 bg-cyan-500/8 rounded-full blur-[130px] pointer-events-none" />

            {/* Header */}
            <div className="relative mb-12 rounded-3xl p-8 sm:p-10 border border-cyan-500/25 bg-black/40 backdrop-blur-xl overflow-hidden shadow-[0_0_50px_rgba(6,182,212,0.15)]">
                <div className="absolute -right-20 -top-20 w-60 h-60 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
                
                <div className="z-10">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-xs font-semibold text-cyan-400 uppercase tracking-widest mb-4">
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                        Personalized
                    </div>
                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black mb-3 leading-tight tracking-tight">
                        🔥 Forged for You
                    </h1>
                    <p className="text-gray-400 text-sm sm:text-base max-w-xl">
                        {isAuthenticated 
                            ? 'Custom suggestions matching your preferences'
                            : 'Custom suggestions matching your selected genres'
                        }
                    </p>
                </div>
            </div>

            {/* Forged List Grid */}
            <section>
                <AnimeGrid
                    animes={forgedList}
                    isLoading={loadingForged || loadingPreferences}
                    onAddToWatchlist={handleAddToWatchlist}
                    promptLogin={promptLogin}
                    isAuthenticated={isAuthenticated}
                    onAnimeClick={handleAnimeClick}
                    pageSize={12}
                />
            </section>

            {/* Login Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-lg animate-fade-in">
                    <div className="relative max-w-md w-full bg-black/80 border border-cyan-500/50 rounded-3xl p-8 sm:p-10 shadow-[0_0_60px_-10px_rgba(6,182,212,0.6)] animate-scale-up text-center">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />
                        
                        <button
                            onClick={() => setIsModalOpen(false)}
                            className="absolute top-4 right-4 text-gray-500 hover:text-cyan-400 transition-colors p-1"
                        >
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>

                        <div className="w-16 h-16 mx-auto mb-6 bg-cyan-500/10 border border-cyan-500/30 rounded-2xl flex items-center justify-center text-3xl">
                            ⛩️
                        </div>

                        <h3 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-teal-300 to-blue-500 leading-tight">
                            Guild Membership Required
                        </h3>

                        {modalReason && (
                            <p className="text-cyan-300/80 text-xs font-semibold mt-2 tracking-wide uppercase px-3 py-1 bg-cyan-950/40 border border-cyan-900/30 rounded-xl inline-block">
                                To {modalReason}
                            </p>
                        )}

                        <p className="text-gray-300 mt-4 mb-8 text-sm leading-relaxed">
                            Guests enjoy immediate exploration, but creating list folders, logging ratings, and securing your profile requires joining the guild.
                        </p>

                        <div className="flex justify-center mb-6">
                            <GoogleLogin
                                onSuccess={handleGoogleSuccess}
                                onError={() => toast.error('Google credentials rejected.')}
                                useOneTap
                                theme="filled_blue"
                                shape="pill"
                            />
                        </div>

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

                        <div className="flex justify-center gap-6 text-sm">
                            <a
                                href="/login"
                                className="text-cyan-400 font-bold hover:text-cyan-300 hover:underline transition-colors"
                            >
                                Sign In
                            </a>
                            <span className="text-cyan-950">|</span>
                            <a
                                href="/signup"
                                className="text-cyan-400 font-bold hover:text-cyan-300 hover:underline transition-colors"
                            >
                                Create Account
                            </a>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';

export default function InteractiveHome() {
  const navigate = useNavigate();
  const [trending, setTrending] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch a few trending animes for a preview carousel
  useEffect(() => {
    const fetchTrending = async () => {
      try {
        const res = await api.get('/api/v1/public/trending?limit=6');
        console.log('Trending response:', res.data);
        // Ensure the response is an array
        setTrending(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error('Failed to load trending anime:', err);
        toast.error('Failed to load trending anime');
        setTrending([]);
      } finally {
        setLoading(false);
      }
    };
    fetchTrending();
  }, []);

  const handleExplore = () => navigate('/login');

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#030712] text-white p-4 relative overflow-hidden">
      {/* Background animated gradients */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.012)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.012)_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />

      {/* Hero Section */}
      <section className="text-center z-10 max-w-3xl mb-12 animate-fade-in">
        <h1 className="text-5xl md:text-6xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-500 drop-shadow-lg">
          Dive into the Anime Galaxy
        </h1>
        <p className="mt-4 text-gray-300 text-lg max-w-xl mx-auto">
          Discover, explore and curate your perfect anime collection with a sleek, dark‑mode experience.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={handleExplore}
            className="px-8 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl font-bold transition-transform hover:scale-105 shadow-lg"
          >
            Start Exploring
          </button>
          <Link
            to="/watchlist"
            className="px-8 py-3 bg-gray-800/60 hover:bg-gray-700 text-gray-200 rounded-xl font-medium border border-gray-600 transition-colors"
          >
            My Watchlist
          </Link>
        </div>
      </section>

      {/* Trending Preview */}
      <section className="w-full max-w-5xl z-10 mb-12">
        <h2 className="text-2xl font-bold text-gray-100 mb-4 text-center">
          Trending Now
        </h2>
        {loading ? (
          <div className="flex gap-4 overflow-x-auto py-2">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="w-40 h-56 bg-gray-800 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-cyan-900/50">
            {trending.map((anime) => (
              <Link
                key={anime.id}
                to={`/anime/${anime.id}`}
                className="group w-40 flex flex-col bg-[#111827] rounded-xl overflow-hidden hover:scale-105 transition-transform"
              >
                <div className="aspect-[2/3] bg-black">
                  <img
                    src={anime.image_url}
                    alt={anime.title}
                    className="w-full h-full object-cover group-hover:opacity-90 transition-opacity"
                    loading="lazy"
                    onError={(e) => (e.target.style.display = 'none')}
                  />
                </div>
                <div className="p-2 text-sm text-gray-200 line-clamp-2">
                  {anime.title}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}


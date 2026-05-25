import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import AnimeCard from '../components/AnimeCard';
import { useAuth } from '../context/AuthContext';

export default function WatchlistPage() {
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [activeTab, setActiveTab] = useState("to_watch");
  
  const { user } = useAuth();

  useEffect(() => {
    const fetchWatchlist = async () => {
      if (!user?.id) return;

      try {
        const token = localStorage.getItem('token'); 
        const response = await fetch(`http://127.0.0.1:8000/watchlist/${user.id}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (response.ok) {
          const data = await response.json();
          const savedAnime = Array.isArray(data) ? data : data.items || data.results || [];
          setWatchlist(savedAnime);
        }
      } catch (error) {
        console.error('🚨 Failed to connect to the backend:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchWatchlist();
  }, [user]); 

  // 🚀 THE UPGRADE: Optimistic UI implementation
  const toggleStatus = async (item) => {
    const newStatus = item.status === "to_watch" ? "completed" : "to_watch";
    const previousStatus = item.status; // Save this just in case the server fails
    
    // 1. UPDATE THE UI INSTANTLY (Don't wait for the server!)
    setWatchlist(prev => prev.map(a => 
      a.anime_id === item.anime_id ? { ...a, status: newStatus } : a
    ));

    // 2. SHOW THE TOAST INSTANTLY
    if (newStatus === "completed") {
      toast.success("Marked as Completed!", { icon: '🏆', id: `toast-${item.anime_id}` });
    } else {
      toast.success("Moved back to Watchlist!", { icon: '⏪', id: `toast-${item.anime_id}` });
    }

    // 3. TALK TO THE SERVER IN THE BACKGROUND
    try {
      const token = localStorage.getItem('token');
      
      const response = await fetch("http://127.0.0.1:8000/watchlist/add", {
        method: "POST",
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          user_id: String(user.id),
          anime_id: item.anime_id,
          title: item.title,
          image_url: item.image_url,
          status: newStatus 
        })
      });

      if (!response.ok) {
          throw new Error("Server rejected the update");
      }
      
      // If the server says OK, we do nothing because the UI is already updated!

    } catch (err) {
      console.error("Error updating status:", err);
      
      // 🚨 UHH OH! Server failed. Revert the UI back to how it was!
      setWatchlist(prev => prev.map(a => 
        a.anime_id === item.anime_id ? { ...a, status: previousStatus } : a
      ));
      toast.error("Network error. Reverted changes.", { id: `toast-${item.anime_id}` });
    }
  };

  const displayedAnime = watchlist.filter(item => 
    (activeTab === "to_watch" && item.status === "to_watch") || 
    (activeTab === "completed" && item.status === "completed")
  );

  const totalAnime = watchlist.length;
  const totalCompleted = watchlist.filter(item => item.status === "completed").length;
  const totalToWatch = totalAnime - totalCompleted;

  return (
    <div className="mx-auto max-w-6xl p-6 min-h-screen">
      
      {/* HEADER */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-brand-400 to-purple-500 mb-2">
            My Anime Vault
          </h1>
          <p className="text-gray-400">Your personal collection of saved anime.</p>
        </div>
        
        <Link 
          to="/search" 
          className="rounded-xl bg-gray-800 px-6 py-3 font-medium text-white transition hover:bg-gray-700 border border-gray-700"
        >
          + Find More Anime
        </Link>
      </div>

      {/* THE STATS DASHBOARD */}
      {!loading && (
        <div className="grid grid-cols-3 gap-4 mb-8 animate-fade-in">
          <div className="bg-gray-800/50 backdrop-blur-sm p-4 rounded-xl border border-gray-700/50 text-center shadow-lg hover:bg-gray-800/70 transition-colors">
            <p className="text-gray-400 text-sm font-medium mb-1">Total Saved</p>
            <p className="text-3xl font-bold text-white">{totalAnime}</p>
          </div>
          <div className="bg-blue-900/20 backdrop-blur-sm p-4 rounded-xl border border-blue-800/30 text-center shadow-lg hover:bg-blue-900/30 transition-colors">
            <p className="text-blue-400 text-sm font-medium mb-1">Plan to Watch</p>
            <p className="text-3xl font-bold text-blue-500">{totalToWatch}</p>
          </div>
          <div className="bg-green-900/20 backdrop-blur-sm p-4 rounded-xl border border-green-800/30 text-center shadow-lg hover:bg-green-900/30 transition-colors">
            <p className="text-green-400 text-sm font-medium mb-1">Completed</p>
            <p className="text-3xl font-bold text-green-500">{totalCompleted}</p>
          </div>
        </div>
      )}

      {/* THE TABS MENU */}
      <div className="flex gap-6 border-b border-gray-800 mb-8">
        <button 
          onClick={() => setActiveTab("to_watch")}
          className={`pb-4 text-lg font-bold transition-all border-b-2 ${
            activeTab === "to_watch" 
            ? "text-blue-400 border-blue-400" 
            : "text-gray-500 border-transparent hover:text-gray-300"
          }`}
        >
          Plan to Watch
        </button>
        <button 
          onClick={() => setActiveTab("completed")}
          className={`pb-4 text-lg font-bold transition-all border-b-2 ${
            activeTab === "completed" 
            ? "text-green-400 border-green-400" 
            : "text-gray-500 border-transparent hover:text-gray-300"
          }`}
        >
          Completed
        </button>
      </div>

      {/* LOADING STATE */}
      {loading && (
        <div className="flex justify-center items-center h-64">
          <p className="text-xl text-gray-400 animate-pulse">Unlocking Vault...</p>
        </div>
      )}

      {/* EMPTY VAULT STATE */}
      {!loading && displayedAnime.length === 0 && (
        <div className="flex flex-col items-center justify-center glass-card p-12 text-center rounded-2xl border border-gray-800 animate-fade-in">
          <span className="text-6xl mb-4">{activeTab === "completed" ? "🏆" : "📭"}</span>
          <h3 className="text-2xl font-bold text-white mb-2">
            {activeTab === "completed" ? "No Completed Anime Yet" : "Your Vault is Empty"}
          </h3>
          <p className="text-gray-400 mb-6">
            {activeTab === "completed" 
              ? "Mark an anime as completed to see it here!" 
              : "You haven't added any anime to your watchlist yet!"}
          </p>
          {activeTab === "to_watch" && (
            <Link 
              to="/search" 
              className="rounded-xl bg-blue-600 px-8 py-3 font-medium text-white transition hover:bg-blue-500"
            >
              Go to Search
            </Link>
          )}
        </div>
      )}

      {/* WATCHLIST GRID WITH QUICK ACTIONS */}
      {!loading && displayedAnime.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-slide-up">
          {displayedAnime.map((item) => {
            const fixedAnimeForCard = {
              ...item,
              id: item.anime_id,
              uid: item.anime_id,
              mal_id: item.anime_id
            };

            return (
              <div key={item.id} className="flex flex-col gap-3">
                <AnimeCard anime={fixedAnimeForCard} />
                
                <button
                  onClick={() => toggleStatus(item)}
                  className={`w-full py-2.5 rounded-lg font-bold transition-all ${
                    item.status === "to_watch" 
                    ? "bg-green-500/10 text-green-400 border border-green-500/30 hover:bg-green-500/20" 
                    : "bg-blue-500/10 text-blue-400 border border-blue-500/30 hover:bg-blue-500/20"
                  }`}
                >
                  {item.status === "to_watch" ? "✔️ Mark as Completed" : "⏪ Move to Watchlist"}
                </button>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";

import AnimeHeader from "../components/AnimeHeader";
import AnimeInfo from "../components/AnimeInfo";
import { getAnimeDetails } from "../services/animeService";
import { useAuth } from "../context/AuthContext";

export default function AnimeDetailsPage() {
    const { id } = useParams();
    const { user } = useAuth(); 
    
    // 🚨 REMOVED: isProcessing state is completely gone!
    const [isInVault, setIsInVault] = useState(false);

    const { data: anime, isLoading, error } = useQuery({
        queryKey: ["anime-details", id],
        queryFn: () => getAnimeDetails(id),
        staleTime: 1000 * 60 * 60
    });

    useEffect(() => {
        const checkVault = async () => {
            if (!user?.id || !id) return;
            try {
                const token = localStorage.getItem('token');
                const response = await fetch(`http://127.0.0.1:8000/watchlist/${user.id}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                
                if (response.ok) {
                    const data = await response.json();
                    const savedAnime = Array.isArray(data) ? data : data.items || data.results || [];
                    const savedItem = savedAnime.find(item => item.anime_id === parseInt(id));
                    setIsInVault(!!savedItem);
                }
            } catch (err) {
                console.error("Failed to check vault status:", err);
            }
        };
        checkVault();
    }, [user, id]);

    // 🚀 THE UPGRADE: Optimistic UI implementation
    const handleToggleWatchlist = async () => {
        if (!user) {
            toast.error("You need to log in to manage your vault!");
            return;
        }

        const previousState = isInVault; // Remember current state
        const newState = !isInVault;     // Determine the new state
        
        // 1. UPDATE UI INSTANTLY (Don't wait!)
        setIsInVault(newState);

        // 2. SHOW TOAST INSTANTLY
        if (newState) {
            toast.success("Added to Vault!", { icon: '✨', id: `toast-add-${id}` });
        } else {
            toast.success("Removed from Vault!", { icon: '🗑️', id: `toast-remove-${id}` });
        }

        // 3. TALK TO SERVER IN THE BACKGROUND
        try {
            const token = localStorage.getItem('token');

            if (previousState) {
                // If it WAS true, we are DELETING it
                const response = await fetch(`http://127.0.0.1:8000/watchlist/${user.id}/${id}`, {
                    method: "DELETE",
                    headers: { 'Authorization': `Bearer ${token}` }
                });

                if (!response.ok) {
                    throw new Error("Failed to remove from server");
                }
            } else {
                // If it WAS false, we are ADDING it
                const response = await fetch("http://127.0.0.1:8000/watchlist/add", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        user_id: String(user.id),
                        anime_id: parseInt(id), 
                        title: anime.title,
                        image_url: anime.image_url,
                        status: "to_watch"
                    }),
                });

                if (!response.ok) {
                    throw new Error("Failed to add to server");
                }
            }
        } catch (err) {
            console.error("Error updating status:", err);
            // 🚨 REVERT: If the server request failed, revert the button!
            setIsInVault(previousState);
            toast.error("Network error. Reverted changes.", { id: `toast-error-${id}` });
        }
    };

    if (isLoading) return <p className="text-center text-cyan-400 mt-20">Loading...</p>;
    if (error || anime?.error) return <p className="text-center text-red-500 mt-20">Error loading anime.</p>;

    return (
        <div className="max-w-6xl mx-auto p-6 grid md:grid-cols-3 gap-8">
            <div className="flex flex-col gap-4">
                <img src={anime.image_url} alt={anime.title} className="rounded-xl shadow-lg w-full" />
                
                {/* 🚨 REMOVED disabled={isProcessing} and conditional text */}
                <button 
                    onClick={handleToggleWatchlist}
                    className={`w-full py-3 px-4 font-bold rounded-xl text-white transition-all ${
                        isInVault ? "bg-red-600" : "bg-cyan-600"
                    }`}
                >
                    {isInVault ? "- Remove from Vault" : "+ Add to Watchlist"}
                </button>
            </div>

            <div className="md:col-span-2 space-y-8">
                <AnimeHeader title={anime.title} year={anime.year} score={anime.score} episodes={anime.episodes} />
                <AnimeInfo description={anime.description} genres={anime.genres} />
            </div>
        </div>
    );
}
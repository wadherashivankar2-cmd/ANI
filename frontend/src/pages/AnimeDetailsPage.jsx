import { useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import AnimeHeader from "../components/AnimeHeader";
import AnimeInfo from "../components/AnimeInfo";
import Skeleton from "../components/Skeleton";
import { getAnimeDetails } from "../services/animeService";
import { useAuth } from "../context/AuthContext";
import { useWatchlist } from "../hooks/useWatchlist";

export default function AnimeDetailsPage() {
    const { id } = useParams();
    const queryClient = useQueryClient();
    const { user } = useAuth(); 
    const { data: watchlist = [] } = useWatchlist();
    
    const isInVault = watchlist.some(item => item.anime_id === parseInt(id));

    const { data: anime, isLoading, error } = useQuery({
        queryKey: ["anime-details", id],
        queryFn: () => getAnimeDetails(id),
        staleTime: 1000 * 60 * 60
    });

    // 🚀 THE UPGRADE: Optimistic UI implementation
    const handleToggleWatchlist = async () => {
        if (!user) {
            toast.error("You need to log in to manage your vault!");
            return;
        }

        const previousState = isInVault; // Remember current state
        const newState = !isInVault;     // Determine the new state
        
        // 1. UPDATE UI INSTANTLY (Don't wait!)
        if (newState) {
            queryClient.setQueryData(['watchlist', user?.id], (prev) => [
                ...(prev || []),
                {
                    anime_id: parseInt(id),
                    title: anime.title,
                    image_url: anime.image_url,
                    status: "to_watch"
                }
            ]);
            toast.success("Added to Vault!", { icon: '✨', id: `toast-add-${id}` });
        } else {
            queryClient.setQueryData(['watchlist', user?.id], (prev) =>
                (prev || []).filter(item => item.anime_id !== parseInt(id))
            );
            toast.success("Removed from Vault!", { icon: '🗑️', id: `toast-remove-${id}` });
        }

        // 3. TALK TO SERVER IN THE BACKGROUND
        try {
            const token = localStorage.getItem('access_token');

            if (previousState) {
                // If it WAS true, we are DELETING it
                const response = await fetch(`/api/watchlist/${user.id}/${id}`, {
                    method: "DELETE",
                    headers: { 'Authorization': `Bearer ${token}` }
                });

                if (!response.ok) {
                    throw new Error("Failed to remove from server");
                }
            } else {
                // If it WAS false, we are ADDING it
                const response = await fetch("/api/watchlist/add", {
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
            queryClient.invalidateQueries({ queryKey: ['watchlist', user?.id] });
        } catch (err) {
            console.error("Error updating status:", err);
            // 🚨 REVERT: If the server request failed, revert
            if (previousState) {
                queryClient.setQueryData(['watchlist', user?.id], (prev) => [
                    ...(prev || []),
                    {
                        anime_id: parseInt(id),
                        title: anime.title,
                        image_url: anime.image_url,
                        status: "to_watch"
                    }
                ]);
            } else {
                queryClient.setQueryData(['watchlist', user?.id], (prev) =>
                    (prev || []).filter(item => item.anime_id !== parseInt(id))
                );
            }
            toast.error("Network error. Reverted changes.", { id: `toast-error-${id}` });
        }
    };

    if (isLoading) {
        return (
            <div className="max-w-6xl mx-auto p-6 grid md:grid-cols-3 gap-8">
                {/* Left Column Skeleton */}
                <div className="flex flex-col gap-4">
                    <Skeleton className="aspect-[3/4] w-full" variant="rectangular" />
                    <Skeleton className="h-14" variant="rectangular" />
                </div>
                {/* Right Column Skeleton */}
                <div className="md:col-span-2 space-y-8">
                    <div>
                        <Skeleton variant="title" className="mb-4" />
                        <div className="flex gap-4">
                            <Skeleton className="w-16 h-6" variant="rectangular" />
                            <Skeleton className="w-16 h-6" variant="rectangular" />
                            <Skeleton className="w-24 h-6" variant="rectangular" />
                        </div>
                    </div>
                    <div className="space-y-4">
                        <Skeleton className="h-4 w-1/4 mb-2" variant="text" />
                        <div className="flex gap-2">
                            <Skeleton className="w-16 h-6 rounded-full" variant="rectangular" />
                            <Skeleton className="w-20 h-6 rounded-full" variant="rectangular" />
                            <Skeleton className="w-16 h-6 rounded-full" variant="rectangular" />
                        </div>
                    </div>
                    <div className="space-y-2 mt-6">
                        <Skeleton variant="text" />
                        <Skeleton variant="text" />
                        <Skeleton variant="text" />
                        <Skeleton variant="text" className="w-5/6" />
                        <Skeleton variant="text" className="w-4/6" />
                    </div>
                </div>
            </div>
        );
    }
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
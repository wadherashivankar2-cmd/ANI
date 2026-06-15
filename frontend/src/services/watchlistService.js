import api from './api';

export const addToWatchlist = async ({ userId, anime }) => {
    if (!userId || userId === 'undefined' || userId === 'Guest') {
        return { message: "Guest watchlist action skipped" };
    }
    const response = await api.post("/api/watchlist/add", {
        user_id: String(userId),
        anime_id: parseInt(anime.uid || anime.id),
        title: anime.title,
        image_url: anime.image_url,
        status: "to_watch"
    });
    return response.data;
};

export const removeFromWatchlist = async ({ userId, animeId }) => {
    if (!userId || userId === 'undefined' || userId === 'Guest') {
        return { message: "Guest watchlist action skipped" };
    }
    const response = await api.delete(`/api/watchlist/${userId}/${animeId}`);
    return response.data;
};

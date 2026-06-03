export const addToWatchlist = async ({ userId, anime, token }) => {
    const response = await fetch("/api/watchlist/add", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
            user_id: String(userId),
            anime_id: parseInt(anime.uid || anime.id), 
            title: anime.title,
            image_url: anime.image_url,
            status: "to_watch"
        }),
    });

    if (!response.ok) {
        throw new Error("Failed to add to server");
    }
    return response.json();
};

export const removeFromWatchlist = async ({ userId, animeId, token }) => {
    const response = await fetch(`/api/watchlist/${userId}/${animeId}`, {
        method: "DELETE",
        headers: { 'Authorization': `Bearer ${token}` }
    });

    if (!response.ok) {
        throw new Error("Failed to remove from server");
    }
    return response.json();
};

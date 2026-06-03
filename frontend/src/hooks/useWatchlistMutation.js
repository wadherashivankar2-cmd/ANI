import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { addToWatchlist, removeFromWatchlist } from '../services/watchlistService';

export function useWatchlistMutation() {
    const queryClient = useQueryClient();

    const addMutation = useMutation({
        mutationFn: addToWatchlist,
        onMutate: async ({ userId, anime }) => {
            // Cancel any outgoing refetches so they don't overwrite our optimistic update
            await queryClient.cancelQueries({ queryKey: ['watchlist', userId] });
            
            // Snapshot the previous value
            const previousWatchlist = queryClient.getQueryData(['watchlist', userId]);
            
            // Optimistically update to the new value
            queryClient.setQueryData(['watchlist', userId], (old) => {
                const animeId = parseInt(anime.uid || anime.id);
                if (old?.some(item => item.anime_id === animeId)) return old;
                return [...(old || []), {
                    anime_id: animeId,
                    title: anime.title,
                    image_url: anime.image_url,
                    status: "to_watch"
                }];
            });

            toast.success("Added to Vault!", { icon: '✨', id: `toast-add-${anime.uid || anime.id}` });

            return { previousWatchlist };
        },
        onError: (err, variables, context) => {
            // Revert back to the previous value if error
            queryClient.setQueryData(['watchlist', variables.userId], context.previousWatchlist);
            toast.error("Network error. Reverted changes.", { id: `toast-error-${variables.anime.uid || variables.anime.id}` });
        },
        onSettled: (data, error, variables) => {
            // Always refetch after error or success to ensure synchronization
            queryClient.invalidateQueries({ queryKey: ['watchlist', variables.userId] });
        },
    });

    const removeMutation = useMutation({
        mutationFn: removeFromWatchlist,
        onMutate: async ({ userId, animeId }) => {
            await queryClient.cancelQueries({ queryKey: ['watchlist', userId] });
            const previousWatchlist = queryClient.getQueryData(['watchlist', userId]);
            
            queryClient.setQueryData(['watchlist', userId], (old) => {
                return (old || []).filter(item => item.anime_id !== parseInt(animeId));
            });

            toast.success("Removed from Vault!", { icon: '🗑️', id: `toast-remove-${animeId}` });
            return { previousWatchlist };
        },
        onError: (err, variables, context) => {
            queryClient.setQueryData(['watchlist', variables.userId], context.previousWatchlist);
            toast.error("Network error. Reverted changes.", { id: `toast-error-${variables.animeId}` });
        },
        onSettled: (data, error, variables) => {
            queryClient.invalidateQueries({ queryKey: ['watchlist', variables.userId] });
        },
    });

    return { addMutation, removeMutation };
}

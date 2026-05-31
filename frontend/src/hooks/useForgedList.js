import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export function useForgedList(genres) {
    const { user } = useAuth();

    return useQuery({
        queryKey: ['publicForged', user?.id, genres],
        queryFn: async () => {
            const queryParams = genres.map(g => `genres=${encodeURIComponent(g)}`).join('&');
            const res = await api.get(`/api/v1/public/forged-for-you?${queryParams}`);
            return res.data;
        },
        staleTime: 24 * 60 * 60 * 1000, // 1 day
        enabled: genres.length > 0,
    });
}

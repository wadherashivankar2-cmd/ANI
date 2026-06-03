import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export function useTrending() {
    const { user } = useAuth();

    return useQuery({
        queryKey: ['publicTrending'],
        queryFn: async () => {
            const res = await api.get('/api/v1/public/trending');
            console.log(res.data);
            return res.data;
        },
        staleTime:24*60*60*1000, // 1 day
    });
}

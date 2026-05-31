import { useMutation, useQueryClient } from '@tanstack/react-query';
import { saveColdStartPreferences, updateColdStartPreferences, deleteColdStartPreferences } from '../services/coldStartService';

/**
 * Mutation hook to save cold start preferences
 * Automatically invalidates the coldStartPreferences cache on success
 */
export const useSaveColdStartPreferences = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: saveColdStartPreferences,
    onSuccess: () => {
      // Invalidate cold start preferences cache
      queryClient.invalidateQueries({ queryKey: ['coldStartPreferences'] });
      // Invalidate combined recommendations cache as it depends on preferences
      queryClient.invalidateQueries({ queryKey: ['combinedRecommendations'] });
      // Invalidate skip case recommendations
      queryClient.invalidateQueries({ queryKey: ['skipCaseRecommendations'] });
    },
  });
};

/**
 * Mutation hook to update cold start preferences
 * Automatically invalidates the coldStartPreferences cache on success
 */
export const useUpdateColdStartPreferences = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateColdStartPreferences,
    onSuccess: () => {
      // Invalidate cold start preferences cache
      queryClient.invalidateQueries({ queryKey: ['coldStartPreferences'] });
      // Invalidate combined recommendations cache as it depends on preferences
      queryClient.invalidateQueries({ queryKey: ['combinedRecommendations'] });
      // Invalidate skip case recommendations
      queryClient.invalidateQueries({ queryKey: ['skipCaseRecommendations'] });
    },
  });
};

/**
 * Mutation hook to delete cold start preferences
 * Automatically invalidates the coldStartPreferences cache on success
 */
export const useDeleteColdStartPreferences = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteColdStartPreferences,
    onSuccess: () => {
      // Invalidate cold start preferences cache
      queryClient.invalidateQueries({ queryKey: ['coldStartPreferences'] });
      // Invalidate combined recommendations cache as it depends on preferences
      queryClient.invalidateQueries({ queryKey: ['combinedRecommendations'] });
      // Invalidate skip case recommendations
      queryClient.invalidateQueries({ queryKey: ['skipCaseRecommendations'] });
    },
  });
};

export default useSaveColdStartPreferences;

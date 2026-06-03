// src/services/recommendationService.js

import api from './api';

/**
 * -----------------------------------
 * GET RECOMMENDATIONS FOR ANIME
 * -----------------------------------
 * Fetches hybrid recommendations for a specific anime by its UID.
 * 
 * @param {number} animeUid - The UID of the anime to get recommendations for
 * @param {number} limit - Maximum number of recommendations to return (default: 20)
 * @returns {Promise<Array>} - Array of recommended anime objects
 * @throws {Error} - Throws error if API call fails
 */
export const getRecommendations = async (animeUid, limit = 20) => {
  try {
    const response = await api.get('/recommend/', {
      params: {
        uid: animeUid,
        top_k: limit,
      },
    });
    console.log(response.data);

    // Return the results array from the response
    return response.data.results || [];
    
  } catch (error) {
    
    // Throw a more descriptive error
    if (error.response) {
      throw new Error(`Server error: ${error.response.status} - ${error.response.data?.detail || 'Unknown error'}`);
    } else if (error.request) {
      throw new Error('Network error: Unable to reach the recommendation server');
    } else {
      throw new Error(`Request error: ${error.message}`);
    }
  }
};

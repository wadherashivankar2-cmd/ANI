import api, { getAccessToken } from './api';

/**
 * Save cold start preferences for the current user
 * @param {Object} preferences - { genres: string[], animes: Object[] }
 * @returns {Promise<Object>}
 */
export const saveColdStartPreferences = async (preferences) => {
  const token = getAccessToken() || localStorage.getItem('access_token');
  console.log('saveColdStartPreferences token:', token);
  const response = await api.post('/api/v1/cold-start/preferences', preferences, {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
  return response.data;
};

/**
 * Get cold start preferences for the current user
 * @returns {Promise<Object>}
 */
export const getColdStartPreferences = async () => {
  const token = getAccessToken();
  const response = await api.get('/api/v1/cold-start/preferences', {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
  return response.data;
};

/**
 * Update cold start preferences for the current user
 * @param {Object} preferences - { genres: string[], animes: Object[] }
 * @returns {Promise<Object>}
 */
export const updateColdStartPreferences = async (preferences) => {
  const token = getAccessToken();
  const response = await api.put('/api/v1/cold-start/preferences', preferences, {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
  return response.data;
};

/**
 * Delete cold start preferences for the current user
 * @returns {Promise<void>}
 */
export const deleteColdStartPreferences = async () => {
  const token = getAccessToken();
  await api.delete('/api/v1/cold-start/preferences', {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
};
export const getColdStartRecommendations = async (animeList) => {
  const token = getAccessToken();
  const response = await api.post('/api/v1/cold-start/recommendations', { animes: animeList }, {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
  return response.data;
};

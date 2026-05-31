// src/services/searchService.js

import api from './api';

/**
 * -----------------------------------
 * AUTOCOMPLETE SEARCH
 * -----------------------------------
<<<<<<< HEAD
 * Example:
 * /api/v1/search/autocomplete?q=nar
=======
>>>>>>> 096b0dbbe28c21497792f401cb8b8d2cd070f766
 */
export const autocompleteSearch = async (query, limit = 10) => {
  // 🟢 FIXED: Switched payload variable key to 'q' to satisfy FastAPI missing requirement validation
  const response = await api.get('/search/autocomplete', {
    params: {
      q: query,
      limit,
    },
  });

  return response.data;
};

/**
 * -----------------------------------
 * FULL SEARCH
 * -----------------------------------
<<<<<<< HEAD
 * Example:
 * /api/v1/search?q=dragon&page=1&limit=10
=======
>>>>>>> 096b0dbbe28c21497792f401cb8b8d2cd070f766
 */
export const fullSearch = async (query, page = 1, limit = 10) => {
  // 🟢 FIXED: Switched payload variable key to 'q' to satisfy FastAPI missing requirement validation
  const response = await api.get('/search/', {
    params: {
      q: query,
      page,
      limit,
    },
  });

  return response.data;
};
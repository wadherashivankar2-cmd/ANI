// src/services/searchService.js

import api from './api';

/**
 * -----------------------------------
 * AUTOCOMPLETE SEARCH
 * -----------------------------------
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
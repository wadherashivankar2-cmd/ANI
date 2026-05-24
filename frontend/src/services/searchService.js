// src/services/searchService.js

import api from './api';

/**
 * -----------------------------------
 * AUTOCOMPLETE SEARCH
 * -----------------------------------
 * Example:
 * /search/autocomplete?q=nar
 */
export const autocompleteSearch = async (
  query,
  limit = 10
) => {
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
 * Example:
 * /search?q=dragon&page=1&limit=10
 */
export const fullSearch = async (
  query,
  page = 1,
  limit = 10
) => {
  const response = await api.get('/search', {
    params: {
      q: query,
      page,
      limit,
    },
  });

  return response.data;
};